// A small, valid two-session track used by validator tests and the session player test (8.1).
import { ids, type Registry, type SessionFile } from '../../types';

const s1: SessionFile = {
  file: 'tracks/fixture/s1-terminal.ts',
  session: {
    id: ids.session('fx-s1-terminal'),
    title: 'Your first commands',
    prerequisites: [],
    conceptIds: [ids.concept('fx-c-prompt'), ids.concept('fx-c-list-files')],
    parts: {
      teach: [
        { kind: 'text', text: 'The terminal waits for a command after the prompt.' },
        { kind: 'code', lines: ['ls -la'], copyable: true },
      ],
      practice: ids.terminal('fx-t1'),
      consequence: [{ kind: 'text', text: 'Without -a, hidden files stay hidden.' }],
    },
    challengeIds: [ids.challenge('fx-ch-ls')],
  },
  challenges: [
    {
      id: ids.challenge('fx-ch-ls'),
      sessionId: ids.session('fx-s1-terminal'),
      kind: 'correct',
      testsConceptIds: [ids.concept('fx-c-list-files')],
      aiSuggestion: { lines: ['ls -la'] },
      corrected: { lines: ['ls -la'], copyable: true },
      cloudy: {
        onCorrect: 'Right: -l shows details and -a shows hidden files.',
        onWrong: 'This one is safe. Read each flag and what it shows.',
        onAccept: 'Accepted. Nothing here changes any file.',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('fx-t1'),
    sessionId: ids.session('fx-s1-terminal'),
    start: { cwd: '/home/student', files: ['/home/student/notes.txt'] },
    commands: [{ pattern: 'ls -la', output: 'notes.txt' }],
  },
};

const s2: SessionFile = {
  file: 'tracks/fixture/s2-images.ts',
  session: {
    id: ids.session('fx-s2-images'),
    title: 'Images and ports',
    prerequisites: [ids.session('fx-s1-terminal')],
    conceptIds: [ids.concept('fx-c-image-tags'), ids.concept('fx-c-localhost')],
    parts: {
      teach: [
        { kind: 'code', lines: ['docker run -d -p 127.0.0.1:8080:80 nginx:1.27'], copyable: true },
      ],
      practice: ids.terminal('fx-t2'),
      consequence: [{ kind: 'text', text: 'A floating tag can pull a different image tomorrow.' }],
    },
    challengeIds: [
      ids.challenge('fx-ch-tag'),
      ids.challenge('fx-ch-port'),
      ids.challenge('fx-ch-ps'),
    ],
  },
  challenges: [
    {
      id: ids.challenge('fx-ch-tag'),
      sessionId: ids.session('fx-s2-images'),
      kind: 'works-but-risky',
      testsConceptIds: [ids.concept('fx-c-image-tags')],
      aiSuggestion: {
        lines: ['docker run -d -p 127.0.0.1:8080:80 nginx:latest'],
        mistakeId: ids.mistake('fx-m-floating-tag'),
      },
      riskChoices: [
        { id: 'a', text: 'The image can change without warning', isRight: true },
        { id: 'b', text: 'The port is open to the whole network', isRight: false },
      ],
      fix: {
        kind: 'typed',
        accepted: ['docker run -d -p 127.0.0.1:8080:80 nginx:1.27'],
        nearMisses: [
          {
            input: 'docker run -d -p 127.0.0.1:8080:80 nginx:latest',
            hint: 'The tag is still floating. Pin a version like 1.27.',
          },
        ],
      },
      corrected: { lines: ['docker run -d -p 127.0.0.1:8080:80 nginx:1.27'], copyable: true },
      cloudy: {
        onCorrect: 'Pinned. Now every run gets the same image.',
        onWrong: 'Look at the part after the colon in nginx.',
      },
    },
    {
      id: ids.challenge('fx-ch-port'),
      sessionId: ids.session('fx-s2-images'),
      kind: 'works-but-risky',
      testsConceptIds: [ids.concept('fx-c-localhost')],
      aiSuggestion: {
        lines: ['docker run -d', '-p 5432:5432', 'postgres:17.2'],
        mistakeId: ids.mistake('fx-m-public-port'),
      },
      riskChoices: [
        { id: 'a', text: 'Anyone on the network can reach the database', isRight: true },
        { id: 'b', text: 'The database runs out of memory', isRight: false },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 2,
        options: [
          { id: 'a', text: '-p 127.0.0.1:5432:5432', isRight: true },
          { id: 'b', text: '-p 5433:5432', isRight: false },
          { id: 'c', text: '-p 0.0.0.0:5432:5432', isRight: false },
        ],
      },
      corrected: { lines: ['docker run -d -p 127.0.0.1:5432:5432 postgres:17.2'], copyable: true },
      cloudy: {
        onCorrect: 'Yes: 127.0.0.1 keeps it on your own machine.',
        onWrong: 'Which line decides who can connect?',
      },
    },
    {
      id: ids.challenge('fx-ch-ps'),
      sessionId: ids.session('fx-s2-images'),
      kind: 'correct',
      testsConceptIds: [ids.concept('fx-c-image-tags')],
      aiSuggestion: { lines: ['docker ps'] },
      corrected: { lines: ['docker ps'], copyable: true },
      cloudy: {
        onCorrect: 'Right: docker ps only lists containers.',
        onWrong: 'This command only reads. Nothing here is risky.',
        onAccept: 'Accepted. It changes nothing.',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('fx-t2'),
    sessionId: ids.session('fx-s2-images'),
    commands: [
      {
        pattern: 'docker ps',
        output: 'CONTAINER ID   IMAGE   COMMAND   CREATED   STATUS   PORTS   NAMES',
      },
    ],
  },
};

export const validRegistry: Registry = {
  track: {
    id: ids.track('fixture'),
    title: 'Fixture track',
    status: 'complete',
    sessionOrder: [s1.session.id, s2.session.id],
  },
  sessions: [s1, s2],
  concepts: [
    { id: ids.concept('fx-c-prompt'), title: 'The prompt', summary: 'Where you type commands.' },
    {
      id: ids.concept('fx-c-list-files'),
      title: 'Listing files',
      summary: 'ls shows what is in a folder.',
    },
    {
      id: ids.concept('fx-c-image-tags'),
      title: 'Image tags',
      summary: 'A tag names one version of an image.',
    },
    {
      id: ids.concept('fx-c-localhost'),
      title: '127.0.0.1',
      summary: 'Only your own machine can connect.',
    },
  ],
  mistakes: [
    {
      id: ids.mistake('fx-m-floating-tag'),
      title: 'Fixture fx-m-floating-tag',
      category: 'supply-chain',
      conceptId: ids.concept('fx-c-image-tags'),
      explanation: ':latest can point to a different image later.',
      sourceNote: 'Docker docs: image tags.',
    },
    {
      id: ids.mistake('fx-m-public-port'),
      title: 'Fixture fx-m-public-port',
      category: 'network-exposure',
      conceptId: ids.concept('fx-c-localhost'),
      explanation: 'Publishing without 127.0.0.1 opens the port to the network.',
      sourceNote: 'Docker docs: published ports.',
    },
  ],
  cases: {
    [ids.challenge('fx-ch-tag')]: {
      accept: [
        'docker run -d -p 127.0.0.1:8080:80 nginx:1.27',
        'docker run -p 127.0.0.1:8080:80 --detach nginx:1.27',
      ],
      reject: ['docker run nginx:1.27 -d -p 127.0.0.1:8080:80'],
      nearMiss: ['docker run -d -p 127.0.0.1:8080:80 nginx:latest'],
    },
  },
};

/** A deep copy that tests can break without touching the original. */
export function cloneValid(): Registry {
  return JSON.parse(JSON.stringify(validRegistry)) as Registry;
}
