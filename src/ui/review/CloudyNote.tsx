// Cloudy's reply, placed right under the thing the learner just answered (D43): under the option
// they tapped, under the line they picked or under their typed command. One voice, where they are
// already looking. The bubble's tail points up at the answer. Icon plus words, never colour alone.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Cloudy from '@/ui/Cloudy';
import { RESULT_TITLES, type ResultKind } from '@/ui/ResultBanner';
import RichText from '@/ui/RichText';
import { Colors, Spacing, Sticker, Typography } from '@/ui/theme';

export interface CloudyNoteProps {
  result: ResultKind;
  message: string;
}

const BUBBLE: Record<ResultKind, string> = {
  right: Colors.primarySoft,
  wrong: Colors.stickerPeach,
  nearMiss: Colors.sticker,
};

export default function CloudyNote({ result, message }: CloudyNoteProps) {
  const { icon, title } = RESULT_TITLES[result];
  return (
    <View role="status" aria-live="polite" testID={`result-${result}`} style={styles.row}>
      <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.cloudy}>
        <Cloudy mood={result === 'right' ? 'happy' : 'lookTogether'} size={44} />
      </View>
      <View style={[styles.bubble, { backgroundColor: BUBBLE[result] }]}>
        <View style={[styles.tail, { backgroundColor: BUBBLE[result] }]} aria-hidden />
        {/* Cloudy's line often starts with the same word ("Right: …"): then say it once. */}
        {message.toLowerCase().startsWith(title.toLowerCase()) ? (
          <Text style={styles.message}>
            <Text aria-hidden style={styles.title}>
              {icon}{' '}
            </Text>
            <RichText text={message} style={styles.message} />
          </Text>
        ) : (
          <>
            <Text style={styles.title}>
              <Text aria-hidden>{icon} </Text>
              {title}
            </Text>
            <RichText text={message} style={styles.message} />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  cloudy: { marginTop: 2 },
  bubble: {
    flex: 1,
    gap: 2,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    borderRadius: 14,
    borderTopLeftRadius: 4,
    boxShadow: Sticker.shadowSmall,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  // A small rotated square pokes out of the top edge, pointing up at the answer.
  tail: {
    position: 'absolute',
    top: -7,
    left: 14,
    width: 12,
    height: 12,
    borderTopWidth: Sticker.borderThin,
    borderLeftWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    transform: [{ rotate: '45deg' }],
  },
  title: { ...Typography.subheadline, fontWeight: '800', color: Colors.textPrimary },
  message: { ...Typography.callout, color: Colors.textPrimary },
});
