import { shuffled } from './shuffle';

const items = ['a', 'b', 'c', 'd'];

describe('answer order', () => {
  it('keeps every option, once', () => {
    expect([...shuffled(items, 7, 'k')].sort()).toEqual(items);
  });

  it('gives the same order for the same attempt and stage', () => {
    expect(shuffled(items, 42, 'ch-1:risk')).toEqual(shuffled(items, 42, 'ch-1:risk'));
  });

  it('does not change the original list', () => {
    const copy = [...items];
    shuffled(items, 3, 'k');
    expect(items).toEqual(copy);
  });

  it('puts the first-written option first only about a quarter of the time', () => {
    let first = 0;
    for (let seed = 0; seed < 2000; seed++)
      if (shuffled(items, seed, 'ch:risk')[0] === 'a') first++;
    expect(first / 2000).toBeGreaterThan(0.2);
    expect(first / 2000).toBeLessThan(0.3);
  });
});
