// Rule matcher for typed answers. See specs/answer-matching.
// Deterministic, no network access, never strips characters (only grouping quotes, via tokenize).
import { commandKey, flagTable, type CommandFlags } from '@/content/flags';

import { tokenize } from './tokenize';

export interface MatchTarget {
  accepted: string[];
  nearMisses: { input: string; hint: string }[];
}

export type MatchResult =
  | { result: 'pass'; truncated: boolean }
  | { result: 'nearMiss'; hint: string; truncated: boolean }
  | { result: 'fail'; truncated: boolean };

/** Expand combined short booleans like `-it` into `-i -t` when every letter is a known short flag. */
function expandCluster(token: string, flags: CommandFlags): string[] {
  if (!/^-[A-Za-z]{2,}$/.test(token) || token in flags.aliases) return [token];
  const parts = [...token.slice(1)].map(letter => `-${letter}`);
  return parts.every(p => p in flags.aliases) ? parts : [token];
}

/**
 * A comparable form of a command. For commands in the flag table, flags before the first
 * non-flag argument become a sorted list of `--long=value` entries; everything from the first
 * non-flag argument on (the image and what follows) stays in order. Other commands keep every part in order.
 */
export function canonical(input: string): { parts: string[]; truncated: boolean } {
  const { tokens, truncated } = tokenize(input);
  const key = commandKey(tokens);
  if (key === null) return { parts: tokens, truncated };

  const flags = flagTable[key];
  const rest = tokens.slice(2);
  const flagEntries: string[] = [];
  let i = 0;
  while (i < rest.length && rest[i].startsWith('-') && rest[i] !== '-') {
    for (const piece of expandCluster(rest[i], flags)) {
      const [rawName, inlineValue] = piece.split(/=(.*)/s, 2);
      const name = flags.aliases[rawName] ?? rawName;
      if (inlineValue !== undefined) flagEntries.push(`${name}=${inlineValue}`);
      else if (flags.value.includes(name) && i + 1 < rest.length)
        flagEntries.push(`${name}=${rest[++i]}`);
      else flagEntries.push(name);
    }
    i++;
  }
  return { parts: [...tokens.slice(0, 2), ...flagEntries.sort(), ...rest.slice(i)], truncated };
}

function same(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((part, index) => part === b[index]);
}

export function match(input: string, target: MatchTarget): MatchResult {
  const { parts, truncated } = canonical(input);
  if (target.accepted.some(answer => same(parts, canonical(answer).parts))) {
    return { result: 'pass', truncated };
  }
  const near = target.nearMisses.find(miss => same(parts, canonical(miss.input).parts));
  if (near) return { result: 'nearMiss', hint: near.hint, truncated };
  return { result: 'fail', truncated };
}
