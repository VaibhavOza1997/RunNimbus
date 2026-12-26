// Shown after a challenge (specs/ai-suggestion-review "Corrected version after the challenge"):
// the safe, copyable version plus what kind of suggestion the student just reviewed.
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import FocusPressable from '@/ui/FocusPressable';

import type { Challenge } from '@/core/content/types';
import { copyText } from '@/platform/clipboard';
import { Colors, Radius, Spacing, Typography } from '@/ui/theme';

export const KIND_LABELS: Record<Challenge['kind'], string> = {
  'works-but-risky': 'Works, but risky. Here is the safer version:',
  broken: 'Would not work. Here is the fixed version:',
  correct: 'This suggestion was fine. Here it is to copy:',
};

export interface CorrectedVersionProps {
  kind: Challenge['kind'];
  lines: string[];
}

type CopyState = 'idle' | 'copied' | 'failed';

export default function CorrectedVersion({ kind, lines }: CorrectedVersionProps) {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const onCopy = async () => setCopyState((await copyText(lines.join('\n'))) ? 'copied' : 'failed');

  return (
    <View style={styles.box} testID="corrected-version">
      <Text style={styles.kind}>{KIND_LABELS[kind]}</Text>
      <View style={styles.code}>
        {lines.map((line, index) => (
          <Text key={index} style={styles.line} selectable>
            {line}
          </Text>
        ))}
      </View>
      <FocusPressable
        role="button"
        aria-label="Copy the corrected version"
        onPress={onCopy}
        style={({ focused, pressed }) => [styles.button, (focused || pressed) && styles.focused]}
      >
        <Text style={styles.buttonText}>{copyState === 'copied' ? '✓ Copied' : 'Copy'}</Text>
      </FocusPressable>
      <Text aria-live="polite" style={styles.status}>
        {copyState === 'copied'
          ? 'Copied to the clipboard.'
          : copyState === 'failed'
            ? 'Could not copy. Select the text above to copy it.'
            : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  kind: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  code: {
    backgroundColor: Colors.terminalBg,
    borderRadius: Radius.sm,
    padding: Spacing.md,
    gap: 2,
  },
  line: { ...Typography.terminal, color: Colors.onDark, flexWrap: 'wrap' },
  button: {
    alignSelf: 'flex-start',
    minHeight: 44,
    minWidth: 88,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
  },
  focused: { outlineColor: Colors.textPrimary, outlineWidth: 2, outlineStyle: 'solid' },
  buttonText: { ...Typography.headline, color: Colors.onPrimary },
  status: { ...Typography.footnote, color: Colors.textSecondary },
});
