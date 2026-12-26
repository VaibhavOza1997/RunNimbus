// The Mistake Field Guide (docs/plans/game-and-scale.md, section 3), drawn as a sticker album
// (openspec/changes/sticker-notebook): every mistake the practice AI makes in the course, in course
// order. Caught ones are stickers you select to read as revision; the rest are empty slots.
// This is the one page outside the session routes allowed to import the small mistake library
// (eslint.config.js, fieldGuideBoundary); lesson text and the registry stay out of it.
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { SessionId } from '@/core/content/types';
import { isWritten, MISTAKES, sessionNumber, sessionTitle } from '@/content/catalog';
import { mistakes } from '@/content/mistakes';
import AppLink from '@/ui/AppLink';
import {
  FieldGuideDetail,
  FieldGuideSlot,
  FieldGuideSticker,
  type FieldGuideEntry,
} from '@/ui/FieldGuideCard';
import { sessionPath } from '@/ui/paths';
import Screen, { textStyles } from '@/ui/Screen';
import { Colors, Spacing, Typography } from '@/ui/theme';
import { useProgress, type ProgressStore } from '@/ui/useProgress';

export const FIELD_GUIDE_META = {
  title: 'Field Guide',
  description:
    'Every mistake the practice AI makes in RunNimbus, with why it is risky and the safer way. Catch one in a session to add it to your guide.',
};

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
  return `${caught} of ${total} ${total === 1 ? 'mistake' : 'mistakes'} caught`;
}

/** Shown instead of a detail card until the first catch: points at the first mistake's session. */
function EmptyAlbum({ first }: { first?: FieldGuideEntry }) {
  if (!first) return null;
  const start = `Start session ${first.sessionNumber}: ${first.sessionTitle}`;
  return (
    <View style={styles.empty} testID="guide-empty">
      <Text style={textStyles.body}>
        {`No stickers yet. Catch the practice AI's first mistake in session ${first.sessionNumber} and it sticks here.`}
      </Text>
      {first.sessionWritten ? <AppLink href={sessionPath(first.sessionId)}>{start}</AppLink> : null}
    </View>
  );
}

export default function FieldGuide({ store }: { store?: ProgressStore }) {
  const { progress } = useProgress(store);
  const [chosen, setChosen] = useState<string | null>(null);
  const entries = fieldGuideEntries(progress?.caught ?? []);
  const caught = entries.filter(entry => entry.caught);
  const selected = caught.find(entry => entry.id === chosen) ?? caught[0];

  return (
    <Screen title="Field Guide" meta={FIELD_GUIDE_META} tab="guide">
      <Text style={styles.count} testID="guide-count">
        {countLine(caught.length, entries.length)}
      </Text>
      <View role="list" aria-label="Sticker album" style={styles.grid}>
        {entries.map((entry, index) => (
          <View key={entry.id} role="listitem" style={styles.item}>
            {entry.caught ? (
              <FieldGuideSticker
                entry={entry}
                peach={caught.indexOf(entry) % 2 === 1}
                tilt={index % 2 === 0 ? -2 : 2}
                selected={entry.id === selected?.id}
                onSelect={() => setChosen(entry.id)}
              />
            ) : (
              <FieldGuideSlot entry={entry} />
            )}
          </View>
        ))}
      </View>
      {selected ? <FieldGuideDetail entry={selected} /> : <EmptyAlbum first={entries[0]} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  count: { ...Typography.subheadline, color: Colors.textSecondary, marginTop: -Spacing.sm },
  // Two columns on a phone, up to four on a wide screen (stickers keep a phone-like size).
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md + 2,
    paddingVertical: Spacing.xs,
  },
  item: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '22%',
    minWidth: 130,
    maxWidth: '50%',
    display: 'flex',
  },
  empty: { gap: Spacing.xs },
});
