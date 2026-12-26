// Station map: the Track 1 district of Nimbus Station (docs/plans/game-and-scale.md, section 3, phase 1a).
// Sessions are stops on a winding path. The map is a pointer shortcut only: screen readers skip it and its
// stops take no keyboard focus, because the plain session list under it on the home page is the
// accessible path. It is drawn still, so there is nothing to turn off for reduced motion.
import { Link, type Href } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import type { SessionId } from '@/core/content/types';
import { isWritten, sessionNumber, sessionTitle } from '@/content/catalog';
import Cloudy from '@/ui/Cloudy';
import { sessionPath } from '@/ui/paths';
import { Colors, Fonts, Spacing, Typography } from '@/ui/theme';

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

// Geometry, in px.
const R = 22; // stop radius
const SIDE = 18; // room at each side for the path's turns
const LABEL_TOP = 36; // room for the district label
const CLOUDY = 40; // Cloudy's size above the next stop
const ABOVE = CLOUDY + 6; // room above each stop's circle
const LABEL_GAP = 8;
/** Title lines under a stop: 3 in the narrow phone columns so titles are not cut, 2 on wide screens. */
const labelLines = (columns: number) => (columns >= 5 ? 2 : 3);
const LABEL_LINE_HEIGHT = Typography.footnote.lineHeight;
const STARS_HEIGHT = 20;
const ROW_GAP = 10;
const rowHeight = (columns: number) =>
  ABOVE + 2 * R + LABEL_GAP + labelLines(columns) * LABEL_LINE_HEIGHT + STARS_HEIGHT + ROW_GAP;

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
    return { x: SIDE + (col + 0.5) * cell, y: LABEL_TOP + row * rowHeight(columns) + ABOVE + R };
  });
}

/** One path through every stop: straight along a row, a rounded turn at the end of it. */
function pathThrough(points: Point[], columns: number, width: number): string {
  if (!points.length) return '';
  const cell = (width - 2 * SIDE) / columns;
  // The turn bulges out past the end stop's label, into the side room.
  const bulge = ((cell / 2 + SIDE - 4) * 4) / 3;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (a.y === b.y) {
      d += ` L ${b.x} ${b.y}`;
    } else {
      const out = Math.floor((i - 1) / columns) % 2 === 0 ? bulge : -bulge;
      d += ` C ${a.x + out} ${a.y}, ${b.x + out} ${b.y}, ${b.x} ${b.y}`;
    }
  }
  return d;
}

function StopMark({ stop, at }: { stop: StationStop; at: Point }) {
  const { x, y } = at;
  switch (stop.status) {
    case 'done':
      return (
        <>
          <Circle cx={x} cy={y} r={R} fill={Colors.primary} />
          <Path
            d={`M ${x - 9} ${y + 1} L ${x - 3} ${y + 7} L ${x + 9} ${y - 6}`}
            stroke={Colors.onPrimary}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      );
    case 'next':
      return (
        <>
          <Circle cx={x} cy={y} r={R + 7} fill={Colors.primarySoft} />
          <Circle
            cx={x}
            cy={y}
            r={R - 2}
            fill={Colors.surface}
            stroke={Colors.primary}
            strokeWidth={5}
          />
          <StopNumber stop={stop} at={at} color={Colors.primary} />
        </>
      );
    case 'open':
      return (
        <>
          <Circle
            cx={x}
            cy={y}
            r={R - 1}
            fill={Colors.surface}
            stroke={Colors.primary}
            strokeWidth={2}
          />
          <StopNumber stop={stop} at={at} color={Colors.primary} />
        </>
      );
    default:
      return (
        <>
          <Circle
            cx={x}
            cy={y}
            r={R - 1}
            fill={Colors.background}
            stroke={Colors.border}
            strokeWidth={2}
            strokeDasharray="4 4"
          />
          <StopNumber stop={stop} at={at} color={Colors.textSecondary} />
        </>
      );
  }
}

function StopNumber({ stop, at, color }: { stop: StationStop; at: Point; color: string }) {
  return (
    <SvgText
      x={at.x}
      y={at.y + 6}
      textAnchor="middle"
      fontFamily={Fonts.sans}
      fontSize={17}
      fontWeight="700"
      fill={color}
    >
      {String(stop.number)}
    </SvgText>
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

  const columns = columnsFor(width);
  const rows = Math.ceil(stops.length / columns);
  // Before the width is known (and in the static HTML), reserve the phone layout's height: most learners
  // are on phones, so for them the list under the map does not jump when the map appears.
  const reserved = columnsFor(0);
  const height =
    LABEL_TOP +
    (width ? rows : Math.ceil(stops.length / reserved)) * rowHeight(width ? columns : reserved);
  const points = width ? stopPoints(stops.length, width, columns) : [];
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
          <Text style={styles.district}>Terminal Deck</Text>
          <View style={StyleSheet.absoluteFill}>
            <Svg width={width} height={height}>
              <Path
                d={pathThrough(points, columns, width)}
                stroke={Colors.primarySoft}
                strokeWidth={10}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              {stops.map((stop, i) => (
                <StopMark key={stop.id} stop={stop} at={points[i]} />
              ))}
            </Svg>
          </View>
          {stops.map((stop, i) => {
            const p = points[i];
            const box = {
              left: p.x - cell / 2,
              top: p.y - R - ABOVE,
              width: cell,
            };
            const body = (
              <>
                <View style={styles.cloudySlot}>
                  {stop.status === 'next' ? <Cloudy mood="happy" size={CLOUDY} /> : null}
                </View>
                <View style={styles.hit} />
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
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  map: { width: '100%', position: 'relative' },
  district: {
    position: 'absolute',
    top: 0,
    left: 0,
    ...Typography.footnote,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  stop: { position: 'absolute', alignItems: 'center', paddingHorizontal: Spacing.xs },
  cloudySlot: { height: ABOVE, justifyContent: 'flex-end', paddingBottom: 2 },
  hit: { width: 2 * R + 8, height: 2 * R, marginBottom: LABEL_GAP },
  title: {
    ...Typography.footnote,
    fontWeight: '600',
    textAlign: 'center',
    color: Colors.textPrimary,
  },
  nextTitle: { color: Colors.primary },
  plannedTitle: { fontWeight: '400', color: Colors.textSecondary },
  stars: { ...Typography.callout, lineHeight: STARS_HEIGHT, letterSpacing: 1 },
  starOn: { color: Colors.warning },
  starOff: { color: Colors.textSecondary },
  building: { ...Typography.caption1, lineHeight: STARS_HEIGHT, color: Colors.textSecondary },
});
