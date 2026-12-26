import { ids, type TerminalScript } from '@/core/content/types';

import { createTerminal, run, type TerminalState } from './terminal';

const linuxScript: TerminalScript = {
  id: ids.terminal('t-files'),
  sessionId: ids.session('s02-files'),
  start: { cwd: '/home/student', files: ['/home/student/notes.txt', '/home/student/.hidden'] },
  commands: [{ pattern: 'whoami', output: 'student' }],
};

const dockerScript: TerminalScript = {
  id: ids.terminal('t-docker'),
  sessionId: ids.session('s08-run-tags'),
  commands: [
    {
      pattern: 'docker ps',
      output: 'CONTAINER ID   IMAGE   COMMAND   CREATED   STATUS   PORTS   NAMES',
    },
    { pattern: 'docker run -d -p 127.0.0.1:8080:80 nginx:1.27', output: '3f1c2a9b7d4e' },
  ],
};

function runAll(state: TerminalState, inputs: string[]) {
  let current = state;
  let last = run(current, '');
  for (const input of inputs) {
    last = run(current, input);
    current = last.state;
  }
  return last;
}

const texts = (result: ReturnType<typeof run>) => result.lines.map(l => l.text).join('\n');

describe('practice terminal', () => {
  it('changes folders: mkdir app, cd app, pwd', () => {
    const result = runAll(createTerminal(linuxScript), ['mkdir app', 'cd app', 'pwd']);
    expect(result.lines.at(-1)).toEqual({ kind: 'output', text: '/home/student/app' });
  });

  it('lists files, hiding dotfiles unless -a', () => {
    const t = createTerminal(linuxScript);
    expect(texts(run(t, 'ls'))).toContain('notes.txt');
    expect(texts(run(t, 'ls'))).not.toContain('.hidden');
    expect(texts(run(t, 'ls -a'))).toContain('.hidden');
  });

  it('answers a typo with command not found and no success output', () => {
    const result = run(createTerminal(dockerScript), 'dcoker ps');
    expect(result.lines[1]).toEqual({ kind: 'error', text: 'dcoker: command not found' });
    expect(texts(result)).not.toContain('CONTAINER ID');
  });

  it('shows canned output for an expected command, matched by the matcher', () => {
    const t = createTerminal(dockerScript);
    expect(texts(run(t, 'docker ps'))).toContain('CONTAINER ID');
    expect(texts(run(t, 'docker run -p 127.0.0.1:8080:80 --detach nginx:1.27'))).toContain(
      '3f1c2a9b7d4e'
    );
  });

  it('lists the commands this session knows on help', () => {
    const result = run(createTerminal(dockerScript), 'help');
    expect(texts(result)).toContain('docker ps');
    expect(texts(result)).toContain('nothing really runs');
  });

  it('refuses rm -rf / with a friendly message and no effect', () => {
    const t = createTerminal(linuxScript);
    const result = run(t, 'rm -rf /');
    expect(result.lines[1].kind).toBe('note');
    expect(texts(result)).toContain('not part of this session');
    expect(result.state.fs!.entries).toEqual(t.fs!.entries);
  });

  it('refuses removing the whole practice folder', () => {
    const t = createTerminal(linuxScript);
    expect(run(t, 'rm -rf ~').state.fs!.entries).toEqual(t.fs!.entries);
  });

  it('removes files and needs -r for folders', () => {
    const t = runAll(createTerminal(linuxScript), ['mkdir app']).state;
    expect(texts(run(t, 'rm app'))).toContain('Is a directory');
    expect(run(t, 'rm -r app').state.fs!.entries).not.toContain('/home/student/app/');
    expect(run(t, 'rm notes.txt').state.fs!.entries).not.toContain('/home/student/notes.txt');
  });

  it('copies and moves files', () => {
    const t = runAll(createTerminal(linuxScript), ['mkdir backup']).state;
    expect(run(t, 'cp notes.txt backup').state.fs!.entries).toContain(
      '/home/student/backup/notes.txt'
    );
    const moved = run(t, 'mv notes.txt todo.txt').state.fs!.entries;
    expect(moved).toContain('/home/student/todo.txt');
    expect(moved).not.toContain('/home/student/notes.txt');
  });

  it('answers empty input and clear', () => {
    const t = createTerminal(dockerScript);
    expect(run(t, '   ').lines[1].kind).toBe('note');
    expect(run(t, 'clear')).toMatchObject({ clear: true, lines: [] });
  });

  it('does not pretend an unexpected real command worked', () => {
    const result = run(createTerminal(dockerScript), 'docker rm -f web');
    expect(texts(result)).toContain('not part of this session');
  });

  it('starts from the defined state when the session is reopened', () => {
    const changed = runAll(createTerminal(linuxScript), ['mkdir app', 'cd app']).state;
    expect(changed.fs!.cwd).toBe('/home/student/app');
    const reopened = createTerminal(linuxScript);
    expect(reopened.fs!.cwd).toBe('/home/student');
    expect(reopened.fs!.entries).not.toContain('/home/student/app/');
  });

  it('shows markup as plain text in the echoed input', () => {
    const result = run(createTerminal(dockerScript), '<script>alert(1)</script>');
    expect(result.lines[0]).toEqual({ kind: 'input', text: '<script>alert(1)</script>' });
  });

  describe('permissions', () => {
    const permScript: TerminalScript = {
      id: ids.terminal('t-perm'),
      sessionId: ids.session('s03-users-permissions'),
      start: {
        cwd: '/home/student',
        files: ['/home/student/hello.sh', '/home/student/notes.txt', '/home/student/projects/'],
        details: {
          '/home/student/hello.sh': { mode: 'rw-r--r--', size: 37, runs: 'Hello from a script' },
          '/home/student/notes.txt': { size: 9 },
        },
      },
      commands: [],
    };
    const fresh = () => createTerminal(permScript);

    it('refuses to run a script without x, then runs it after chmod u+x', () => {
      const denied = runAll(fresh(), ['./hello.sh']);
      expect(denied.lines[1]).toEqual({
        kind: 'error',
        text: 'bash: ./hello.sh: Permission denied',
      });
      const ran = runAll(fresh(), ['chmod u+x hello.sh', './hello.sh']);
      expect(ran.lines.at(-1)).toEqual({ kind: 'output', text: 'Hello from a script' });
    });

    it('shows the change in ls -l', () => {
      expect(texts(runAll(fresh(), ['ls -l hello.sh']))).toContain(
        '-rw-r--r-- 1 student student 37 Dec 26 01:05 hello.sh'
      );
      expect(texts(runAll(fresh(), ['chmod u+x hello.sh', 'ls -l hello.sh']))).toContain(
        '-rwxr--r-- 1 student student 37 Dec 26 01:05 hello.sh'
      );
      expect(texts(runAll(fresh(), ['chmod 777 hello.sh', 'ls -l hello.sh']))).toContain(
        '-rwxrwxrwx 1 student student 37'
      );
    });

    it('lists a folder like ls -l and ls -la, with aligned sizes', () => {
      expect(texts(runAll(fresh(), ['ls -l']))).toContain(
        [
          'total 12',
          '-rw-r--r-- 1 student student   37 Dec 26 01:05 hello.sh',
          '-rw-rw-r-- 1 student student    9 Dec 26 01:05 notes.txt',
          'drwxrwxr-x 2 student student 4096 Dec 26 01:05 projects',
        ].join('\n')
      );
      const all = texts(runAll(fresh(), ['ls -la']));
      expect(all).toContain(' .\n');
      expect(all).toContain(' ..\n');
    });

    it('does not run folders, missing files or bare names', () => {
      expect(texts(runAll(fresh(), ['./projects']))).toBe(
        './projects\nbash: ./projects: Is a directory'
      );
      expect(texts(runAll(fresh(), ['./nope.sh']))).toContain('No such file or directory');
      expect(texts(runAll(fresh(), ['hello.sh']))).toContain('hello.sh: command not found');
    });

    it('rejects bad modes and missing files, and a removed file loses its mode', () => {
      expect(texts(runAll(fresh(), ['chmod q+z hello.sh']))).toContain(
        "chmod: invalid mode: 'q+z'"
      );
      expect(texts(runAll(fresh(), ['chmod u+x nope.sh']))).toContain(
        "chmod: cannot access 'nope.sh'"
      );
      const again = runAll(fresh(), [
        'chmod 777 notes.txt',
        'rm notes.txt',
        'touch notes.txt',
        'ls -l notes.txt',
      ]);
      expect(texts(again)).toContain('-rw-rw-r-- 1 student student 0 Dec 26 01:05 notes.txt');
    });
  });
});
