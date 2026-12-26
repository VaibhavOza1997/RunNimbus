// Typed fix input with token chips and the symbol row (task 7.5).
import React, { useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import FocusPressable from '@/ui/FocusPressable';

import { keepFocusOnSubmit } from '@/ui/keepFocus';
import { Colors, Radius, Spacing, Typography } from '@/ui/theme';
import SymbolRow from '@/ui/SymbolRow';
import TokenChips from '@/ui/TokenChips';

export const TOO_LONG_MESSAGE = 'That was too long, so it was cut to 500 characters.';

export interface TypedAnswerProps {
  label: string;
  tokens?: string[];
  /** True when the matcher reported that the last answer was cut. */
  truncated?: boolean;
  disabled?: boolean;
  onSubmit: (answer: string) => void;
}

export default function TypedAnswer({
  label,
  tokens = [],
  truncated,
  disabled,
  onSubmit,
}: TypedAnswerProps) {
  const [value, setValue] = useState('');
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  // After a chip or symbol, typing continues in the answer box.
  const refocus = () => inputRef.current?.focus();
  // Chips add a space before a new word; symbols join onto what is already there, except that a
  // dash starts a new flag, so it gets a space unless one (or another dash) is already there.
  const insertWord = (token: string) => {
    refocus();
    setValue(v => (v === '' || v.endsWith(' ') ? v + token : `${v} ${token}`));
  };
  const insertSymbol = (symbol: string) => {
    refocus();
    setValue(v =>
      symbol.startsWith('-') && v !== '' && !/[\s-]$/.test(v) ? `${v} ${symbol}` : v + symbol
    );
  };
  const submit = () => {
    if (!disabled && value.trim() !== '') onSubmit(value);
  };

  return (
    <View style={styles.box}>
      <TextInput
        ref={inputRef}
        style={styles.input}
        value={value}
        onChangeText={setValue}
        onSubmitEditing={submit}
        {...keepFocusOnSubmit}
        aria-label={label}
        placeholder="Type the fixed command"
        placeholderTextColor={Colors.onDarkMuted}
        autoCorrect={false}
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        editable={!disabled}
      />
      {truncated ? (
        <Text style={styles.warning} role="alert">
          {TOO_LONG_MESSAGE}
        </Text>
      ) : null}
      {tokens.length ? <TokenChips tokens={tokens} onInsert={insertWord} /> : null}
      <SymbolRow onInsert={insertSymbol} />
      <View style={styles.actions}>
        <FocusPressable
          role="button"
          aria-label="Clear the answer"
          onPress={() => setValue('')}
          style={({ focused }) => [styles.secondary, focused && styles.focused]}
        >
          <Text style={styles.secondaryText}>Clear</Text>
        </FocusPressable>
        <FocusPressable
          role="button"
          aria-label="Check my answer"
          aria-disabled={disabled}
          disabled={disabled}
          onPress={submit}
          style={({ focused }) => [styles.primary, focused && styles.focused]}
        >
          <Text style={styles.primaryText}>Check</Text>
        </FocusPressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: Spacing.md },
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
  warning: { ...Typography.footnote, color: Colors.warning },
  actions: { flexDirection: 'row', gap: Spacing.md, justifyContent: 'flex-end' },
  primary: {
    minHeight: 44,
    minWidth: 88,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryText: { ...Typography.headline, color: Colors.onPrimary },
  secondary: {
    minHeight: 44,
    minWidth: 88,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryText: { ...Typography.headline, color: Colors.textPrimary },
  focused: { outlineColor: Colors.textPrimary, outlineWidth: 2, outlineStyle: 'solid' },
});
