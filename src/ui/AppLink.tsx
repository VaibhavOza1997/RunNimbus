// In-app link (client-side navigation), styled like the plain links, at least 44 px tall to tap.
import { Link, type Href } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';

import { textStyles } from '@/ui/Screen';

export default function AppLink({ href, children }: { href: Href; children: React.ReactNode }) {
  return (
    <Link href={href} style={[textStyles.link, styles.tap]}>
      {children}
    </Link>
  );
}

const styles = StyleSheet.create({ tap: { minHeight: 44, paddingVertical: 10 } });
