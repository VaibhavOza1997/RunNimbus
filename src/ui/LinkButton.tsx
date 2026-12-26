// A link that looks like the primary button: for actions that go somewhere ("Start session 1",
// "Continue"). It stays a link for screen readers and the browser, so it opens in a new tab too.
import { Link, type Href } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/ui/theme';

export default function LinkButton({
  href,
  children,
  variant = 'primary',
}: {
  href: Href;
  children: string;
  variant?: 'primary' | 'secondary';
}) {
  return (
    <Link
      href={href}
      style={[styles.base, variant === 'primary' ? styles.primary : styles.secondary]}
    >
      {children}
    </Link>
  );
}

const styles = StyleSheet.create({
  base: {
    ...Typography.headline,
    alignSelf: 'flex-start',
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.md,
    textDecorationLine: 'none',
    textAlign: 'center',
  },
  primary: { backgroundColor: Colors.primary, color: Colors.onPrimary },
  secondary: {
    backgroundColor: Colors.surface,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
});
