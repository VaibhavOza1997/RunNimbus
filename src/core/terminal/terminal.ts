// Per-session practice terminal. See specs/practice-terminal.
// Nothing is executed: input is only compared with the session's expected commands, and the
// pretend file list is plain data. Reopening a session calls createTerminal again (fresh state).
import type { TerminalFileDetails, TerminalScript } from '@/core/content/types';
import { match } from '@/core/matcher/match';
import { tokenize } from '@/core/matcher/tokenize';

export interface TerminalLine {
  kind: 'input' | 'output' | 'error' | 'note';
  text: string;
}

export interface TerminalState {
  script: TerminalScript;
  /** Present only for Linux-basics sessions, which have a pretend folder tree. */
  fs: {
    home: string;
    cwd: string;
    entries: string[];
    /** Mode, size and run output by absolute path; missing means the defaults. */
    meta: Record<string, TerminalFileDetails>;
  } | null;
  /** Shell variables; `exported` ones are passed to programs (export, env). */
  vars: Record<string, { value: string; exported: boolean }>;
  /** What `history` lists: every command typed, never a value typed for `read`. */
  history: string[];
  /** Set while `read` waits for the next line; `then` is the rest of the command line. */
  reading: { name: string; secret: boolean; then: Part[] } | null;
  /** Exit code of the last command, for `$?` and `&&`: 0 worked, 1 failed, 126 not runnable, 127 not found. */
  status: number;
}

/** One command of a line and what joins it to the one before: `;` always runs it, `&&` only after a 0. */
interface Part {
  text: string;
  after: ';' | '&&';
}

/** While `read` waits: whether the next line is hidden (`-s`). Null when a command is expected. */
export function waitingForRead(state: TerminalState): { secret: boolean } | null {
  return state.reading ? { secret: state.reading.secret } : null;
}

export interface RunResult {
  state: TerminalState;
  lines: TerminalLine[];
  /** True when the screen should be cleared (`clear`). */
  clear: boolean;
}

const STATEFUL = ['cd', 'mkdir', 'rm', 'cp', 'mv', 'touch', 'chmod'];
const READ_ONLY = ['ls', 'pwd', 'cat'];
const SHELL = ['echo', 'export', 'unset', 'read', 'env', 'history'];
const NOT_IN_SESSION =
  'That command is not part of this session, so nothing happened. Type help to see what this session knows.';

export function createTerminal(script: TerminalScript): TerminalState {
  const shell = { vars: {}, history: [], reading: null, status: 0 };
  if (!script.start) return { script, fs: null, ...shell };
  const { cwd, files, details = {} } = script.start;
  const exported = (value: string) => ({ value, exported: true });
  return {
    script,
    fs: { home: cwd, cwd, entries: normaliseEntries([`${cwd}/`, ...files]), meta: { ...details } },
    ...shell,
    vars: {
      HOME: exported(cwd),
      USER: exported(cwd.slice(cwd.lastIndexOf('/') + 1)),
      SHELL: exported('/bin/bash'),
      PATH: exported('/usr/local/bin:/usr/bin:/bin'),
    },
  };
}

export function run(state: TerminalState, rawInput: string): RunResult {
  if (state.reading) return answerRead(state, rawInput);
  const input = rawInput.trim();
  const echo: TerminalLine = { kind: 'input', text: rawInput };
  if (input === '')
    return {
      state,
      lines: [
        echo,
        { kind: 'note', text: 'Type a command, or help to see what this session knows.' },
      ],
      clear: false,
    };
  // Linux-basics sessions keep a real history; values typed for `read` never reach it.
  const recorded = state.fs ? { ...state, history: [...state.history, input] } : state;
  const result = runChain(recorded, splitLine(input));
  return { ...result, lines: result.clear ? [] : [echo, ...result.lines] };
}

/** Splits a line on `;` and `&&` outside quotes. */
function splitLine(input: string): Part[] {
  const parts: Part[] = [];
  let quote = '';
  let start = 0;
  let after: Part['after'] = ';';
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === ';' || (ch === '&' && input[i + 1] === '&')) {
      parts.push({ text: input.slice(start, i).trim(), after });
      after = ch === ';' ? ';' : '&&';
      start = ch === ';' ? i + 1 : i + 2;
      if (ch === '&') i++;
    }
  }
  parts.push({ text: input.slice(start).trim(), after });
  return parts.filter(p => p.text !== '');
}

/** Runs the parts in order; a part after `&&` is skipped when the one before failed. `read` pauses. */
function runChain(state: TerminalState, parts: Part[]): RunResult {
  let current = state;
  const lines: TerminalLine[] = [];
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].after === '&&' && current.status !== 0) continue;
    const result = runOne(current, parts[i].text);
    if (result.clear) return result;
    current = result.state;
    lines.push(...result.lines);
    if (current.reading) {
      current = { ...current, reading: { ...current.reading, then: parts.slice(i + 1) } };
      break;
    }
  }
  return { state: current, lines, clear: false };
}

/** The line typed while `read` waits: stored, shown only without `-s`, never in history. */
function answerRead(state: TerminalState, rawInput: string): RunResult {
  const { name, secret, then } = state.reading!;
  const value = rawInput.trim();
  const vars = { ...state.vars, [name]: { value, exported: state.vars[name]?.exported ?? false } };
  const next = { ...state, vars, reading: null, status: 0 };
  const shown: TerminalLine[] = secret ? [] : [{ kind: 'output', text: rawInput }];
  if (!then.length) return { state: next, lines: shown, clear: false };
  const rest = runChain(next, then);
  return { ...rest, lines: [...shown, ...rest.lines] };
}

function runOne(state: TerminalState, input: string): RunResult {
  // Without an explicit code, a command that printed an error failed (1); otherwise it worked (0).
  const done = (
    lines: TerminalLine[],
    next: TerminalState = state,
    status?: number
  ): RunResult => ({
    state: { ...next, status: status ?? (lines.some(l => l.kind === 'error') ? 1 : 0) },
    lines,
    clear: false,
  });
  if (input === '') return done([]);
  if (input === 'clear') return { state, lines: [], clear: true };
  if (input === 'help') return done(helpLines(state));

  const canned = state.script.commands.find(
    c => match(input, { accepted: [c.pattern], nearMisses: [] }).result === 'pass'
  );
  if (canned) {
    const next = canned.effect && state.fs ? applyEffect(state, canned.effect) : state;
    return done(
      canned.output === '' ? [] : [{ kind: 'output', text: canned.output }],
      next,
      canned.exit ?? 0
    );
  }

  const { tokens } = tokenize(state.fs ? expand(input, state.vars, state.status) : input);
  const verb = tokens[0] ?? '';
  if (state.fs && /^(\.{1,2}\/|\/|~\/)/.test(verb)) {
    const ran = runFile(state.fs, verb);
    return done(ran.lines, state, ran.status);
  }
  if (state.fs && (SHELL.includes(verb) || ASSIGNMENT.test(verb))) {
    const result = runShell(state, tokens);
    return done(result.lines, result.state);
  }
  if (state.fs && (STATEFUL.includes(verb) || READ_ONLY.includes(verb))) {
    const result = runBuiltin(state, tokens);
    return done(result.lines, result.state);
  }
  if (isKnownProgram(verb)) return done([{ kind: 'note', text: NOT_IN_SESSION }]);
  return done(
    [
      { kind: 'error', text: `bash: ${verb}: command not found` },
      { kind: 'note', text: 'Check the spelling, or type help.' },
    ],
    state,
    127
  );
}

// ---- shell variables and history (Linux-basics sessions only) ----

const NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;
const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;

/** Replaces `$NAME` and `${NAME}` outside single quotes, as bash does. Unset names give "". */
export function expand(input: string, vars: TerminalState['vars'], status = 0): string {
  let out = '';
  let single = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === "'") single = !single;
    if (ch !== '$' || single) {
      out += ch;
      continue;
    }
    if (input[i + 1] === '?') {
      out += String(status);
      i++;
      continue;
    }
    const m = /^\{([A-Za-z_][A-Za-z0-9_]*)\}|^([A-Za-z_][A-Za-z0-9_]*)/.exec(input.slice(i + 1));
    if (!m) {
      out += ch;
      continue;
    }
    out += vars[m[1] ?? m[2]]?.value ?? '';
    i += m[0].length;
  }
  return out;
}

function runShell(
  state: TerminalState,
  tokens: string[]
): { state: TerminalState; lines: TerminalLine[] } {
  const [verb, ...args] = tokens;
  const out = (text: string) => ({ state, lines: [{ kind: 'output' as const, text }] });
  const bad = (cmd: string, arg: string) => ({
    state,
    lines: [{ kind: 'error' as const, text: `bash: ${cmd}: \`${arg}': not a valid identifier` }],
  });
  const set = (vars: TerminalState['vars']) => ({ state: { ...state, vars }, lines: [] });

  if (ASSIGNMENT.test(verb)) {
    const [name, ...rest] = verb.split('=');
    return set({
      ...state.vars,
      [name]: { value: rest.join('='), exported: !!state.vars[name]?.exported },
    });
  }
  switch (verb) {
    case 'echo':
      return out(args.filter(a => a !== '-n').join(' '));
    case 'export': {
      if (!args.length)
        return out(
          Object.entries(state.vars)
            .filter(([, v]) => v.exported)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([k, v]) => `declare -x ${k}="${v.value}"`)
            .join('\n')
        );
      const vars = { ...state.vars };
      for (const arg of args) {
        const [name, ...rest] = arg.split('=');
        if (!NAME.test(name)) return bad('export', arg);
        vars[name] = {
          value: arg.includes('=') ? rest.join('=') : (vars[name]?.value ?? ''),
          exported: true,
        };
      }
      return set(vars);
    }
    case 'unset': {
      const vars = { ...state.vars };
      for (const name of args) {
        if (!NAME.test(name)) return bad('unset', name);
        delete vars[name];
      }
      return set(vars);
    }
    case 'env': {
      const lines = Object.entries(state.vars)
        .filter(([, v]) => v.exported)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}=${v.value}`);
      // `env | grep WORD`: the one pipe this terminal knows.
      if (args[0] === '|' && args[1] === 'grep' && args[2])
        return {
          state,
          lines: lines
            .filter(l => l.includes(args[2]))
            .map(text => ({ kind: 'output' as const, text })),
        };
      if (args.length) return { state, lines: [{ kind: 'note', text: NOT_IN_SESSION }] };
      return out(lines.join('\n'));
    }
    case 'history':
      return out(state.history.map((cmd, i) => `${String(i + 1).padStart(5)}  ${cmd}`).join('\n'));
    case 'read': {
      let secret = false;
      let prompt = '';
      const names: string[] = [];
      for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (arg === '-p') prompt = args[++i] ?? '';
        else if (/^-[rs]+$/.test(arg)) secret = secret || arg.includes('s');
        else if (arg.startsWith('-'))
          return { state, lines: [{ kind: 'note', text: NOT_IN_SESSION }] };
        else names.push(arg);
      }
      const name = names[0] ?? 'REPLY';
      if (!NAME.test(name)) return bad('read', name);
      return {
        state: { ...state, reading: { name, secret, then: [] } },
        lines: [
          ...(prompt ? [{ kind: 'output' as const, text: prompt }] : []),
          {
            kind: 'note',
            text: secret
              ? 'read is waiting. Type a made-up value and press Enter. A real terminal shows nothing while you type. Never type a real token here.'
              : 'read is waiting. Type a value and press Enter.',
          },
        ],
      };
    }
  }
  return { state, lines: [{ kind: 'note', text: NOT_IN_SESSION }] };
}

function helpLines(state: TerminalState): TerminalLine[] {
  const known = state.script.commands.map(c => c.pattern);
  if (state.fs) {
    known.push(...READ_ONLY, ...STATEFUL, ...SHELL);
    const { fs } = state;
    for (const [path, meta] of Object.entries(fs.meta))
      if (meta.runs !== undefined && isFile(fs, path)) known.push(`./${nameOf(path)}`);
  }
  return [
    {
      kind: 'note',
      text: 'This is a practice terminal: nothing really runs. Commands this session knows:',
    },
    { kind: 'output', text: [...new Set(known)].join('\n') },
  ];
}

/** Real programs a student may try; answering "not found" for them would teach the wrong thing. */
function isKnownProgram(verb: string): boolean {
  return [
    'docker',
    'sudo',
    'rm',
    'ls',
    'cd',
    'cat',
    'echo',
    'export',
    'env',
    'curl',
    'wget',
    'apt',
    'apt-get',
    'brew',
    'chmod',
    'chown',
    'whoami',
    'id',
    'history',
    'grep',
    'ps',
    'kill',
    'mkdir',
    'touch',
    'cp',
    'mv',
    'pwd',
    'nano',
    'vim',
    'git',
    'npm',
    'node',
    'python',
    'python3',
    'ssh',
    'ping',
  ].includes(verb);
}

// ---- pretend file system (Linux-basics sessions only) ----

type Fs = NonNullable<TerminalState['fs']>;

function normaliseEntries(entries: string[]): string[] {
  const all = new Set<string>();
  for (const entry of entries) {
    all.add(entry);
    const parts = entry.replace(/\/$/, '').split('/');
    for (let i = 2; i < parts.length; i++) all.add(parts.slice(0, i).join('/') + '/');
  }
  return [...all].sort();
}

function resolve(fs: Fs, path: string): string {
  const absolute =
    path === '~' || path.startsWith('~/')
      ? fs.home + path.slice(1)
      : path.startsWith('/')
        ? path
        : `${fs.cwd}/${path}`;
  const out: string[] = [];
  for (const part of absolute.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') out.pop();
    else out.push(part);
  }
  return '/' + out.join('/');
}

const isDir = (fs: Fs, path: string) => fs.entries.includes(`${path}/`);
const isFile = (fs: Fs, path: string) => fs.entries.includes(path);
const inside = (fs: Fs, path: string) => path === fs.home || path.startsWith(`${fs.home}/`);
const parentOf = (path: string) => path.slice(0, path.lastIndexOf('/')) || '/';
const nameOf = (path: string) => path.slice(path.lastIndexOf('/') + 1);

// Ubuntu's defaults for a normal user (umask 002), matching the listings in session 1.
const DEFAULT_FILE_MODE = 'rw-rw-r--';
const DEFAULT_DIR_MODE = 'rwxrwxr-x';
const modeOf = (fs: Fs, path: string) =>
  fs.meta[path]?.mode ?? (isDir(fs, path) ? DEFAULT_DIR_MODE : DEFAULT_FILE_MODE);
const WHO: Record<string, number[]> = { u: [0], g: [3], o: [6], a: [0, 3, 6] };
const BIT: Record<string, number> = { r: 0, w: 1, x: 2 };

/**
 * A new mode after `chmod spec`, or null when the spec is not valid. Takes three octal digits
 * (`755`) or symbolic changes (`u+x`, `go-w`, `a=r`, comma-separated). No "who" means everyone.
 */
export function changeMode(mode: string, spec: string): string | null {
  if (/^[0-7]{3}$/.test(spec))
    return [...spec]
      .map(d => {
        const n = Number(d);
        return (n & 4 ? 'r' : '-') + (n & 2 ? 'w' : '-') + (n & 1 ? 'x' : '-');
      })
      .join('');
  const out = [...mode];
  for (const part of spec.split(',')) {
    const m = /^([ugoa]*)([+\-=])([rwx]*)$/.exec(part);
    if (!m) return null;
    const [, who, op, perms] = m;
    const starts = [...new Set([...(who || 'a')].flatMap(w => WHO[w]))];
    for (const start of starts) {
      if (op === '=') for (const p of 'rwx') out[start + BIT[p]] = '-';
      for (const p of perms) out[start + BIT[p]] = op === '-' ? '-' : p;
    }
  }
  return out.join('');
}

interface Listed {
  path: string;
  /** Shown name: the file name, or `.` and `..` for `ls -la`. */
  name: string;
  dir: boolean;
}

/** A folder's link count, as ls -l shows it: 2 plus one for each folder inside it. */
const linksOf = (fs: Fs, path: string) =>
  2 + fs.entries.filter(e => e.endsWith('/') && parentOf(e.slice(0, -1)) === path).length;

const sizeOf = (fs: Fs, item: Listed) => (item.dir ? 4096 : (fs.meta[item.path]?.size ?? 0));

/** `ls -l` lines. Dates are fixed: the pretend files never change their time. */
function longListing(fs: Fs, items: Listed[], withTotal: boolean): string {
  const owner = nameOf(fs.home);
  const width = Math.max(...items.map(i => String(sizeOf(fs, i)).length));
  // Disk blocks in 1K units: 4 for a folder or a file with something in it, 0 for an empty file.
  const total = items.reduce((n, i) => n + (sizeOf(fs, i) === 0 ? 0 : 4), 0);
  const lines = items.map(i => {
    const mode = fs.meta[i.path]?.mode ?? (i.dir ? DEFAULT_DIR_MODE : DEFAULT_FILE_MODE);
    const size = String(sizeOf(fs, i)).padStart(width);
    return `${i.dir ? 'd' : '-'}${mode} ${i.dir ? linksOf(fs, i.path) : 1} ${owner} ${owner} ${size} Dec 26 01:05 ${i.name}`;
  });
  return [...(withTotal ? [`total ${total}`] : []), ...lines].join('\n');
}

/** `./hello.sh`: runs only a file whose owner has x, as bash would (126 not runnable, 127 missing). */
function runFile(fs: Fs, command: string): { lines: TerminalLine[]; status: number } {
  const target = resolve(fs, command);
  if (!inside(fs, target))
    return {
      lines: [
        { kind: 'note', text: `${target} is outside the practice folder. ${NOT_IN_SESSION}` },
      ],
      status: 0,
    };
  if (isDir(fs, target))
    return { lines: [{ kind: 'error', text: `bash: ${command}: Is a directory` }], status: 126 };
  if (!isFile(fs, target))
    return {
      lines: [{ kind: 'error', text: `bash: ${command}: No such file or directory` }],
      status: 127,
    };
  if (modeOf(fs, target)[2] !== 'x')
    return {
      lines: [
        { kind: 'error', text: `bash: ${command}: Permission denied` },
        { kind: 'note', text: `${nameOf(target)} has no x (run) permission yet. ls -l shows it.` },
      ],
      status: 126,
    };
  const output = fs.meta[target]?.runs ?? '';
  return { lines: output === '' ? [] : [{ kind: 'output', text: output }], status: 0 };
}

function withFs(state: TerminalState, fs: Fs): TerminalState {
  const entries = normaliseEntries(fs.entries);
  // Details of deleted files go too, so a new file with the same name starts with the defaults.
  const meta = Object.fromEntries(
    Object.entries(fs.meta).filter(
      ([path]) => entries.includes(path) || entries.includes(`${path}/`)
    )
  );
  return { ...state, fs: { ...fs, entries, meta } };
}

function applyEffect(
  state: TerminalState,
  effect: NonNullable<TerminalScript['commands'][number]['effect']>
): TerminalState {
  let fs = state.fs!;
  if (effect.mkdir) fs = { ...fs, entries: [...fs.entries, `${resolve(fs, effect.mkdir)}/`] };
  if (effect.touch) fs = { ...fs, entries: [...fs.entries, resolve(fs, effect.touch)] };
  if (effect.rm) {
    const target = resolve(fs, effect.rm);
    fs = { ...fs, entries: fs.entries.filter(e => e !== target && !e.startsWith(`${target}/`)) };
  }
  if (effect.cd) fs = { ...fs, cwd: resolve(fs, effect.cd) };
  return withFs(state, fs);
}

function runBuiltin(
  state: TerminalState,
  tokens: string[]
): { state: TerminalState; lines: TerminalLine[] } {
  const fs = state.fs!;
  const [verb, ...args] = tokens;
  if (verb === 'chmod') return chmod(state, args);
  const flags = args.filter(a => a.startsWith('-')).join('');
  const paths = args.filter(a => !a.startsWith('-'));
  const err = (text: string) => ({ state, lines: [{ kind: 'error' as const, text }] });
  const outside = paths.map(p => resolve(fs, p)).find(p => !inside(fs, p));
  if (outside !== undefined && verb !== 'ls' && verb !== 'cd') {
    return {
      state,
      lines: [
        { kind: 'note', text: `${outside} is outside the practice folder. ${NOT_IN_SESSION}` },
      ],
    };
  }

  switch (verb) {
    case 'pwd':
      return { state, lines: [{ kind: 'output', text: fs.cwd }] };
    case 'ls': {
      const long = flags.includes('l');
      const dir = paths[0] ? resolve(fs, paths[0]) : fs.cwd;
      if (isFile(fs, dir)) {
        const item = { path: dir, name: paths[0], dir: false };
        return {
          state,
          lines: [{ kind: 'output', text: long ? longListing(fs, [item], false) : paths[0] }],
        };
      }
      if (!isDir(fs, dir)) return err(`ls: cannot access '${paths[0]}': No such file or directory`);
      // -a shows hidden files plus . and ..; -A shows hidden files only.
      const dots: Listed[] = flags.includes('a')
        ? [
            { path: dir, name: '.', dir: true },
            { path: parentOf(dir), name: '..', dir: true },
          ]
        : [];
      const children: Listed[] = fs.entries
        .filter(e => e !== `${dir}/` && parentOf(e.replace(/\/$/, '')) === dir)
        .map(e => {
          const path = e.replace(/\/$/, '');
          return { path, name: nameOf(path), dir: e.endsWith('/') };
        })
        .filter(c => /[aA]/.test(flags) || !c.name.startsWith('.'));
      const items = [...dots, ...children];
      if (long) return { state, lines: [{ kind: 'output', text: longListing(fs, items, true) }] };
      const names = items.map(i => i.name);
      return { state, lines: names.length ? [{ kind: 'output', text: names.join('  ') }] : [] };
    }
    case 'cd': {
      const target = paths[0] ? resolve(fs, paths[0]) : fs.home;
      if (!inside(fs, target))
        return {
          state,
          lines: [
            { kind: 'note', text: `${target} is outside the practice folder. ${NOT_IN_SESSION}` },
          ],
        };
      if (!isDir(fs, target)) return err(`cd: ${paths[0]}: No such file or directory`);
      return { state: withFs(state, { ...fs, cwd: target }), lines: [] };
    }
    case 'mkdir': {
      if (!paths.length) return err('mkdir: missing operand');
      let next = fs;
      for (const p of paths) {
        const target = resolve(fs, p);
        if (isDir(next, target) || isFile(next, target))
          return err(`mkdir: cannot create directory '${p}': File exists`);
        if (!flags.includes('p') && !isDir(next, parentOf(target)))
          return err(`mkdir: cannot create directory '${p}': No such file or directory`);
        next = { ...next, entries: [...next.entries, `${target}/`] };
      }
      return { state: withFs(state, next), lines: [] };
    }
    case 'touch': {
      if (!paths.length) return err('touch: missing file operand');
      const added = paths.map(p => resolve(fs, p)).filter(t => !isFile(fs, t) && !isDir(fs, t));
      return { state: withFs(state, { ...fs, entries: [...fs.entries, ...added] }), lines: [] };
    }
    case 'cat': {
      if (!paths.length) return err('cat: missing file operand');
      const target = resolve(fs, paths[0]);
      if (isDir(fs, target)) return err(`cat: ${paths[0]}: Is a directory`);
      if (!isFile(fs, target)) return err(`cat: ${paths[0]}: No such file or directory`);
      return { state, lines: [] };
    }
    case 'rm': {
      if (!paths.length) return err('rm: missing operand');
      let next = fs;
      for (const p of paths) {
        const target = resolve(fs, p);
        if (target === fs.home)
          return {
            state,
            lines: [
              {
                kind: 'note',
                text: `Removing the whole practice folder is not part of this session, so nothing happened.`,
              },
            ],
          };
        if (isDir(next, target)) {
          if (!flags.includes('r') && !flags.includes('R'))
            return err(`rm: cannot remove '${p}': Is a directory`);
          next = {
            ...next,
            entries: next.entries.filter(e => e !== `${target}/` && !e.startsWith(`${target}/`)),
          };
        } else if (isFile(next, target)) {
          next = { ...next, entries: next.entries.filter(e => e !== target) };
        } else if (!flags.includes('f')) {
          return err(`rm: cannot remove '${p}': No such file or directory`);
        }
      }
      return { state: withFs(state, next), lines: [] };
    }
    case 'cp':
    case 'mv': {
      if (paths.length !== 2) return err(`${verb}: expected a source and a destination`);
      const [from, to] = paths.map(p => resolve(fs, p));
      if (!isFile(fs, from))
        return err(`${verb}: cannot stat '${paths[0]}': No such file or directory`);
      const dest = isDir(fs, to) ? `${to}/${nameOf(from)}` : to;
      const kept = verb === 'mv' ? fs.entries.filter(e => e !== from) : fs.entries;
      const meta = { ...fs.meta };
      if (fs.meta[from]) meta[dest] = fs.meta[from];
      else delete meta[dest];
      if (verb === 'mv') delete meta[from];
      return { state: withFs(state, { ...fs, entries: [...kept, dest], meta }), lines: [] };
    }
  }
  return { state, lines: [{ kind: 'note', text: NOT_IN_SESSION }] };
}

function chmod(
  state: TerminalState,
  args: string[]
): { state: TerminalState; lines: TerminalLine[] } {
  const fs = state.fs!;
  const err = (text: string) => ({ state, lines: [{ kind: 'error' as const, text }] });
  const [spec, ...paths] = args;
  if (!spec || !paths.length)
    return err(spec ? `chmod: missing operand after '${spec}'` : 'chmod: missing operand');
  if (changeMode(DEFAULT_FILE_MODE, spec) === null) return err(`chmod: invalid mode: '${spec}'`);
  const meta = { ...fs.meta };
  for (const p of paths) {
    const target = resolve(fs, p);
    if (!inside(fs, target))
      return {
        state,
        lines: [
          { kind: 'note', text: `${target} is outside the practice folder. ${NOT_IN_SESSION}` },
        ],
      };
    if (!isFile(fs, target) && !isDir(fs, target))
      return err(`chmod: cannot access '${p}': No such file or directory`);
    meta[target] = { ...meta[target], mode: changeMode(modeOf(fs, target), spec)! };
  }
  return { state: withFs(state, { ...fs, meta }), lines: [] };
}
