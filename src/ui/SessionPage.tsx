// A written session's page: the player, then the "session complete" screen. Each session has its own
// route file in src/app/track/1/session/ that passes in only its own content, so a page downloads only
// its own lesson text (openspec/changes/scale-foundations, D29).
import { type Href } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { isWritten, MISTAKES, sessionNumber, sessionTitle, track } from '@/content/catalog';
import type { SessionFile } from '@/core/content/types';
import { isTrackComplete, recordSession, type Stars } from '@/core/progress/progress';
import { fullPageLoad } from '@/platform/navigation';
import AppLink from '@/ui/AppLink';
import Cloudy from '@/ui/Cloudy';
import { starLabel, starText } from '@/ui/stars';
import { DONE_PATH, sessionPath, SESSIONS_ANCHOR } from '@/ui/paths';
import PlainLink from '@/ui/PlainLink';
import Screen, { textStyles } from '@/ui/Screen';
import SessionPlayer, { type SessionResult } from '@/ui/SessionPlayer';
import { Colors, Radius, Spacing, Typography } from '@/ui/theme';
import { type ProgressStore, useProgress } from '@/ui/useProgress';

export default function SessionPage({ file, store }: { file: SessionFile; store?: ProgressStore }) {
  const { progress, save } = useProgress(store);
  const [finished, setFinished] = useState<{ result: SessionResult; newCards: string[] } | null>(
    null
  );
  const id = file.session.id;
  const order = track.sessionOrder;

  const onFinish = (result: SessionResult) => {
    const newCards = result.caught.filter(m => !progress?.caught.includes(m));
    if (!progress) return setFinished({ result, newCards });
    const next = recordSession(progress, id, result.stars, result.caught);
    save(next);
    // A full page load, so the host counts the completion page (specs/track-completion).
    if (isTrackComplete(next, order)) fullPageLoad(DONE_PATH);
    else setFinished({ result, newCards });
  };

  if (finished) {
    const { result, newCards } = finished;
    const nextId = order.find(
      sessionId =>
        sessionId !== id && !progress?.completed.includes(sessionId) && isWritten(sessionId)
    );
    return (
      <Screen title="Session complete" meta={{ title: `${file.session.title}: complete` }}>
        <View style={styles.row}>
          <Cloudy mood="celebrating" size={96} />
          <View style={styles.flex}>
            <Text
              style={styles.stars}
              role="img"
              aria-label={starLabel(result.stars)}
              testID="session-stars"
            >
              {starText(result.stars)}
            </Text>
            <Text style={textStyles.body}>
              You finished “{file.session.title}”. {STAR_NOTE[result.stars]} It is saved on this
              device.
            </Text>
          </View>
        </View>
        {newCards.length ? (
          <View style={styles.cards} testID="new-field-guide-cards">
            <Text style={textStyles.heading} role="heading" aria-level={2}>
              {newCards.length === 1
                ? 'New in your Field Guide'
                : `${newCards.length} new cards in your Field Guide`}
            </Text>
            {newCards.map(m => (
              <View key={m} style={styles.card}>
                <Text style={styles.cardTitle}>{MISTAKES[m]?.title ?? m}</Text>
                <Text style={textStyles.muted}>
                  You caught the practice AI making this mistake.
                </Text>
              </View>
            ))}
            <PlainLink href="/field-guide">Open the Field Guide</PlainLink>
          </View>
        ) : null}
        {nextId ? (
          <AppLink href={sessionPath(nextId) as Href}>Next: {sessionTitle(nextId)}</AppLink>
        ) : null}
        <PlainLink href={SESSIONS_ANCHOR}>See all sessions</PlainLink>
      </Screen>
    );
  }

  return (
    <Screen
      title={file.session.title}
      meta={{
        title: file.session.title,
        description: `RunNimbus Track 1, session ${sessionNumber(id)}: ${file.session.title}. Learn the idea, try it in a practice terminal, then check a practice AI suggestion.`,
      }}
    >
      <SessionPlayer file={file} onFinish={onFinish} />
    </Screen>
  );
}

// Stars measure accuracy only: wrong answers and "show me" (src/core/session/score.ts).
const STAR_NOTE: Record<Stars, string> = {
  3: 'You caught every problem with no wrong answers.',
  2: 'You caught every problem with a wrong answer or two along the way.',
  1: 'Replay it any time to catch the problems on your own.',
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  flex: { flex: 1, gap: Spacing.xs },
  stars: { fontSize: 32, lineHeight: 40, color: Colors.warning, letterSpacing: 4 },
  cards: { gap: Spacing.sm },
  card: {
    borderWidth: 1,
    borderColor: Colors.divider,
    borderTopWidth: 3,
    borderTopColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    gap: Spacing.xs,
  },
  cardTitle: { ...Typography.title3, color: Colors.textPrimary },
});
