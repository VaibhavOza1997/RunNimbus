// Completion page (task 8.5), with sticker cards (openspec/changes/sticker-notebook). Reached with a full page load so the host counts it; its URL never
// carries student data. Links leaving it are plain <a href> full page loads.
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { setRealRunBadge } from '@/core/progress/progress';
import { shareText } from '@/platform/share';
import { track } from '@/content/catalog';
import Button from '@/ui/Button';
import Cloudy from '@/ui/Cloudy';
import PlainLink from '@/ui/PlainLink';
import { SHARE_TEXT, SESSIONS_ANCHOR } from '@/ui/paths';
import Screen, { textStyles } from '@/ui/Screen';
import { StickerCard, stickerHeading } from '@/ui/StickerCard';
import { Colors, Radius, Spacing, Sticker, Typography } from '@/ui/theme';
import { useProgress, type ProgressStore } from '@/ui/useProgress';

export default function DoneTrack1({ store }: { store?: ProgressStore }) {
  const { progress, save } = useProgress(store);
  const [shareMessage, setShareMessage] = useState('');
  const order = track.sessionOrder;
  const finished = progress ? order.filter(id => progress.completed.includes(id)).length : 0;
  const complete = progress !== null && finished === order.length;

  const onShare = async () => {
    const result = await shareText(SHARE_TEXT);
    setShareMessage(
      result === 'shared'
        ? ''
        : result === 'copied'
          ? 'Link copied. Paste it wherever you like.'
          : `Could not share. You can copy this: ${SHARE_TEXT}`
    );
  };

  return (
    <Screen
      title="Track 1 complete"
      tab="station"
      meta={{
        title: 'Track 1 complete',
        description: 'You finished Track 1 of RunNimbus: terminal to first container.',
      }}
    >
      <View style={styles.row}>
        <Cloudy mood="celebrating" size={110} />
        <Text style={[textStyles.body, styles.flex]}>
          {complete || progress === null
            ? 'You went from your first terminal command to running your own container safely. Well done.'
            : `This page celebrates finishing Track 1. You have finished ${finished} of ${order.length} sessions so far.`}
        </Text>
      </View>

      {complete ? (
        <StickerCard>
          <Text role="heading" aria-level={2} style={stickerHeading}>
            Real-run badge
          </Text>
          <Text style={textStyles.body}>
            Did you also run your container on your own computer? Mark it here. This badge is your
            own note, not a certificate, and your track is complete either way.
          </Text>
          {progress?.realRunBadge ? <Text style={styles.badge}>Real-run badge earned</Text> : null}
          <Button
            label={progress?.realRunBadge ? 'Remove the real-run badge' : 'I did the real run'}
            variant={progress?.realRunBadge ? 'secondary' : 'primary'}
            onPress={() => progress && save(setRealRunBadge(progress, !progress.realRunBadge))}
          />
        </StickerCard>
      ) : null}

      <StickerCard>
        <Text role="heading" aria-level={2} style={stickerHeading}>
          Tell a friend
        </Text>
        <Text style={textStyles.muted}>
          This shares a link to start Track 1, and nothing about you or your progress.
        </Text>
        <Button label="Share" accessibilityLabel="Share a link to Track 1" onPress={onShare} />
        <Text aria-live="polite" style={textStyles.muted}>
          {shareMessage}
        </Text>
      </StickerCard>
      <PlainLink href={SESSIONS_ANCHOR}>See all sessions</PlainLink>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  flex: { flex: 1 },
  // The badge itself: a flat yellow label, slightly tilted, with no shadow so it never reads as a button.
  badge: {
    ...Typography.headline,
    fontWeight: '800',
    color: Colors.textPrimary,
    alignSelf: 'flex-start',
    backgroundColor: Colors.sticker,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    transform: [{ rotate: '-2deg' }],
  } as never,
});
