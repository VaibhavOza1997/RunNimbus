// One step of checking a suggestion, as a notebook card with an index tab (D43).
// The tab names the step and its colour follows the path the learner chose: yellow after
// "Flag a problem", blue after "Accept it", white for the first call. So "What is the problem?",
// "Why is it safe?" and "Pick the fix" no longer look alike.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Radius, Spacing, Sticker, Typography } from '@/ui/theme';

export type QuestionTone = 'call' | 'flag' | 'accept';

export interface QuestionCardProps {
  tone: QuestionTone;
  /** Short step name on the tab, e.g. "The problem". */
  tab: string;
  icon?: React.ReactNode;
  /** The question, read as the card's heading. */
  question: string;
  children?: React.ReactNode;
}

const TAB_COLOUR: Record<QuestionTone, string> = {
  call: Colors.surface,
  flag: Colors.sticker,
  accept: Colors.primarySoft,
};

export default function QuestionCard({ tone, tab, icon, question, children }: QuestionCardProps) {
  return (
    <View style={styles.wrap} testID={`question-${tone}`}>
      <View style={[styles.tab, { backgroundColor: TAB_COLOUR[tone] }]}>
        {icon}
        <Text style={styles.tabText}>{tab}</Text>
      </View>
      <View style={styles.card}>
        <Text role="heading" aria-level={2} style={styles.question}>
          {question}
        </Text>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'flex-start' },
  // The tab sits on the card's top edge; the card's border hides its bottom line.
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: Spacing.lg,
    marginBottom: -Sticker.border,
    paddingTop: 6,
    paddingBottom: 6 + Sticker.border,
    paddingHorizontal: Spacing.md,
    borderWidth: Sticker.border,
    borderBottomWidth: 0,
    borderColor: Colors.ink,
    borderTopLeftRadius: Radius.md,
    borderTopRightRadius: Radius.md,
    zIndex: 1,
  },
  tabText: {
    fontFamily: Fonts.mono,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
    color: Colors.ink,
  },
  card: {
    alignSelf: 'stretch',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    borderRadius: 18,
    boxShadow: Sticker.shadow,
    padding: Spacing.lg,
  },
  question: { ...Typography.title3, fontWeight: '800', color: Colors.textPrimary },
});
