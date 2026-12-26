// Standard button: at least 44 px tall, visible keyboard focus.
import React from 'react';
import { StyleSheet, Text } from 'react-native';

import FocusPressable from '@/ui/FocusPressable';
import { Colors, Radius, Spacing, Typography } from '@/ui/theme';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  accessibilityLabel?: string;
  disabled?: boolean;
}

export default function Button({
  label,
  onPress,
  variant = 'primary',
  accessibilityLabel,
  disabled,
}: ButtonProps) {
  return (
    <FocusPressable
      role="button"
      aria-label={accessibilityLabel ?? label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ focused }) => [
        styles.base,
        styles[variant],
        disabled && styles.disabled,
        focused && styles.focused,
      ]}
    >
      <Text style={[styles.text, variant === 'secondary' && styles.secondaryText]}>{label}</Text>
    </FocusPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    minHeight: 44,
    minWidth: 88,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primary: { backgroundColor: Colors.primary },
  secondary: { borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface },
  danger: { backgroundColor: Colors.danger },
  disabled: { opacity: 0.5 },
  focused: { outlineColor: Colors.textPrimary, outlineWidth: 2, outlineStyle: 'solid' },
  text: { ...Typography.headline, color: Colors.onPrimary },
  secondaryText: { color: Colors.textPrimary },
});
