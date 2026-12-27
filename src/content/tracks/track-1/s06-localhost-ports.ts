// Session 6: processes, localhost and ports. Output copied from the s06 recording (Linux, Python 3).
import { ids, type SessionFile } from '@/core/content/types';

const session = ids.session('s06-localhost-ports');

export const s06LocalhostPorts: SessionFile = {
  file: 'tracks/track-1/s06-localhost-ports.ts',
  session: {
    id: session,
    title: 'Processes, localhost and ports',
    prerequisites: [ids.session('s05-install-pipes')],
    conceptIds: ['c-processes', 'c-ports-localhost', 'c-bind-address'].map(ids.concept),
    parts: {
      teach: [
        {
          kind: 'text',
          text: 'A process is one running copy of a program. Each one has a number, its PID, and it runs as a user. `ps aux` lists every process on the computer. Pipe it into `grep` to find one.',
        },
        {
          kind: 'text',
          text: 'Here is one line from `ps aux`, trimmed to three parts. They are the PID, the user who started it, and the command. The user is `student`, so this process is yours.',
        },
        {
          kind: 'code',
          lines: ['$ ps aux | grep http.server', '250736 student      python3 -m http.server 8002'],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'Most commands finish by themselves. A server does not. A server is a process that waits for requests and answers them, until you stop it. Ctrl-C (hold Ctrl, press C) stops the program running in this terminal.',
        },
        {
          kind: 'code',
          lines: [
            '$ python3 weather.py',
            'weather.py listening on 127.0.0.1:8000',
            'weather.py stopped',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'To stop a process from another terminal, find its PID with `ps`, then use `kill PID`, like `kill 250736`. It stops that one process. The program file stays, so you can start it again. You can only kill your own processes, unless you use `sudo`.',
        },
        {
          kind: 'text',
          text: 'A server listens on a port: a numbered door on the computer where requests come in. weather.py uses port 8000. `localhost` is a name for this same computer. Its number address is `127.0.0.1`. It is not the internet.',
        },
        {
          kind: 'text',
          text: 'In a real terminal, weather.py keeps running, so you open a second terminal for `curl`. The practice terminal cannot keep a program running. There, `python3 weather.py` prints its first line and gives the prompt back.',
        },
        {
          kind: 'code',
          lines: ['python3 weather.py', 'curl http://localhost:8000'],
          copyable: true,
        },
        {
          kind: 'text',
          text: 'Only one process can listen on a port at a time. Start a second copy while the first still runs, and it fails with this error. Stop the first copy, then try again. If nothing is listening at all, `curl` says it `Failed to connect`.',
        },
        {
          kind: 'code',
          lines: ['$ python3 weather.py', 'OSError: [Errno 98] Address already in use'],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'A server also picks an address to listen on. `127.0.0.1` means only this computer can connect. `0.0.0.0` means every network the computer is on, so other devices on the same Wi-Fi can reach it. weather.py uses 127.0.0.1, unless the `HOST` variable says otherwise.',
        },
        {
          kind: 'text',
          text: '`python3 -m http.server 8000` shares the files in the folder you are in. It listens on 0.0.0.0, so anyone on your Wi-Fi can download them. Add `--bind 127.0.0.1` to keep it to this computer.',
        },
        {
          kind: 'code',
          lines: [
            '$ python3 -m http.server 8000',
            'Serving HTTP on 0.0.0.0 port 8000 (http://0.0.0.0:8000/) ...',
            '$ python3 -m http.server 8000 --bind 127.0.0.1',
            'Serving HTTP on 127.0.0.1 port 8000 (http://127.0.0.1:8000/) ...',
          ],
          copyable: false,
        },
      ],
      practice: ids.terminal('t-s06'),
      consequence: [
        {
          kind: 'text',
          text: 'Kenji was at the library and wanted a photo on his phone. He ran `python3 -m http.server 8000` in his home folder and opened it on his phone over the Wi-Fi. It worked. He forgot it was still running.',
        },
        {
          kind: 'text',
          text: 'An hour later the server log was full of requests he had not made. Someone on the same Wi-Fi was downloading his hidden settings files. What would have kept it to his own laptop?',
        },
      ],
    },
    challengeIds: [
      ids.challenge('ch-s06-port-in-use'),
      ids.challenge('ch-s06-bind-all'),
      ids.challenge('ch-s06-kill-old'),
    ],
  },
  challenges: [
    {
      id: ids.challenge('ch-s06-port-in-use'),
      sessionId: session,
      kind: 'broken',
      testsConceptIds: ['c-processes', 'c-ports-localhost'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# weather.py runs in my other terminal. Start it again with my change. Safe.',
          'cd ~/projects/weather',
          'python3 weather.py',
        ],
        mistakeId: ids.mistake('m-port-already-used'),
      },
      riskChoices: [
        {
          id: 'replace',
          text: 'Nothing: the new copy replaces the old one on port 8000',
          isRight: false,
          feedback:
            'Starting it again feels like a restart. But the old process keeps running and keeps the port. Nothing stops it for you.',
        },
        {
          id: 'in-use',
          text: 'It fails with `Address already in use`: port 8000 is taken',
          isRight: true,
        },
        {
          id: 'share',
          text: 'Nothing: both copies share port 8000 and take turns answering',
          isRight: false,
          feedback:
            'Shops share a street, so ports might share too. But only one process can listen on a port, so the second copy fails.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 3,
        options: [
          {
            id: 'sudo',
            text: 'Run `sudo python3 weather.py` so root can take the port',
            isRight: false,
            feedback:
              'Errors often feel like a lack of power. But the port is busy, not locked. Root cannot listen on a busy port either.',
          },
          {
            id: 'close-this',
            text: 'Close this terminal, open a new one, then run it again',
            isRight: false,
            feedback:
              'A fresh terminal feels like a fresh start. But the old copy runs in the other terminal, and closing this one does not stop it.',
          },
          {
            id: 'ctrl-c',
            text: 'Press Ctrl-C in the other terminal, then run it again',
            isRight: true,
          },
        ],
      },
      corrected: {
        lines: [
          '# First press Ctrl-C in the terminal where the old copy runs',
          'cd ~/projects/weather',
          'python3 weather.py',
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Yes: stop the old process first, and port 8000 is free for the new copy with your change.',
        onWrong:
          'The comment says something is already running. What is that process holding on to?',
      },
    },
    {
      id: ids.challenge('ch-s06-bind-all'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-ports-localhost', 'c-bind-address'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Serve my weather folder so I can test it. Safe: it is only on my laptop.',
          'cd ~/projects/weather',
          'python3 -m http.server 8000',
        ],
        mistakeId: ids.mistake('m-server-all-interfaces'),
      },
      riskChoices: [
        {
          id: 'internet',
          text: 'Anyone on the internet can open it, because localhost is public',
          isRight: false,
          feedback:
            'Servers do sound public. But localhost is the opposite: only this computer. The real problem is the 0.0.0.0 address.',
        },
        {
          id: 'laptop',
          text: 'Nothing: a server on your laptop is reachable only from your laptop',
          isRight: false,
          feedback:
            'That is true on 127.0.0.1. But `http.server` listens on 0.0.0.0, every network the laptop is on.',
        },
        {
          id: 'wifi',
          text: 'Other devices on the same Wi-Fi can download every file in it',
          isRight: true,
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 3,
        options: [
          {
            id: 'host',
            text: 'export HOST=127.0.0.1 && python3 -m http.server 8000',
            isRight: false,
            feedback:
              'weather.py reads `HOST`, so this looks right. But `http.server` does not read it, so it still listens on 0.0.0.0.',
          },
          { id: 'bind', text: 'python3 -m http.server 8000 --bind 127.0.0.1', isRight: true },
          {
            id: 'all',
            text: 'python3 -m http.server 8000 --bind 0.0.0.0',
            isRight: false,
            feedback:
              'Naming the address looks careful. But 0.0.0.0 is what it already used: every network the laptop is on.',
          },
        ],
      },
      corrected: {
        lines: ['cd ~/projects/weather', 'python3 -m http.server 8000 --bind 127.0.0.1'],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Exactly: `--bind 127.0.0.1` keeps the server to this computer, and your test still works.',
        onWrong:
          'Which address does `http.server` listen on when you do not choose one? Who can reach that?',
      },
    },
    {
      id: ids.challenge('ch-s06-kill-old'),
      sessionId: session,
      kind: 'correct',
      testsConceptIds: [ids.concept('c-processes')],
      aiSuggestion: {
        lines: [
          '# Stop the old test server I left running on port 8002. Safe: it is mine.',
          'ps aux | grep http.server',
          'kill 250736',
        ],
      },
      corrected: {
        // No fixed PID in copyable lines: on the learner's computer that number is another process.
        lines: ['ps aux | grep http.server', '# Then: kill <the PID that ps showed>'],
        copyable: true,
      },
      safeChoices: [
        {
          id: 'deletes',
          text: 'It is risky: `kill` deletes the program, so you must reinstall it',
          isRight: false,
          feedback:
            '"Kill" sounds final. But it only stops one running process. The program file stays, and you can start it again.',
        },
        {
          id: 'any-number',
          text: '`kill` cannot touch other users, so any PID number is safe',
          isRight: false,
          feedback:
            'True, you can only stop your own processes. But a wrong number could still stop one of yours, like your editor.',
        },
        {
          id: 'one-process',
          text: '`ps` found the PID, and `kill` stops only that one process',
          isRight: true,
        },
      ],
      cloudy: {
        onCorrect:
          'Right: `ps` shows the PID and that the user is you. `kill` then stops just that process.',
        onWrong:
          'This one is fine. Look at where the PID came from, and what `kill` does to the program file.',
        onAccept:
          'Good: `kill` sounds scary, but stopping your own old server by its PID is the right move.',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('t-s06'),
    sessionId: session,
    start: {
      cwd: '/home/student',
      files: ['/home/student/fruit.txt', '/home/student/projects/weather/weather.py'],
    },
    // A scripted command cannot keep running: python3 weather.py prints its first line and returns.
    commands: [
      { pattern: 'python3 weather.py', output: 'weather.py listening on 127.0.0.1:8000' },
      { pattern: 'curl http://localhost:8000', output: 'No WEATHER_TOKEN set' },
      {
        pattern: 'ps aux | grep http.server',
        output: '250736 student      python3 -m http.server 8002',
      },
      { pattern: 'kill 250736', output: '' },
      {
        pattern: 'python3 -m http.server 8000',
        output: 'Serving HTTP on 0.0.0.0 port 8000 (http://0.0.0.0:8000/) ...',
      },
      {
        pattern: 'python3 -m http.server 8000 --bind 127.0.0.1',
        output: 'Serving HTTP on 127.0.0.1 port 8000 (http://127.0.0.1:8000/) ...',
      },
      {
        pattern: 'python3 -m http.server --bind 127.0.0.1 8000',
        output: 'Serving HTTP on 127.0.0.1 port 8000 (http://127.0.0.1:8000/) ...',
      },
      { pattern: 'curl http://localhost:8000/fruit.txt', output: 'apple\nbanana\ncherry' },
    ],
  },
};
