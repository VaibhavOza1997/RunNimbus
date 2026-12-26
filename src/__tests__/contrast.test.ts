// WCAG 2.2 AA contrast for every text/background and control pair the components actually use
// (openspec/changes/production-ready-site, spec "Accessible visual system").
import { Colors } from '@/ui/theme';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

type Pair = [foreground: keyof typeof Colors, background: keyof typeof Colors, minimum: number];

const TEXT = 4.5;
const NON_TEXT = 3; // control borders and focus rings (WCAG 1.4.11)

const pairs: Pair[] = [
  // Light page
  ['textPrimary', 'background', TEXT],
  ['textPrimary', 'surface', TEXT],
  ['textPrimary', 'primarySoft', TEXT],
  ['textSecondary', 'background', TEXT],
  ['textSecondary', 'surface', TEXT],
  ['textSecondary', 'primarySoft', TEXT],
  ['primary', 'background', TEXT],
  ['primary', 'surface', TEXT],
  ['primary', 'primarySoft', TEXT],
  ['onPrimary', 'primary', TEXT],
  ['onPrimary', 'danger', TEXT],
  ['textPrimary', 'surfaceElevated', TEXT],
  ['success', 'surface', TEXT],
  ['warning', 'surface', TEXT],
  ['warning', 'background', TEXT],
  ['error', 'surface', TEXT],
  ['border', 'surface', NON_TEXT],
  ['border', 'background', NON_TEXT],
  ['textPrimary', 'background', NON_TEXT], // focus outline on light backgrounds
  // Stickers
  ['textPrimary', 'sticker', TEXT],
  ['textSecondary', 'paperGrid', TEXT], // muted text crossing a grid line
  ['textPrimary', 'stickerPeach', TEXT],
  ['stickerPeachText', 'stickerPeach', TEXT],
  ['primary', 'primarySoft', TEXT],
  ['ink', 'background', NON_TEXT], // sticker outlines
  // Dark blocks
  ['onDark', 'terminalBg', TEXT],
  ['onDarkMuted', 'terminalBg', TEXT],
  ['terminalText', 'terminalBg', TEXT],
  ['terminalPrompt', 'terminalBg', TEXT],
  ['terminalError', 'terminalBg', TEXT],
  ['focusOnDark', 'terminalBg', NON_TEXT],
  // Practice AI panel
  ['onDark', 'aiBg', TEXT],
  ['onDarkMuted', 'aiBg', TEXT],
  ['aiLabel', 'aiBg', TEXT],
  ['onDark', 'aiSelectedBg', TEXT],
  ['aiBorder', 'aiBg', NON_TEXT],
  ['focusOnDark', 'aiBg', NON_TEXT],
  ['aiLabel', 'aiSelectedBg', NON_TEXT],
];

describe('theme contrast (WCAG 2.2 AA)', () => {
  it.each(pairs)('%s on %s is at least %s:1', (fg, bg, minimum) => {
    expect(contrast(Colors[fg], Colors[bg])).toBeGreaterThanOrEqual(minimum);
  });

  it('dark blocks stand apart from the light page', () => {
    expect(contrast(Colors.terminalBg, Colors.background)).toBeGreaterThanOrEqual(NON_TEXT);
    expect(contrast(Colors.aiBg, Colors.background)).toBeGreaterThanOrEqual(NON_TEXT);
  });
});
