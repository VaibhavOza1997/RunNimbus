import { brokenFixtures } from './__fixtures__/broken';
import { cloneValid, validRegistry } from './__fixtures__/valid';
import { ids } from './types';
import { formatError, validate } from './validate';

describe('content validator', () => {
  it('accepts the valid fixture', () => {
    expect(validate(validRegistry).map(formatError)).toEqual([]);
  });

  it.each(brokenFixtures.map(f => [f.name, f] as const))('rejects: %s', (_name, fixture) => {
    const errors = validate(fixture.registry);
    const match = errors.find(
      e => e.rule === fixture.rule && e.file === fixture.file && e.id === fixture.id
    );
    expect(match).toBeDefined();
    expect(formatError(match!)).toMatch(
      new RegExp(`^${fixture.file} ${fixture.id}: ${fixture.rule} - .+`)
    );
  });

  it('lets a partial track skip the count rules', () => {
    const registry = cloneValid();
    registry.track.status = 'partial';
    registry.track.sessionOrder.push(ids.session('fx-s3-unwritten'));
    registry.sessions[1].challenges = registry.sessions[1].challenges.filter(
      c => c.kind !== 'correct'
    );
    registry.sessions[1].session.challengeIds = registry.sessions[1].challenges.map(c => c.id);
    registry.sessions[0].challenges = [];
    registry.sessions[0].session.challengeIds = [];
    const rules = validate(registry).map(e => e.rule);
    expect(rules).not.toContain('session-count');
    expect(rules).not.toContain('correct-count');
    expect(rules).not.toContain('order-list');
  });

  it('checks every choice list: one right answer, unique ids, feedback only on wrong options', () => {
    const registry = cloneValid();
    const risky = registry.sessions[1].challenges.find(c => c.kind !== 'correct');
    if (!risky) throw new Error('fixture');
    risky.riskChoices = risky.riskChoices.map(c => ({ ...c, isRight: true, feedback: 'x' }));
    const correct = registry.sessions[0].challenges.find(c => c.kind === 'correct');
    if (!correct) throw new Error('fixture');
    correct.safeChoices = [
      { id: 'same', text: 'one', isRight: true },
      { id: 'same', text: 'two', isRight: false },
    ];
    const problems = validate(registry)
      .filter(e => e.rule === 'choice-set')
      .map(e => `${e.id} ${e.fix}`)
      .sort();
    expect(problems).toEqual([
      `${correct.id} safeChoices has a repeated option id`,
      `${risky.id} riskChoices needs 2 or more options with exactly one right (2 right)`,
      `${risky.id} riskChoices: feedback is for wrong options only`,
    ]);
  });
});
