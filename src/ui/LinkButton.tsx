// A link that looks like the primary button: for actions that go somewhere ("Start session 1",
// "Continue"). It stays a link for screen readers and the browser, so it opens in a new tab too.
import { Link, type Href } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';

import { Colors, Radius, Spacing, Sticker, Typography } from '@/ui/theme';

export default function LinkButton({
  href,
  children,
  variant = 'primary',
  block = false,
}: {
  href: Href;
  children: string;
  variant?: 'primary' | 'secondary';
  /** Fill the width of its column. */
  block?: boolean;
}) {
  return (
    <Link
      href={href}
      style={[
        styles.base,
        variant === 'primary' ? styles.primary : styles.secondary,
        block && styles.block,
      ]}
    >
      {children}
    </Link>
  );
}

const styles = StyleSheet.create({
  base: {
    ...Typography.headline,
    fontWeight: '800',
    alignSelf: 'flex-start',
    minHeight: 52,
    paddingVertical: 12,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.lg,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    boxShadow: Sticker.shadow,
    textDecorationLine: 'none',
    textAlign: 'center',
  },
  block: { alignSelf: 'stretch', minHeight: 58, paddingVertical: 15, fontSize: 18 },
  primary: { backgroundColor: Colors.primary, color: Colors.onPrimary },
  secondary: { backgroundColor: Colors.surface, color: Colors.textPrimary },
});
