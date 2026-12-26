// Runs every typed-fix challenge's test table through the matcher (tasks.md 3.4).
import { validRegistry } from '@/core/content/__fixtures__/valid';
import type { Registry } from '@/core/content/types';
import { match } from '@/core/matcher/match';

import { registry } from './index';
import { track1Cases } from './tracks/track-1/cases';

function tableProblems(reg: Registry): string[] {
  const problems: string[] = [];
  for (const sf of reg.sessions) {
    for (const challenge of sf.challenges) {
      if (challenge.kind === 'correct' || challenge.fix.kind !== 'typed') continue;
      const cases = reg.cases[challenge.id];
      if (!cases) {
        problems.push(`${challenge.id}: no test table`);
        continue;
      }
      const check = (input: string, expected: string) => {
        const actual = match(input, challenge.fix as Parameters<typeof match>[1]).result;
        if (actual !== expected)
          problems.push(`${challenge.id}: "${input}" gave ${actual}, expected ${expected}`);
      };
      cases.accept.forEach(input => check(input, 'pass'));
      cases.reject.forEach(input => check(input, 'fail'));
      cases.nearMiss.forEach(input => check(input, 'nearMiss'));
    }
  }
  return problems;
}

describe('matcher test tables', () => {
  it('pass for the fixture track', () => {
    expect(tableProblems(validRegistry)).toEqual([]);
  });

  it('pass for Track 1', () => {
    expect(tableProblems({ ...registry, cases: track1Cases })).toEqual([]);
  });

  it('fail when a row is wrong', () => {
    const broken: Registry = {
      ...validRegistry,
      cases: { ...validRegistry.cases },
    };
    const id = Object.keys(broken.cases)[0] as keyof Registry['cases'];
    broken.cases[id] = { accept: ['docker run nginx:1.27'], reject: [], nearMiss: [] };
    expect(tableProblems(broken)).toHaveLength(1);
  });
});
