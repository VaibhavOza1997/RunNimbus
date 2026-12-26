// Small "Sticker Notebook" pieces for the secondary pages (openspec/changes/sticker-notebook): a white
// sticker card (ink outline, small hard shadow) and a full-page-load link drawn like a sticker button,
// for links the host must see or the router must not handle (see PlainLink).
import React from 'react';
import { StyleSheet, View, type TextStyle } from 'react-native';

import PlainLink from '@/ui/PlainLink';
import { Colors, Radius, Spacing, Sticker, Typography } from '@/ui/theme';

export function StickerCard({ children, testID }: { children: React.ReactNode; testID?: string }) {
  return (
    <View style={styles.card} testID={testID}>
      {children}
    </View>
  );
}

export function PlainLinkButton({
  href,
  children,
  variant = 'primary',
}: {
  href: string;
  children: string;
  variant?: 'primary' | 'secondary';
}) {
  return (
    <PlainLink
      href={href}
      style={{ ...linkButton, ...(variant === 'primary' ? styles.primary : styles.secondary) }}
    >
      {children}
    </PlainLink>
  );
}

export const stickerHeading: TextStyle = {
  ...Typography.title3,
  fontWeight: '800',
  color: Colors.textPrimary,
};

const styles = StyleSheet.create({
  card: {
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.xl - 2,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    backgroundColor: Colors.surface,
    boxShadow: Sticker.shadowSmall,
  },
  primary: { backgroundColor: Colors.primary, color: Colors.onPrimary },
  secondary: { backgroundColor: Colors.surface, color: Colors.textPrimary },
});

// A plain object (PlainLink takes one TextStyle); boxShadow is a web style RN types do not know.
const linkButton = {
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
} as TextStyle;
