import { registry } from '@/content';

import { reduce, startFlow, type FlowEvent, type FlowState } from './flow';
import { addToTally, emptyTally, starsFor } from './score';

const s03 = registry.sessions.find(f => f.session.id === 's03-users-permissions')!;

function play(events: FlowEvent[]) {
  let state: FlowState = startFlow();
  let tally = emptyTally();
  for (const event of events) {
    const after = reduce(s03, state, event);
    tally = addToTally(s03, state, event, after, tally);
    state = after;
  }
  return { state, tally };
}

const toChallenges: FlowEvent[] = [{ type: 'next' }, { type: 'next' }, { type: 'next' }];

describe('session score', () => {
  it('gives 3 stars for a clean run and records the mistake caught', () => {
    const { state, tally } = play([
      ...toChallenges,
      { type: 'flag' },
      { type: 'chooseRisk', id: 'everyone' },
      { type: 'selectLine', line: 2 },
      { type: 'chooseFix', id: 'ux' },
    ]);
    expect(state.step).toMatchObject({ kind: 'challenge', index: 0 });
    expect(tally).toEqual({ wrong: 0, shownMe: false, caught: ['m-chmod-777'] });
    expect(starsFor(tally)).toBe(3);
  });

  it('counts wrong answers, and "show me" caps the run at 1 star', () => {
    const wrong = play([
      ...toChallenges,
      { type: 'accept' },
      { type: 'flag' },
      { type: 'chooseRisk', id: 'delete' },
    ]);
    expect(wrong.tally.wrong).toBe(2);
    expect(starsFor(wrong.tally)).toBe(2);

    const helped = play([
      ...toChallenges,
      { type: 'accept' },
      { type: 'accept' },
      { type: 'showMe' },
    ]);
    expect(helped.tally.shownMe).toBe(true);
    expect(starsFor(helped.tally)).toBe(1);
  });

  it('maps wrong answers to stars', () => {
    expect(starsFor({ wrong: 0, shownMe: false, caught: [] })).toBe(3);
    expect(starsFor({ wrong: 2, shownMe: false, caught: [] })).toBe(2);
    expect(starsFor({ wrong: 3, shownMe: false, caught: [] })).toBe(1);
  });

  it('ignores events that change nothing', () => {
    const { tally } = play([{ type: 'flag' }, { type: 'accept' }]);
    expect(tally).toEqual(emptyTally());
  });
});
