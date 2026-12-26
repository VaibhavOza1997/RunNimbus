// The pieces of the Mistake Field Guide sticker album (docs/plans/game-and-scale.md, section 3;
// openspec/changes/sticker-notebook). A caught mistake is a tilted sticker you can select to read its
// detail card; an uncaught one is a dashed empty slot that names only the session where you meet it,
// never the mistake, so the guide doubles as revision without giving answers away.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppLink from '@/ui/AppLink';
import FocusPressable from '@/ui/FocusPressable';
import { sessionPath } from '@/ui/paths';
import { categoryLabel } from '@/ui/categories';
import RichText from '@/ui/RichText';
import { Colors, Fonts, Radius, Spacing, Sticker, Typography } from '@/ui/theme';

export interface FieldGuideEntry {
  id: string;
  title: string;
  category: string;
  explanation: string;
  sourceNote: string;
  sessionId: string;
  sessionNumber: number;
  sessionTitle: string;
  /** The session has its own page, so the album can link to it. */
  sessionWritten: boolean;
  caught: boolean;
}

/** The category in plain words; unknown categories fall back to the raw value with dashes as spaces. */

export const DETAIL_ID = 'guide-detail';

/** Short titles get the bigger mono size; long ones wrap at a smaller size, as in the mock. */
const titleSize = (title: string) => (title.length <= 12 ? styles.titleShort : styles.titleLong);

/** A caught mistake: a sticker that selects its detail card below the album. */
export function FieldGuideSticker({
  entry,
  peach,
  tilt,
  selected,
  onSelect,
}: {
  entry: FieldGuideEntry;
  /** Second sticker colour; caught stickers alternate so neighbours differ. */
  peach: boolean;
  /** Tilt in degrees, alternating by position in the grid. */
  tilt: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <FocusPressable
      role="button"
      aria-pressed={selected}
      aria-controls={DETAIL_ID}
      onPress={onSelect}
      testID={`guide-card-${entry.id}`}
      style={({ focused }) => [
        styles.cell,
        styles.sticker,
        peach ? styles.peach : styles.blue,
        { transform: [{ rotate: `${tilt}deg` }] },
        selected && styles.selected,
        focused && styles.focused,
      ]}
    >
      <Text style={[styles.category, peach && styles.peachText]}>
        {categoryLabel(entry.category)}
      </Text>
      <Text style={[styles.title, titleSize(entry.title)]}>{entry.title}</Text>
      <Text style={styles.session}>{`Session ${entry.sessionNumber}`}</Text>
    </FocusPressable>
  );
}

/** A mistake not caught yet: an empty dashed slot that says only where to catch it. */
export function FieldGuideSlot({ entry }: { entry: FieldGuideEntry }) {
  const label = `Catch it in session ${entry.sessionNumber}`;
  return (
    <View style={[styles.cell, styles.slot]} testID={`guide-card-${entry.id}`}>
      <Text aria-hidden style={styles.question}>
        ?
      </Text>
      {entry.sessionWritten ? (
        <AppLink href={sessionPath(entry.sessionId)} style={styles.slotLink}>
          {label}
        </AppLink>
      ) : (
        <Text style={styles.slotText}>{label}</Text>
      )}
    </View>
  );
}

/** The selected sticker's detail card: why the mistake is risky, the safer way, and its source. */
export function FieldGuideDetail({ entry }: { entry: FieldGuideEntry }) {
  return (
    <View
      role="region"
      aria-label={`About ${entry.title}`}
      id={DETAIL_ID}
      style={styles.detail}
      testID="guide-detail"
    >
      <View style={styles.detailHead}>
        <Text role="heading" aria-level={2} style={styles.detailTitle}>
          {entry.title}
        </Text>
        <Text style={styles.category}>{categoryLabel(entry.category)}</Text>
      </View>
      <RichText text={entry.explanation} style={styles.explanation} />
      <RichText text={entry.sourceNote} style={styles.source} />
      {entry.sessionWritten ? (
        <AppLink href={sessionPath(entry.sessionId)} style={styles.detailLink}>
          {`Met in session ${entry.sessionNumber}: ${entry.sessionTitle}`}
        </AppLink>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Fills its album cell (the page lays out the columns).
  cell: {
    flexGrow: 1,
    minHeight: 120,
    borderRadius: Radius.lg + 2,
    padding: Spacing.md,
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  sticker: {
    borderWidth: Sticker.borderThin + 0.5,
    borderColor: Colors.ink,
    boxShadow: Sticker.shadowSmall,
    cursor: 'pointer',
  } as never,
  blue: { backgroundColor: Colors.primarySoft },
  peach: { backgroundColor: Colors.stickerPeach },
  selected: {
    outlineColor: Colors.primary,
    outlineWidth: 3,
    outlineStyle: 'solid',
    outlineOffset: 3,
  },
  // Keyboard focus differs from selection: a dashed ink ring further out.
  focused: { outlineColor: Colors.ink, outlineWidth: 3, outlineStyle: 'dashed', outlineOffset: 5 },
  category: { ...Typography.caption2, fontWeight: '700', color: Colors.primary },
  peachText: { color: Colors.stickerPeachText },
  title: { fontFamily: Fonts.mono, fontWeight: '800', color: Colors.textPrimary },
  titleShort: { fontSize: 16, lineHeight: 21 },
  titleLong: { fontSize: 14, lineHeight: 18 },
  session: { ...Typography.caption1, color: Colors.textSecondary },
  slot: {
    borderWidth: Sticker.borderThin + 0.5,
    borderStyle: 'dashed',
    borderColor: Colors.textSecondary,
  },
  question: {
    fontFamily: Fonts.sans,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '800',
    color: Colors.textSecondary,
  },
  slotText: { ...Typography.footnote, color: Colors.textSecondary },
  slotLink: {
    ...Typography.footnote,
    fontWeight: '600',
    color: Colors.textPrimary,
    paddingVertical: 13,
  },
  detail: {
    backgroundColor: Colors.surface,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    borderRadius: Radius.xl - 2,
    boxShadow: Sticker.shadowLarge,
    padding: Spacing.lg,
    gap: Spacing.md - 2,
  },
  detailHead: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: Spacing.md,
    rowGap: Spacing.xs,
  },
  detailTitle: {
    fontFamily: Fonts.mono,
    fontWeight: '800',
    fontSize: 18,
    lineHeight: 24,
    color: Colors.textPrimary,
  },
  explanation: { ...Typography.subheadline, color: Colors.textPrimary },
  source: { ...Typography.caption1, color: Colors.textSecondary },
  detailLink: { ...Typography.subheadline, fontWeight: '600' },
});
