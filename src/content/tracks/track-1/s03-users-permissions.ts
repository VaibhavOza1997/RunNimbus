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
          text: 'Every command runs as a user. `whoami` prints which one. `id` also lists your groups. A group is a named set of users who share access to the same files.',
        },
        { kind: 'code', lines: ['whoami', 'id'], copyable: true },
        {
          kind: 'text',
          text: 'One user is special: `root` can read, change or delete anything on the system. `sudo` runs a single command as root, after asking for your password.',
        },
        {
          kind: 'text',
          text: '`ls -l` shows one line per file. Here is one line, read from the left:',
        },
        {
          kind: 'code',
          lines: ['-rw-r--r-- 1 student student 37 Dec 26 01:05 hello.sh'],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'The first character is the type: `-` for a file, `d` for a folder. Then come three sets of three letters: what the owner may do, what the group may do, and what everyone else may do.',
        },
        {
          kind: 'text',
          text: '`r` is read, `w` is write (change) and `x` is run. A `-` means "not allowed". After the number 1 come the owner, `student`, and the group, also `student`. So only the owner may change hello.sh, and nobody may run it.',
        },
        {
          kind: 'text',
          text: '`chmod` changes permissions. Say who: `u` (you, the owner), `g` (the group), `o` (others) or `a` (all). Then `+` to add or `-` to remove, then the letters. `chmod u+x` adds run for you only.',
        },
        {
          kind: 'text',
          text: 'You will also see numbers, like `chmod 777`. That means everyone may read, change and run the file. Asking for only what you need, like `u+x`, is called least privilege.',
        },
        {
          kind: 'text',
          text: 'A script is a text file of commands that run one after another. A new script usually has no `x` yet, so it cannot run. To run a file in the folder you are in, put `./` before its name: `./` means "here".',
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
    challengeIds: [
      ids.challenge('ch-s03-chmod-777'),
      ids.challenge('ch-s03-deploy-ux'),
      ids.challenge('ch-s03-sudo-mkdir'),
    ],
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
        {
          id: 'run-only',
          text: 'Other users could run the script, but they still could not change it',
          isRight: false,
          feedback:
            'Many people think 777 only shares running. But each 7 includes `w`, so every user may change the script too.',
        },
        {
          id: 'nothing',
          text: 'Nothing: 777 is the normal setting for every script you write',
          isRight: false,
          feedback:
            'You see 777 a lot in online answers, so it looks normal. It gives everyone write access. A script only needs `x` for you.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 2,
        options: [
          { id: 'ux', text: 'chmod u+x hello.sh', isRight: true },
          {
            id: 'a-rwx',
            text: 'chmod a+rwx hello.sh',
            isRight: false,
            feedback:
              'Letters look safer than numbers, but `a+rwx` gives all users read, write and run. That is 777 written another way.',
          },
          {
            id: 'o-w',
            text: 'chmod o+w hello.sh',
            isRight: false,
            feedback:
              '`w` is write, not run. This lets other users change the script, and it still cannot run.',
          },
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
      id: ids.challenge('ch-s03-deploy-ux'),
      sessionId: session,
      kind: 'correct',
      testsConceptIds: ['c-file-permissions', 'c-least-privilege'].map(ids.concept),
      aiSuggestion: {
        lines: ['# Let me run my new deploy.sh script', 'chmod u+x deploy.sh', './deploy.sh'],
      },
      corrected: { lines: ['chmod u+x deploy.sh', './deploy.sh'], copyable: true },
      safeChoices: [
        {
          id: 'owner-run',
          text: 'Only you, the owner, get run permission, then your own script runs',
          isRight: true,
        },
        {
          id: 'no-sudo',
          text: 'It has no `sudo`, so it is not able to change anything',
          isRight: false,
          feedback:
            'Commands without `sudo` can still change your own files. `chmod` does change this one. It is safe because `u+x` is so small.',
        },
        {
          id: 'all-run',
          text: '`u+x` lets every user run it, and running a script is harmless',
          isRight: false,
          feedback:
            '`u` is the user who owns the file: just you. Every user would be `a`. And running a script is not always harmless.',
        },
      ],
      cloudy: {
        onCorrect: 'Right: `u+x` adds only run permission, only for you. That is least privilege.',
        onWrong:
          'Look at who `u` is and what `x` adds. Does anyone else get anything from this line?',
        onAccept:
          'Good: `chmod u+x` gives only you permission to run it, which is all the script needs.',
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
          text: 'It runs as root, so root owns the folder and you cannot add files',
          isRight: true,
        },
        {
          id: 'password',
          text: 'It will show the password you type to anyone looking at your screen',
          isRight: false,
          feedback:
            '`sudo` does ask for your password, which can feel risky. But it never shows the password itself while you type.',
        },
        {
          id: 'own-home',
          text: 'No real risk: `sudo` is fine because it is your own home folder',
          isRight: false,
          feedback:
            'It feels safe because the folder is yours. But `sudo` runs as root, so the new folder belongs to root, not you.',
        },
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
      { pattern: './hello.sh', output: 'Hello from a script' },
    ],
  },
};
