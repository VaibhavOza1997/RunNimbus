// Settings (task 8.4), shown as the "You" tab (openspec/changes/sticker-notebook): a summary worked
// out from saved progress only, then sticker cards for the progress code and reset. Progress lives on
// this device only; reset sits behind an in-app confirmation (never the browser's confirm dialog).
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { exportCode, importCode } from '@/core/progress/code';
import { emptyProgress, type Progress } from '@/core/progress/progress';
import { copyText } from '@/platform/clipboard';
import { CONTENT_VERSION, MISTAKES, track } from '@/content/catalog';
import Button from '@/ui/Button';
import { SESSIONS_ANCHOR } from '@/ui/paths';
import PlainLink from '@/ui/PlainLink';
import Screen, { textStyles } from '@/ui/Screen';
import { StickerCard, stickerHeading } from '@/ui/StickerCard';
import { Colors, Radius, Spacing, Sticker, Typography } from '@/ui/theme';
import { useProgress, type ProgressStore } from '@/ui/useProgress';

export const DEVICE_NOTICE =
  'Your progress is saved only in this browser on this device. To move it, or to keep a backup, save your progress code.';
export const IMPORT_ERRORS = {
  format: 'That does not look like a RunNimbus progress code. Codes start with RN1.',
  checksum:
    'That code has a typo or is incomplete. Check it and try again. Your progress was not changed.',
  content: 'That code could not be read. Your progress was not changed.',
} as const;

/** Totals for the summary, counted only from what is saved on this device. */
export function progressSummary(progress: Progress) {
  const finished = track.sessionOrder.filter(id => progress.completed.includes(id));
  const mistakeIds = Object.keys(MISTAKES);
  return {
    finished: finished.length,
    sessions: track.sessionOrder.length,
    stars: finished.reduce((sum, id) => sum + (progress.stars[id] ?? 0), 0),
    caught: progress.caught.filter(id => mistakeIds.includes(id)).length,
    mistakes: mistakeIds.length,
  };
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Summary({ progress }: { progress: Progress }) {
  const s = progressSummary(progress);
  return (
    <View style={styles.summary} role="group" aria-label="Your progress" testID="you-summary">
      <Stat value={`${s.finished}/${s.sessions}`} label="sessions finished" />
      <Stat value={`${s.stars}`} label={s.stars === 1 ? 'star' : 'stars'} />
      <Stat value={`${s.caught}/${s.mistakes}`} label="stickers caught" />
    </View>
  );
}

export default function Settings({ store }: { store?: ProgressStore }) {
  const { progress, save } = useProgress(store);
  const [codeInput, setCodeInput] = useState('');
  const [message, setMessage] = useState('');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const code = progress ? exportCode(progress) : '';

  const onImport = () => {
    const result = importCode(codeInput, track.sessionOrder, CONTENT_VERSION);
    if (!result.ok) return setMessage(IMPORT_ERRORS[result.reason]);
    save(result.progress);
    setCodeInput('');
    setMessage(`Progress loaded: ${result.progress.completed.length} sessions finished.`);
  };

  const onReset = () => {
    save(emptyProgress(CONTENT_VERSION));
    setConfirmingReset(false);
    setMessage('Progress on this device was reset.');
  };

  return (
    <Screen
      title="You"
      tab="you"
      meta={{
        title: 'You',
        description:
          'Your RunNimbus progress on this device: save or restore it with a progress code, or reset it.',
      }}
    >
      {progress ? <Summary progress={progress} /> : null}
      <Text style={textStyles.body}>{DEVICE_NOTICE}</Text>

      <StickerCard>
        <Text role="heading" aria-level={2} style={stickerHeading}>
          Your progress code
        </Text>
        <Text style={styles.code} selectable testID="export-code">
          {code}
        </Text>
        <Button
          label="Copy code"
          accessibilityLabel="Copy your progress code"
          onPress={async () =>
            setMessage(
              (await copyText(code))
                ? 'Code copied.'
                : 'Could not copy. Select the code to copy it.'
            )
          }
        />
      </StickerCard>

      <StickerCard>
        <Text role="heading" aria-level={2} style={stickerHeading}>
          Load a progress code
        </Text>
        <TextInput
          style={styles.input}
          value={codeInput}
          onChangeText={setCodeInput}
          aria-label="Progress code to load"
          placeholder="RN1...."
          placeholderTextColor={Colors.onDarkMuted}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          spellCheck={false}
        />
        <Button
          label="Load code"
          accessibilityLabel="Load this progress code"
          onPress={onImport}
          disabled={codeInput.trim() === ''}
        />
      </StickerCard>

      <StickerCard>
        <Text role="heading" aria-level={2} style={stickerHeading}>
          Start over
        </Text>
        {confirmingReset ? (
          <View role="alertdialog" aria-label="Confirm reset" style={styles.confirm}>
            <Text style={textStyles.body}>
              This removes all progress saved on this device. Save your progress code first if you
              may want it back.
            </Text>
            <View style={styles.row}>
              <Button
                label="Cancel"
                variant="secondary"
                onPress={() => setConfirmingReset(false)}
              />
              <Button
                label="Yes, reset"
                accessibilityLabel="Yes, reset my progress"
                variant="danger"
                onPress={onReset}
              />
            </View>
          </View>
        ) : (
          <Button
            label="Reset progress"
            variant="secondary"
            onPress={() => setConfirmingReset(true)}
          />
        )}
      </StickerCard>

      <Text aria-live="polite" style={textStyles.body} testID="settings-message">
        {message}
      </Text>
      <PlainLink href={SESSIONS_ANCHOR}>See all sessions</PlainLink>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.xl - 2,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    backgroundColor: Colors.sticker,
    boxShadow: Sticker.shadowLarge,
    transform: [{ rotate: '-0.5deg' }],
  },
  stat: { flexGrow: 1, flexBasis: 90, gap: 2 },
  statValue: { ...Typography.title1, color: Colors.textPrimary },
  statLabel: { ...Typography.footnote, fontWeight: '600', color: Colors.textPrimary },
  code: {
    ...Typography.terminal,
    fontSize: 14,
    color: Colors.onDark,
    backgroundColor: Colors.terminalBg,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    wordBreak: 'break-all',
  } as never,
  input: {
    ...Typography.terminal,
    fontSize: 16,
    color: Colors.onDark,
    backgroundColor: Colors.terminalBg,
    borderRadius: Radius.md,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    padding: Spacing.md,
    minHeight: 48,
  },
  confirm: {
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.warning,
    backgroundColor: Colors.stickerPeach,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
});
