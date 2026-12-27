// Content schema for RunNimbus courses. See design.md "Content schema".
// Pure types: no imports from UI, platform or React (enforced by lint, task 6.1).

declare const brand: unique symbol;
type Brand<T extends string> = string & { readonly [brand]: T };

export type TrackId = Brand<'TrackId'>;
export type SessionId = Brand<'SessionId'>;
export type ConceptId = Brand<'ConceptId'>;
export type MistakeId = Brand<'MistakeId'>;
export type ChallengeId = Brand<'ChallengeId'>;
export type TerminalScriptId = Brand<'TerminalScriptId'>;

/** ID constructors: the only place a plain string becomes a branded ID. */
export const ids = {
  track: (id: string) => id as TrackId,
  session: (id: string) => id as SessionId,
  concept: (id: string) => id as ConceptId,
  mistake: (id: string) => id as MistakeId,
  challenge: (id: string) => id as ChallengeId,
  terminal: (id: string) => id as TerminalScriptId,
};

export interface Track {
  id: TrackId;
  title: string;
  /** `partial` is only for a tester preview and is exempt from the count rules; never released publicly. */
  status: 'partial' | 'complete';
  sessionOrder: SessionId[];
}

export type Block =
  { kind: 'text'; text: string } | { kind: 'code'; lines: string[]; copyable: boolean };

export interface Session {
  id: SessionId;
  title: string;
  prerequisites: SessionId[];
  conceptIds: ConceptId[];
  parts: { teach: Block[]; practice: TerminalScriptId; consequence: Block[] };
  challengeIds: ChallengeId[];
}

export interface Concept {
  id: ConceptId;
  title: string;
  summary: string;
}

export type MistakeCategory =
  | 'least-privilege'
  | 'supply-chain'
  | 'secrets'
  | 'network-exposure'
  | 'reproducibility'
  | 'destructive-command';

export interface Mistake {
  id: MistakeId;
  /** Short name for the Field Guide card, such as "chmod 777". */
  title: string;
  category: MistakeCategory;
  conceptId: ConceptId;
  explanation: string;
  sourceNote: string;
}

export interface Choice {
  id: string;
  text: string;
  isRight: boolean;
  /** Shown when this wrong option is picked: why a learner might think it, and why it is not so. */
  feedback?: string;
}

export interface TapFix {
  kind: 'tap';
  /** 1-based line number of the faulty line in the AI suggestion. */
  faultyLine: number;
  options: Choice[];
}

export interface TypedFix {
  kind: 'typed';
  accepted: string[];
  nearMisses: { input: string; hint: string }[];
}

/** Cloudy's lines are plain strings: there is deliberately no place for a mistake reference. */
export interface CloudyLines {
  onCorrect: string;
  onWrong: string;
  onAccept?: string;
}

interface ChallengeBase {
  id: ChallengeId;
  sessionId: SessionId;
  testsConceptIds: ConceptId[];
  corrected: { lines: string[]; copyable: true };
  cloudy: CloudyLines;
}

/** A suggestion with exactly one deliberate mistake. Only `aiSuggestion` may hold a `mistakeId`. */
export interface RiskyChallenge extends ChallengeBase {
  kind: 'works-but-risky' | 'broken';
  aiSuggestion: { lines: string[]; mistakeId: MistakeId };
  riskChoices: Choice[];
  fix: TapFix | TypedFix;
}

/** A suggestion with no mistake: the right answer is to accept it. */
export interface CorrectChallenge extends ChallengeBase {
  kind: 'correct';
  aiSuggestion: { lines: string[] };
  /** "Why is it safe?" asked after accepting, so accepting is a reasoned choice (docs/plans/track1-structure.md). */
  safeChoices?: Choice[];
}

export type Challenge = RiskyChallenge | CorrectChallenge;

export interface TerminalCommand {
  pattern: string;
  output: string;
  /** Exit code for `$?` and `&&`. Default 0; `grep` with no match is 1. */
  exit?: number;
  effect?: { mkdir?: string; cd?: string; rm?: string; touch?: string };
}

/** Extra facts about one pretend file, for `ls -l`, `chmod` and running it with `./`. */
export interface TerminalFileDetails {
  /** Permissions as `ls -l` shows them after the type letter, e.g. `rw-r--r--`. Default `rw-r--r--`. */
  mode?: string;
  /** Size in bytes for `ls -l`. Default 0. */
  size?: number;
  /** What the file prints when run with `./name` (it must also have `x` for its owner). */
  runs?: string;
}

export interface TerminalScript {
  id: TerminalScriptId;
  sessionId: SessionId;
  start?: { cwd: string; files: string[]; details?: Record<string, TerminalFileDetails> };
  commands: TerminalCommand[];
}

export interface RealRunStep {
  title: string;
  command: string;
  copyable: true;
}

/** Matcher test table for a typed-fix challenge. Lives in *.cases.ts files, never bundled. */
export interface Cases {
  accept: string[];
  reject: string[];
  nearMiss: string[];
}

export interface SessionFile {
  /** Path relative to src/content, used in validator messages. */
  file: string;
  session: Session;
  challenges: Challenge[];
  terminalScript: TerminalScript;
  realRunSteps?: RealRunStep[];
}

export interface Registry {
  track: Track;
  sessions: SessionFile[];
  concepts: Concept[];
  mistakes: Mistake[];
  /** Test tables keyed by challenge ID. Supplied by tests only; the app never loads them. */
  cases: Partial<Record<ChallengeId, Cases>>;
}
