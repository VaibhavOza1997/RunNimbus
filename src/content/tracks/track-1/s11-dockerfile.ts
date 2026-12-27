// Session 11: writing a Dockerfile. Output copied from the Docker recording (Docker 29.1.3 on Linux,
// python:3.13-slim). Copyable Dockerfiles must have a non-root USER (validator), which is taught in
// s12, so corrected versions here name the changed line in a comment and copy only commands.
import { ids, type SessionFile } from '@/core/content/types';

const session = ids.session('s11-dockerfile');

export const s11Dockerfile: SessionFile = {
  file: 'tracks/track-1/s11-dockerfile.ts',
  session: {
    id: session,
    title: 'Writing a Dockerfile',
    prerequisites: [ids.session('s10-config-secrets')],
    conceptIds: ['c-dockerfile', 'c-build-context', 'c-image-layers'].map(ids.concept),
    parts: {
      teach: [
        {
          kind: 'text',
          text: 'So far you started weather.py with a long `docker run` line. A Dockerfile is a text file with the recipe for an image. `docker build` follows it and makes the image. It never makes a container: `docker run` still does that.',
        },
        {
          kind: 'text',
          text: 'If an image is a sealed recipe kit, the Dockerfile is the packing list for the kit. Where the picture breaks: Docker follows the list once, at build time. Running the image later does not read the Dockerfile again.',
        },
        {
          kind: 'text',
          text: 'Each line starts with an instruction in capitals. `FROM` picks the base image to start from, with a pinned tag. `WORKDIR /app` makes the folder /app in the image and moves into it. `COPY weather.py .` copies the file from your folder into /app.',
        },
        {
          kind: 'code',
          lines: ['FROM python:3.13-slim', 'WORKDIR /app', 'COPY weather.py .'],
          copyable: false,
        },
        {
          kind: 'text',
          text: '`ENV` saves a setting in the image. weather.py must listen on 0.0.0.0 inside a container, so `HOST` goes here. Never put a token in `ENV`: session 10 showed `docker history` prints it. `CMD` is the command a container runs when it starts.',
        },
        {
          kind: 'code',
          lines: ['ENV HOST=0.0.0.0', 'CMD ["python", "weather.py"]'],
          copyable: false,
        },
        {
          kind: 'text',
          text: '`RUN` runs a command while the image is built, such as installing a package. This Dockerfile needs no `RUN` line. A command typed after the image name in `docker run` runs instead of `CMD`, like `ls -a /app`.',
        },
        {
          kind: 'text',
          text: '`FROM python` with no tag means `python:latest`, a tag that moves. A base image is software you install, so choose it as carefully as in session 5. Use an official image with a pinned tag. `3.13-slim` still gets small fixes, but stays on Python 3.13.',
        },
        {
          kind: 'text',
          text: '`docker build -t weather:1.0 .` builds the image. `-t` gives it a name and tag. The `.` at the end is the build context: the folder Docker may copy files from. Only files a `COPY` line names go into the image.',
        },
        {
          kind: 'code',
          lines: [
            '$ docker build -t weather:1.0 .',
            '(earlier build lines left out)',
            '#8 naming to docker.io/library/weather:1.0 done',
            '#8 DONE 0.2s',
          ],
          copyable: false,
        },
        {
          kind: 'code',
          lines: [
            'cd ~/projects/weather',
            'docker build -t weather:1.0 .',
            'docker run --rm -p 127.0.0.1:8000:8000 --env-file weather.env weather:1.0',
          ],
          copyable: true,
        },
        {
          kind: 'text',
          text: '`COPY . .` copies the whole build context into the image. That includes weather.env with your token. Below is an image built that way, tagged `weather:copyall`. The `.` and `..` lines are left out.',
        },
        {
          kind: 'code',
          lines: [
            '$ docker run --rm weather:copyall ls -a /app',
            'Dockerfile',
            'weather.env',
            'weather.py',
          ],
          copyable: false,
        },
        {
          kind: 'code',
          lines: [
            '$ docker run --rm weather:copyall cat /app/weather.env',
            'WEATHER_TOKEN=wx-EXAMPLE-not-a-real-token',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'A `.dockerignore` file lists names Docker must leave out of the build context, one per line. It sits next to the Dockerfile and starts with a dot, so use `ls -a`. With it, even `COPY . .` skips weather.env. Copying only what you need is still clearer.',
        },
        {
          kind: 'code',
          lines: [
            '$ cat .dockerignore',
            'weather.env',
            '.git',
            '$ docker run --rm weather:ignored ls -a /app',
          ],
          copyable: false,
        },
        {
          kind: 'code',
          lines: ['.dockerignore', 'Dockerfile', 'weather.py'],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'Each instruction adds a layer: a saved record of what that step changed. An image is its layers stacked in order. `docker history` lists them, newest first. Here `--format` shows only the step, and `head -5` keeps the first 5 lines.',
        },
        {
          kind: 'code',
          lines: [
            "$ docker history weather:1.0 --format '{{.CreatedBy}}' | head -5",
            'CMD ["python" "weather.py"]',
            'ENV HOST=0.0.0.0',
            'COPY weather.py . # buildkit',
          ],
          copyable: false,
        },
        {
          kind: 'code',
          lines: ['WORKDIR /app', 'CMD ["python3"]'],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'The last line, `CMD ["python3"]`, comes from the python base image: yours is built on its layers. A later step cannot change an earlier layer. So `RUN rm weather.env` after `COPY . .` hides the file, but the COPY layer still holds it.',
        },
        {
          kind: 'text',
          text: 'Check before you share an image. `docker history` shows every step, including `ENV` values. `docker run --rm IMAGE ls -a /app` shows which files went in. If weather.env is there, fix the Dockerfile and build again.',
        },
      ],
      practice: ids.terminal('t-s11'),
      consequence: [
        {
          kind: 'text',
          text: 'Rosa shared her weather image with her robotics club so they could try her app. Her Dockerfile said `COPY . .`, and she had no `.dockerignore`.',
        },
        {
          kind: 'text',
          text: 'A week later the weather site emailed her. Her token had made thousands of requests overnight. Someone had looked inside the image and found weather.env next to weather.py. She made a new token and changed the line to `COPY weather.py .`. Which quick check would have shown her the file before she shared it?',
        },
      ],
    },
    challengeIds: [
      ids.challenge('ch-s11-copy-all'),
      ids.challenge('ch-s11-build-check'),
      ids.challenge('ch-s11-no-host'),
      ids.challenge('ch-s11-unpinned'),
    ],
  },
  challenges: [
    {
      id: ids.challenge('ch-s11-copy-all'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-dockerfile', 'c-build-context', 'c-image-layers'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Dockerfile for weather.py. It copies the whole folder, so nothing is missing.',
          'FROM python:3.13-slim',
          'WORKDIR /app',
          'COPY . .',
          'ENV HOST=0.0.0.0',
          'CMD ["python", "weather.py"]',
        ],
        mistakeId: ids.mistake('m-copy-everything'),
      },
      riskChoices: [
        {
          id: 'host',
          text: '`ENV HOST=0.0.0.0` lets anyone on the internet reach weather.py',
          isRight: false,
          feedback:
            '0.0.0.0 does sound wide open. But it is inside the container, and `-p 127.0.0.1:8000:8000` still keeps it to this computer.',
        },
        {
          id: 'token',
          text: '`COPY . .` puts weather.env, with your token, inside the image',
          isRight: true,
        },
        {
          id: 'only-cmd',
          text: 'Nothing serious: only weather.py runs, so other files do nothing',
          isRight: false,
          feedback:
            'The `CMD` does run only weather.py. But every copied file is saved in the image, and anyone who has the image can read it.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 4,
        options: [
          {
            id: 'rm-after',
            text: 'Keep it, and add `RUN rm weather.env` on the next line',
            isRight: false,
            feedback:
              'Deleting it afterwards looks tidy. But a later step cannot change an earlier layer, so the COPY layer still holds the token.',
          },
          {
            id: 'app-folder',
            text: 'Change it to `COPY . /app/`, so files land in /app',
            isRight: false,
            feedback:
              'Naming the folder looks more exact. But the first `.` is still the whole build context, so weather.env still goes in.',
          },
          {
            id: 'only-app',
            text: 'Change it to `COPY weather.py .`, copying only the app',
            isRight: true,
          },
        ],
      },
      corrected: {
        lines: [
          '# In the Dockerfile, change COPY . . to: COPY weather.py .',
          'docker build -t weather:1.0 .',
          'docker run --rm weather:1.0 ls -a /app',
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Yes: copy only what the app needs. Then check with `ls -a /app` that weather.env is not inside.',
        onWrong:
          'Think about which folder the first `.` in line 4 means, and what is in that folder besides weather.py.',
      },
    },
    {
      id: ids.challenge('ch-s11-build-check'),
      sessionId: session,
      kind: 'correct',
      testsConceptIds: ['c-dockerfile', 'c-build-context', 'c-image-layers'].map(ids.concept),
      aiSuggestion: {
        lines: [
          "# Build weather.py's image from my Dockerfile, then check what went in. Safe.",
          'cd ~/projects/weather',
          'docker build -t weather:1.0 .',
          'docker history weather:1.0',
          'docker run --rm weather:1.0 ls -a /app',
        ],
      },
      corrected: {
        lines: [
          'cd ~/projects/weather',
          'docker build -t weather:1.0 .',
          'docker history weather:1.0',
          'docker run --rm weather:1.0 ls -a /app',
        ],
        copyable: true,
      },
      safeChoices: [
        {
          id: 'whole-laptop',
          text: 'It is risky: the `.` puts every file on the laptop in the image',
          isRight: false,
          feedback:
            'The dot can look like "everything". But it is only this folder, and only files a `COPY` line names go into the image.',
        },
        {
          id: 'build-check',
          text: 'It builds the image here, then only looks inside it',
          isRight: true,
        },
        {
          id: 'starts-server',
          text: 'It is risky: building starts weather.py listening on port 8000',
          isRight: false,
          feedback:
            'Building can feel like running. But `docker build` only makes the image, and the last line runs `ls` instead of `CMD`.',
        },
      ],
      cloudy: {
        onCorrect:
          'Right: `docker build` makes the image, and `history` plus `ls -a /app` let you check it before sharing.',
        onWrong:
          'This one is fine. Think about which line makes the image, and what the last two lines change.',
        onAccept:
          'Good: building and then looking inside is exactly the habit that catches a copied token file.',
      },
    },
    {
      id: ids.challenge('ch-s11-no-host'),
      sessionId: session,
      kind: 'broken',
      testsConceptIds: [ids.concept('c-dockerfile')],
      aiSuggestion: {
        lines: [
          '# Dockerfile for weather.py. I will run it with -p 127.0.0.1:8000:8000.',
          'FROM python:3.13-slim',
          'WORKDIR /app',
          'COPY weather.py .',
          'CMD ["python", "weather.py"]',
        ],
        mistakeId: ids.mistake('m-app-binds-container-localhost'),
      },
      riskChoices: [
        {
          id: 'no-env',
          text: 'The build fails, because a Dockerfile must have an `ENV` line',
          isRight: false,
          feedback:
            'Most Dockerfiles you have seen had one, so it may seem required. But it builds fine. The problem appears when you connect.',
        },
        {
          id: 'works',
          text: 'It works: `-p 127.0.0.1:8000:8000` keeps it to this computer',
          isRight: false,
          feedback:
            "That `-p` is the safe choice. But inside, weather.py listens on the container's own 127.0.0.1, so the port reaches nothing.",
        },
        {
          id: 'reset',
          text: 'curl gets `Connection reset`: it listens on 127.0.0.1 inside',
          isRight: true,
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 5,
        options: [
          {
            id: 'host-env',
            text: 'Add `ENV HOST=0.0.0.0` on the line before `CMD`',
            isRight: true,
          },
          {
            id: 'publish-all',
            text: 'Keep it, and publish with `-p 8000:8000` so every address works',
            isRight: false,
            feedback:
              'Opening wider feels like it should help. But weather.py still listens on 127.0.0.1 inside, and now your network can try too.',
          },
          {
            id: 'host-local',
            text: 'Add `ENV HOST=127.0.0.1` so it matches the `-p` address',
            isRight: false,
            feedback:
              'Matching addresses feels right. But 127.0.0.1 is already the default, and inside a container it means the container itself.',
          },
        ],
      },
      corrected: {
        lines: [
          '# In the Dockerfile, add this line before CMD: ENV HOST=0.0.0.0',
          'docker build -t weather:1.0 .',
          'docker run --rm -p 127.0.0.1:8000:8000 weather:1.0',
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Exactly: `HOST=0.0.0.0` inside the container, and `127.0.0.1` in `-p` on your side. Both are needed.',
        onWrong:
          'Remember session 9. Which address does weather.py listen on when nothing sets `HOST`?',
      },
    },
    {
      id: ids.challenge('ch-s11-unpinned'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: [ids.concept('c-dockerfile')],
      aiSuggestion: {
        lines: [
          '# Dockerfile for weather.py. Plain python, so it always gets the newest fixes.',
          'FROM python',
          'WORKDIR /app',
          'COPY weather.py .',
          'ENV HOST=0.0.0.0',
          'CMD ["python", "weather.py"]',
        ],
        mistakeId: ids.mistake('m-unpinned-base'),
      },
      riskChoices: [
        {
          id: 'not-a-name',
          text: '`python` is not a real image name, so the build stops at once',
          isRight: false,
          feedback:
            'It looks too short to be a full name. But `python` is the official image, and with no tag Docker uses `python:latest`.',
        },
        {
          id: 'newest-best',
          text: 'Nothing: the newest version is always the safest one to use',
          isRight: false,
          feedback:
            'New versions do bring fixes. But you do not choose when they arrive or test them first. Pin a tag and change it on purpose.',
        },
        {
          id: 'moves',
          text: 'Each build can get a different Python and break suddenly',
          isRight: true,
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 2,
        options: [
          {
            id: 'latest',
            text: 'Change it to `FROM python:latest`, so the tag is written out',
            isRight: false,
            feedback:
              'Writing a tag looks like pinning. But `latest` is the same moving tag that you get with no tag at all.',
          },
          {
            id: 'pinned',
            text: 'Change it to `FROM python:3.13-slim`, a pinned tag',
            isRight: true,
          },
          {
            id: 'major',
            text: 'Change it to `FROM python:3`, which is a version number',
            isRight: false,
            feedback:
              '3 does look like a version. But `python:3` moves to each new 3.x release, so your builds still change under you.',
          },
        ],
      },
      corrected: {
        lines: [
          '# In the Dockerfile, change FROM python to: FROM python:3.13-slim',
          'docker build -t weather:1.0 .',
          'docker run --rm weather:1.0 python --version',
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Yes: a pinned tag gives every build the same Python. Update the tag yourself when you are ready to test.',
        onWrong:
          'Session 8 had a tag that moves. What tag does `FROM python` use when none is written?',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('t-s11'),
    sessionId: session,
    // No file system: every command is scripted from the recording. `weather:copyall` was built from
    // a Dockerfile with `COPY . .`; `weather:ignored` is the same with a .dockerignore.
    commands: [
      {
        pattern: 'cat Dockerfile',
        output:
          'FROM python:3.13-slim\nWORKDIR /app\nCOPY weather.py .\nENV HOST=0.0.0.0\nCMD ["python", "weather.py"]',
      },
      {
        pattern: 'docker build -t weather:1.0 .',
        output:
          '(earlier build lines left out)\n#8 exporting manifest list sha256:bd4e422b4cbd019908a63e32eeed349f6311b2b203531fd182ea45610f799054 done\n#8 naming to docker.io/library/weather:1.0 done\n#8 unpacking to docker.io/library/weather:1.0 0.0s done\n#8 DONE 0.2s',
      },
      {
        pattern: 'docker images weather',
        output:
          'WARNING: This output is designed for human readability. For machine-readable output, please use --format.\nIMAGE            ID             DISK USAGE   CONTENT SIZE   EXTRA\nweather:1.0   bd4e422b4cbd        176MB         43.1MB',
      },
      {
        pattern: "docker history weather:1.0 --format '{{.CreatedBy}}' | head -5",
        output:
          'CMD ["python" "weather.py"]\nENV HOST=0.0.0.0\nCOPY weather.py . # buildkit\nWORKDIR /app\nCMD ["python3"]',
      },
      {
        pattern: 'docker run --rm weather:copyall ls -a /app',
        output: '.\n..\nDockerfile\nweather.env\nweather.py',
      },
      {
        pattern: 'docker run --rm weather:copyall cat /app/weather.env',
        output: 'WEATHER_TOKEN=wx-EXAMPLE-not-a-real-token',
      },
      { pattern: 'cat .dockerignore', output: 'weather.env\n.git' },
      {
        pattern: 'docker run --rm weather:ignored ls -a /app',
        output: '.\n..\n.dockerignore\nDockerfile\nweather.py',
      },
    ],
  },
};
