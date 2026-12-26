// Result of an answer: icon plus words (never colour alone), announced to screen readers.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import RichText from '@/ui/RichText';
import { Colors, Radius, Spacing, Typography } from '@/ui/theme';

export type ResultKind = 'right' | 'wrong' | 'nearMiss';

export const RESULT_TITLES: Record<ResultKind, { icon: string; title: string }> = {
  right: { icon: '✓', title: 'Right' },
  wrong: { icon: '↻', title: 'Not quite yet' },
  nearMiss: { icon: '≈', title: 'Almost' },
};

export interface ResultBannerProps {
  result: ResultKind;
  /** Cloudy's line or the near-miss hint. */
  message: string;
}

export default function ResultBanner({ result, message }: ResultBannerProps) {
  const { icon, title } = RESULT_TITLES[result];
  return (
    <View
      role="status"
      aria-live="polite"
      testID={`result-${result}`}
      style={[
        styles.banner,
        result === 'right' ? styles.right : result === 'wrong' ? styles.wrong : styles.near,
      ]}
    >
      <Text style={styles.title}>
        <Text aria-hidden>{icon} </Text>
        {title}
      </Text>
      <RichText text={message} style={styles.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: Radius.md,
    borderLeftWidth: 6,
    padding: Spacing.md,
    gap: Spacing.xs,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  right: { borderLeftColor: Colors.success },
  wrong: { borderLeftColor: Colors.warning },
  near: { borderLeftColor: Colors.primary },
  title: { ...Typography.headline, color: Colors.textPrimary },
  message: { ...Typography.body, color: Colors.textSecondary },
});
