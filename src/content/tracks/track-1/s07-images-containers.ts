// Session 7: images and containers. Output copied from recorded-docker.md (Docker 29.1.3, Linux).
import { ids, type SessionFile } from '@/core/content/types';

const session = ids.session('s07-images-containers');

export const s07ImagesContainers: SessionFile = {
  file: 'tracks/track-1/s07-images-containers.ts',
  session: {
    id: session,
    title: 'Images and containers',
    prerequisites: [ids.session('s06-localhost-ports')],
    conceptIds: ['c-container-process', 'c-image-container'].map(ids.concept),
    parts: {
      teach: [
        {
          kind: 'text',
          text: 'A container is a process. It is a normal process on your computer, like the ones `ps` showed in session 6. Docker is the program that runs containers. It gives each one its own private files, network and list of users. So it cannot see your other files or processes.',
        },
        {
          kind: 'text',
          text: 'An image is what a container starts from. Think of it as a sealed recipe kit. It holds the program, its Python and every file it needs, packed and read-only. A container is one kit being cooked: a running process made from the image.',
        },
        {
          kind: 'text',
          text: 'One image can start many containers, all the same. Where the picture breaks: cooking uses up a kit, but an image is never used up. If you write code, an image is like a class, and a container is like an object made from it.',
        },
        {
          kind: 'text',
          text: 'Your laptop has its own Python. So does Leo\'s, and the versions may differ. Code that works on one laptop can fail on another. People call this "works on my machine". An image packs its own Python, so everyone who uses that image gets the same one.',
        },
        {
          kind: 'code',
          lines: [
            '$ python3 --version',
            'Python 3.12.3',
            '$ docker run --rm python:3.13-slim python --version',
            'Python 3.13.18',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: '`docker run IMAGE COMMAND` starts a container from an image and runs the command inside it. Here the image is `python:3.13-slim`, and everything after it is the command. `--rm` deletes the container when the command ends. The first run downloads the image, so it takes longer.',
        },
        {
          kind: 'code',
          lines: [
            'docker run --rm python:3.13-slim python --version',
            'docker run --rm python:3.13-slim python -c \'print("hello from a container")\'',
          ],
          copyable: true,
        },
        {
          kind: 'text',
          text: 'The container ends when its command ends. It is not a small computer that you log into and leave running. Commands you type after `docker run` finishes run on your laptop again. To run something inside, put it after the image name.',
        },
        {
          kind: 'text',
          text: 'Inside, the files come from the image, not from your laptop. The file `/etc/os-release` names the Linux system. In this image it is Debian, even on an Ubuntu laptop. The `| head -2` runs on your laptop and keeps the first two lines.',
        },
        {
          kind: 'code',
          lines: [
            '$ docker run --rm python:3.13-slim cat /etc/os-release | head -2',
            'PRETTY_NAME="Debian GNU/Linux 13 (trixie)"',
            'NAME="Debian GNU/Linux"',
          ],
          copyable: false,
        },
        {
          kind: 'text',
          text: 'By default, the command inside runs as root, the all-powerful user from session 3. `docker run --rm python:3.13-slim whoami` prints `root`. Session 12 shows how to change that. `docker images python:3.13-slim` lists the image you downloaded and its size.',
        },
        {
          kind: 'text',
          text: 'On macOS and Windows, Docker Desktop runs one hidden Linux system, and containers are processes inside it. The commands are the same.',
        },
      ],
      practice: ids.terminal('t-s07'),
      consequence: [
        {
          kind: 'text',
          text: '"Works for me," said Dev, and shared a short Python script that checks quiz answers. On Leo\'s laptop it stopped with an error, on a line Dev had never had trouble with.',
        },
        {
          kind: 'text',
          text: "They spent the evening comparing laptops. Dev had a newer Python than Leo, and the script used something Leo's version did not have. Now they both run it in one image, `python:3.13-slim`, and it behaves the same everywhere. What habit would have saved that evening?",
        },
      ],
    },
    challengeIds: [ids.challenge('ch-s07-type-after-run'), ids.challenge('ch-s07-test-on-laptop')],
  },
  challenges: [
    {
      id: ids.challenge('ch-s07-type-after-run'),
      sessionId: session,
      kind: 'broken',
      testsConceptIds: ['c-container-process', 'c-image-container'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Check which Python weather.py gets in the python:3.13-slim image. Safe: it only reads.',
          'docker run --rm python:3.13-slim',
          'python3 --version',
        ],
        mistakeId: ids.mistake('m-container-as-vm'),
      },
      riskChoices: [
        {
          id: 'inside',
          text: 'It shows Python 3.13.18, because line 3 runs inside the container',
          isRight: false,
          feedback:
            'Line 2 feels like stepping into a small computer. But the container ends at once, so line 3 runs on your laptop.',
        },
        {
          id: 'laptop',
          text: 'Line 3 runs on your laptop, so it shows Python 3.12.3 instead',
          isRight: true,
        },
        {
          id: 'error',
          text: 'Line 2 fails with an error, because no command follows the image',
          isRight: false,
          feedback:
            'A command does seem to be missing. But the image has a default command, so line 2 starts, finds nothing to do and ends quietly.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 2,
        options: [
          {
            id: 'and',
            text: 'docker run --rm python:3.13-slim && python3 --version',
            isRight: false,
            feedback:
              '`&&` joins them, so it looks like one step. But it waits for the container to end, then runs `python3` on your laptop.',
          },
          {
            id: 'sh',
            text: 'docker run --rm python:3.13-slim sh',
            isRight: false,
            feedback:
              'A shell sounds like a way in. But with no input it ends at once too, and line 3 still runs on your laptop.',
          },
          {
            id: 'cmd',
            text: 'docker run --rm python:3.13-slim python --version',
            isRight: true,
          },
        ],
      },
      corrected: {
        lines: [
          '# The command goes after the image, so it runs inside the container',
          'docker run --rm python:3.13-slim python --version',
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          "Yes: put the command after the image, and it runs inside. You get the image's Python 3.13.18.",
        onWrong: 'The container from line 2 ends at once. So where does line 3 run?',
      },
    },
    {
      id: ids.challenge('ch-s07-test-on-laptop'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: [ids.concept('c-image-container')],
      aiSuggestion: {
        lines: [
          '# Test my one-line check before the team runs it in python:3.13-slim. Safe.',
          'python3 -c \'print("hello from a container")\'',
          '# It works on my laptop, so it works in the image too',
        ],
        mistakeId: ids.mistake('m-host-only-works'),
      },
      riskChoices: [
        {
          id: 'copies',
          text: "Nothing: Docker copies your laptop's Python into each container",
          isRight: false,
          feedback:
            'Docker runs on your laptop, so sharing its Python sounds likely. But the image packs its own Python. That is why the versions differ.',
        },
        {
          id: 'same',
          text: 'Nothing: a one-line check runs the same on every Python version',
          isRight: false,
          feedback:
            'Short code feels too simple to break. But each Python version adds and removes features, so even one line can behave differently.',
        },
        {
          id: 'laptop',
          text: "It tests your laptop's Python 3.12.3, not the image's 3.13.18",
          isRight: true,
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 2,
        options: [
          {
            id: 'in-image',
            text: 'Run it inside: `docker run --rm python:3.13-slim python -c`',
            isRight: true,
          },
          {
            id: 'sudo',
            text: 'Run it with `sudo python3 -c` so it uses the system Python',
            isRight: false,
            feedback:
              '`sudo` feels more official. But root starts the same laptop Python, 3.12.3, not the one in the image.',
          },
          {
            id: 'version',
            text: 'First run `python3 --version` to confirm your laptop has Python 3',
            isRight: false,
            feedback:
              'Checking the version is a good habit. But it shows 3.12.3, and the team runs 3.13.18 in the image.',
          },
        ],
      },
      corrected: {
        lines: [
          '# Test the check where the team runs it: in the image',
          'docker run --rm python:3.13-slim python -c \'print("hello from a container")\'',
        ],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Right: test inside the image the team uses, and you test the Python they will get.',
        onWrong:
          'Which Python does `python3` start on your laptop? Which one is packed in the image?',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('t-s07'),
    sessionId: session,
    // Docker session: no pretend file system. Every command is scripted from the recording.
    commands: [
      { pattern: 'python3 --version', output: 'Python 3.12.3' },
      {
        pattern: 'python3 -c \'print("hello from a container")\'',
        output: 'hello from a container',
      },
      // Recorded: with no command and no input, the image's default command ends at once, silently.
      { pattern: 'docker run --rm python:3.13-slim', output: '' },
      { pattern: 'docker run --rm python:3.13-slim sh', output: '' },
      {
        pattern: 'docker run --rm python:3.13-slim python --version',
        output: 'Python 3.13.18',
      },
      {
        pattern: 'docker run --rm python:3.13-slim python -c \'print("hello from a container")\'',
        output: 'hello from a container',
      },
      { pattern: 'docker run --rm python:3.13-slim whoami', output: 'root' },
      {
        pattern: 'docker run --rm python:3.13-slim cat /etc/os-release | head -2',
        output: 'PRETTY_NAME="Debian GNU/Linux 13 (trixie)"\nNAME="Debian GNU/Linux"',
      },
      {
        pattern: 'docker images python:3.13-slim',
        output:
          'WARNING: This output is designed for human readability. For machine-readable output, please use --format.\nIMAGE              ID             DISK USAGE   CONTENT SIZE   EXTRA\npython:3.13-slim   8ecf205d1da0        179MB         45.3MB        ',
      },
    ],
  },
};
