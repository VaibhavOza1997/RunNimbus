// Track map (task 8.2): every session in order, finished ones ticked, the next unfinished one
// highlighted with a neutral greeting. Nothing here mentions time away, streaks or missed days.
import { type Href } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { SessionId } from '@/core/content/types';
import { findSession, registry, sessionTitle } from '@/content';
import AppLink from '@/ui/AppLink';
import Cloudy from '@/ui/Cloudy';
import { sessionPath } from '@/ui/paths';
import Screen, { textStyles } from '@/ui/Screen';
import { Colors, Radius, Spacing, Typography } from '@/ui/theme';
import { useProgress, type ProgressStore } from '@/ui/useProgress';

export const CORRUPT_MESSAGE =
  'Your saved progress on this device could not be read, so it starts fresh. If you saved a progress code, you can bring it back in Settings.';

export function nextSession(
  order: readonly SessionId[],
  completed: readonly SessionId[]
): SessionId | undefined {
  return order.find(id => !completed.includes(id) && findSession(id)) ?? undefined;
}

export default function TrackMap({ store }: { store?: ProgressStore }) {
  const { progress, corrupted } = useProgress(store);
  const order = registry.track.sessionOrder;
  const completed = progress?.completed ?? [];
  const next = progress ? nextSession(order, completed) : undefined;
  const allDone = progress !== null && order.every(id => completed.includes(id));

  return (
    <Screen title="RunNimbus">
      <View style={styles.greeting}>
        <Cloudy mood={allDone ? 'celebrating' : 'idle'} size={88} />
        <View style={styles.flex}>
          <Text style={textStyles.body}>
            {allDone
              ? 'You finished Track 1. Every session stays open if you want to go over one again.'
              : next && completed.length > 0
                ? `Welcome back. Next up: ${sessionTitle(next)}.`
                : completed.length > 0
                  ? 'Welcome back. You have finished every session written so far. More are on the way.'
                  : 'Hi, I am Cloudy. Learn the terminal and containers one short session at a time.'}
          </Text>
        </View>
      </View>
      {corrupted ? (
        <View role="alert" style={styles.notice}>
          <Text style={textStyles.body}>{CORRUPT_MESSAGE}</Text>
          <AppLink href="/settings">Open Settings</AppLink>
        </View>
      ) : null}

      <Text role="heading" aria-level={2} style={textStyles.heading}>
        Track 1: {registry.track.title}
      </Text>
      <Text style={textStyles.muted}>
        {completed.length} of {order.length} sessions finished
      </Text>
      <View role="list" style={styles.list}>
        {order.map((id, index) => {
          const written = Boolean(findSession(id));
          const done = completed.includes(id);
          const isNext = id === next;
          const label = `${index + 1}. ${sessionTitle(id)}`;
          return (
            <View
              key={id}
              role="listitem"
              testID={isNext ? 'next-session' : undefined}
              style={[styles.item, isNext && styles.next]}
            >
              <Text style={styles.status} aria-hidden>
                {done ? '✓' : isNext ? '→' : written ? '○' : '·'}
              </Text>
              <View style={styles.flex}>
                {written ? (
                  <AppLink href={sessionPath(id) as Href}>{label}</AppLink>
                ) : (
                  <Text style={textStyles.muted}>{label}</Text>
                )}
                <Text style={textStyles.muted}>
                  {done
                    ? 'Finished'
                    : isNext
                      ? 'Next up'
                      : written
                        ? 'Not started'
                        : 'Still being written'}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
      <AppLink href="/settings">Settings and progress code</AppLink>
    </Screen>
  );
}

const styles = StyleSheet.create({
  greeting: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  flex: { flex: 1 },
  notice: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderLeftWidth: 6,
    borderLeftColor: Colors.warning,
    backgroundColor: Colors.surface,
    gap: Spacing.sm,
  },
  list: { gap: Spacing.sm },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
  },
  next: { borderWidth: 2, borderColor: Colors.primary },
  status: { ...Typography.title3, color: Colors.textPrimary, width: 24, textAlign: 'center' },
});
