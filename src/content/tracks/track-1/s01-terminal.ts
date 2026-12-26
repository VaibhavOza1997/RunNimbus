// Session 1: the terminal. Terminal output copied from recorded-output.md (Linux, bash 5.2).
import { ids, type SessionFile } from '@/core/content/types';

const session = ids.session('s01-terminal');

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

export const s01Terminal: SessionFile = {
  file: 'tracks/track-1/s01-terminal.ts',
  session: {
    id: session,
    title: 'Your first commands',
    prerequisites: [],
    conceptIds: ['c-prompt', 'c-command-parts', 'c-navigation', 'c-hidden-files'].map(ids.concept),
    parts: {
      teach: [
        {
          kind: 'text',
          text: 'A terminal is a window where you type commands instead of clicking. When it shows a prompt, often a `$`, it is ready for you. Type a command and press Enter.',
        },
        {
          kind: 'text',
          text: 'Most commands have three parts: the program name, then flags that change how it behaves, then arguments that say what to act on. In `ls -l projects`, `ls` lists files, `-l` asks for the long format, and `projects` is the folder to list.',
        },
        {
          kind: 'text',
          text: 'Three commands help you find your way: `pwd` prints the folder you are in, `ls` lists what is inside it, and `cd` moves you somewhere else. `cd ..` goes up one folder.',
        },
        { kind: 'code', lines: ['pwd', 'ls', 'cd projects', 'cd ..'], copyable: true },
        {
          kind: 'text',
          text: 'Some files are hidden: their names start with a dot, and they usually hold settings. A plain `ls` skips them. `ls -a` shows them, and `ls -la` shows them with details.',
        },
        { kind: 'code', lines: ['ls -la'], copyable: true },
      ],
      practice: ids.terminal('t-s01'),
      consequence: [
        {
          kind: 'text',
          text: 'Maya opened a terminal, typed `ls`, and saw an empty list. She thought her project was gone. It was not: the terminal had started in a different folder. One `pwd` would have told her where she was, and `cd` would have taken her back.',
        },
        {
          kind: 'text',
          text: 'Hidden files can surprise you too. A project folder can hold a hidden settings file with a password in it. If you only ever use `ls`, you never see it, and you might share the folder without knowing it is there.',
        },
      ],
    },
    challengeIds: [ids.challenge('ch-s01-list-all')],
  },
  challenges: [
    {
      id: ids.challenge('ch-s01-list-all'),
      sessionId: session,
      kind: 'correct',
      testsConceptIds: ['c-hidden-files', 'c-command-parts'].map(ids.concept),
      aiSuggestion: { lines: ['# Show everything in this folder, hidden files too', 'ls -la'] },
      corrected: { lines: ['ls -la'], copyable: true },
      cloudy: {
        onCorrect: 'Right: `-l` adds details and `-a` includes hidden files, and `ls` only reads.',
        onWrong:
          'Look again: this command only lists files. `-l` adds details and `-a` shows hidden ones. Nothing here changes anything.',
        onAccept:
          'Good call. `ls -la` only reads the folder, so it is safe, and it shows the hidden files you asked for.',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('t-s01'),
    sessionId: session,
    start: {
      cwd: '/home/student',
      files: [
        '/home/student/notes.txt',
        '/home/student/hello.sh',
        '/home/student/.bashrc-demo',
        '/home/student/projects/',
      ],
    },
    commands: [
      { pattern: 'ls -la', output: LS_LA },
      { pattern: 'ls -al', output: LS_LA },
      { pattern: 'ls -l', output: LS_L },
      { pattern: 'echo hello', output: 'hello' },
    ],
  },
};
