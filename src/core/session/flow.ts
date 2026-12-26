// Session flow state machine (task 8.1, specs/ai-suggestion-review and learning-content "Session
// teaching order"). Plain data in, plain data out: the screen only draws the state and sends events.
//
// Parts always run in order: teach → practice → consequence → each challenge.
// A challenge runs: judge (accept or flag) → name the risk → fix (tap a line then an option,
// or type a command) → result with the corrected version. A correct suggestion ends at judge, or
// asks "why is it safe?" (the reason stage) when it has safe choices. A wrong option that has its
// own feedback shows that instead of Cloudy's general line.
// Wrong answers never cost anything; after two misses on the same step, "show me" is offered.
import type { Challenge, SessionFile } from '@/core/content/types';
import { match } from '@/core/matcher/match';

export type Stage = 'judge' | 'risk' | 'reason' | 'fixLine' | 'fixOption' | 'fixTyped' | 'result';

export type Step =
  | { kind: 'teach' }
  | { kind: 'practice' }
  | { kind: 'consequence' }
  | { kind: 'challenge'; index: number; stage: Stage }
  | { kind: 'finished' };

export interface Feedback {
  result: 'right' | 'wrong' | 'nearMiss';
  message: string;
}

export interface FlowState {
  step: Step;
  /** Wrong answers on the current stage only; reset when the stage changes. */
  misses: number;
  feedback: Feedback | null;
  /** The matcher cut the last typed answer to 500 characters. */
  truncated: boolean;
  /** Line chosen in the tap-fix step, kept so the panel can show it selected. */
  selectedLine: number | null;
}

export type FlowEvent =
  | { type: 'next' }
  | { type: 'accept' }
  | { type: 'flag' }
  | { type: 'chooseRisk'; id: string }
  | { type: 'chooseReason'; id: string }
  | { type: 'selectLine'; line: number }
  | { type: 'chooseFix'; id: string }
  | { type: 'typeFix'; input: string }
  | { type: 'showMe' };

export const SHOW_ME_AFTER = 2;

export function startFlow(): FlowState {
  return {
    step: { kind: 'teach' },
    misses: 0,
    feedback: null,
    truncated: false,
    selectedLine: null,
  };
}

export function currentChallenge(file: SessionFile, state: FlowState): Challenge | null {
  return state.step.kind === 'challenge' ? file.challenges[state.step.index] : null;
}

export function canShowMe(state: FlowState): boolean {
  return (
    state.step.kind === 'challenge' &&
    state.step.stage !== 'result' &&
    state.misses >= SHOW_ME_AFTER
  );
}

function at(index: number, stage: Stage, extra: Partial<FlowState> = {}): FlowState {
  return {
    step: { kind: 'challenge', index, stage },
    misses: 0,
    feedback: null,
    truncated: false,
    selectedLine: null,
    ...extra,
  };
}

function miss(
  state: FlowState,
  message: string,
  result: Feedback['result'] = 'wrong',
  extra: Partial<FlowState> = {}
): FlowState {
  return { ...state, misses: state.misses + 1, feedback: { result, message }, ...extra };
}

function passed(state: FlowState, index: number, message: string): FlowState {
  return {
    ...at(index, 'result'),
    feedback: { result: 'right', message },
    selectedLine: state.selectedLine,
  };
}

function fixStage(challenge: Challenge): Stage {
  if (challenge.kind === 'correct') return 'result';
  return challenge.fix.kind === 'tap' ? 'fixLine' : 'fixTyped';
}

export function reduce(file: SessionFile, state: FlowState, event: FlowEvent): FlowState {
  const { step } = state;

  if (event.type === 'next') {
    switch (step.kind) {
      case 'teach':
        return { ...startFlow(), step: { kind: 'practice' } };
      case 'practice':
        return { ...startFlow(), step: { kind: 'consequence' } };
      case 'consequence':
        return file.challenges.length
          ? at(0, 'judge')
          : { ...startFlow(), step: { kind: 'finished' } };
      case 'challenge':
        if (step.stage !== 'result') return state;
        return step.index + 1 < file.challenges.length
          ? at(step.index + 1, 'judge')
          : { ...startFlow(), step: { kind: 'finished' } };
      default:
        return state;
    }
  }

  if (step.kind !== 'challenge') return state;
  const challenge = file.challenges[step.index];
  const { index, stage } = step;

  if (event.type === 'showMe') {
    if (!canShowMe(state)) return state;
    return reduce(file, { ...state, misses: 0 }, solution(challenge, state));
  }

  switch (stage) {
    case 'judge':
      if (event.type === 'accept') {
        if (challenge.kind !== 'correct') return miss(state, challenge.cloudy.onWrong);
        return challenge.safeChoices?.length
          ? at(index, 'reason')
          : passed(state, index, challenge.cloudy.onAccept ?? challenge.cloudy.onCorrect);
      }
      if (event.type === 'flag') {
        return challenge.kind === 'correct'
          ? miss(state, challenge.cloudy.onWrong)
          : at(index, 'risk');
      }
      return state;

    case 'risk': {
      if (event.type !== 'chooseRisk' || challenge.kind === 'correct') return state;
      const chosen = challenge.riskChoices.find(c => c.id === event.id);
      return chosen?.isRight
        ? at(index, fixStage(challenge))
        : miss(state, chosen?.feedback ?? challenge.cloudy.onWrong);
    }

    case 'reason': {
      if (event.type !== 'chooseReason' || challenge.kind !== 'correct') return state;
      const chosen = challenge.safeChoices?.find(c => c.id === event.id);
      return chosen?.isRight
        ? passed(state, index, challenge.cloudy.onAccept ?? challenge.cloudy.onCorrect)
        : miss(state, chosen?.feedback ?? challenge.cloudy.onWrong);
    }

    case 'fixLine':
      if (
        event.type !== 'selectLine' ||
        challenge.kind === 'correct' ||
        challenge.fix.kind !== 'tap'
      )
        return state;
      return event.line === challenge.fix.faultyLine
        ? at(index, 'fixOption', { selectedLine: event.line })
        : miss(state, `Not that line. ${challenge.cloudy.onWrong}`, 'wrong', {
            selectedLine: event.line,
          });

    case 'fixOption':
      if (
        event.type !== 'chooseFix' ||
        challenge.kind === 'correct' ||
        challenge.fix.kind !== 'tap'
      )
        return state;
      {
        const chosen = challenge.fix.options.find(o => o.id === event.id);
        return chosen?.isRight
          ? passed(state, index, challenge.cloudy.onCorrect)
          : miss(state, chosen?.feedback ?? challenge.cloudy.onWrong);
      }

    case 'fixTyped': {
      if (
        event.type !== 'typeFix' ||
        challenge.kind === 'correct' ||
        challenge.fix.kind !== 'typed'
      )
        return state;
      const result = match(event.input, challenge.fix);
      if (result.result === 'pass')
        return { ...passed(state, index, challenge.cloudy.onCorrect), truncated: result.truncated };
      if (result.result === 'nearMiss')
        return miss(state, result.hint, 'nearMiss', { truncated: result.truncated });
      return miss(state, challenge.cloudy.onWrong, 'wrong', { truncated: result.truncated });
    }

    default:
      return state;
  }
}

/** The event that answers the current stage correctly, used by "show me". */
function solution(challenge: Challenge, state: FlowState): FlowEvent {
  const stage = state.step.kind === 'challenge' ? state.step.stage : 'result';
  if (challenge.kind === 'correct')
    return stage === 'reason'
      ? { type: 'chooseReason', id: challenge.safeChoices!.find(c => c.isRight)!.id }
      : { type: 'accept' };
  switch (stage) {
    case 'judge':
      return { type: 'flag' };
    case 'risk':
      return { type: 'chooseRisk', id: challenge.riskChoices.find(c => c.isRight)!.id };
    case 'fixLine':
      return {
        type: 'selectLine',
        line: challenge.fix.kind === 'tap' ? challenge.fix.faultyLine : 1,
      };
    case 'fixOption':
      return {
        type: 'chooseFix',
        id: challenge.fix.kind === 'tap' ? challenge.fix.options.find(o => o.isRight)!.id : '',
      };
    default:
      return {
        type: 'typeFix',
        input: challenge.fix.kind === 'typed' ? challenge.fix.accepted[0] : '',
      };
  }
}
