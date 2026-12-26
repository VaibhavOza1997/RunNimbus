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
}

export interface RunResult {
  state: TerminalState;
  lines: TerminalLine[];
  /** True when the screen should be cleared (`clear`). */
  clear: boolean;
}

const STATEFUL = ['cd', 'mkdir', 'rm', 'cp', 'mv', 'touch', 'chmod'];
const READ_ONLY = ['ls', 'pwd', 'cat'];
const NOT_IN_SESSION =
  'That command is not part of this session, so nothing happened. Type help to see what this session knows.';

export function createTerminal(script: TerminalScript): TerminalState {
  if (!script.start) return { script, fs: null };
  const { cwd, files, details = {} } = script.start;
  return {
    script,
    fs: { home: cwd, cwd, entries: normaliseEntries([`${cwd}/`, ...files]), meta: { ...details } },
  };
}

export function run(state: TerminalState, rawInput: string): RunResult {
  const input = rawInput.trim();
  const echo: TerminalLine = { kind: 'input', text: rawInput };
  const done = (lines: TerminalLine[], next: TerminalState = state, clear = false): RunResult => ({
    state: next,
    lines: clear ? [] : [echo, ...lines],
    clear,
  });

  if (input === '')
    return done([
      { kind: 'note', text: 'Type a command, or help to see what this session knows.' },
    ]);
  if (input === 'clear') return done([], state, true);
  if (input === 'help') return done(helpLines(state));

  const canned = state.script.commands.find(
    c => match(input, { accepted: [c.pattern], nearMisses: [] }).result === 'pass'
  );
  if (canned) {
    const next = canned.effect && state.fs ? applyEffect(state, canned.effect) : state;
    return done(canned.output === '' ? [] : [{ kind: 'output', text: canned.output }], next);
  }

  const { tokens } = tokenize(input);
  const verb = tokens[0];
  if (state.fs && /^(\.{1,2}\/|\/|~\/)/.test(verb)) return done(runFile(state.fs, verb));
  if (state.fs && (STATEFUL.includes(verb) || READ_ONLY.includes(verb))) {
    const result = runBuiltin(state, tokens);
    return done(result.lines, result.state);
  }
  if (isKnownProgram(verb)) return done([{ kind: 'note', text: NOT_IN_SESSION }]);
  return done([
    { kind: 'error', text: `${verb}: command not found` },
    { kind: 'note', text: 'Check the spelling, or type help.' },
  ]);
}

function helpLines(state: TerminalState): TerminalLine[] {
  const known = state.script.commands.map(c => c.pattern);
  if (state.fs) {
    known.push(...READ_ONLY, ...STATEFUL);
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

/** `./hello.sh`: runs only a file whose owner has x, as bash would. */
function runFile(fs: Fs, command: string): TerminalLine[] {
  const target = resolve(fs, command);
  if (!inside(fs, target))
    return [{ kind: 'note', text: `${target} is outside the practice folder. ${NOT_IN_SESSION}` }];
  if (isDir(fs, target)) return [{ kind: 'error', text: `bash: ${command}: Is a directory` }];
  if (!isFile(fs, target))
    return [{ kind: 'error', text: `bash: ${command}: No such file or directory` }];
  if (modeOf(fs, target)[2] !== 'x')
    return [
      { kind: 'error', text: `bash: ${command}: Permission denied` },
      { kind: 'note', text: `${nameOf(target)} has no x (run) permission yet. ls -l shows it.` },
    ];
  const output = fs.meta[target]?.runs ?? '';
  return output === '' ? [] : [{ kind: 'output', text: output }];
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
