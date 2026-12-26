// Session score for the game layer (docs/plans/game-and-scale.md, phase 1a). Stars measure accuracy,
// never speed or time: they come from wrong answers and "show me" in the challenges. A mistake counts as
// caught when its challenge is finished, with or without help, because the Field Guide is for revision.
import type { SessionFile } from '@/core/content/types';
import type { Stars } from '@/core/progress/progress';

import type { FlowEvent, FlowState } from './flow';

export interface Tally {
  /** Wrong answers across all challenges. Near misses (a typed answer that is almost right) do not count. */
  wrong: number;
  /** "Show me" was used at least once. */
  shownMe: boolean;
  /** Mistake IDs from the flawed suggestions finished in this run. */
  caught: string[];
}

export const emptyTally = (): Tally => ({ wrong: 0, shownMe: false, caught: [] });

/** Update the tally for one event, given the state before and after it. Pure. */
export function addToTally(
  file: SessionFile,
  before: FlowState,
  event: FlowEvent,
  after: FlowState,
  tally: Tally
): Tally {
  if (after === before) return tally;
  let next = tally;
  if (event.type === 'showMe') next = { ...next, shownMe: true };
  else if (after.misses > before.misses && after.feedback?.result === 'wrong')
    next = { ...next, wrong: next.wrong + 1 };

  const finishedNow =
    after.step.kind === 'challenge' &&
    after.step.stage === 'result' &&
    !(before.step.kind === 'challenge' && before.step.stage === 'result');
  if (finishedNow && after.step.kind === 'challenge') {
    const challenge = file.challenges[after.step.index];
    if (
      challenge &&
      challenge.kind !== 'correct' &&
      !next.caught.includes(challenge.aiSuggestion.mistakeId)
    )
      next = { ...next, caught: [...next.caught, challenge.aiSuggestion.mistakeId] };
  }
  return next;
}

/** 3 stars: no wrong answers and no help. 2: one or two wrong answers, no help. 1: finished. */
export function starsFor(tally: Tally): Stars {
  if (tally.shownMe) return 1;
  if (tally.wrong === 0) return 3;
  return tally.wrong <= 2 ? 2 : 1;
}
