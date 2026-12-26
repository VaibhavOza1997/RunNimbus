// Code in teaching text (task 7.6): wraps long lines instead of scrolling sideways.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/ui/theme';

export default function CodeBlock({ lines }: { lines: string[] }) {
  return (
    <View style={styles.box}>
      {lines.map((line, index) => (
        <Text key={index} style={styles.line} selectable>
          {line}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: Colors.terminalBg,
    borderRadius: Radius.sm,
    padding: Spacing.md,
    gap: 2,
    maxWidth: '100%',
  },
  // `wordBreak` lets long tokens without spaces (image names, paths) wrap on the web.
  line: {
    ...Typography.terminal,
    color: Colors.textPrimary,
    flexWrap: 'wrap',
    wordBreak: 'break-all',
  } as never,
});
