// Teaching text and code blocks from content.
import React from 'react';
import { View } from 'react-native';

import type { Block } from '@/core/content/types';
import CodeBlock from '@/ui/CodeBlock';
import RichText from '@/ui/RichText';
import { textStyles } from '@/ui/Screen';
import { Spacing } from '@/ui/theme';

export default function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <View style={{ gap: Spacing.md }}>
      {blocks.map((block, index) =>
        block.kind === 'text' ? (
          <RichText key={index} text={block.text} style={textStyles.body} />
        ) : (
          <CodeBlock key={index} lines={block.lines} />
        )
      )}
    </View>
  );
}
