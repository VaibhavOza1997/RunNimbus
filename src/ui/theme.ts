// Visual system "sky and ink" (openspec/changes/production-ready-site, design.md D25).
// Light page, deep ink text, one sky-blue brand colour from Cloudy. Code, the practice terminal and the
// practice AI panel stay dark so they read as "machine" output, unlike Cloudy and teaching text.
// Every text/background pair is checked against WCAG 2.2 AA in src/__tests__/contrast.test.ts.
export const Colors = {
  // Brand: links, primary buttons, focus rings on light backgrounds
  primary: '#1C66C6',
  primarySoft: '#E4EEFA', // Cloudy's backdrop, "next up" row, step numbers
  onPrimary: '#FFFFFF',
  // Page
  background: '#F8F7F4',
  surface: '#FFFFFF',
  surfaceElevated: '#E4EEFA', // inline code, chips
  divider: '#E1DDD5', // decorative lines only
  border: '#7D776C', // borders of controls (inputs, choices, chips): 3:1 or more on light backgrounds
  textPrimary: '#15233F',
  textSecondary: '#4B5567',
  // Dark blocks: code, practice terminal, typed answers
  terminalBg: '#17212F',
  terminalText: '#A8DDAE',
  terminalPrompt: '#8EC3FF',
  terminalError: '#FF9C8F',
  onDark: '#E8EDF4', // plain text on dark blocks
  onDarkMuted: '#A7B2C2', // placeholders and line numbers on dark blocks
  onDarkDivider: '#3A4658', // decorative lines on dark blocks
  focusOnDark: '#6FB0FF', // focus rings inside dark blocks
  // Practice AI panel (specs/ai-suggestion-review): dark, dashed, never confused with Cloudy
  aiBg: '#1E1B33',
  aiBorder: '#9C8FE0',
  aiLabel: '#FFD580',
  aiSelectedBg: '#2E2950',
  // Status (text and borders on light backgrounds)
  success: '#1D7A4C',
  warning: '#A85A06',
  error: '#B3261E',
  danger: '#B3261E', // destructive buttons
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  section: 72,
} as const;

// Radius by level: panels > buttons > chips.
export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  pill: 9999,
} as const;

const SANS =
  'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", Arial, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

export const Fonts = { sans: SANS, mono: MONO } as const;

export const Typography = {
  display: { fontFamily: SANS, fontSize: 40, lineHeight: 44, fontWeight: '800' as const, letterSpacing: -0.8 },
  title1: { fontFamily: SANS, fontSize: 28, lineHeight: 34, fontWeight: '800' as const, letterSpacing: -0.4 },
  title2: { fontFamily: SANS, fontSize: 22, lineHeight: 28, fontWeight: '700' as const, letterSpacing: -0.2 },
  title3: { fontFamily: SANS, fontSize: 18, lineHeight: 24, fontWeight: '700' as const, letterSpacing: 0 },
  headline: { fontFamily: SANS, fontSize: 17, lineHeight: 24, fontWeight: '600' as const, letterSpacing: 0 },
  body: { fontFamily: SANS, fontSize: 17, lineHeight: 26, fontWeight: '400' as const, letterSpacing: 0 },
  callout: { fontFamily: SANS, fontSize: 16, lineHeight: 24, fontWeight: '400' as const, letterSpacing: 0 },
  subheadline: { fontFamily: SANS, fontSize: 15, lineHeight: 22, fontWeight: '400' as const, letterSpacing: 0 },
  footnote: { fontFamily: SANS, fontSize: 13, lineHeight: 18, fontWeight: '400' as const, letterSpacing: 0 },
  caption1: { fontFamily: SANS, fontSize: 12, lineHeight: 16, fontWeight: '400' as const, letterSpacing: 0 },
  caption2: { fontFamily: SANS, fontSize: 11, lineHeight: 14, fontWeight: '400' as const, letterSpacing: 0 },
  terminal: { fontFamily: MONO, fontSize: 14, lineHeight: 21, letterSpacing: 0 },
} as const;

export type ColorKey = keyof typeof Colors;
export type SpacingKey = keyof typeof Spacing;
