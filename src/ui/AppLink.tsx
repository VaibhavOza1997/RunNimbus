// In-app link (client-side navigation), styled like the plain links, at least 44 px tall to tap.
import { Link, type Href } from 'expo-router';
import React from 'react';
import { StyleSheet, type TextStyle } from 'react-native';

import { textStyles } from '@/ui/Screen';

export default function AppLink({
  href,
  children,
  style,
  label,
}: {
  href: Href;
  children: React.ReactNode;
  style?: TextStyle;
  /** Accessible name, when the visible text alone is not clear enough. */
  label?: string;
}) {
  return (
    <Link href={href} style={[textStyles.link, styles.tap, style]} aria-label={label}>
      {children}
    </Link>
  );
}

const styles = StyleSheet.create({ tap: { minHeight: 44, paddingVertical: 10 } });
