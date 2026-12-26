// What the learner has already settled on this suggestion, as ticked lines in the notebook (D43).
// Steps that are done leave the screen, so this keeps "I said the problem was X" in view
// while they pick the fix.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import RichText from '@/ui/RichText';
import { Colors, Spacing, Typography } from '@/ui/theme';

export interface TrailItem {
  key: string;
  /** "The problem", "Line", "The fix", "Why it is safe". */
  label: string;
  text: string;
}

export default function ReviewTrail({ items }: { items: TrailItem[] }) {
  if (!items.length) return null;
  return (
    <View role="list" aria-label="Your answers so far" style={styles.list}>
      {items.map(item => (
        <View key={item.key} role="listitem" style={styles.item}>
          <Text style={styles.tick} aria-hidden>
            ✓
          </Text>
          <Text style={styles.text}>
            <Text style={styles.label}>{item.label}: </Text>
            <RichText text={item.text} style={styles.text} />
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.xs, paddingHorizontal: Spacing.xs },
  item: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start' },
  tick: { ...Typography.callout, fontWeight: '800', color: Colors.success, width: 16 },
  label: { fontWeight: '700' },
  text: { ...Typography.callout, color: Colors.textPrimary, flex: 1 },
});
