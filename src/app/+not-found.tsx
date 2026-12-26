// Static not-found page (task 8.3). Exported as 404.html; the host serves it for unknown paths.
// It shows nothing from the URL.
import React from 'react';
import { Text } from 'react-native';

import { SESSIONS_ANCHOR } from '@/ui/paths';
import Screen, { textStyles } from '@/ui/Screen';
import { PlainLinkButton } from '@/ui/StickerCard';

export default function NotFound() {
  return (
    <Screen title="Page not found" meta={{ title: 'Page not found' }}>
      <Text style={textStyles.body}>There is nothing at this address.</Text>
      <PlainLinkButton href={SESSIONS_ANCHOR}>See all sessions</PlainLinkButton>
    </Screen>
  );
}
