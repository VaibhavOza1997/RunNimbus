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
});
