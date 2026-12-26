// Station map: the Track 1 district of Nimbus Station (docs/plans/game-and-scale.md, section 3, phase 1a),
// drawn as stickers on graph paper (openspec/changes/sticker-notebook). Sessions are stops on a winding,
// dashed ink trail: done = blue sticker with a check, next = big yellow sticker with Cloudy above it,
// open = white sticker with its number, planned = dashed circle marked "Being built". Only the written
// stops and enough planned ones to finish the last row are drawn; the rest are summed up in one line.
// The map is a pointer shortcut only: screen readers skip it and its stops take no keyboard focus,
// because the plain session list on the home page is the accessible path. It is drawn still, so there
// is nothing to turn off for reduced motion.
import { Link, type Href } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { SessionId } from '@/core/content/types';
import { isWritten, sessionNumber, sessionTitle } from '@/content/catalog';
import Cloudy from '@/ui/Cloudy';
import { sessionPath } from '@/ui/paths';
import { Colors, Fonts, Spacing, Sticker, Typography } from '@/ui/theme';

export type StopStatus = 'done' | 'next' | 'open' | 'planned';

export interface StationStop {
  id: SessionId;
  number: number;
  title: string;
  status: StopStatus;
  stars?: 1 | 2 | 3;
}

/** Builds the map's stops from catalog data and progress. Pure, so it is unit-tested. */
export function stationStops(
  order: readonly SessionId[],
  completed: readonly SessionId[],
  stars: Partial<Record<SessionId, 1 | 2 | 3>>,
  next: SessionId | undefined
): StationStop[] {
  return order.map(id => {
    const status: StopStatus = !isWritten(id)
      ? 'planned'
      : completed.includes(id)
        ? 'done'
        : id === next
          ? 'next'
          : 'open';
    const stop: StationStop = { id, number: sessionNumber(id), title: sessionTitle(id), status };
    const earned = stars[id];
    if (status === 'done' && earned) stop.stars = earned;
    return stop;
  });
}

/** Columns for a measured width: 5 on wide screens, 3 on phones. */
export function columnsFor(width: number): number {
  return width >= 700 ? 5 : 3;
}

/**
 * How many stops to draw: every stop up to the last written one, then planned stops until the row is
 * full (at least one, so the learner sees what comes next). Never more than there are.
 */
export function shownCount(stops: readonly StationStop[], columns: number): number {
  let lastWritten = -1;
  stops.forEach((stop, i) => {
    if (stop.status !== 'planned') lastWritten = i;
  });
  const base = lastWritten + 2; // the written stops plus one planned stop
  const filled = Math.ceil(base / columns) * columns;
  return Math.min(stops.length, filled);
}

// Geometry, in px.
const SLOT = 72; // the biggest sticker (the next stop); every stop is centred in a slot this tall
const SIZE: Record<StopStatus, number> = { next: 72, done: 60, open: 56, planned: 46 };
const SIDE = 22; // room at each side for the trail's turns
const TOP = 4;
const CLOUDY = 64; // Cloudy's size above the next stop
const ABOVE = CLOUDY + 2; // room above each stop's sticker
const LABEL_GAP = 8;
/** Title lines under a stop: 3 in the narrow phone columns so titles are not cut, 2 on wide screens. */
const labelLines = (columns: number) => (columns >= 5 ? 2 : 3);
const LABEL_LINE_HEIGHT = Typography.footnote.lineHeight;
const STARS_HEIGHT = 20;
const ROW_GAP = 8;
const MORE_HEIGHT = 28;
const rowHeight = (columns: number) =>
  ABOVE + SLOT + LABEL_GAP + labelLines(columns) * LABEL_LINE_HEIGHT + STARS_HEIGHT + ROW_GAP;
/** A slight, fixed tilt per stop so the stickers look placed by hand. */
const TILTS = [-6, 4, -3, 5, -4, 3, -5, 2, -2, 6, -3, 4, -4];

interface Point {
  x: number;
  y: number;
}

/** Stop centres on a serpentine: left to right, then right to left on the next row, and so on. */
export function stopPoints(count: number, width: number, columns: number): Point[] {
  const cell = (width - 2 * SIDE) / columns;
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / columns);
    const col = row % 2 === 0 ? i % columns : columns - 1 - (i % columns);
    return { x: SIDE + (col + 0.5) * cell, y: TOP + row * rowHeight(columns) + ABOVE + SLOT / 2 };
  });
}

/** One trail through every stop: a gentle wave along a row, a rounded turn at the end of it. */
function pathThrough(points: Point[], columns: number, width: number): string {
  if (!points.length) return '';
  const cell = (width - 2 * SIDE) / columns;
  // The turn bulges out past the end stop, into the side room.
  const bulge = ((cell / 2 + SIDE - 4) * 4) / 3;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (a.y === b.y) {
      // A small wave between stops on the same row, alternating up and down.
      const lift = i % 2 === 0 ? 18 : -18;
      d += ` Q ${(a.x + b.x) / 2} ${a.y + lift}, ${b.x} ${b.y}`;
    } else {
      const out = Math.floor((i - 1) / columns) % 2 === 0 ? bulge : -bulge;
      d += ` C ${a.x + out} ${a.y}, ${b.x + out} ${b.y}, ${b.x} ${b.y}`;
    }
  }
  return d;
}

function Check({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M5 12.5l4.5 4.5L19 7"
        stroke={Colors.onPrimary}
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

function StopSticker({ stop, tilt }: { stop: StationStop; tilt: number }) {
  const size = SIZE[stop.status];
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (stop.status === 'planned') {
    return (
      <View style={[styles.sticker, styles.planned, shape]}>
        <Text style={styles.plannedNumber}>{stop.number}</Text>
      </View>
    );
  }
  return (
    <View
      style={[
        styles.sticker,
        styles.inked,
        shape,
        stop.status === 'done' && styles.done,
        stop.status === 'next' && styles.next,
        stop.status === 'open' && styles.open,
        { transform: [{ rotate: `${tilt}deg` }] },
      ]}
    >
      {stop.status === 'done' ? (
        <Check size={30} />
      ) : (
        <Text style={[styles.number, stop.status === 'next' && styles.nextNumber]}>
          {stop.number}
        </Text>
      )}
    </View>
  );
}

function StopLabel({ stop, lines }: { stop: StationStop; lines: number }) {
  const planned = stop.status === 'planned';
  return (
    <>
      <Text
        numberOfLines={lines}
        style={[
          styles.title,
          planned && styles.plannedTitle,
          stop.status === 'next' && styles.nextTitle,
        ]}
      >
        {stop.title}
      </Text>
      {stop.stars ? (
        <Text style={styles.stars}>
          <Text style={styles.starOn}>{'★'.repeat(stop.stars)}</Text>
          <Text style={styles.starOff}>{'☆'.repeat(3 - stop.stars)}</Text>
        </Text>
      ) : planned ? (
        <Text style={styles.building}>Being built</Text>
      ) : null}
    </>
  );
}

export default function StationMap({ stops }: { stops: StationStop[] }) {
  const [width, setWidth] = useState(0);
  const onLayout = (event: LayoutChangeEvent) => {
    const measured = Math.round(event.nativeEvent.layout.width);
    if (measured !== width) setWidth(measured);
  };

  // Before the width is known, reserve the phone layout's height: most learners are on phones, so for
  // them the page under the map does not jump when the map appears.
  const columns = columnsFor(width);
  const count = shownCount(stops, columns);
  const shown = stops.slice(0, count);
  const more = stops.length - count;
  const rows = Math.ceil(count / columns);
  const height = TOP + rows * rowHeight(columns) + (more > 0 ? MORE_HEIGHT : 0);
  const points = width ? stopPoints(count, width, columns) : [];
  const cell = (width - 2 * SIDE) / columns;

  return (
    <View
      testID="station-map"
      onLayout={onLayout}
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.map, { height }]}
    >
      {width ? (
        <>
          <View style={StyleSheet.absoluteFill}>
            <Svg width={width} height={height}>
              <Path
                d={pathThrough(points, columns, width)}
                stroke={Colors.ink}
                strokeWidth={2.5}
                strokeDasharray="7 7"
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </View>
          {shown.map((stop, i) => {
            const p = points[i];
            const box = { left: p.x - cell / 2, top: p.y - SLOT / 2 - ABOVE, width: cell };
            const body = (
              <>
                <View style={styles.cloudySlot}>
                  {stop.status === 'next' ? (
                    <Cloudy mood="happy" size={CLOUDY} backdrop={false} />
                  ) : null}
                </View>
                <View style={styles.slot}>
                  <StopSticker stop={stop} tilt={TILTS[i % TILTS.length]} />
                </View>
                <StopLabel stop={stop} lines={labelLines(columns)} />
              </>
            );
            if (stop.status === 'planned') {
              return (
                <View key={stop.id} testID={`stop-${stop.id}`} style={[styles.stop, box]}>
                  {body}
                </View>
              );
            }
            return (
              <Link key={stop.id} href={sessionPath(stop.id) as Href} asChild>
                <Pressable
                  testID={`stop-${stop.id}`}
                  focusable={false}
                  tabIndex={-1}
                  // Link's asChild merges styles onto the DOM node, so give it one plain object.
                  style={StyleSheet.flatten([styles.stop, box])}
                >
                  {body}
                </Pressable>
              </Link>
            );
          })}
          {more > 0 ? (
            <Text style={styles.more} testID="station-more">
              {`+${more} more being built`}
            </Text>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  map: { width: '100%', position: 'relative' },
  stop: { position: 'absolute', alignItems: 'center', paddingHorizontal: Spacing.xs },
  cloudySlot: { height: ABOVE, justifyContent: 'flex-end', marginBottom: 2, zIndex: 1 },
  slot: {
    height: SLOT,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: LABEL_GAP,
  },
  sticker: { alignItems: 'center', justifyContent: 'center' },
  inked: { borderWidth: Sticker.border, borderColor: Colors.ink, boxShadow: Sticker.shadowSmall },
  done: { backgroundColor: Colors.primary },
  next: { backgroundColor: Colors.sticker, boxShadow: Sticker.shadow },
  open: { backgroundColor: Colors.surface },
  planned: {
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderColor: Colors.textSecondary,
    backgroundColor: Colors.background,
  },
  number: {
    fontFamily: Fonts.sans,
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  nextNumber: { fontSize: 28, lineHeight: 32 },
  plannedNumber: {
    fontFamily: Fonts.sans,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  title: {
    ...Typography.footnote,
    fontWeight: '700',
    textAlign: 'center',
    color: Colors.textPrimary,
  },
  nextTitle: { fontWeight: '800' },
  plannedTitle: { fontWeight: '400', color: Colors.textSecondary },
  stars: { ...Typography.callout, lineHeight: STARS_HEIGHT, letterSpacing: 1 },
  starOn: { color: Colors.warning },
  starOff: { color: Colors.textSecondary },
  building: { ...Typography.caption1, lineHeight: STARS_HEIGHT, color: Colors.textSecondary },
  more: {
    position: 'absolute',
    right: SIDE,
    bottom: 4,
    ...Typography.footnote,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
});
