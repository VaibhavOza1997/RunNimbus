// Teaching text and code blocks from content.
import React from 'react';
import { StyleSheet, View } from 'react-native';

import type { Block } from '@/core/content/types';
import CodeBlock from '@/ui/CodeBlock';
import RichText from '@/ui/RichText';
import { textStyles } from '@/ui/Screen';
import { Colors, Radius, Spacing, Sticker } from '@/ui/theme';

export default function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <View style={styles.blocks}>
      {blocks.map((block, index) =>
        block.kind === 'text' ? (
          <RichText key={index} text={block.text} style={textStyles.body} />
        ) : (
          // Dark code with the sticker radius and an ink outline.
          <View key={index} style={styles.code}>
            <CodeBlock lines={block.lines} />
          </View>
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  blocks: { gap: Spacing.md },
  code: {
    borderRadius: Radius.lg,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    backgroundColor: Colors.terminalBg,
    overflow: 'hidden',
    padding: Spacing.xs,
  },
});
