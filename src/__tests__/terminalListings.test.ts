// Session 1's practice terminal must print real-looking listings, line for line as Ubuntu would.
import { s01Terminal } from '@/content/tracks/track-1/s01-terminal';
import { createTerminal, run } from '@/core/terminal/terminal';

const LS_LA = [
  'total 24',
  'drwxrwxr-x 3 student student 4096 Dec 26 01:05 .',
  'drwxrwxr-x 3 student student 4096 Dec 26 01:05 ..',
  '-rw-rw-r-- 1 student student   12 Dec 26 01:05 .bashrc-demo',
  '-rw-r--r-- 1 student student   37 Dec 26 01:05 hello.sh',
  '-rw-rw-r-- 1 student student    9 Dec 26 01:05 notes.txt',
  'drwxrwxr-x 2 student student 4096 Dec 26 01:05 projects',
].join('\n');

const LS_L = [
  'total 12',
  '-rw-r--r-- 1 student student   37 Dec 26 01:05 hello.sh',
  '-rw-rw-r-- 1 student student    9 Dec 26 01:05 notes.txt',
  'drwxrwxr-x 2 student student 4096 Dec 26 01:05 projects',
].join('\n');

const output = (input: string) =>
  run(createTerminal(s01Terminal.terminalScript), input)
    .lines.slice(1)
    .map(l => l.text)
    .join('\n');

describe('session 1 practice terminal listings', () => {
  it.each([
    ['ls -la', LS_LA],
    ['ls -al', LS_LA],
    ['ls -a -l', LS_LA],
    ['ls -l', LS_L],
  ])('%s', (input, expected) => expect(output(input)).toBe(expected));

  it('ls -a and ls -A show the hidden file; ls does not', () => {
    expect(output('ls -a')).toBe('.  ..  .bashrc-demo  hello.sh  notes.txt  projects');
    expect(output('ls -A')).toBe('.bashrc-demo  hello.sh  notes.txt  projects');
    expect(output('ls')).toBe('hello.sh  notes.txt  projects');
  });
});
