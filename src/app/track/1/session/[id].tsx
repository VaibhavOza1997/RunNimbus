// Pages for Track 1 sessions that are not written yet, plus a not-found message for unknown IDs.
// Written sessions have their own route files next to this one (D29); a static route wins over this
// dynamic one, and generateStaticParams lists only unwritten sessions so no page is exported twice.
import { Redirect, useLocalSearchParams, type Href } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';

import { isKnownSession, isWritten, sessionTitle, track } from '@/content/catalog';
import { sessionPath, SESSIONS_ANCHOR } from '@/ui/paths';
import PlainLink from '@/ui/PlainLink';
import Screen, { textStyles } from '@/ui/Screen';
import { PlainLinkButton } from '@/ui/StickerCard';

export async function generateStaticParams(): Promise<{ id: string }[]> {
  return track.sessionOrder.filter(id => !isWritten(id)).map(id => ({ id }));
}

export default function UnwrittenSession() {
  const params = useLocalSearchParams<{ id: string }>();
  // The static file is `<id>.html`; if it is opened by that name, the router sees the suffix too.
  const id = params.id?.replace(/\.html$/, '');

  if (!id || !isKnownSession(id)) {
    return (
      <Screen title="Session not found" meta={{ title: 'Session not found' }}>
        <Text style={textStyles.body}>There is no session with that name.</Text>
        <PlainLink href={SESSIONS_ANCHOR}>See all sessions</PlainLink>
      </Screen>
    );
  }

  // A written session reached by its file name (`s01-terminal.html`) lands here: send it to its page.
  if (isWritten(id)) return <Redirect href={sessionPath(id) as Href} />;

  return (
    <Screen
      title={sessionTitle(id)}
      meta={{
        title: sessionTitle(id),
        description: 'This RunNimbus session is still being written.',
      }}
      tab="station"
    >
      <Text style={textStyles.body}>
        This session is still being written. Try one of the sessions that are ready.
      </Text>
      <PlainLinkButton href={SESSIONS_ANCHOR}>See all sessions</PlainLinkButton>
    </Screen>
  );
}
