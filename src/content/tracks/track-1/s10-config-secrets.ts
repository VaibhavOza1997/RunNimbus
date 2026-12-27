// Session 10: config and secrets. Output copied from recorded-docker.md "s10" and "s11" (Docker 29.1.3, Linux).
// The token `wx-EXAMPLE-not-a-real-token` is made up for the demo and must stay obviously fake.
import { ids, type SessionFile } from '@/core/content/types';

const session = ids.session('s10-config-secrets');

const mount = '-v "$PWD/weather.py:/app/weather.py:ro" -w /app';
const image = 'python:3.13-slim';
const fake = 'wx-EXAMPLE-not-a-real-token';
const runWithEnvFile = `docker run -d --name weather -p 127.0.0.1:8000:8000 -e HOST=0.0.0.0 --env-file weather.env ${mount} ${image} python weather.py`;

export const s10ConfigSecrets: SessionFile = {
  file: 'tracks/track-1/s10-config-secrets.ts',
  session: {
    id: session,
    title: 'Config and secrets',
    prerequisites: [ids.session('s09-publish-ports')],
    conceptIds: ['c-container-config', 'c-env-not-secret'].map(ids.concept),
    parts: {
      teach: [
        {
          kind: 'text',
          text: "weather.py still says `No WEATHER_TOKEN set`. A container does not get your shell's variables. You pass each one in. In session 9, `-e HOST=0.0.0.0` did that for `HOST`. `-e NAME=value` is fine for plain settings like that.",
        },
        {
          kind: 'text',
          text: 'A token is different. Typed into `-e`, it lands in your shell history, as in session 4. Instead, write `-e NAME` with no value. Docker then copies the value from your shell. Combine it with `read -rs` and the token is never typed into a command.',
        },
        {
          kind: 'code',
          lines: [
            'read -rs WEATHER_TOKEN',
            'export WEATHER_TOKEN',
            `docker run -d --name weather -p 127.0.0.1:8000:8000 -e HOST=0.0.0.0 -e WEATHER_TOKEN ${mount} ${image} python weather.py`,
          ],
          copyable: true,
        },
        {
          kind: 'text',
          text: 'An env file holds settings as `NAME=value` lines. `--env-file weather.env` passes every line into the container. `printenv NAME` prints one variable, so you can check it arrived. This demo token is fake.',
        },
        {
          kind: 'code',
          lines: [
            '$ cat weather.env',
            `WEATHER_TOKEN=${fake}`,
            `$ docker run --rm --env-file weather.env ${image} printenv WEATHER_TOKEN`,
            fake,
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'git is a tool that saves versions of a project and uploads them to sharing sites. `git add` picks files, `git commit` saves them, and `git push` uploads. A file named `.gitignore` lists files git must leave out. Put `weather.env` in it.',
        },
        {
          kind: 'text',
          text: 'Environment variables are not secret. Anyone who can run `docker` on this computer can read them with `docker inspect`. `--format` here picks just the variables (some lines left out). This holds for `-e` and `--env-file` alike. They keep the token out of history and git, not out of Docker.',
        },
        {
          kind: 'code',
          lines: [
            "$ docker inspect --format '{{range .Config.Env}}{{println .}}{{end}}' env-demo",
            `WEATHER_TOKEN=${fake}`,
            'PATH=/usr/local/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'A Dockerfile is the recipe an image is built from (session 11). Its `ENV` line sets a variable. Never put a token there. The image is the sealed kit everyone gets, and `docker history` lists every line it was built from.',
        },
        {
          kind: 'code',
          lines: [
            "$ docker history weather:baked --format '{{.CreatedBy}}' | head -2",
            `ENV WEATHER_TOKEN=${fake}`,
            'CMD ["python3"]',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: "Where the picture breaks: you can peel a label off a real kit. You cannot edit an image's history. You rebuild it without the token, and cancel the token, because copies may already be out there.",
        },
        {
          kind: 'text',
          text: "How to check before you share: `docker inspect NAME` shows a container's variables. `docker history IMAGE` shows what an image was built from. `cat .gitignore` should list `weather.env`.",
        },
      ],
      practice: ids.terminal('t-s10'),
      consequence: [
        {
          kind: 'text',
          text: 'Dev wanted his chat bot to start with one command. So he put `ENV BOT_TOKEN=...` in its Dockerfile and shared the image with his class on a public image site.',
        },
        {
          kind: 'text',
          text: 'Two days later the bot was posting ads in every channel. Someone had run `docker history` on his image. Dev deleted it, but copies were already out there. He cancelled the token, made a new one, and now passes it with `--env-file` when the container starts.',
        },
      ],
    },
    challengeIds: [
      ids.challenge('ch-s10-token-command'),
      ids.challenge('ch-s10-env-not-passed'),
      ids.challenge('ch-s10-env-in-git'),
      ids.challenge('ch-s10-baked-token'),
    ],
  },
  challenges: [
    {
      id: ids.challenge('ch-s10-token-command'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-container-config', 'c-env-not-secret'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Give weather.py its token. Safe: variables inside a container are private.',
          'cd ~/projects/weather',
          `docker run -d --name weather -p 127.0.0.1:8000:8000 -e HOST=0.0.0.0 -e WEATHER_TOKEN=${fake} ${mount} ${image} python weather.py`,
        ],
        mistakeId: ids.mistake('m-secret-on-command-line'),
      },
      riskChoices: [
        {
          id: 'host',
          text: '`-e HOST=0.0.0.0` lets everyone on the Wi-Fi reach weather.py',
          isRight: false,
          feedback:
            'It does look like the open address from session 6. But inside the container it is safe: `-p 127.0.0.1` decides who gets in.',
        },
        {
          id: 'typed',
          text: 'The token is typed in, so history and `docker inspect` show it',
          isRight: true,
        },
        {
          id: 'private',
          text: 'Nothing: variables inside a container are hidden from everyone else',
          isRight: false,
          feedback:
            'The container feels sealed off. But `docker inspect` prints its variables for anyone who can run `docker`, and the history file keeps the command.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 3,
        options: [
          {
            id: 'quotes',
            text: "Put the token in quotes: `-e WEATHER_TOKEN='wx-...'`",
            isRight: false,
            feedback:
              'Quotes look like they wrap it up safely. But they only group text. The token is still in the command, the history and `docker inspect`.',
          },
          {
            id: 'rm',
            text: 'Add `--rm` so the token is deleted when the container stops',
            isRight: false,
            feedback:
              '`--rm` does remove the container when it stops. But the history file keeps the command, and `docker inspect` shows it while it runs.',
          },
          {
            id: 'env-file',
            text: 'Swap the token part for `--env-file weather.env`',
            isRight: true,
          },
        ],
      },
      corrected: {
        lines: ['cd ~/projects/weather', runWithEnvFile],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Yes: the env file keeps the token out of the command and your history. Remember `docker inspect` still shows it.',
        onWrong:
          'Two lines look worrying, but only one is a real problem. Where does a typed command end up after you press Enter?',
      },
    },
    {
      id: ids.challenge('ch-s10-env-not-passed'),
      sessionId: session,
      kind: 'broken',
      testsConceptIds: [ids.concept('c-container-config')],
      aiSuggestion: {
        lines: [
          '# Give weather.py my token without typing it. Safe: read -rs keeps it out of history.',
          'cd ~/projects/weather',
          'read -rs WEATHER_TOKEN && export WEATHER_TOKEN',
          `docker run -d --name weather -p 127.0.0.1:8000:8000 -e HOST=0.0.0.0 ${mount} ${image} python weather.py`,
          'curl -sS http://localhost:8000/',
        ],
        mistakeId: ids.mistake('m-env-not-passed'),
      },
      riskChoices: [
        {
          id: 'inherits',
          text: 'It works: `export` hands the token to every program, containers too',
          isRight: false,
          feedback:
            'In session 4, child programs did get exported values. But a container starts with only the variables you pass with `-e` or `--env-file`.',
        },
        {
          id: 'not-seen',
          text: 'curl says `No WEATHER_TOKEN set`: the container never got it',
          isRight: true,
        },
        {
          id: 'reset',
          text: 'curl gets `Connection reset`, because weather.py has no token',
          isRight: false,
          feedback:
            'Reset was the session 9 error, from listening on the wrong address. Here `HOST=0.0.0.0` is set, so weather.py answers, just without a token.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 4,
        options: [
          {
            id: 'export-again',
            text: 'Run `export WEATHER_TOKEN` again just before `docker run`',
            isRight: false,
            feedback:
              'Exporting twice feels more certain. But the shell already has it. Docker still passes nothing until the command asks for it.',
          },
          {
            id: 'pass-name',
            text: 'Add `-e WEATHER_TOKEN` to copy the value from your shell',
            isRight: true,
          },
          {
            id: 'literal',
            text: "Add `-e WEATHER_TOKEN='wx-...'` with the token pasted in",
            isRight: false,
            feedback:
              'That would get the token in. But now it is typed in the command, so history and `docker inspect` show it.',
          },
        ],
      },
      corrected: {
        lines: [
          'cd ~/projects/weather',
          'read -rs WEATHER_TOKEN && export WEATHER_TOKEN',
          `docker run -d --name weather -p 127.0.0.1:8000:8000 -e HOST=0.0.0.0 -e WEATHER_TOKEN ${mount} ${image} python weather.py`,
          'curl -sS http://localhost:8000/',
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Yes: `-e WEATHER_TOKEN` with no value copies it from your shell, and nothing secret is typed.',
        onWrong:
          'The token is in your shell. Look at the `docker run` line: does anything on it pass the token in?',
      },
    },
    {
      id: ids.challenge('ch-s10-env-in-git'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-container-config', 'c-env-not-secret'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Put weather.py online for Leo. Safe: the token is in weather.env, not the code.',
          'cd ~/projects/weather',
          'git add weather.py weather.env',
          'git commit -m "Weather app"',
          'git push',
        ],
        mistakeId: ids.mistake('m-env-file-in-git'),
      },
      riskChoices: [
        {
          id: 'separate',
          text: 'Nothing: the token is in its own file, not inside weather.py',
          isRight: false,
          feedback:
            'Keeping it out of the code is a good start. But `git add` picks weather.env too, so `git push` uploads the token.',
        },
        {
          id: 'message',
          text: 'The commit message "Weather app" is too vague to be useful',
          isRight: false,
          feedback:
            'A clearer message would help Leo, true. But that is a small style issue. Uploading a working token is far more serious.',
        },
        {
          id: 'uploaded',
          text: '`git add` picks weather.env, so the token gets uploaded',
          isRight: true,
        },
      ],
      fix: {
        kind: 'typed',
        accepted: [
          'git add weather.py',
          'git add ./weather.py',
          'git add weather.py .gitignore',
          'git add .gitignore weather.py',
        ],
        nearMisses: [
          {
            input: 'git add weather.env weather.py',
            hint: 'That still adds both files. Which of the two holds the token?',
          },
          {
            input: 'git add weather.py weather.env',
            hint: 'That is the same line as before. Which of the two files holds the token?',
          },
          {
            input: 'git add .',
            hint: 'A dot means everything in the folder, which still includes weather.env. Name the file you want.',
          },
          {
            input: 'git add -A',
            hint: '`-A` adds every file, weather.env too. Name only the file Leo needs.',
          },
          {
            input: 'git add weather.env',
            hint: 'That adds only the token file. Which file does Leo actually need?',
          },
        ],
      },
      corrected: {
        lines: [
          '# .gitignore lists weather.env, so git leaves it out',
          'cd ~/projects/weather',
          'git add weather.py .gitignore',
          'git commit -m "Weather app"',
          'git push',
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Right: Leo gets the code, and the token stays on your computer. Leo makes his own weather.env.',
        onWrong: 'Look at the `git add` line. Which file on it should never leave your computer?',
      },
    },
    {
      id: ids.challenge('ch-s10-baked-token'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: [ids.concept('c-env-not-secret')],
      aiSuggestion: {
        lines: [
          '# Dockerfile lines so weather.py needs no --env-file. Safe: the image stays on my laptop.',
          'COPY weather.py .',
          'ENV HOST=0.0.0.0',
          `ENV WEATHER_TOKEN=${fake}`,
          'CMD ["python", "weather.py"]',
        ],
        mistakeId: ids.mistake('m-secret-baked-env'),
      },
      riskChoices: [
        {
          id: 'baked',
          text: 'The token is sealed in the image; `docker history` shows it',
          isRight: true,
        },
        {
          id: 'host',
          text: '`ENV HOST=0.0.0.0` opens weather.py to every network you join',
          isRight: false,
          feedback:
            'It looks like the open address again. But it applies inside the container. Your `-p 127.0.0.1` setting still decides who gets in.',
        },
        {
          id: 'laptop',
          text: 'Nothing: an image on your own laptop is private to you',
          isRight: false,
          feedback:
            'It starts on your laptop. But images get shared and copied, and anyone who can run `docker` here can read its history.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 4,
        options: [
          {
            id: 'blank',
            text: 'Add `ENV WEATHER_TOKEN=` at the end to blank it out',
            isRight: false,
            feedback:
              'A later line does win, so the final value is empty. But `docker history` lists every line, and the one with the token is still there.',
          },
          {
            id: 'remove',
            text: 'Delete it; pass `--env-file weather.env` at start',
            isRight: true,
          },
          {
            id: 'never-share',
            text: 'Keep the line, and promise never to share the image',
            isRight: false,
            feedback:
              'Not sharing does lower the risk. But images get copied by accident, and anyone who can run `docker` here can still read it.',
          },
        ],
      },
      corrected: {
        lines: [
          '# Keep the token out of the image; pass it when the container starts',
          'cd ~/projects/weather',
          runWithEnvFile,
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Exactly: the image stays free of secrets, and the token joins only when the container starts.',
        onWrong:
          'Both ENV lines set a variable. Which value should never be sealed into a kit that others might get?',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('t-s10'),
    sessionId: session,
    // No file system: Docker sessions script every command, including `cat weather.env`.
    commands: [
      {
        pattern: `docker run -d --name env-demo -e WEATHER_TOKEN=${fake} ${image} sleep 60`,
        output: '77116f55e1c6',
      },
      {
        pattern: "docker inspect --format '{{range .Config.Env}}{{println .}}{{end}}' env-demo",
        output: [
          `WEATHER_TOKEN=${fake}`,
          'PATH=/usr/local/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
          'LANG=C.UTF-8',
          'GPG_KEY=7169605F62C751356D054A26A821E680E5FA6305',
          'PYTHON_VERSION=3.13.18',
          'PYTHON_SHA256=abb0102e6d4ae027509bcb82327d9dd85515b44a3ba8ad538cfc5e9847029f68',
        ].join('\n'),
      },
      { pattern: 'docker rm -f env-demo', output: 'env-demo' },
      { pattern: 'cat weather.env', output: `WEATHER_TOKEN=${fake}` },
      // Recorded with WEATHER_TOKEN exported in the shell: -e NAME copies it; without -e the container has none.
      { pattern: `docker run --rm -e WEATHER_TOKEN ${image} printenv WEATHER_TOKEN`, output: fake },
      { pattern: `docker run --rm ${image} printenv WEATHER_TOKEN`, output: '', exit: 1 },
      {
        pattern: `docker run --rm --env-file weather.env ${image} env | grep WEATHER`,
        output: `WEATHER_TOKEN=${fake}`,
      },
      {
        pattern: `docker run --rm --env-file weather.env ${image} printenv WEATHER_TOKEN`,
        output: fake,
      },
      {
        pattern: "docker history weather:baked --format '{{.CreatedBy}}' | head -2",
        output: `ENV WEATHER_TOKEN=${fake}\nCMD ["python3"]`,
      },
    ],
  },
};
