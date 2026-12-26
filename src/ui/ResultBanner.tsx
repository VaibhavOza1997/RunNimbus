// Result of an answer: icon plus words (never colour alone), announced to screen readers.
// A sticker card: blue-tinted when right, peach when not yet, yellow when almost.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import RichText from '@/ui/RichText';
import { Colors, Radius, Spacing, Sticker, Typography } from '@/ui/theme';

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
      <View style={styles.badge} aria-hidden importantForAccessibility="no-hide-descendants">
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        <RichText text={message} style={styles.message} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    boxShadow: Sticker.shadowSmall,
    padding: Spacing.md,
  },
  right: { backgroundColor: Colors.primarySoft },
  wrong: { backgroundColor: Colors.stickerPeach },
  near: { backgroundColor: Colors.sticker },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { ...Typography.headline, fontWeight: '800', lineHeight: 20, color: Colors.textPrimary },
  body: { flex: 1, gap: 2 },
  title: { ...Typography.headline, fontWeight: '800', color: Colors.textPrimary },
  message: { ...Typography.callout, color: Colors.textPrimary },
});
