// The Mistake Field Guide (docs/plans/game-and-scale.md, section 3): every mistake the practice AI makes
// in the course, in course order. Caught cards open up and double as revision; the rest stay locked.
// This is the one page outside the session routes allowed to import the small mistake library
// (eslint.config.js, fieldGuideBoundary); lesson text and the registry stay out of it.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { SessionId } from '@/core/content/types';
import { isWritten, MISTAKES, sessionNumber, sessionTitle } from '@/content/catalog';
import { mistakes } from '@/content/mistakes';
import FieldGuideCard, { GridFillers, type FieldGuideEntry } from '@/ui/FieldGuideCard';
import Screen, { textStyles } from '@/ui/Screen';
import { Spacing } from '@/ui/theme';
import { useProgress, type ProgressStore } from '@/ui/useProgress';

export const FIELD_GUIDE_META = {
  title: 'Mistake Field Guide',
  description:
    'Every mistake the practice AI makes in RunNimbus, with why it is risky and the safer way. Catch one in a session to add it to your guide.',
};

export const INTRO =
  'Each time you catch a mistake in a practice AI suggestion, it opens here with why it is risky and the safer way.';

/** Every mistake in course order (session number, then library order), marked caught or not. */
export function fieldGuideEntries(caught: readonly string[]): FieldGuideEntry[] {
  const caughtSet = new Set(caught);
  return mistakes
    .map((mistake, index) => {
      const sessionId = MISTAKES[mistake.id]?.sessionId as SessionId | undefined;
      const number = sessionId ? sessionNumber(sessionId) : 0;
      return {
        index,
        entry: {
          id: mistake.id,
          title: mistake.title,
          category: mistake.category,
          explanation: mistake.explanation,
          sourceNote: mistake.sourceNote,
          sessionId: sessionId ?? '',
          sessionNumber: number,
          sessionTitle: sessionId ? sessionTitle(sessionId) : 'Still being written',
          sessionWritten: sessionId ? isWritten(sessionId) : false,
          caught: caughtSet.has(mistake.id),
        },
      };
    })
    .sort((a, b) => a.entry.sessionNumber - b.entry.sessionNumber || a.index - b.index)
    .map(({ entry }) => entry);
}

export function countLine(caught: number, total: number): string {
  return `You have caught ${caught} of ${total} ${total === 1 ? 'mistake' : 'mistakes'}.`;
}

export default function FieldGuide({ store }: { store?: ProgressStore }) {
  const { progress } = useProgress(store);
  const entries = fieldGuideEntries(progress?.caught ?? []);
  const caughtCount = entries.filter(entry => entry.caught).length;

  return (
    <Screen title="Mistake Field Guide" meta={FIELD_GUIDE_META} wide>
      <Text style={textStyles.body}>{INTRO}</Text>
      <Text style={styles.count} testID="guide-count">
        {countLine(caughtCount, entries.length)}
      </Text>
      <View style={styles.grid}>
        {entries.map(entry => (
          <FieldGuideCard key={entry.id} entry={entry} />
        ))}
        <GridFillers />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  count: { ...textStyles.body, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.lg },
});
