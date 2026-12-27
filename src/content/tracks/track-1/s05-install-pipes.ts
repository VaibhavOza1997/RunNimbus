// Session 5: pipes, errors and installing safely. Output copied from the s05 recording (Linux, bash 5.2).
import { ids, type SessionFile } from '@/core/content/types';

const session = ids.session('s05-install-pipes');

export const s05InstallPipes: SessionFile = {
  file: 'tracks/track-1/s05-install-pipes.ts',
  session: {
    id: session,
    title: 'Pipes, errors and installing safely',
    prerequisites: [ids.session('s04-env-history')],
    conceptIds: ['c-pipes', 'c-exit-codes-errors', 'c-package-managers'].map(ids.concept),
    parts: {
      teach: [
        {
          kind: 'text',
          text: 'A pipe, written `|`, sends the output of one command into the next command. `grep WORD` keeps only the lines that contain WORD. Below, lines starting with `$` are what you type. The other lines are what the terminal prints.',
        },
        {
          kind: 'code',
          lines: ['$ cat app.log | grep ERROR', 'ERROR disk full', 'ERROR no token'],
          copyable: false,
        },
        {
          kind: 'text',
          text: '`grep` can also read a file by itself: `grep ERROR app.log` prints the same two lines. Add `-c` to count the matching lines instead, and it prints `2`. Pipes work with any command, like `ls | grep fruit`.',
        },
        {
          kind: 'code',
          lines: ['ls | grep fruit', 'grep ERROR app.log', 'grep -c ERROR app.log'],
          copyable: true,
        },
        {
          kind: 'text',
          text: 'Every command ends with an exit code, a number that says how it went. `0` means it worked, and any other number means it failed. The special variable `$?` holds the exit code of the last command. A `;` runs two commands one after the other.',
        },
        {
          kind: 'code',
          lines: ['$ cat nope.txt', 'cat: nope.txt: No such file or directory', '$ echo $?', '1'],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'A quiet screen is not always success. `grep pear fruit.txt` prints nothing when no line matches, and its exit code is `1`. The `&&` from session 4 checks this code: the second command runs only after a `0`.',
        },
        {
          kind: 'text',
          text: 'Error messages are short, but they are not noise. Read them from the left: which program, about what, and what went wrong. `No such file or directory` means nothing has that name here. Check the spelling, then `pwd` and `ls`.',
        },
        {
          kind: 'text',
          text: '`Permission denied` means the permissions do not allow it. A new script has no `x`, so `./hi.sh` fails with exit code 126. Check with `ls -l` and add only what is missing, like `chmod u+x`. `sudo` would only hide the real problem.',
        },
        {
          kind: 'text',
          text: '`command not found` means no program has that name, and the exit code is 127. Often it is a typo, like `pyhton3`. Or the program is not installed. `command -v python3` prints where a program lives, here `/usr/bin/python3`, or nothing if it is missing.',
        },
        {
          kind: 'text',
          text: 'To install a program, use a package manager. That is a tool that downloads programs from a checked list and keeps them updated. On Ubuntu it is `apt`. It installs for every user, so it needs `sudo`. That is a fair use of root. `apt update` refreshes the list first.',
        },
        {
          kind: 'code',
          lines: ['sudo apt update', 'sudo apt install python3-venv'],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'On macOS, most people install Homebrew and type `brew install`, with no `sudo`. Python libraries come from pip. Leo wants weather.py to fetch real weather one day, using the `requests` library. Recent Ubuntu versions stop pip from changing the system Python, so he makes a venv.',
        },
        {
          kind: 'text',
          text: 'A venv is a private folder of libraries for one project. `python3 -m venv .venv` makes one, which needs the `python3-venv` package on Ubuntu. The name starts with a dot, so `ls` hides it. Then the pip inside the venv installs into it.',
        },
        {
          kind: 'code',
          lines: [
            'cd ~/projects/weather',
            'python3 -m venv .venv',
            '.venv/bin/pip install requests',
          ],
          copyable: true,
        },
        {
          kind: 'text',
          text: '`curl` downloads from a web address and prints it. Some sites tell you to run `curl https://... | sh`. The pipe hands the download straight to the shell, which runs it at once, unseen. If that site was hacked, the code runs as you.',
        },
        {
          kind: 'code',
          lines: ['curl https://get.example.com/install.sh | sh'],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'A site that looks official can still be hacked. So install through a package manager or pip when you can. If a script is the only way, save it to a file with `>`, read it, and only then decide.',
        },
      ],
      practice: ids.terminal('t-s05'),
      consequence: [
        {
          kind: 'text',
          text: 'Amara wanted a tool for her game mods. Its page said: paste `curl https://... | sh`. She saved the script to a file with `>` and opened it first.',
        },
        {
          kind: 'text',
          text: 'Most of it looked normal. Near the end, it downloaded a second script from a different site and added it to her shell startup file. That would run every time she opened a terminal. She deleted the file and installed the tool with `apt` instead. Reading it took two minutes.',
        },
      ],
    },
    challengeIds: [
      ids.challenge('ch-s05-curl-sh'),
      ids.challenge('ch-s05-apt-venv'),
      ids.challenge('ch-s05-script-no-x'),
    ],
  },
  challenges: [
    {
      id: ids.challenge('ch-s05-curl-sh'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-pipes', 'c-package-managers'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Install the requests library for weather.py. Safe: it is the official site.',
          'cd ~/projects/weather',
          'curl https://get-requests.example.com/install.sh | sh',
        ],
        mistakeId: ids.mistake('m-curl-pipe-sh'),
      },
      riskChoices: [
        {
          id: 'unseen',
          text: 'The pipe runs the script at once, before anyone reads it',
          isRight: true,
        },
        {
          id: 'official',
          text: 'Nothing: a script from an official-looking site is safe to run',
          isRight: false,
          feedback:
            'The comment says it is official, and the address looks real. But sites get hacked, and the pipe runs whatever arrives without showing you.',
        },
        {
          id: 'no-sudo',
          text: 'Nothing serious: there is no `sudo`, so it cannot touch your files',
          isRight: false,
          feedback:
            'Without `sudo` it cannot change system files, true. But it runs as you, so it can read, change or delete all of your own files.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 3,
        options: [
          {
            id: 'save-run',
            text: 'curl https://get-requests.example.com/install.sh > install.sh && sh install.sh',
            isRight: false,
            feedback:
              'Saving first sounds careful. But `&&` runs it straight away, so nobody reads it. Saving only helps if you read before running.',
          },
          {
            id: 'venv',
            text: 'python3 -m venv .venv && .venv/bin/pip install requests',
            isRight: true,
          },
          {
            id: 'sudo-sh',
            text: 'curl https://get-requests.example.com/install.sh | sudo sh',
            isRight: false,
            feedback:
              'Some guides add `sudo` to stop errors. That makes it worse: the unseen script now runs as root and can change anything.',
          },
        ],
      },
      corrected: {
        lines: ['cd ~/projects/weather', 'python3 -m venv .venv', '.venv/bin/pip install requests'],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Yes: pip in a venv installs the library from the Python package index, and nothing unseen runs in your shell.',
        onWrong:
          'Look at what the pipe on the last line sends the download into. When would you get to read it?',
      },
    },
    {
      id: ids.challenge('ch-s05-apt-venv'),
      sessionId: session,
      kind: 'correct',
      testsConceptIds: [ids.concept('c-package-managers')],
      aiSuggestion: {
        lines: [
          "# Install Python's venv tool from Ubuntu's own packages. Safe: it uses apt.",
          'sudo apt update',
          'sudo apt install python3-venv',
        ],
      },
      corrected: { lines: ['sudo apt update', 'sudo apt install python3-venv'], copyable: true },
      safeChoices: [
        {
          id: 'always',
          text: '`sudo` is always safe, as long as you type your own password',
          isRight: false,
          feedback:
            'Typing your password feels like a safety check. But it only proves who you are. Root can still break anything if the command is wrong.',
        },
        {
          id: 'apt',
          text: 'apt installs a checked package for every user, which needs root',
          isRight: true,
        },
        {
          id: 'home-only',
          text: 'apt only installs into your home folder, so nothing else changes',
          isRight: false,
          feedback:
            'It sounds like a small install. But apt installs for every user on the computer. That is exactly why it needs `sudo`.',
        },
      ],
      cloudy: {
        onCorrect:
          'Right: installing system software is a fair use of `sudo`, and apt only installs packages from its checked list.',
        onWrong:
          'This one is fine. Think about where apt gets packages from, and why installing for every user needs root.',
        onAccept:
          'Good: `sudo apt install` is scary-looking but correct. A package manager is the safe way to install a program.',
      },
    },
    {
      id: ids.challenge('ch-s05-script-no-x'),
      sessionId: session,
      kind: 'broken',
      testsConceptIds: [ids.concept('c-exit-codes-errors')],
      aiSuggestion: {
        lines: [
          '# Make a tiny test script and run it. Safe: it only prints hi.',
          'echo "echo hi" > hi.sh',
          './hi.sh',
        ],
        mistakeId: ids.mistake('m-script-no-x'),
      },
      riskChoices: [
        {
          id: 'denied',
          text: 'It stops with `Permission denied`, because the new file has no `x`',
          isRight: true,
        },
        {
          id: 'not-found',
          text: 'It stops with `command not found`, because `echo` cannot make files',
          isRight: false,
          feedback:
            '`echo` only prints, so that is a fair guess. But `>` sends what it prints into hi.sh, so the file is made. The error comes from line 3.',
        },
        {
          id: 'runs',
          text: 'Nothing goes wrong: any file you have just made can run',
          isRight: false,
          feedback:
            'You made the file, so it feels like yours to run. But a new file gets no `x`. `ls -l hi.sh` would show `rw-` for you.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 3,
        options: [
          { id: 'ux', text: 'chmod u+x hi.sh && ./hi.sh', isRight: true },
          {
            id: 'sudo',
            text: 'sudo ./hi.sh',
            isRight: false,
            feedback:
              'An error often feels like "not enough power". But even root cannot run a file with no `x` at all, and the error says what is missing.',
          },
          {
            id: '777',
            text: 'chmod 777 hi.sh && ./hi.sh',
            isRight: false,
            feedback:
              'It would run. But 777 also lets every user change the script. Only `x` for you is missing.',
          },
        ],
      },
      corrected: {
        lines: ['echo "echo hi" > hi.sh', 'chmod u+x hi.sh', './hi.sh'],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Exactly: the error named the problem. `chmod u+x` adds only the missing run permission, for you only.',
        onWrong:
          'Picture the new file in `ls -l`. What does line 3 need that a brand-new file does not have?',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('t-s05'),
    sessionId: session,
    start: {
      cwd: '/home/student',
      files: [
        '/home/student/app.log',
        '/home/student/fruit.txt',
        '/home/student/hi.sh',
        '/home/student/projects/weather/weather.py',
      ],
      details: { '/home/student/hi.sh': { mode: 'rw-rw-r--', runs: 'hi' } },
    },
    // cat, ls, cd, chmod and ./hi.sh are built in. The built-in cat prints nothing for files,
    // so the pipes and grep lines are scripted with their recorded output. $? and ; are built in.
    commands: [
      { pattern: 'ls | grep fruit', output: 'fruit.txt' },
      { pattern: 'cat fruit.txt', output: 'apple\nbanana\ncherry' },
      { pattern: 'cat app.log', output: 'ERROR disk full\nok\nERROR no token' },
      { pattern: 'cat app.log | grep ERROR', output: 'ERROR disk full\nERROR no token' },
      { pattern: 'grep ERROR app.log', output: 'ERROR disk full\nERROR no token' },
      { pattern: 'grep -c ERROR app.log', output: '2' },
      { pattern: 'grep pear fruit.txt', output: '', exit: 1 },
      { pattern: 'command -v python3', output: '/usr/bin/python3' },
    ],
  },
};
