// Static not-found page (task 8.3). Exported as 404.html; the host serves it for unknown paths.
// It shows nothing from the URL.
import React from 'react';
import { Text } from 'react-native';

import { SESSIONS_ANCHOR } from '@/ui/paths';
import PlainLink from '@/ui/PlainLink';
import Screen, { textStyles } from '@/ui/Screen';

export default function NotFound() {
  return (
    <Screen title="Page not found" meta={{ title: 'Page not found' }}>
      <Text style={textStyles.body}>There is nothing at this address.</Text>
      <PlainLink href={SESSIONS_ANCHOR}>See all sessions</PlainLink>
    </Screen>
  );
}
