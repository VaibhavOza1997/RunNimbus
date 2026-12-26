// Tappable command pieces that insert text into the typed answer, so phone users type less (design D7).
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import FocusPressable from '@/ui/FocusPressable';

import { Colors, Radius, Spacing, Typography } from '@/ui/theme';

export interface TokenChipsProps {
  tokens: string[];
  onInsert: (token: string) => void;
  label?: string;
}

export default function TokenChips({
  tokens,
  onInsert,
  label = 'Command pieces',
}: TokenChipsProps) {
  return (
    <View role="group" aria-label={label} style={styles.row}>
      {tokens.map(token => (
        <FocusPressable
          key={token}
          role="button"
          aria-label={`Insert ${token}`}
          onPress={() => onInsert(token)}
          style={({ focused, pressed }) => [styles.chip, (focused || pressed) && styles.focused]}
        >
          <Text style={styles.text}>{token}</Text>
        </FocusPressable>
      ))}
    </View>
  );
}

export const chipStyles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceElevated,
  },
  focused: { outlineColor: Colors.textPrimary, outlineWidth: 2, outlineStyle: 'solid' },
  text: { ...Typography.terminal, fontSize: 15, color: Colors.textPrimary },
});
const styles = chipStyles;
