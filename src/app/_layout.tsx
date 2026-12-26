// Shared layout: every screen gets the footer with the privacy link (task 8.7).
import { Stack } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import AppLink from '@/ui/AppLink';
import { Colors, Spacing } from '@/ui/theme';

export default function RootLayout() {
  return (
    <View style={styles.root}>
      <View style={styles.flex}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.background },
          }}
        />
      </View>
      <View role="contentinfo" style={styles.footer}>
        <AppLink href="/privacy">Privacy</AppLink>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  footer: {
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
});
