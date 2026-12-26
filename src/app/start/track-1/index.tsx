// Share landing page (task 8.6). Nothing in the app links here, so its visits come from shared links.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { registry } from '@/content';
import Cloudy from '@/ui/Cloudy';
import PlainLink from '@/ui/PlainLink';
import { sessionPath, START_PATH } from '@/ui/paths';
import Screen, { textStyles } from '@/ui/Screen';
import { Spacing } from '@/ui/theme';

export default function StartTrack1() {
  return (
    <Screen
      title="Learn the terminal, then containers"
      meta={{
        title: 'Learn the terminal, then containers',
        description:
          'A friend shared RunNimbus with you: free, short sessions on the terminal and containers. Learn an idea, try it, then check a practice AI suggestion. No sign-up.',
        share: { path: START_PATH },
      }}
    >
      <View style={styles.row}>
        <Cloudy mood="happy" size={96} />
        <Text style={[textStyles.body, styles.flex]}>
          A friend shared RunNimbus with you. It is free, needs no account, and runs in your
          browser.
        </Text>
      </View>
      <Text style={textStyles.body}>
        Track 1 takes you from your first terminal command to running your first container, in short
        sessions. In each session you learn one idea, try it in a practice terminal, and then check
        a suggestion from a practice AI that may contain mistakes.
      </Text>
      <Text style={textStyles.muted}>
        For anyone 13 or older who knows the basics of one programming language.
      </Text>
      <PlainLink href={sessionPath(registry.track.sessionOrder[0])}>Start session 1</PlainLink>
      <PlainLink href="/">See all sessions</PlainLink>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  flex: { flex: 1 },
});
