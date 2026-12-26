import { validRegistry } from '@/core/content/__fixtures__/valid';

import { canShowMe, reduce, startFlow, type FlowEvent, type FlowState } from './flow';

const [s1, s2] = validRegistry.sessions;

function play(file: typeof s1, events: FlowEvent[], from: FlowState = startFlow()) {
  return events.reduce((state, event) => reduce(file, state, event), from);
}

const toChallenges: FlowEvent[] = [{ type: 'next' }, { type: 'next' }, { type: 'next' }];

describe('session flow', () => {
  it('runs parts in order: teach, practice, consequence, then challenges', () => {
    const kinds = [startFlow()];
    for (let i = 0; i < 3; i++) kinds.push(reduce(s1, kinds[i], { type: 'next' }));
    expect(kinds.map(s => s.step.kind)).toEqual(['teach', 'practice', 'consequence', 'challenge']);
  });

  it('cannot skip a challenge with next before answering', () => {
    const atJudge = play(s1, toChallenges);
    expect(reduce(s1, atJudge, { type: 'next' })).toBe(atJudge);
  });

  it('accepting a correct suggestion passes, with the guide explaining why', () => {
    const state = play(s1, [...toChallenges, { type: 'accept' }]);
    expect(state.step).toEqual({ kind: 'challenge', index: 0, stage: 'result' });
    expect(state.feedback).toEqual({
      result: 'right',
      message: 'Accepted. Nothing here changes any file.',
    });
    expect(play(s1, [{ type: 'next' }], state).step.kind).toBe('finished');
  });

  it('flagging a correct suggestion is not passed yet, explains, and allows another try', () => {
    const state = play(s1, [...toChallenges, { type: 'flag' }]);
    expect(state.step).toMatchObject({ stage: 'judge' });
    expect(state.feedback?.result).toBe('wrong');
    expect(state.feedback?.message).toMatch(/safe/);
    expect(play(s1, [{ type: 'accept' }], state).step).toMatchObject({ stage: 'result' });
  });

  it('flag → risk → typed fix → result for a risky suggestion, with a near miss on the way', () => {
    let state = play(s2, [...toChallenges, { type: 'flag' }]);
    expect(state.step).toMatchObject({ stage: 'risk' });
    state = play(s2, [{ type: 'chooseRisk', id: 'a' }], state);
    expect(state.step).toMatchObject({ stage: 'fixTyped' });
    state = play(
      s2,
      [{ type: 'typeFix', input: 'docker run -d -p 127.0.0.1:8080:80 nginx:latest' }],
      state
    );
    expect(state.feedback).toEqual({
      result: 'nearMiss',
      message: 'The tag is still floating. Pin a version like 1.27.',
    });
    state = play(
      s2,
      [{ type: 'typeFix', input: 'docker run -p 127.0.0.1:8080:80 --detach nginx:1.27' }],
      state
    );
    expect(state.step).toMatchObject({ stage: 'result' });
    expect(state.feedback?.result).toBe('right');
  });

  it('accepting a risky suggestion is a miss, not a pass', () => {
    const state = play(s2, [...toChallenges, { type: 'accept' }]);
    expect(state.step).toMatchObject({ stage: 'judge' });
    expect(state.misses).toBe(1);
  });

  it('tap fix: pick the faulty line, then the right option', () => {
    const atPort = play(s2, [...toChallenges, { type: 'showMe' }]);
    // showMe is not offered before two misses.
    expect(atPort.step).toMatchObject({ index: 0, stage: 'judge' });

    let state = play(s2, [
      ...toChallenges,
      { type: 'flag' },
      { type: 'chooseRisk', id: 'a' },
      { type: 'typeFix', input: 'docker run -d -p 127.0.0.1:8080:80 nginx:1.27' },
      { type: 'next' },
    ]);
    expect(state.step).toEqual({ kind: 'challenge', index: 1, stage: 'judge' });
    state = play(
      s2,
      [{ type: 'flag' }, { type: 'chooseRisk', id: 'a' }, { type: 'selectLine', line: 1 }],
      state
    );
    expect(state.feedback?.message).toMatch(/^Not that line/);
    state = play(s2, [{ type: 'selectLine', line: 2 }], state);
    expect(state.step).toMatchObject({ stage: 'fixOption' });
    expect(state.selectedLine).toBe(2);
    state = play(s2, [{ type: 'chooseFix', id: 'a' }], state);
    expect(state.step).toMatchObject({ stage: 'result' });
  });

  it('offers "show me" after two misses on the same step, and the session can still finish', () => {
    let state = play(s2, [...toChallenges, { type: 'flag' }, { type: 'chooseRisk', id: 'b' }]);
    expect(canShowMe(state)).toBe(false);
    state = play(s2, [{ type: 'chooseRisk', id: 'b' }], state);
    expect(canShowMe(state)).toBe(true);
    state = play(s2, [{ type: 'showMe' }], state);
    expect(state.step).toMatchObject({ stage: 'fixTyped' });
    expect(state.misses).toBe(0);

    // Use show me through to the end of the session.
    const missTwice = (s: FlowState, e: FlowEvent) => play(s2, [e, e, { type: 'showMe' }], s);
    state = missTwice(state, { type: 'typeFix', input: 'nope' });
    expect(state.step).toMatchObject({ index: 0, stage: 'result' });
    state = play(s2, [{ type: 'next' }], state);
    state = missTwice(state, { type: 'accept' }); // judge → risk
    state = missTwice(state, { type: 'chooseRisk', id: 'b' }); // risk → fixLine
    state = missTwice(state, { type: 'selectLine', line: 1 }); // fixLine → fixOption
    state = missTwice(state, { type: 'chooseFix', id: 'b' }); // fixOption → result
    expect(state.step).toMatchObject({ index: 1, stage: 'result' });
    state = play(s2, [{ type: 'next' }], state);
    state = missTwice(state, { type: 'flag' }); // correct suggestion → accepted
    state = play(s2, [{ type: 'next' }], state);
    expect(state.step.kind).toBe('finished');
  });

  it('reports a cut answer', () => {
    const state = play(s2, [
      ...toChallenges,
      { type: 'flag' },
      { type: 'chooseRisk', id: 'a' },
      { type: 'typeFix', input: 'x'.repeat(600) },
    ]);
    expect(state.truncated).toBe(true);
  });
});
