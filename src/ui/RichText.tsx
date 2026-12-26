// Plain text where `backtick spans` show as inline code. Builds nested <Text> only: content is
// never parsed as HTML or markup beyond the backticks.
import React from 'react';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { Colors, Typography } from '@/ui/theme';

export function splitCode(text: string): { code: boolean; text: string }[] {
  // An odd number of backticks leaves the last one as ordinary text.
  const parts = text.split('`');
  if (parts.length % 2 === 0) parts[parts.length - 2] += '`' + parts.pop();
  return parts
    .map((part, index) => ({ code: index % 2 === 1, text: part }))
    .filter(part => part.text !== '');
}

export default function RichText({ text, style }: { text: string; style?: StyleProp<TextStyle> }) {
  return (
    <Text style={style}>
      {splitCode(text).map((part, index) =>
        part.code ? (
          <Text key={index} style={styles.code}>
            {part.text}
          </Text>
        ) : (
          part.text
        )
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  code: {
    fontFamily: Typography.terminal.fontFamily,
    backgroundColor: Colors.surfaceElevated,
    color: Colors.textPrimary,
    borderRadius: 4,
    paddingHorizontal: 3,
  },
});
