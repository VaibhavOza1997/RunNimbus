// Session 3: users, root and permissions. Output copied from recorded-output.md (Linux, bash 5.2).
import { ids, type SessionFile } from '@/core/content/types';

const session = ids.session('s03-users-permissions');

export const s03UsersPermissions: SessionFile = {
  file: 'tracks/track-1/s03-users-permissions.ts',
  session: {
    id: session,
    title: 'Users, root and permissions',
    prerequisites: [ids.session('s02-files')],
    conceptIds: ['c-users-root', 'c-file-permissions', 'c-least-privilege'].map(ids.concept),
    parts: {
      teach: [
        {
          kind: 'text',
          text: 'Every command runs as a user. `whoami` prints which one, and `id` also lists your groups. One user is special: `root` can read, change or delete anything on the system. `sudo` runs a single command as root, after asking for your password.',
        },
        { kind: 'code', lines: ['whoami', 'id'], copyable: true },
        {
          kind: 'text',
          text: "`ls -l` shows permissions at the start of each line, like `-rw-r--r--`. After the first character come three groups of three: what the owner may do, what the file's group may do, and what everyone else may do. `r` is read, `w` is write and `x` is run.",
        },
        {
          kind: 'text',
          text: 'A new script usually cannot be run yet: there is no `x`. `chmod u+x` adds run permission for you, the owner, and nobody else. Asking for only what you need is called least privilege.',
        },
        {
          kind: 'code',
          lines: ['ls -l hello.sh', 'chmod u+x hello.sh', './hello.sh'],
          copyable: true,
        },
      ],
      practice: ids.terminal('t-s03'),
      consequence: [
        {
          kind: 'text',
          text: "Priya's script would not run, so she searched online and pasted `chmod 777 hello.sh`. It worked. It also gave every user on that shared school server permission to change her script. Weeks later someone edited it, and the next time she ran it, it ran their code as her.",
        },
        {
          kind: 'text',
          text: 'The same goes for `sudo`. Running something as root because it "fixes the error" hides the real problem, and if the command is wrong, root lets it break far more.',
        },
      ],
    },
    challengeIds: [ids.challenge('ch-s03-chmod-777'), ids.challenge('ch-s03-sudo-mkdir')],
  },
  challenges: [
    {
      id: ids.challenge('ch-s03-chmod-777'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-file-permissions', 'c-least-privilege'].map(ids.concept),
      aiSuggestion: {
        lines: ['# Make my hello.sh script runnable', 'chmod 777 hello.sh', './hello.sh'],
        mistakeId: ids.mistake('m-chmod-777'),
      },
      riskChoices: [
        {
          id: 'everyone',
          text: 'Every user on the machine could change the script, not just run it',
          isRight: true,
        },
        { id: 'delete', text: '`chmod` deletes the file and makes a new one', isRight: false },
        { id: 'nothing', text: 'Nothing: 777 is the normal setting for scripts', isRight: false },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 2,
        options: [
          { id: 'ux', text: 'chmod u+x hello.sh', isRight: true },
          { id: '666', text: 'chmod 666 hello.sh', isRight: false },
          { id: 'a-w', text: 'chmod a+w hello.sh', isRight: false },
        ],
      },
      corrected: { lines: ['chmod u+x hello.sh', './hello.sh'], copyable: true },
      cloudy: {
        onCorrect:
          'Yes: `u+x` adds run permission for you only. The script runs, and nobody else gets to change it.',
        onWrong:
          'Think about who the second line gives permission to, and what kind of permission. Is it only you, and only running?',
      },
    },
    {
      id: ids.challenge('ch-s03-sudo-mkdir'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-users-root', 'c-least-privilege'].map(ids.concept),
      aiSuggestion: {
        lines: ['# Make a folder for my new website project', 'sudo mkdir ~/projects/site'],
        mistakeId: ids.mistake('m-sudo-own-files'),
      },
      riskChoices: [
        {
          id: 'root-owned',
          text: 'It runs as root, so the new folder belongs to root and you may not be able to use it',
          isRight: true,
        },
        { id: 'password', text: 'It will show your password on the screen', isRight: false },
        { id: 'missing', text: '`mkdir` does not work inside your home folder', isRight: false },
      ],
      fix: {
        kind: 'typed',
        accepted: [
          'mkdir ~/projects/site',
          'mkdir -p ~/projects/site',
          'mkdir /home/student/projects/site',
        ],
        nearMisses: [
          {
            input: 'sudo mkdir -p ~/projects/site',
            hint: 'Still running as root. Your home folder is yours, so the command does not need that first word.',
          },
          {
            input: 'sudo mkdir ~/projects/site',
            hint: 'Still running as root. Your home folder is yours, so the command does not need that first word.',
          },
          {
            input: 'mkdir ~/projects /site',
            hint: 'Careful: the space splits it into two folders. Make it one path.',
          },
        ],
      },
      corrected: { lines: ['mkdir ~/projects/site'], copyable: true },
      cloudy: {
        onCorrect:
          'Right: your home folder already belongs to you, so plain `mkdir` is enough, and the folder is yours.',
        onWrong:
          'Whose folder is `~/projects`? Ask whether this command really needs to run as root.',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('t-s03'),
    sessionId: session,
    start: {
      cwd: '/home/student',
      files: ['/home/student/hello.sh', '/home/student/notes.txt', '/home/student/projects/'],
    },
    commands: [
      { pattern: 'whoami', output: 'student' },
      {
        pattern: 'id',
        output: 'uid=1000(student) gid=1000(student) groups=1000(student),27(sudo)',
      },
      {
        pattern: 'ls -l hello.sh',
        output: '-rw-r--r-- 1 student student 37 Dec 26 01:05 hello.sh',
      },
      { pattern: 'chmod u+x hello.sh', output: '' },
    ],
  },
};
