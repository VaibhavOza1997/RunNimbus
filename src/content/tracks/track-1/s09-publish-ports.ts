// Session 9: publishing ports. Output copied from recorded-docker.md "s09" (Docker 29.1.3, Linux).
// `docker run -d` prints a 64-character ID; the recording kept the first 12 characters.
// The failing weather.py container is named weather-test here (weather in the recording) so the
// stateless practice terminal can give each `docker logs` its own recorded line.
import { ids, type SessionFile } from '@/core/content/types';

const session = ids.session('s09-publish-ports');

const mount = '-v "$PWD/weather.py:/app/weather.py:ro" -w /app';
const image = 'python:3.13-slim';

export const s09PublishPorts: SessionFile = {
  file: 'tracks/track-1/s09-publish-ports.ts',
  session: {
    id: session,
    title: 'Publishing ports',
    prerequisites: [ids.session('s08-run-tags')],
    conceptIds: ['c-container-network', 'c-publish-ports'].map(ids.concept),
    parts: {
      teach: [
        {
          kind: 'text',
          text: "A container gets its own private network, with its own `localhost`. So a server inside it listens on the container's localhost, not yours. Here a file server runs in a container, and `curl` on your computer cannot reach it. (`-sS` hides the progress bar but keeps errors.)",
        },
        {
          kind: 'code',
          lines: [
            `$ docker run -d --name web ${image} python -m http.server 8000`,
            'c5d3a3b3a05d',
            '$ curl -sS http://localhost:8000/',
            "curl: (7) Failed to connect to localhost port 8000 after 0 ms: Couldn't connect to server",
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'Picture each container as a kit cooking in its own closed kitchen. Publishing a port cuts a serving hatch from your side into that kitchen. Where the picture breaks: there is no real wall. Linux just gives the process its own network.',
        },
        {
          kind: 'text',
          text: "`-p 127.0.0.1:8000:8000` publishes a port. Read it in three parts: your address, your port, then the container's port. Your side always comes first. Requests to port 8000 on this computer now go to port 8000 inside.",
        },
        {
          kind: 'code',
          lines: [
            'docker rm -f web',
            `docker run -d --name web -p 127.0.0.1:8000:8000 ${image} python -m http.server 8000`,
          ],
          copyable: true,
        },
        {
          kind: 'text',
          text: 'To check, look at the PORTS column of `docker ps`. Here `--format` keeps only two columns. The arrow reads "your side -> container side". `127.0.0.1` means only this computer can use the hatch.',
        },
        {
          kind: 'code',
          lines: [
            "$ docker ps --format 'table {{.Names}}\\t{{.Ports}}'",
            'NAMES     PORTS',
            'web       127.0.0.1:8000->8000/tcp',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'Leave out the address, as in `-p 8000:8000`, and Docker publishes on every network the computer is on. That is `0.0.0.0`, plus `[::]` for the newer IPv6 addresses. Anyone on your Wi-Fi can reach it, as in session 6.',
        },
        {
          kind: 'code',
          lines: [
            "$ docker ps --format 'table {{.Names}}\\t{{.Ports}}'",
            'NAMES     PORTS',
            'web       0.0.0.0:8000->8000/tcp, [::]:8000->8000/tcp',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'Only one container can use port 8000 on your side. A second one fails with this error (shortened here). Remove the old one with `docker rm -f`, or pick another port on your side, like `-p 127.0.0.1:8001:8000`.',
        },
        {
          kind: 'code',
          lines: [
            `$ docker run -d --name web2 -p 127.0.0.1:8000:8000 ${image} python -m http.server 8000`,
            'docker: Error response from daemon: (...) Bind for 127.0.0.1:8000 failed: port is already allocated',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'Now weather.py. `-v` lends the container your weather.py file, read-only, and `-w /app` starts in that folder. You build a proper image in session 11. `docker logs NAME` shows what the program printed. The request gets in, then fails.',
        },
        {
          kind: 'code',
          lines: [
            '$ docker logs weather-test',
            'weather.py listening on 127.0.0.1:8000',
            '$ curl -sS http://localhost:8000/',
            'curl: (56) Recv failure: Connection reset by peer',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: "Inside the container, 127.0.0.1 is the container's own localhost. The hatch does not lead there, so the connection is reset. `-e HOST=0.0.0.0` sets the `HOST` variable inside the container. Then weather.py listens on the container's network, where the hatch arrives.",
        },
        {
          kind: 'code',
          lines: [
            'cd ~/projects/weather',
            `docker run -d --name weather -p 127.0.0.1:8000:8000 -e HOST=0.0.0.0 ${mount} ${image} python weather.py`,
            'curl -sS http://localhost:8000/',
          ],
          copyable: true,
        },
        {
          kind: 'text',
          text: "Is 0.0.0.0 risky here? No. Inside, it only covers the container's private network. Who can reach it from outside is set by your side of `-p`, which is 127.0.0.1. So weather.py answers, and only this computer can ask.",
        },
        {
          kind: 'code',
          lines: [
            '$ docker logs weather',
            'weather.py listening on 0.0.0.0:8000',
            '$ curl -sS http://localhost:8000/',
            'No WEATHER_TOKEN set',
          ],
          copyable: false,
        },
      ],
      practice: ids.terminal('t-s09'),
      consequence: [
        {
          kind: 'text',
          text: "Priya ran her quiz app in a container at coding club, with `-p 8000:8000`. Across the room, Tomás typed her laptop's address into his phone. The quiz opened, answer page and all.",
        },
        {
          kind: 'text',
          text: '"Is that meant to be public?" he asked. It was not. Priya ran `docker ps` and saw `0.0.0.0:8000` in the PORTS column. She started it again with `-p 127.0.0.1:8000:8000`, and his phone could no longer load it.',
        },
      ],
    },
    challengeIds: [
      ids.challenge('ch-s09-container-localhost'),
      ids.challenge('ch-s09-publish-all'),
      ids.challenge('ch-s09-full-command'),
    ],
  },
  challenges: [
    {
      id: ids.challenge('ch-s09-container-localhost'),
      sessionId: session,
      kind: 'broken',
      testsConceptIds: ['c-container-network', 'c-publish-ports'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Run weather.py in a container and open it here. Safe: only this computer can reach it.',
          'cd ~/projects/weather',
          `docker run -d --name weather -p 127.0.0.1:8000:8000 ${mount} ${image} python weather.py`,
          'curl -sS http://localhost:8000/',
        ],
        mistakeId: ids.mistake('m-app-binds-container-localhost'),
      },
      riskChoices: [
        {
          id: 'same-localhost',
          text: "Nothing: `-p` joins your localhost to the container's localhost",
          isRight: false,
          feedback:
            'Both are called localhost, so they feel like one place. But the container has its own, and the published port does not lead there.',
        },
        {
          id: 'reset',
          text: 'Connection reset: weather.py listens on its own localhost',
          isRight: true,
        },
        {
          id: 'not-published',
          text: '`Failed to connect`: port 8000 was never published to your side',
          isRight: false,
          feedback:
            'That is what happens with no `-p` at all. Here `-p` is present, so the request gets in and is then reset inside.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 3,
        options: [
          {
            id: 'host-local',
            text: 'Add `-e HOST=127.0.0.1` so weather.py matches the `-p` address',
            isRight: false,
            feedback:
              'Matching addresses looks tidy. But inside the container, 127.0.0.1 is its own localhost, which is the problem. weather.py already uses it.',
          },
          {
            id: 'host-all',
            text: "Add `-e HOST=0.0.0.0` so it listens on the container's network",
            isRight: true,
          },
          {
            id: 'publish-all',
            text: 'Change it to `-p 8000:8000` so the port opens to more networks',
            isRight: false,
            feedback:
              'A wider door sounds like it lets more in. But weather.py still listens only on its own localhost, and now the Wi-Fi can try too.',
          },
        ],
      },
      corrected: {
        lines: [
          'cd ~/projects/weather',
          `docker run -d --name weather -p 127.0.0.1:8000:8000 -e HOST=0.0.0.0 ${mount} ${image} python weather.py`,
          'curl -sS http://localhost:8000/',
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Yes: with `HOST=0.0.0.0` inside, the published port reaches weather.py, and `127.0.0.1` keeps it to this computer.',
        onWrong:
          "The port is published. Which localhost is weather.py listening on: yours, or the container's?",
      },
    },
    {
      id: ids.challenge('ch-s09-publish-all'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-publish-ports'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Run weather.py in a container on port 8000. Safe: containers are isolated.',
          'cd ~/projects/weather',
          `docker run -d --name weather -p 8000:8000 -e HOST=0.0.0.0 ${mount} ${image} python weather.py`,
          "docker ps --format 'table {{.Names}}\\t{{.Ports}}'",
        ],
        mistakeId: ids.mistake('m-publish-all-interfaces'),
      },
      riskChoices: [
        {
          id: 'host-env',
          text: '`-e HOST=0.0.0.0` opens weather.py to the whole Wi-Fi',
          isRight: false,
          feedback:
            "In session 6, 0.0.0.0 did mean every network. Inside a container it covers only the container's network. Your side of `-p` decides the rest.",
        },
        {
          id: 'isolated',
          text: 'Nothing: a container is isolated, so only you can reach it',
          isRight: false,
          feedback:
            'It is isolated until you publish a port. `-p 8000:8000` with no address publishes on every network, as `docker ps` shows.',
        },
        {
          id: 'every-network',
          text: '`-p 8000:8000` publishes on every network, Wi-Fi included',
          isRight: true,
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 3,
        options: [
          {
            id: 'zeros',
            text: 'Use `-p 0.0.0.0:8000:8000` so the address is written out',
            isRight: false,
            feedback:
              'Writing the address looks careful. But 0.0.0.0 on your side is every network, the same as leaving it out.',
          },
          {
            id: 'host-local',
            text: 'Keep `-p 8000:8000` and set `-e HOST=127.0.0.1` instead',
            isRight: false,
            feedback:
              'HOST worked on your laptop in session 6. Inside, it breaks weather.py, and your side of `-p` is still every network.',
          },
          {
            id: 'loopback',
            text: 'Use `-p 127.0.0.1:8000:8000` to keep it to this computer',
            isRight: true,
          },
        ],
      },
      corrected: {
        lines: [
          'cd ~/projects/weather',
          `docker run -d --name weather -p 127.0.0.1:8000:8000 -e HOST=0.0.0.0 ${mount} ${image} python weather.py`,
          "docker ps --format 'table {{.Names}}\\t{{.Ports}}'",
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Right: an address on your side of `-p` keeps the hatch to this computer. `docker ps` will show `127.0.0.1:8000`.',
        onWrong:
          'Look at the `-p` value. Which address does Docker use on your side when none is written?',
      },
    },
    {
      id: ids.challenge('ch-s09-full-command'),
      sessionId: session,
      kind: 'correct',
      testsConceptIds: ['c-container-network', 'c-publish-ports'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Run weather.py in a container, reachable only from this laptop. Safe.',
          'cd ~/projects/weather',
          `docker run -d --name weather -p 127.0.0.1:8000:8000 -e HOST=0.0.0.0 ${mount} ${image} python weather.py`,
          "docker ps --format 'table {{.Names}}\\t{{.Ports}}'",
        ],
      },
      corrected: {
        lines: [
          'cd ~/projects/weather',
          `docker run -d --name weather -p 127.0.0.1:8000:8000 -e HOST=0.0.0.0 ${mount} ${image} python weather.py`,
          "docker ps --format 'table {{.Names}}\\t{{.Ports}}'",
        ],
        copyable: true,
      },
      safeChoices: [
        {
          id: 'wifi',
          text: 'It is risky: `HOST=0.0.0.0` lets everyone on the Wi-Fi in',
          isRight: false,
          feedback:
            'On your laptop, 0.0.0.0 did mean that. Inside the container it is only the private network. The way in is set by `127.0.0.1`.',
        },
        {
          id: 'host-side',
          text: 'Your side of `-p` is 127.0.0.1: only this computer reaches it',
          isRight: true,
        },
        {
          id: 'never',
          text: 'Containers can never be reached from outside, whatever `-p` says',
          isRight: false,
          feedback:
            'Containers are separate until a port is published. With `-p 8000:8000`, `docker ps` showed `0.0.0.0:8000`: every network.',
        },
      ],
      cloudy: {
        onCorrect:
          'Exactly: 0.0.0.0 inside lets the hatch reach weather.py, and 127.0.0.1 outside keeps the hatch to you.',
        onWrong: 'This one is fine. Look at which side of the container each address belongs to.',
        onAccept:
          'Good call: 0.0.0.0 looks scary, but here it is inside the container. The `-p` address is what counts.',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('t-s09'),
    sessionId: session,
    // No file system: Docker sessions script every command. Scripted commands have no state,
    // so `docker ps` always shows the safe 127.0.0.1 line and curl always shows the working answer.
    commands: [
      {
        pattern: `docker run -d --name web ${image} python -m http.server 8000`,
        output: 'c5d3a3b3a05d',
      },
      {
        pattern: 'curl -sS http://localhost:8000/ | head -3',
        output:
          "curl: (7) Failed to connect to localhost port 8000 after 0 ms: Couldn't connect to server",
      },
      { pattern: 'docker rm -f web', output: 'web' },
      {
        pattern: `docker run -d --name web -p 127.0.0.1:8000:8000 ${image} python -m http.server 8000`,
        output: 'f46ab65cec3f',
      },
      {
        pattern: "docker ps --format 'table {{.Names}}\\t{{.Ports}}'",
        output: 'NAMES     PORTS\nweb       127.0.0.1:8000->8000/tcp',
      },
      {
        pattern: `docker run -d --name web2 -p 127.0.0.1:8000:8000 ${image} python -m http.server 8000`,
        output:
          "docker: Error response from daemon: failed to set up container networking: driver failed programming external connectivity on endpoint web2 (96f4d6969cc79dd4d0e6d95fcafa6e0563345b5bef1b2b7b1dd5e1e748160c28): Bind for 127.0.0.1:8000 failed: port is already allocated\n\nRun 'docker run --help' for more information",
        exit: 125,
      },
      {
        pattern: `docker run -d --name web -p 8000:8000 ${image} python -m http.server 8000`,
        output: '7b0af0ff0432',
      },
      {
        pattern: `docker run -d --name weather-test -p 127.0.0.1:8000:8000 ${mount} ${image} python weather.py`,
        output: 'ddb7125c337f',
      },
      { pattern: 'docker logs weather-test', output: 'weather.py listening on 127.0.0.1:8000' },
      { pattern: 'docker rm -f weather-test', output: 'weather-test' },
      {
        pattern: `docker run -d --name weather -p 127.0.0.1:8000:8000 -e HOST=0.0.0.0 ${mount} ${image} python weather.py`,
        output: '4b65a1a87bdc',
      },
      { pattern: 'docker logs weather', output: 'weather.py listening on 0.0.0.0:8000' },
      { pattern: 'curl -sS http://localhost:8000/', output: 'No WEATHER_TOKEN set' },
      { pattern: 'docker rm -f weather', output: 'weather' },
    ],
  },
};
