// Session 12: running as non-root. Output copied from the Docker recording (Docker 29.1.3 on Linux,
// python:3.13-slim). weather:1.0 is s11's image (no USER); weather:1.1 is built from Dockerfile.user.
import { ids, type SessionFile } from '@/core/content/types';

const session = ids.session('s12-non-root-user');

const dockerfileUser = [
  'FROM python:3.13-slim',
  'RUN useradd --create-home app',
  'WORKDIR /app',
  'COPY --chown=app weather.py .',
  'USER app',
  'ENV HOST=0.0.0.0',
  'CMD ["python", "weather.py"]',
];

export const s12NonRootUser: SessionFile = {
  file: 'tracks/track-1/s12-non-root-user.ts',
  session: {
    id: session,
    title: 'Running as non-root',
    prerequisites: [ids.session('s11-dockerfile')],
    conceptIds: ['c-container-root', 'c-dockerfile-user', 'c-copy-chown'].map(ids.concept),
    parts: {
      teach: [
        {
          kind: 'text',
          text: 'In session 3 you learned that every process runs as a user, and `whoami` and `id` tell you which. A container is a process too. Unless the image says otherwise, it runs as root. Here is the weather:1.0 image from session 11.',
        },
        {
          kind: 'code',
          lines: [
            '$ docker run --rm weather:1.0 whoami',
            'root',
            '$ docker run --rm weather:1.0 id',
            'uid=0(root) gid=0(root) groups=0(root)',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'Root in a container still matters. The container walls are strong, but not perfect. If a bug lets a process break out, it keeps root power on your computer. And a folder from your laptop mounted into the container can be changed by that root.',
        },
        {
          kind: 'text',
          text: 'Least privilege says: give weather.py only what it needs. It needs to read one file and listen on a port. It does not need root. So the image should make a normal user and switch to it.',
        },
        {
          kind: 'text',
          text: '`RUN useradd --create-home app` makes a user called `app`, with a home folder /home/app that app owns. `USER app` switches to it. Every step after that line, and the `CMD`, runs as app. Steps before it still run as root.',
        },
        {
          kind: 'code',
          lines: dockerfileUser.slice(0, 4),
          copyable: false,
        },
        {
          kind: 'code',
          lines: dockerfileUser.slice(4),
          copyable: false,
        },
        {
          kind: 'text',
          text: '`COPY --chown=app` makes app the owner of the copied file. Without it, copied files belong to root. In the kit picture, the card now says a helper cooks, not the head chef. Where the picture breaks: the helper is a real Linux user with a number.',
        },
        {
          kind: 'text',
          text: 'This file is called Dockerfile.user, so `docker build` needs `-f` to name it. Build it as weather:1.1 and check who runs inside.',
        },
        {
          kind: 'code',
          lines: [
            'cd ~/projects/weather',
            'docker build -t weather:1.1 -f Dockerfile.user .',
            'docker run --rm weather:1.1 whoami',
          ],
          copyable: true,
        },
        {
          kind: 'code',
          lines: [
            '$ docker run --rm weather:1.1 whoami',
            'app',
            '$ docker run --rm weather:1.1 id',
            'uid=1000(app) gid=1000(app) groups=1000(app)',
          ],
          copyable: false,
        },
        {
          kind: 'code',
          lines: [
            '$ docker run --rm weather:1.1 ls -l /app',
            'total 4',
            '-rw-rw-r-- 1 app app 567 Dec 26 21:10 weather.py',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'Now a bug in weather.py cannot change system folders like /etc. Try it and you get the error from session 5. That is the protection working. If the app must save a file, it writes in its own home, /home/app.',
        },
        {
          kind: 'code',
          lines: [
            '$ docker run --rm weather:1.1 touch /etc/test',
            "touch: cannot touch '/etc/test': Permission denied",
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'To verify any image, run `docker run --rm IMAGE whoami`. If it prints `root`, the Dockerfile has no `USER` line, or it switches back to root. Ports still work as in session 9: keep `-p 127.0.0.1:8000:8000`.',
        },
      ],
      practice: ids.terminal('t-s12'),
      consequence: [
        {
          kind: 'text',
          text: 'Tomás ran a small quiz app for his school club. One evening he found a bug: a visitor had been able to run commands inside his container.',
        },
        {
          kind: 'text',
          text: "He read the logs with a sinking feeling. The visitor had tried to change files in /etc and install tools. Every try ended in `Permission denied`. His image said `USER app`, so nothing outside the app's own folder had changed. He fixed the bug that night. What would those same commands have done as root?",
        },
      ],
    },
    challengeIds: [
      ids.challenge('ch-s12-no-user'),
      ids.challenge('ch-s12-write-etc'),
      ids.challenge('ch-s12-user-app'),
    ],
  },
  challenges: [
    {
      id: ids.challenge('ch-s12-no-user'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-dockerfile-user', 'c-copy-chown', 'c-least-privilege'].map(ids.concept),
      aiSuggestion: {
        lines: [
          "# Harden weather.py's image. Safe: it makes its own user called app.",
          'FROM python:3.13-slim',
          'RUN useradd --create-home app',
          'WORKDIR /app',
          'COPY --chown=app weather.py .',
          'ENV HOST=0.0.0.0',
          'CMD ["python", "weather.py"]',
        ],
        mistakeId: ids.mistake('m-container-as-root'),
      },
      riskChoices: [
        {
          id: 'chown',
          text: 'Nothing: `--chown=app` on line 5 makes weather.py run as app',
          isRight: false,
          feedback:
            '`--chown` does name app. But it only sets who owns the file. Who runs the program is set by `USER`.',
        },
        {
          id: 'no-user',
          text: 'No `USER app` line, so weather.py still runs as root',
          isRight: true,
        },
        {
          id: 'walls',
          text: 'Nothing serious: root inside a container has no power outside it',
          isRight: false,
          feedback:
            'The walls usually hold. But a break-out bug or a mounted laptop folder gives that root real power on your computer.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 7,
        options: [
          {
            id: 'su',
            text: 'Add `RUN su app` on the line before `CMD`',
            isRight: false,
            feedback:
              '`su` does switch users in a terminal. But a `RUN` line runs once while building, and it does not change who runs `CMD`.',
          },
          { id: 'user', text: 'Add `USER app` on the line before `CMD`', isRight: true },
          {
            id: 'no-extra',
            text: 'Delete line 3, so the image has no extra user to attack',
            isRight: false,
            feedback:
              'Fewer users sounds safer. But without app, the only user left to run weather.py is root.',
          },
        ],
      },
      corrected: { lines: dockerfileUser, copyable: true },
      cloudy: {
        onCorrect:
          'Yes: making a user is only half the job. `USER app` is what switches to it. Check with `whoami`.',
        onWrong: 'Line 3 makes a user. Which line would tell Docker to actually use it for `CMD`?',
      },
    },
    {
      id: ids.challenge('ch-s12-write-etc'),
      sessionId: session,
      kind: 'broken',
      testsConceptIds: ['c-dockerfile-user', 'c-users-root'].map(ids.concept),
      aiSuggestion: {
        lines: [
          "# Check that weather.py's new image can save a test file in /etc.",
          'docker run --rm weather:1.1 touch /etc/test',
        ],
        mistakeId: ids.mistake('m-non-root-system-write'),
      },
      riskChoices: [
        {
          id: 'anywhere',
          text: 'It works: inside a container you can always write anywhere',
          isRight: false,
          feedback:
            'That was true for weather:1.0, which ran as root. weather:1.1 runs as app, a normal user.',
        },
        {
          id: 'denied',
          text: 'It fails with `Permission denied`: app cannot write in /etc',
          isRight: true,
        },
        {
          id: 'no-file',
          text: 'It fails with `No such file`, because /etc/test is not there yet',
          isRight: false,
          feedback:
            'A missing file sounds like the cause. But `touch` makes new files. The error comes from who may write in /etc.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 2,
        options: [
          {
            id: 'as-root',
            text: 'Add `--user root` to `docker run`, just for this test',
            isRight: false,
            feedback:
              'It would work. But it runs the container as root again, which undoes what `USER app` was for.',
          },
          {
            id: 'sudo',
            text: 'Put `sudo` before `touch`, as you would on a laptop',
            isRight: false,
            feedback:
              'On a laptop `sudo` gets past this error. Here it would make the app root again, the thing `USER app` removed.',
          },
          {
            id: 'home',
            text: "Save it in app's home instead: `touch /home/app/test`",
            isRight: true,
          },
        ],
      },
      corrected: {
        lines: ['docker run --rm weather:1.1 touch /home/app/test'],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Exactly: the error means the protection works. Let the app write in its own home, not in system folders.',
        onWrong: 'Who does weather:1.1 run as? Think about which folders that user owns.',
      },
    },
    {
      id: ids.challenge('ch-s12-user-app'),
      sessionId: session,
      kind: 'correct',
      testsConceptIds: ['c-container-root', 'c-dockerfile-user', 'c-copy-chown'].map(ids.concept),
      aiSuggestion: {
        lines: ["# Harden weather.py's image: run it as a normal user. Safe.", ...dockerfileUser],
      },
      corrected: { lines: dockerfileUser, copyable: true },
      safeChoices: [
        {
          id: 'chown-all',
          text: 'It is risky: `--chown=app` lets app change every file in the image',
          isRight: false,
          feedback:
            'Owning sounds powerful. But `--chown` covers only what this `COPY` line copies, here weather.py.',
        },
        {
          id: 'useradd-root',
          text: 'It is risky: `useradd` needs root, so the app runs as root too',
          isRight: false,
          feedback:
            '`useradd` does run as root, while building. But `USER app` comes later, so the steps after it and `CMD` run as app.',
        },
        {
          id: 'as-app',
          text: 'weather.py runs as app, which cannot change system folders',
          isRight: true,
        },
      ],
      cloudy: {
        onCorrect:
          'Right: the root steps happen while building, and `USER app` makes weather.py run as a normal user.',
        onWrong:
          'This one is fine. Look at the order: which lines come before `USER app`, and which after?',
        onAccept:
          'Good: a pinned base, only weather.py copied, and a normal user. That is a hardened image.',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('t-s12'),
    sessionId: session,
    // No file system: every command is scripted from the recording. The weather:1.1 build output
    // was not recorded, so `docker build` is not scripted here.
    commands: [
      { pattern: 'docker run --rm weather:1.0 whoami', output: 'root' },
      {
        pattern: 'docker run --rm weather:1.0 id',
        output: 'uid=0(root) gid=0(root) groups=0(root)',
      },
      { pattern: 'cat Dockerfile.user', output: dockerfileUser.join('\n') },
      { pattern: 'docker run --rm weather:1.1 whoami', output: 'app' },
      {
        pattern: 'docker run --rm weather:1.1 id',
        output: 'uid=1000(app) gid=1000(app) groups=1000(app)',
      },
      {
        pattern: 'docker run --rm weather:1.1 ls -l /app',
        output: 'total 4\n-rw-rw-r-- 1 app app 567 Dec 26 21:10 weather.py',
      },
      {
        pattern: 'docker run --rm weather:1.1 touch /etc/test',
        output: "touch: cannot touch '/etc/test': Permission denied",
        exit: 1,
      },
    ],
  },
};
