// Session player route (task 8.1). One static page per ID in the Track 1 order list; any other
// path gets the static not-found page from the host.
import { useLocalSearchParams, type Href } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { completeSession, isTrackComplete } from '@/core/progress/progress';
import { fullPageLoad } from '@/platform/navigation';
import { findSession, isKnownSession, registry, sessionTitle } from '@/content';
import AppLink from '@/ui/AppLink';
import Cloudy from '@/ui/Cloudy';
import Screen, { textStyles } from '@/ui/Screen';
import SessionPlayer from '@/ui/SessionPlayer';
import { Spacing } from '@/ui/theme';
import { DONE_PATH, sessionPath } from '@/ui/paths';
import { useProgress } from '@/ui/useProgress';

export async function generateStaticParams(): Promise<{ id: string }[]> {
  return registry.track.sessionOrder.map(id => ({ id }));
}

export default function SessionRoute() {
  const params = useLocalSearchParams<{ id: string }>();
  // The static file is `<id>.html`; if it is opened by that name, the router sees the suffix too.
  const id = params.id?.replace(/\.html$/, '');
  const { progress, save } = useProgress();
  const [finished, setFinished] = useState(false);

  if (!id || !isKnownSession(id)) {
    return (
      <Screen title="Session not found">
        <Text style={textStyles.body}>There is no session with that name.</Text>
        <AppLink href="/">Go to the track map</AppLink>
      </Screen>
    );
  }

  const file = findSession(id);
  if (!file) {
    return (
      <Screen title={sessionTitle(id)}>
        <Text style={textStyles.body}>
          This session is still being written. Try one of the sessions on the track map.
        </Text>
        <AppLink href="/">Go to the track map</AppLink>
      </Screen>
    );
  }

  const order = registry.track.sessionOrder;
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
        sessionId !== id && !progress?.completed.includes(sessionId) && findSession(sessionId)
    );
    return (
      <Screen title="Session complete">
        <View style={styles.row}>
          <Cloudy mood="celebrating" size={96} />
          <Text style={[textStyles.body, styles.flex]}>
            You finished “{file.session.title}”. It is saved on this device.
          </Text>
        </View>
        {nextId ? (
          <AppLink href={sessionPath(nextId) as Href}>Next: {sessionTitle(nextId)}</AppLink>
        ) : null}
        <AppLink href="/">Back to the track map</AppLink>
      </Screen>
    );
  }

  return (
    <Screen title={file.session.title}>
      <SessionPlayer file={file} onFinish={onFinish} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  flex: { flex: 1 },
});
