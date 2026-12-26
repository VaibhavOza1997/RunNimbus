// Page frame shared by every screen: dark background, readable width, room for large text.
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing, Typography } from '@/ui/theme';

export default function Screen({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <View style={styles.column}>
        {title ? (
          <Text role="heading" aria-level={1} style={styles.title}>
            {title}
          </Text>
        ) : null}
        {children}
      </View>
    </ScrollView>
  );
}

export const textStyles = StyleSheet.create({
  body: { ...Typography.body, color: Colors.textPrimary, lineHeight: 24 },
  muted: { ...Typography.subheadline, color: Colors.textSecondary, lineHeight: 21 },
  heading: { ...Typography.title3, color: Colors.textPrimary },
  link: { ...Typography.body, color: '#6CB4FF', textDecorationLine: 'underline' },
});

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  content: { flexGrow: 1, alignItems: 'center', padding: Spacing.lg },
  column: { width: '100%', maxWidth: 720, gap: Spacing.lg },
  title: { ...Typography.title1, color: Colors.textPrimary },
});
