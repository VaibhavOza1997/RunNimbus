// Shown after a challenge (specs/ai-suggestion-review "Corrected version after the challenge"):
// the safe, copyable version plus what kind of suggestion the student just reviewed.
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Svg, { Path } from 'react-native-svg';

import type { Challenge } from '@/core/content/types';
import { copyText } from '@/platform/clipboard';
import Button from '@/ui/Button';
import { Colors, Radius, Spacing, Sticker, Typography } from '@/ui/theme';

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
      <Button
        label={copyState === 'copied' ? 'Copied' : 'Copy'}
        accessibilityLabel="Copy the corrected version"
        variant="secondary"
        icon={copyState === 'copied' ? <CheckIcon /> : undefined}
        onPress={onCopy}
      />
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

function CheckIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" aria-hidden>
      <Path
        d="M5 12.5l4.5 4.5L19 7"
        stroke={Colors.ink}
        strokeWidth={2.6}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: Colors.surface,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    borderRadius: 18,
    boxShadow: Sticker.shadow,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  kind: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '700' },
  code: {
    backgroundColor: Colors.terminalBg,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: 2,
  },
  line: { ...Typography.terminal, color: Colors.terminalText, flexWrap: 'wrap' },
  status: { ...Typography.footnote, color: Colors.textSecondary },
});
