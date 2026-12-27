// Session 13: capstone. No new topic: every output is copied from recorded-output.md (Docker 29.1.3,
// Linux, recorded 2026-12-26). Container names are free; `docker run -d` IDs are the first 12 characters.
// The token `wx-EXAMPLE-not-a-real-token` is made up for the demo and must stay obviously fake.
import { ids, type SessionFile } from '@/core/content/types';

const session = ids.session('s13-capstone');

const fake = 'wx-EXAMPLE-not-a-real-token';
const dockerfile = [
  'FROM python:3.13-slim',
  'RUN useradd --create-home app',
  'WORKDIR /app',
  'COPY --chown=app weather.py .',
  'USER app',
  'ENV HOST=0.0.0.0',
  'CMD ["python", "weather.py"]',
];
const runSafe =
  'docker run -d --name weather -p 127.0.0.1:8000:8000 --env-file weather.env weather:1.1';
const psFormat = "docker ps --format 'table {{.Names}}\\t{{.Image}}\\t{{.Ports}}'";
const psOutput = 'NAMES     IMAGE         PORTS\nweather   weather:1.1   127.0.0.1:8000->8000/tcp';
const clash =
  "docker: Error response from daemon: failed to set up container networking: driver failed programming external connectivity on endpoint weather2 (96f4d6969cc79dd4d0e6d95fcafa6e0563345b5bef1b2b7b1dd5e1e748160c28): Bind for 127.0.0.1:8000 failed: port is already allocated\n\nRun 'docker run --help' for more information";

export const s13Capstone: SessionFile = {
  file: 'tracks/track-1/s13-capstone.ts',
  session: {
    id: session,
    title: 'Capstone: ship weather.py',
    prerequisites: [ids.session('s12-non-root-user')],
    conceptIds: [ids.concept('c-ship-check')],
    parts: {
      teach: [
        {
          kind: 'text',
          text: 'Leo wants his coding club to try weather.py this week. Maya, Dev and Priya are helping. Nothing in this session is new. You have met every piece before, and now they all come together in one image and one command.',
        },
        {
          kind: 'text',
          text: 'Here is the finished Dockerfile from session 12. A pinned base image. Only weather.py is copied, owned by app. The container runs as app, and listens on 0.0.0.0 inside, where only the published port arrives.',
        },
        { kind: 'code', lines: dockerfile.slice(0, 4), copyable: false },
        { kind: 'code', lines: dockerfile.slice(4), copyable: false },
        {
          kind: 'text',
          text: 'Build it, then start it. The token comes from weather.env, never from the command line. The port is published on 127.0.0.1, so only this computer can reach it.',
        },
        {
          kind: 'code',
          lines: [
            'cd ~/projects/weather',
            'docker build -t weather:1.1 -f Dockerfile.user .',
            runSafe,
          ],
          copyable: true,
        },
        {
          kind: 'code',
          lines: [
            '$ docker logs weather',
            'weather.py listening on 0.0.0.0:8000',
            '$ curl -sS http://localhost:8000/',
            'Sunny, 21 C (demo data)',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'Before you share an image or a command, check four things. Is the tag pinned? Is there no token in the image or the command? Is the port on 127.0.0.1? Does `whoami` inside print a normal user?',
        },
        {
          kind: 'code',
          lines: [
            '$ ' + psFormat,
            'NAMES     IMAGE         PORTS',
            'weather   weather:1.1   127.0.0.1:8000->8000/tcp',
            '$ docker run --rm weather:1.1 whoami',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'That last command prints `app`. In kit terms: a pinned kit, a helper cooking, and a hatch that opens only to you. Where the picture breaks: a real kit cannot hide a token. An image can, so `docker history` is your check.',
        },
      ],
      practice: ids.terminal('t-s13'),
      consequence: [
        {
          kind: 'text',
          text: 'On club night, Leo ran one command on the club laptop. The weather page opened for him alone.',
        },
        {
          kind: 'text',
          text: 'Maya listed the hidden files first. Dev kept the token in weather.env. Priya checked the PORTS column. Leo had pinned the tag, so the club laptop got the same Python as his own. Nobody had memorised anything. They had each learned what to look for.',
        },
      ],
    },
    challengeIds: [
      ids.challenge('ch-s13-copy-all'),
      ids.challenge('ch-s13-final-run'),
      ids.challenge('ch-s13-token-typed'),
      ids.challenge('ch-s13-port-clash'),
      ids.challenge('ch-s13-share-check'),
      ids.challenge('ch-s13-open-port'),
    ],
  },
  challenges: [
    {
      id: ids.challenge('ch-s13-copy-all'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-ship-check', 'c-build-context'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Dockerfile for the club. Safe: it runs as app, not root.',
          'FROM python:3.13-slim',
          'RUN useradd --create-home app',
          'WORKDIR /app',
          'COPY --chown=app . .',
          'USER app',
          'ENV HOST=0.0.0.0',
          'CMD ["python", "weather.py"]',
        ],
        mistakeId: ids.mistake('m-copy-everything'),
      },
      riskChoices: [
        {
          id: 'app-safe',
          text: 'Nothing: `USER app` means nobody can read the copied files',
          isRight: false,
          feedback:
            'Running as app does limit what the program can change. But anyone who gets the image can read every file in it.',
        },
        {
          id: 'copy-env',
          text: '`COPY . .` also copies weather.env, token and all',
          isRight: true,
        },
        {
          id: 'host-open',
          text: '`ENV HOST=0.0.0.0` lets anyone on the Wi-Fi reach weather.py',
          isRight: false,
          feedback:
            'It looks like the open address from session 6. But it is inside the container. Your side of `-p` decides who gets in.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 5,
        options: [
          {
            id: 'rm-later',
            text: 'Keep it, and add `RUN rm weather.env` straight after',
            isRight: false,
            feedback:
              'Deleting it looks tidy. But the COPY layer is already saved, and it still holds the token.',
          },
          { id: 'only-py', text: 'COPY --chown=app weather.py .', isRight: true },
          {
            id: 'root-owner',
            text: 'COPY --chown=root . .',
            isRight: false,
            feedback:
              'Changing the owner looks like a lock. But owners only matter inside. Anyone with the image can still read weather.env.',
          },
        ],
      },
      corrected: { lines: dockerfile, copyable: true },
      cloudy: {
        onCorrect:
          'Yes: copy only what the app needs. The user part was right, and now the token stays at home.',
        onWrong: 'The user lines are fine. What is in the folder that the first `.` means?',
      },
    },
    {
      id: ids.challenge('ch-s13-final-run'),
      sessionId: session,
      kind: 'correct',
      testsConceptIds: ['c-ship-check', 'c-publish-ports', 'c-container-config'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Start the club version of weather.py and check it. Safe.',
          'cd ~/projects/weather',
          runSafe,
          psFormat,
          'curl -sS http://localhost:8000/',
        ],
      },
      corrected: {
        lines: ['cd ~/projects/weather', runSafe, psFormat, 'curl -sS http://localhost:8000/'],
        copyable: true,
      },
      safeChoices: [
        {
          id: 'env-file-safe',
          text: 'Pinned image, token from a file, port kept to this computer',
          isRight: true,
        },
        {
          id: 'detached-risk',
          text: 'It is risky: `-d` hides the container, so it cannot be stopped',
          isRight: false,
          feedback:
            '"Detached" can sound like lost. But `docker ps` still lists it, and `docker stop weather` stops it.',
        },
        {
          id: 'secret-hidden',
          text: 'It is safe because `--env-file` hides the token from `docker inspect`',
          isRight: false,
          feedback:
            'The env file keeps the token out of the command and history. But `docker inspect` still shows it to anyone who can run `docker` here.',
        },
      ],
      cloudy: {
        onCorrect:
          'Right: a pinned tag, a token from a file, and `127.0.0.1` on your side. The `docker ps` line proves the port.',
        onWrong:
          'This one is fine. Check the tag, where the token comes from, and the address in `-p`.',
        onAccept:
          'Good: that long line has every safe choice from Track 1 in it, and `docker ps` checks the port.',
      },
    },
    {
      id: ids.challenge('ch-s13-token-typed'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-ship-check', 'c-env-not-secret'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Run it on the club laptop. Safe: the port is only on 127.0.0.1.',
          'cd ~/projects/weather',
          `docker run -d --name weather -p 127.0.0.1:8000:8000 -e WEATHER_TOKEN=${fake} weather:1.1`,
          'curl -sS http://localhost:8000/',
        ],
        mistakeId: ids.mistake('m-secret-on-command-line'),
      },
      riskChoices: [
        {
          id: 'port',
          text: '`-p 127.0.0.1:8000:8000` keeps the club out of weather.py',
          isRight: false,
          feedback:
            'The address does keep it to the club laptop, but that is the point here. The real problem is the token.',
        },
        {
          id: 'typed',
          text: 'The typed token stays in history and `docker inspect`',
          isRight: true,
        },
        {
          id: 'shared-laptop',
          text: 'Nothing: the club laptop deletes everything when you log out',
          isRight: false,
          feedback:
            'Shared laptops can feel temporary. But the shell history file stays in the home folder for the next person.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 3,
        options: [
          {
            id: 'quotes',
            text: 'Put the token in quotes so the shell does not save it',
            isRight: false,
            feedback:
              'Quotes look protective. But they only group text, and the whole command still goes into history.',
          },
          {
            id: 'env-file',
            text: 'Swap the token part for `--env-file weather.env`',
            isRight: true,
          },
          {
            id: 'rm',
            text: 'Add `--rm` so the token is gone when the container stops',
            isRight: false,
            feedback:
              '`--rm` removes the container afterwards. The history file still has the command, token and all.',
          },
        ],
      },
      corrected: {
        lines: ['cd ~/projects/weather', runSafe, 'curl -sS http://localhost:8000/'],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Yes: the token travels in weather.env, so nothing secret is typed on a laptop other people use.',
        onWrong: 'The port part is safe. Where does a typed command go after you press Enter?',
      },
    },
    {
      id: ids.challenge('ch-s13-port-clash'),
      sessionId: session,
      kind: 'broken',
      testsConceptIds: ['c-ship-check', 'c-publish-ports'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Start the new build. The old weather container still runs; stop it later.',
          'cd ~/projects/weather',
          'docker build -t weather:1.2 -f Dockerfile.user .',
          'docker run -d --name weather2 -p 127.0.0.1:8000:8000 --env-file weather.env weather:1.2',
        ],
        mistakeId: ids.mistake('m-port-already-used'),
      },
      riskChoices: [
        {
          id: 'replaces',
          text: 'Nothing: the new container takes over port 8000 from the old one',
          isRight: false,
          feedback:
            'A newer version feels like it should win. But the old container keeps the port until you stop it.',
        },
        {
          id: 'allocated',
          text: 'Line 4 fails: port 8000 on your side is already allocated',
          isRight: true,
        },
        {
          id: 'build-fails',
          text: 'Line 3 fails, because weather:1.1 already exists',
          isRight: false,
          feedback:
            'Both come from one Dockerfile, so a clash seems likely. But `1.2` is a new tag, and building it works.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 4,
        options: [
          {
            id: 'stop-first',
            text: 'First `docker stop weather && docker rm weather`',
            isRight: true,
          },
          {
            id: 'sudo',
            text: 'Run it with `sudo docker run` so it can take the port',
            isRight: false,
            feedback:
              'Errors often feel like a lack of power. But the port is busy, not locked. Root cannot share it either.',
          },
          {
            id: 'all-interfaces',
            text: 'Use `-p 8000:8000` so it listens on another address',
            isRight: false,
            feedback:
              'A different address sounds like room to spare. But it still clashes on port 8000, and it opens the Wi-Fi too.',
          },
        ],
      },
      corrected: {
        lines: [
          'cd ~/projects/weather',
          'docker build -t weather:1.2 -f Dockerfile.user .',
          'docker stop weather && docker rm weather',
          'docker run -d --name weather -p 127.0.0.1:8000:8000 --env-file weather.env weather:1.2',
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Exactly: one container per port on your side. Stop and remove the old one, then start the new build.',
        onWrong: 'The comment says the old container is still running. What is it holding on to?',
      },
    },
    {
      id: ids.challenge('ch-s13-share-check'),
      sessionId: session,
      kind: 'correct',
      testsConceptIds: ['c-ship-check', 'c-container-root', 'c-image-layers'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Check the image before Leo shares it with the club. Safe: it only looks.',
          'docker run --rm weather:1.1 whoami',
          'docker run --rm weather:1.1 ls -l /app',
          "docker history weather:1.1 --format '{{.CreatedBy}}'",
        ],
      },
      corrected: {
        lines: [
          'docker run --rm weather:1.1 whoami',
          'docker run --rm weather:1.1 ls -l /app',
          "docker history weather:1.1 --format '{{.CreatedBy}}'",
        ],
        copyable: true,
      },
      safeChoices: [
        {
          id: 'starts-server',
          text: 'It is risky: each `docker run` starts weather.py on port 8000',
          isRight: false,
          feedback:
            'They do start containers. But a command after the image runs instead of `CMD`, and no port is published.',
        },
        {
          id: 'looks-only',
          text: 'Each line only looks: user, files and build steps',
          isRight: true,
        },
        {
          id: 'root-needed',
          text: 'It is risky: `whoami` inside a container needs root to answer',
          isRight: false,
          feedback:
            'Asking who you are can sound like a powerful question. But any user can run `whoami`, and here it prints `app`.',
        },
      ],
      cloudy: {
        onCorrect:
          'Right: `whoami` should say app, `ls` should show only weather.py, and `history` should hold no token.',
        onWrong: 'This one is fine. Do any of these lines change anything, or do they only look?',
        onAccept:
          'Good: three looks before sharing. That habit catches root, stray files and baked-in tokens.',
      },
    },
    {
      id: ids.challenge('ch-s13-open-port'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-ship-check', 'c-publish-ports'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Run weather.py for my own testing at the club. Safe: it runs as app.',
          'cd ~/projects/weather',
          'docker run -d --name weather -p 8000:8000 --env-file weather.env weather:1.1',
          psFormat,
        ],
        mistakeId: ids.mistake('m-publish-all-interfaces'),
      },
      riskChoices: [
        {
          id: 'user-app',
          text: 'Nothing: with `USER app`, nobody else can use weather.py',
          isRight: false,
          feedback:
            'Running as app limits what weather.py can change. It does not decide who can connect. `-p` does that.',
        },
        {
          id: 'env-file',
          text: '`--env-file` sends the token to everyone on the club Wi-Fi',
          isRight: false,
          feedback:
            'It does pass the token, but only into the container. The open door is the port, not the file.',
        },
        {
          id: 'every-network',
          text: '`-p 8000:8000` opens it to everyone on the club Wi-Fi',
          isRight: true,
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 3,
        options: [
          {
            id: 'zeros',
            text: 'Write `-p 0.0.0.0:8000:8000` so the address is clear',
            isRight: false,
            feedback:
              'Writing it out looks careful. But 0.0.0.0 on your side is every network, the same as before.',
          },
          { id: 'loopback', text: 'Use `-p 127.0.0.1:8000:8000` to keep it to you', isRight: true },
          {
            id: 'no-p',
            text: 'Remove `-p` and use `curl http://localhost:8000` anyway',
            isRight: false,
            feedback:
              'No `-p` does keep the Wi-Fi out. But it keeps you out too: curl fails to connect, as in session 9.',
          },
        ],
      },
      corrected: { lines: ['cd ~/projects/weather', runSafe, psFormat], copyable: true },
      cloudy: {
        onCorrect:
          'Yes: `127.0.0.1` on your side keeps it to your laptop, and `docker ps` will show it.',
        onWrong: 'Running as app is good. But which part of the command decides who can connect?',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('t-s13'),
    sessionId: session,
    // No file system: every command is scripted from the recording and is stateless.
    commands: [
      { pattern: runSafe, output: 'e698fd94f577' },
      { pattern: 'docker logs weather', output: 'weather.py listening on 0.0.0.0:8000' },
      { pattern: 'curl -sS http://localhost:8000/', output: 'Sunny, 21 C (demo data)' },
      { pattern: psFormat, output: psOutput },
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
        pattern:
          'docker run -d --name weather2 -p 127.0.0.1:8000:8000 --env-file weather.env weather:1.2',
        output: clash,
        exit: 125,
      },
      { pattern: 'docker stop weather', output: 'weather' },
      { pattern: 'docker rm weather', output: 'weather' },
    ],
  },
};
