// Compile-time checks for the content schema (tasks.md 2.1). `npm run type-check` fails with
// "Unused '@ts-expect-error'" if any rule below stops being a type error.
import { ids, type CloudyLines, type CorrectChallenge, type Session } from './types';

export const cloudyWithMistake: CloudyLines = {
  onCorrect: 'Nice catch.',
  onWrong: 'Look at the port line.',
  // @ts-expect-error Cloudy lines have no mistake field.
  mistakeId: ids.mistake('m-root-user'),
};

export const correctWithMistake: CorrectChallenge = {
  id: ids.challenge('c1'),
  sessionId: ids.session('s1'),
  kind: 'correct',
  testsConceptIds: [],
  // @ts-expect-error A correct suggestion cannot carry a mistake.
  aiSuggestion: { lines: ['ls'], mistakeId: ids.mistake('m1') },
  corrected: { lines: ['ls'], copyable: true },
  cloudy: { onCorrect: 'Yes.', onWrong: 'Look again.' },
};

export const sessionWithMistake: Session = {
  id: ids.session('s1'),
  title: 'Terminal',
  prerequisites: [],
  conceptIds: [],
  parts: { teach: [], practice: ids.terminal('t1'), consequence: [] },
  challengeIds: [],
  // @ts-expect-error Only aiSuggestion may hold a mistakeId.
  mistakeId: ids.mistake('m1'),
};

// @ts-expect-error IDs are branded; plain strings must go through `ids`.
export const plainStringAsSessionId: Session['id'] = 's1';
