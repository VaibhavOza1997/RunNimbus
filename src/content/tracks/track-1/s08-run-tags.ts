// Session 8: run, stop and tags. Output copied from recorded-docker.md (Docker 29.1.3, Linux).
import { ids, type SessionFile } from '@/core/content/types';

const session = ids.session('s08-run-tags');

export const s08RunTags: SessionFile = {
  file: 'tracks/track-1/s08-run-tags.ts',
  session: {
    id: session,
    title: 'Run, stop and tags',
    prerequisites: [ids.session('s07-images-containers')],
    conceptIds: ['c-container-lifecycle', 'c-image-tags'].map(ids.concept),
    parts: {
      teach: [
        {
          kind: 'text',
          text: 'In session 7, `--rm` deleted each container when its command ended. A server never ends by itself. `-d` (detach) runs the container in the background and gives your prompt back. `--name web` gives it a name you choose. Docker prints a long ID, and the first 12 characters are enough.',
        },
        {
          kind: 'code',
          lines: [
            '$ docker run -d --name web python:3.13-slim python -m http.server 8000',
            '31a2ecfd87ac',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: '`docker ps` lists running containers, like `ps` lists processes. It shows the ID, the image, the command, how long it has run, and the name. The PORTS column is empty for now. Session 9 fills it in.',
        },
        {
          kind: 'code',
          lines: [
            '$ docker ps',
            'CONTAINER ID   IMAGE              COMMAND                  CREATED         STATUS         PORTS     NAMES',
            '31a2ecfd87ac   python:3.13-slim   "python -m http.serv…"   2 seconds ago   Up 2 seconds             web',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: '`docker stop web` stops it, like `kill` stops a process. Docker asks politely first. This server did not answer, so after 10 seconds Docker forced it. If no container has that name, Docker tells you.',
        },
        {
          kind: 'code',
          lines: [
            '$ docker stop web',
            'web',
            '$ docker stop nothing',
            'Error response from daemon: No such container: nothing',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'A stopped container still exists. `docker ps` hides it, but `docker ps -a` shows it too. Below, `--filter` and `--format` keep only its name and status. `Exited (137)` means it stopped with exit code 137, because Docker forced it.',
        },
        {
          kind: 'code',
          lines: [
            "$ docker ps -a --filter name=web --format 'table {{.Names}}\\t{{.Status}}'",
            'NAMES     STATUS',
            'web       Exited (137) Less than a second ago',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: '`docker rm web` deletes the stopped container, like `rm` deletes a file. There is no undo. The image stays, so you can start a new container from it at any time. Here is the whole cycle:',
        },
        {
          kind: 'code',
          lines: [
            'docker run -d --name web python:3.13-slim python -m http.server 8000',
            'docker ps',
            'docker stop web',
            'docker rm web',
          ],
          copyable: true,
        },
        {
          kind: 'text',
          text: "Each new container starts with the image's files and nothing else. Files it writes stay in that one container. When the container is deleted, by `docker rm` or `--rm`, its files go too. Below, `sh -c '...'` runs a short shell line inside.",
        },
        {
          kind: 'code',
          lines: [
            "$ docker run --name tmp python:3.13-slim sh -c 'echo my notes > /tmp/notes.txt && cat /tmp/notes.txt'",
            'my notes',
            '$ docker rm tmp',
            'tmp',
          ],
          copyable: false,
        },
        {
          kind: 'code',
          lines: [
            '$ docker run --rm python:3.13-slim cat /tmp/notes.txt',
            'cat: /tmp/notes.txt: No such file or directory',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'In kit terms, cooking changes what is in the pan, never the sealed kits on the shelf. Where the picture breaks: a stopped container is not thrown out yet. Its files stay until `docker rm`. Keep work you need on your own computer.',
        },
        {
          kind: 'text',
          text: '`python:3.13-slim` has two parts. `python` is the image name. `3.13-slim` is the tag, a label for one version. Here it means Python 3.13 on a smaller ("slim") Debian. `docker images` lists the images you have.',
        },
        {
          kind: 'code',
          lines: [
            '$ docker images python:3.13-slim',
            'WARNING: This output is designed for human readability. For machine-readable output, please use --format.',
            'IMAGE              ID             DISK USAGE   CONTENT SIZE   EXTRA',
            'python:3.13-slim   8ecf205d1da0        179MB         45.3MB',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'An image name with no tag, like `python`, means `python:latest`. `latest` does not mean tested or stable. It is a label the publisher can move to any new image. For `python`, it moves to each new Python release, so your code may suddenly run on a newer Python.',
        },
        {
          kind: 'text',
          text: 'So pin a tag, like `python:3.13-slim`, and everyone gets the same Python. It still gets small fixes (3.13.18 today), but it stays Python 3.13.',
        },
      ],
      practice: ids.terminal('t-s08'),
      consequence: [
        {
          kind: 'text',
          text: "Maya's coding club ran its quiz bot in the `python` image, with no tag. It worked for months on everyone's laptop.",
        },
        {
          kind: 'text',
          text: 'Then a new member downloaded the image for the first time. On that laptop the bot stopped with an error at start-up. On the old laptops it still worked. It took a whole Saturday to see why: the same name now meant a newer Python. What one change keeps every laptop on the same Python?',
        },
      ],
    },
    challengeIds: [
      ids.challenge('ch-s08-latest-tag'),
      ids.challenge('ch-s08-notes-gone'),
      ids.challenge('ch-s08-clean-up'),
    ],
  },
  challenges: [
    {
      id: ids.challenge('ch-s08-latest-tag'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: [ids.concept('c-image-tags')],
      aiSuggestion: {
        lines: [
          '# Start the team test server with the same Python for everyone. Safe: latest is stable.',
          'docker run -d --name web python:latest python -m http.server 8000',
          'docker ps',
        ],
        mistakeId: ids.mistake('m-latest-tag'),
      },
      riskChoices: [
        {
          id: 'tested',
          text: 'Nothing: `latest` is the newest version that passed all its tests',
          isRight: false,
          feedback:
            'The word sounds like a seal of approval. But `latest` is only a label, and nobody checks it against your code.',
        },
        {
          id: 'moves',
          text: '`latest` is a moving label, so laptops can get different Pythons',
          isRight: true,
        },
        {
          id: 'slow',
          text: 'It downloads the whole image again on every run, which is slow',
          isRight: false,
          feedback:
            'Downloads do take a while the first time. But Docker reuses an image it already has. The real problem is that the label moves.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 2,
        options: [
          {
            id: 'no-tag',
            text: 'Drop the tag and use `python`, so Docker picks the right version',
            isRight: false,
            feedback:
              'No tag looks neutral. But Docker fills in `latest` for you, so nothing changes.',
          },
          {
            id: 'pinned',
            text: 'Use `python:3.13-slim`, a tag that stays on Python 3.13',
            isRight: true,
          },
          {
            id: 'three',
            text: 'Use `python:3`, since a number is a fixed version',
            isRight: false,
            feedback:
              '`3` looks like a version number. But it is also a moving label: it jumps to each new 3.x release.',
          },
        ],
      },
      corrected: {
        lines: [
          'docker run -d --name web python:3.13-slim python -m http.server 8000',
          'docker ps',
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Exactly: a pinned tag like `3.13-slim` gives every laptop the same Python, today and next month.',
        onWrong: 'Who decides which image `latest` points to, and can that change next month?',
      },
    },
    {
      id: ids.challenge('ch-s08-notes-gone'),
      sessionId: session,
      kind: 'broken',
      testsConceptIds: ['c-container-lifecycle'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Save my notes in a container, then read them back later. Safe.',
          "docker run --rm python:3.13-slim sh -c 'echo my notes > /tmp/notes.txt'",
          'docker run --rm python:3.13-slim cat /tmp/notes.txt',
        ],
        mistakeId: ids.mistake('m-files-in-container'),
      },
      riskChoices: [
        {
          id: 'same-image',
          text: 'Line 3 prints `my notes`, because both lines use the same image',
          isRight: false,
          feedback:
            'Same image sounds like the same place. But each `docker run` makes a new container, and the image itself never changes.',
        },
        {
          id: 'permission',
          text: 'Line 3 fails with `Permission denied`, because `/tmp` belongs to root',
          isRight: false,
          feedback:
            'Errors about files often are permissions. But the command runs as root here. The file simply is not there.',
        },
        {
          id: 'missing',
          text: 'Line 3 fails with `No such file`: it runs in a fresh container',
          isRight: true,
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 2,
        options: [
          {
            id: 'host',
            text: 'Save them on your computer: `echo my notes > notes.txt`',
            isRight: true,
          },
          {
            id: 'no-rm',
            text: 'Drop `--rm` from line 2, so line 3 can still find the file',
            isRight: false,
            feedback:
              'Then the first container is kept, true. But line 3 still makes a brand-new container, which has no notes.',
          },
          {
            id: 'sudo',
            text: 'Use `sudo docker run` on line 2 so the file is kept',
            isRight: false,
            feedback:
              '`sudo` feels like it makes things stick. But the file still lives in that one container and goes when it is deleted.',
          },
        ],
      },
      corrected: {
        lines: [
          '# Keep notes on your own computer, not inside a container',
          'echo my notes > notes.txt',
          'cat notes.txt',
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Yes: a container is easy to throw away, so keep files you need on your own computer.',
        onWrong: 'Line 3 starts a new container. What files does a new container start with?',
      },
    },
    {
      id: ids.challenge('ch-s08-clean-up'),
      sessionId: session,
      kind: 'correct',
      testsConceptIds: ['c-container-lifecycle'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Clean up my old test server named web. Safe: it is my own container.',
          'docker ps',
          'docker stop web',
          'docker rm web',
        ],
      },
      corrected: {
        lines: ['docker ps', 'docker stop web', 'docker rm web'],
        copyable: true,
      },
      safeChoices: [
        {
          id: 'image',
          text: 'Risky: `docker rm` deletes the python image, so you must download it again',
          isRight: false,
          feedback:
            '"rm" sounds like it removes everything. But it deletes only the container. The image stays for the next run.',
        },
        {
          id: 'container',
          text: '`docker rm` deletes only the stopped container named `web`',
          isRight: true,
        },
        {
          id: 'backup',
          text: 'Safe, because `docker stop` keeps a backup of its files',
          isRight: false,
          feedback:
            'Stopping does keep the files for now. But `docker rm` then deletes them for good. It is fine here because a test server holds nothing you need.',
        },
      ],
      cloudy: {
        onCorrect:
          'Right: `docker ps` shows it, `stop` ends the process, and `rm` deletes just that container.',
        onWrong:
          'This one is fine. Think about what `docker rm` deletes, and what it leaves alone.',
        onAccept:
          'Good: `stop` and `rm` sound harsh, but cleaning up your own old container is the right move.',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('t-s08'),
    sessionId: session,
    // Docker session: no pretend file system. Scripted commands are stateless: each gives its
    // recorded output every time. `docker run -d` printed a 64-character ID, cut to 12 when recorded.
    commands: [
      {
        pattern: 'docker run -d --name web python:3.13-slim python -m http.server 8000',
        output: '31a2ecfd87ac',
      },
      {
        pattern: 'docker ps',
        output:
          'CONTAINER ID   IMAGE              COMMAND                  CREATED         STATUS         PORTS     NAMES\n31a2ecfd87ac   python:3.13-slim   "python -m http.serv…"   2 seconds ago   Up 2 seconds             web',
      },
      {
        pattern: "docker ps --format 'table {{.ID}}\\t{{.Image}}\\t{{.Status}}\\t{{.Names}}'",
        output:
          'CONTAINER ID   IMAGE              STATUS         NAMES\n31a2ecfd87ac   python:3.13-slim   Up 2 seconds   web',
      },
      { pattern: 'docker stop web', output: 'web' },
      {
        pattern: "docker ps -a --filter name=web --format 'table {{.Names}}\\t{{.Status}}'",
        output: 'NAMES     STATUS\nweb       Exited (137) Less than a second ago',
      },
      { pattern: 'docker rm web', output: 'web' },
      {
        pattern:
          "docker run --name tmp python:3.13-slim sh -c 'echo my notes > /tmp/notes.txt && cat /tmp/notes.txt'",
        output: 'my notes',
      },
      { pattern: 'docker rm tmp', output: 'tmp' },
      {
        pattern: 'docker run --rm python:3.13-slim cat /tmp/notes.txt',
        output: 'cat: /tmp/notes.txt: No such file or directory',
        exit: 1,
      },
      {
        pattern: 'docker stop nothing',
        output: 'Error response from daemon: No such container: nothing',
        exit: 1,
      },
      {
        pattern: 'docker images python:3.13-slim',
        output:
          'WARNING: This output is designed for human readability. For machine-readable output, please use --format.\nIMAGE              ID             DISK USAGE   CONTENT SIZE   EXTRA\npython:3.13-slim   8ecf205d1da0        179MB         45.3MB        ',
      },
    ],
  },
};
