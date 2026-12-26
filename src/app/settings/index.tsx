// Settings (task 8.4): progress lives on this device only; export/import code; reset behind an
// in-app confirmation (never the browser's confirm dialog).
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { exportCode, importCode } from '@/core/progress/code';
import { emptyProgress } from '@/core/progress/progress';
import { copyText } from '@/platform/clipboard';
import { CONTENT_VERSION, registry } from '@/content';
import Button from '@/ui/Button';
import { SESSIONS_ANCHOR } from '@/ui/paths';
import PlainLink from '@/ui/PlainLink';
import Screen, { textStyles } from '@/ui/Screen';
import { Colors, Radius, Spacing, Typography } from '@/ui/theme';
import { useProgress, type ProgressStore } from '@/ui/useProgress';

export const DEVICE_NOTICE =
  'Your progress is saved only in this browser on this device. To move it, or to keep a backup, save your progress code.';
export const IMPORT_ERRORS = {
  format: 'That does not look like a RunNimbus progress code. Codes start with RN1.',
  checksum:
    'That code has a typo or is incomplete. Check it and try again. Your progress was not changed.',
  content: 'That code could not be read. Your progress was not changed.',
} as const;

export default function Settings({ store }: { store?: ProgressStore }) {
  const { progress, save } = useProgress(store);
  const [codeInput, setCodeInput] = useState('');
  const [message, setMessage] = useState('');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const code = progress ? exportCode(progress) : '';

  const onImport = () => {
    const result = importCode(codeInput, registry.track.sessionOrder, CONTENT_VERSION);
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
      title="Settings"
      meta={{ title: 'Settings', description: 'Save or restore your RunNimbus progress with a progress code, or reset it.' }}
    >
      <Text style={textStyles.body}>{DEVICE_NOTICE}</Text>

      <Text role="heading" aria-level={2} style={textStyles.heading}>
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
            (await copyText(code)) ? 'Code copied.' : 'Could not copy. Select the code to copy it.'
          )
        }
      />

      <Text role="heading" aria-level={2} style={textStyles.heading}>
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

      <Text role="heading" aria-level={2} style={textStyles.heading}>
        Start over
      </Text>
      {confirmingReset ? (
        <View role="alertdialog" aria-label="Confirm reset" style={styles.confirm}>
          <Text style={textStyles.body}>
            This removes all progress saved on this device. Save your progress code first if you may
            want it back.
          </Text>
          <View style={styles.row}>
            <Button label="Cancel" variant="secondary" onPress={() => setConfirmingReset(false)} />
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

      <Text aria-live="polite" style={textStyles.body} testID="settings-message">
        {message}
      </Text>
      <PlainLink href={SESSIONS_ANCHOR}>See all sessions</PlainLink>
    </Screen>
  );
}

const styles = StyleSheet.create({
  code: {
    ...Typography.terminal,
    fontSize: 14,
    color: Colors.onDark,
    backgroundColor: Colors.terminalBg,
    padding: Spacing.md,
    borderRadius: Radius.sm,
    wordBreak: 'break-all',
  } as never,
  input: {
    ...Typography.terminal,
    fontSize: 16,
    color: Colors.onDark,
    backgroundColor: Colors.terminalBg,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    minHeight: 48,
  },
  confirm: {
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 2,
    borderColor: Colors.warning,
    backgroundColor: Colors.surface,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
});
