// Keep a single-line input focused after Enter. Native React Native reads `submitBehavior`;
// React Native Web still reads the older `blurOnSubmit` (dropped from the RN types), so pass both.
export const keepFocusOnSubmit = {
  submitBehavior: 'submit',
  blurOnSubmit: false,
} as const as object;
