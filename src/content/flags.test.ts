// Every flag used in an accepted answer must be in the flag table (tasks.md 3.2).
import { tokenize } from '@/core/matcher/tokenize';
import type { Registry } from '@/core/content/types';
import { validRegistry } from '@/core/content/__fixtures__/valid';

import { commandKey, flagTable } from './flags';
import { registry } from './index';

function unknownFlags(reg: Registry): string[] {
  const unknown: string[] = [];
  for (const sf of reg.sessions) {
    for (const challenge of sf.challenges) {
      if (challenge.kind === 'correct' || challenge.fix.kind !== 'typed') continue;
      for (const answer of challenge.fix.accepted) {
        const { tokens } = tokenize(answer);
        const key = commandKey(tokens);
        if (!key) continue;
        const table = flagTable[key];
        const known = new Set([
          ...table.value,
          ...Object.keys(table.aliases),
          ...Object.values(table.aliases),
        ]);
        for (const token of tokens.slice(2)) {
          if (!token.startsWith('-')) break;
          const name = token.split('=')[0];
          if (!known.has(name)) unknown.push(`${challenge.id}: ${name}`);
        }
      }
    }
  }
  return unknown;
}

describe('flag table', () => {
  it('covers every flag in accepted answers', () => {
    expect(unknownFlags(registry)).toEqual([]);
    expect(unknownFlags(validRegistry)).toEqual([]);
  });
});
