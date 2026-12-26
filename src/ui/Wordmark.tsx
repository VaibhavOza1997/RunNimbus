// The "runnimbus_" title: lower case, monospace, with a cursor that blinks four times, then
// stays (WCAG 2.2.2: nothing blinks past five seconds). It blinks only when
// reduced motion is known to be off (useReducedMotion starts as "reduced").
import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { useReducedMotion } from '@/ui/motion';
import { Colors, Fonts } from '@/ui/theme';

export default function Wordmark({ size = 21 }: { size?: number }) {
  const still = useReducedMotion();
  return (
    <Text style={[styles.mark, { fontSize: size, lineHeight: Math.round(size * 1.3) }]}>
      runnimbus
      <Text aria-hidden style={[styles.cursor, !still && styles.blink]}>
        _
      </Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  mark: {
    fontFamily: Fonts.mono,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: Colors.textPrimary,
  },
  cursor: { color: Colors.primary },
  blink: {
    // Web only (react-native-web); native ignores these keys.
    animationKeyframes: [{ '50%': { opacity: 0 } }],
    animationDuration: '1.1s',
    animationTimingFunction: 'steps(1)',
    animationIterationCount: 4,
  } as object,
});
