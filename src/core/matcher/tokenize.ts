// Quote-aware tokenizer and normaliser for typed answers. See specs/answer-matching.
// It never strips characters other than the quote marks that group a part.

export const MAX_INPUT_LENGTH = 500;

export interface Tokenized {
  tokens: string[];
  /** True when the input was longer than MAX_INPUT_LENGTH and was cut. */
  truncated: boolean;
}

const CURLY_DOUBLE = /[\u201C\u201D\u201E\u201F\u2033]/g;
const CURLY_SINGLE = /[\u2018\u2019\u201A\u201B\u2032]/g;
const LEADING_DASH = /^[\u2013\u2014]/;

/** Straighten phone-keyboard quotes and cut to the length limit. */
export function normalise(input: string): { text: string; truncated: boolean } {
  const truncated = input.length > MAX_INPUT_LENGTH;
  const text = input
    .slice(0, MAX_INPUT_LENGTH)
    .replace(CURLY_DOUBLE, '"')
    .replace(CURLY_SINGLE, "'");
  return { text, truncated };
}

/** An en/em-dash at the start of a part becomes `--`, or `-` before a single character. */
function fixLeadingDash(token: string): string {
  if (!LEADING_DASH.test(token)) return token;
  const rest = token.slice(1);
  return (rest.length > 1 ? '--' : '-') + rest;
}

/**
 * Split on whitespace, keeping text inside single or double quotes together.
 * Quote marks only group: `-e "A=b c"` gives `-e` and `A=b c`. An unclosed quote runs to the end.
 */
export function tokenize(input: string): Tokenized {
  const { text, truncated } = normalise(input);
  const tokens: string[] = [];
  let current = '';
  let inToken = false;
  let quote: '"' | "'" | null = null;

  for (const char of text) {
    if (quote) {
      if (char === quote) quote = null;
      else current += char;
    } else if (char === '"' || char === "'") {
      quote = char;
      inToken = true;
    } else if (/\s/.test(char)) {
      if (inToken) tokens.push(current);
      current = '';
      inToken = false;
    } else {
      current += char;
      inToken = true;
    }
  }
  if (inToken) tokens.push(current);

  return { tokens: tokens.map(fixLeadingDash), truncated };
}
