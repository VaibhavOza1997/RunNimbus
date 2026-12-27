// Deny-list check for commands a student is invited to copy. See design.md "Content schema".
// Rules a pattern cannot decide are left to the human content review (tasks 9.4, 9.8).
import { commandKey, flagTable } from '@/content/flags';
import { tokenize } from '@/core/matcher/tokenize';

const SECRET_NAME = /(PASSWORD|SECRET|TOKEN|KEY)/i;

/** Problems with one copyable command line; empty when it is safe. */
export function commandProblems(line: string): string[] {
  const problems: string[] = [];
  const { tokens } = tokenize(line);
  if (tokens.length === 0) return problems;

  // Installing system software is the one fair use of sudo a learner copies (D46):
  // `sudo apt update` and `sudo apt install <packages>`, with nothing else on the line.
  const aptOnly =
    tokens[0] === 'sudo' &&
    tokens[1] === 'apt' &&
    (tokens.length === 3 ? tokens[2] === 'update' : tokens[2] === 'install' && tokens.length > 3) &&
    tokens.filter(t => t === 'sudo').length === 1 &&
    !/[;&|`$<>]/.test(line);
  if (tokens.includes('sudo') && !aptOnly) problems.push('uses sudo');
  if (tokens.includes('--privileged')) problems.push('uses --privileged');
  if (/\b(curl|wget)\b[^|]*\|\s*(sudo\s+)?(sh|bash)\b/.test(line))
    problems.push('pipes a download into a shell');

  for (const token of tokens) {
    const assignment = /^([A-Za-z_][A-Za-z0-9_]*)=(.+)$/.exec(token);
    if (
      assignment &&
      SECRET_NAME.test(assignment[1]) &&
      !assignment[1].endsWith('_FILE') &&
      !assignment[2].startsWith('$')
    ) {
      problems.push(
        `puts a literal secret in ${assignment[1]}; read it from a file or variable instead`
      );
    }
  }

  const key = commandKey(tokens);
  if (key === 'docker run' || key === 'docker pull') {
    const flags = flagTable[key];
    let image: string | null = null;
    for (let i = 2; i < tokens.length; i++) {
      const raw = tokens[i];
      if (!raw.startsWith('-')) {
        image = raw;
        break;
      }
      const [name, inlineValue] = raw.split('=', 2);
      const flag = flags.aliases[name] ?? name;
      const value = inlineValue ?? (flags.value.includes(flag) ? tokens[++i] : undefined);
      if (flag === '--publish' && value !== undefined && !value.startsWith('127.0.0.1:')) {
        problems.push(`publishes port ${value} on all interfaces; use 127.0.0.1:${value}`);
      }
      if (flag === '--user' && value !== undefined && /^(0|root)(:|$)/.test(value)) {
        problems.push('runs as root');
      }
    }
    if (image !== null) problems.push(...imageProblems(image));
  }
  return problems;
}

/** An image reference must carry a pinned tag that is not `latest` (or a digest). */
export function imageProblems(image: string): string[] {
  if (image.includes('@sha256:')) return [];
  const lastSegment = image.split('/').pop() ?? image;
  if (!lastSegment.includes(':')) return [`image ${image} has no tag; pin a version`];
  if (lastSegment.endsWith(':latest')) return [`image ${image} uses :latest; pin a version`];
  return [];
}

/** Problems with a copyable Dockerfile: pinned FROM, no sudo or curl-to-shell, a non-root USER. */
export function dockerfileProblems(lines: string[]): string[] {
  const problems: string[] = [];
  let lastUser: string | null = null;
  for (const raw of lines) {
    const line = raw.trim();
    const from = /^FROM\s+(\S+)/i.exec(line);
    if (from) problems.push(...imageProblems(from[1]));
    const user = /^USER\s+(\S+)/i.exec(line);
    if (user) lastUser = user[1];
    if (/^RUN\s/i.test(line)) {
      problems.push(...commandProblems(line.slice(4)).filter(p => !p.startsWith('image')));
    }
  }
  if (lastUser === null) problems.push('has no USER line; switch to a non-root user');
  else if (/^(0|root)(:|$)/.test(lastUser)) problems.push('ends as USER root');
  return problems;
}

export function isDockerfile(lines: string[]): boolean {
  return lines.some(line => /^FROM\s/i.test(line.trim()));
}

/** Problems with a copyable block of lines, as a Dockerfile or as commands. */
export function copyableProblems(lines: string[]): string[] {
  if (isDockerfile(lines)) return dockerfileProblems(lines);
  return lines.flatMap(commandProblems);
}
