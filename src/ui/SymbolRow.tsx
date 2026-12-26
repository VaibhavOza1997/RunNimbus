// Symbols that are slow to find on a phone keyboard, with spoken names for screen readers.
import React from 'react';
import { Text, View } from 'react-native';

import FocusPressable from '@/ui/FocusPressable';

import { chipStyles as styles } from '@/ui/TokenChips';

export const SYMBOLS: readonly { text: string; name: string }[] = [
  { text: '-', name: 'dash' },
  { text: '--', name: 'double dash' },
  { text: ':', name: 'colon' },
  { text: '/', name: 'slash' },
  { text: '.', name: 'dot' },
  { text: '=', name: 'equals' },
  { text: '"', name: 'double quote' },
  { text: '|', name: 'pipe' },
  { text: '~', name: 'tilde' },
];

export default function SymbolRow({ onInsert }: { onInsert: (symbol: string) => void }) {
  return (
    <View role="group" aria-label="Symbols" style={styles.row}>
      {SYMBOLS.map(symbol => (
        <FocusPressable
          key={symbol.text}
          role="button"
          aria-label={`Insert ${symbol.name}`}
          onPress={() => onInsert(symbol.text)}
          style={({ focused, pressed }) => [styles.chip, (focused || pressed) && styles.focused]}
        >
          <Text style={styles.text}>{symbol.text}</Text>
        </FocusPressable>
      ))}
    </View>
  );
}
