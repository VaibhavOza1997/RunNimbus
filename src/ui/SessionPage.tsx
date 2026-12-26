// A written session's page: the player, then the "session complete" screen. Each session has its own
// route file in src/app/track/1/session/ that passes in only its own content, so a page downloads only
// its own lesson text (openspec/changes/scale-foundations, D29).
import { type Href } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { isWritten, sessionNumber, sessionTitle, track } from '@/content/catalog';
import type { SessionFile } from '@/core/content/types';
import { completeSession, isTrackComplete } from '@/core/progress/progress';
import { fullPageLoad } from '@/platform/navigation';
import AppLink from '@/ui/AppLink';
import Cloudy from '@/ui/Cloudy';
import { DONE_PATH, sessionPath, SESSIONS_ANCHOR } from '@/ui/paths';
import PlainLink from '@/ui/PlainLink';
import Screen, { textStyles } from '@/ui/Screen';
import SessionPlayer from '@/ui/SessionPlayer';
import { Spacing } from '@/ui/theme';
import { useProgress } from '@/ui/useProgress';

export default function SessionPage({ file }: { file: SessionFile }) {
  const { progress, save } = useProgress();
  const [finished, setFinished] = useState(false);
  const id = file.session.id;
  const order = track.sessionOrder;

  const onFinish = () => {
    if (!progress) return setFinished(true);
    const next = completeSession(progress, id);
    save(next);
    // A full page load, so the host counts the completion page (specs/track-completion).
    if (isTrackComplete(next, order)) fullPageLoad(DONE_PATH);
    else setFinished(true);
  };

  if (finished) {
    const nextId = order.find(
      sessionId =>
        sessionId !== id && !progress?.completed.includes(sessionId) && isWritten(sessionId)
    );
    return (
      <Screen title="Session complete" meta={{ title: `${file.session.title}: complete` }}>
        <View style={styles.row}>
          <Cloudy mood="celebrating" size={96} />
          <Text style={[textStyles.body, styles.flex]}>
            You finished “{file.session.title}”. It is saved on this device.
          </Text>
        </View>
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

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  flex: { flex: 1 },
});
