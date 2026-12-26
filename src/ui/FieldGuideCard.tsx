// One card in the Mistake Field Guide (docs/plans/game-and-scale.md, section 3). A caught card shows the
// mistake, why it is risky and the safer way; a locked card keeps the same size but hides all of that,
// so the guide doubles as revision without giving answers away before the session.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppLink from '@/ui/AppLink';
import { sessionPath } from '@/ui/paths';
import RichText from '@/ui/RichText';
import { textStyles } from '@/ui/Screen';
import { Colors, Radius, Spacing, Typography } from '@/ui/theme';

export interface FieldGuideEntry {
  id: string;
  title: string;
  category: string;
  explanation: string;
  sourceNote: string;
  sessionId: string;
  sessionNumber: number;
  sessionTitle: string;
  /** The session has its own page, so the card can link to it. */
  sessionWritten: boolean;
  caught: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  'destructive-command': 'Destructive command',
  'least-privilege': 'Too much access',
  secrets: 'Secrets',
};

/** The category in plain words; unknown categories fall back to the raw value with dashes as spaces. */
export function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? category.replace(/-/g, ' ');
}

/**
 * Empty cells after the cards so a short last row keeps column-width cards instead of stretching
 * (the grid shows up to three columns). Hidden from assistive technology.
 */
export function GridFillers({ count = 2 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} aria-hidden style={styles.filler} />
      ))}
    </>
  );
}

export default function FieldGuideCard({ entry }: { entry: FieldGuideEntry }) {
  const session = `session ${entry.sessionNumber}: ${entry.sessionTitle}`;

  if (!entry.caught) {
    return (
      <View style={[styles.card, styles.locked]} testID={`guide-card-${entry.id}`}>
        <Text style={styles.lockedLabel}>Locked</Text>
        <Text role="heading" aria-level={3} style={styles.lockedTitle}>
          Not caught yet
        </Text>
        {entry.sessionWritten ? (
          <AppLink href={sessionPath(entry.sessionId)} style={styles.link}>
            {`Catch it in ${session}`}
          </AppLink>
        ) : (
          <Text style={textStyles.muted}>{`Catch it in ${session}`}</Text>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.card, styles.caught]} testID={`guide-card-${entry.id}`}>
      <Text style={styles.category}>{categoryLabel(entry.category)}</Text>
      <Text role="heading" aria-level={3} style={styles.title}>
        {entry.title}
      </Text>
      <RichText text={entry.explanation} style={styles.explanation} />
      {entry.sessionWritten ? (
        <AppLink href={sessionPath(entry.sessionId)} style={styles.link}>
          {`Met in ${session}`}
        </AppLink>
      ) : null}
      <RichText text={entry.sourceNote} style={styles.source} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 300,
    minHeight: 180,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  filler: { flexGrow: 1, flexShrink: 1, flexBasis: 300, height: 0 },
  caught: { borderTopWidth: 4, borderTopColor: Colors.primary },
  locked: {
    borderStyle: 'dashed',
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  category: {
    ...Typography.footnote,
    fontWeight: '600',
    color: Colors.primary,
  },
  lockedLabel: {
    ...Typography.footnote,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  title: { ...Typography.title3, color: Colors.textPrimary },
  lockedTitle: { ...Typography.title3, color: Colors.textSecondary },
  explanation: { ...Typography.callout, color: Colors.textPrimary },
  link: { ...Typography.subheadline },
  source: { ...Typography.footnote, color: Colors.textSecondary },
});
