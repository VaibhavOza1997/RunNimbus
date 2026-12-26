// Standard button, drawn as a sticker (ink outline, hard shadow): at least 44 px tall, visible focus.
import React from 'react';
import { StyleSheet, Text } from 'react-native';

import FocusPressable from '@/ui/FocusPressable';
import { Colors, Radius, Spacing, Sticker, Typography } from '@/ui/theme';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'highlight' | 'danger';
  /** Fill the width of its column (big game buttons). */
  block?: boolean;
  /** Small icon shown before the label. */
  icon?: React.ReactNode;
  accessibilityLabel?: string;
  disabled?: boolean;
}

export default function Button({
  label,
  onPress,
  variant = 'primary',
  accessibilityLabel,
  disabled,
  block,
  icon,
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
        block && styles.block,
        disabled && styles.disabled,
        focused && styles.focused,
      ]}
    >
      {icon}
      <Text
        style={[
          styles.text,
          (variant === 'secondary' || variant === 'highlight') && styles.inkText,
        ]}
      >
        {label}
      </Text>
    </FocusPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: Spacing.sm,
    minHeight: 52,
    minWidth: 88,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.lg,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    boxShadow: Sticker.shadow,
    justifyContent: 'center',
    alignItems: 'center',
  },
  block: { alignSelf: 'stretch', minHeight: 58 },
  primary: { backgroundColor: Colors.primary },
  secondary: { backgroundColor: Colors.surface },
  highlight: { backgroundColor: Colors.sticker },
  danger: { backgroundColor: Colors.danger },
  disabled: { opacity: 0.5 },
  focused: {
    outlineColor: Colors.primary,
    outlineWidth: 3,
    outlineStyle: 'solid',
    outlineOffset: 3,
  },
  text: { ...Typography.headline, fontWeight: '800', color: Colors.onPrimary },
  inkText: { color: Colors.textPrimary },
});
