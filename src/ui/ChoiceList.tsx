// A list of answer choices (risk choices and tap fixes). Touch targets are at least 44 px tall;
// results show an icon and words, never colour alone. Keyboard: Tab to reach, Enter or Space to choose.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import FocusPressable from '@/ui/FocusPressable';
import RichText from '@/ui/RichText';

import { Colors, Radius, Spacing, Typography } from '@/ui/theme';

export interface ChoiceItem {
  id: string;
  text: string;
}

export type ChoiceMark = 'right' | 'wrong';

export interface ChoiceListProps {
  label: string;
  choices: ChoiceItem[];
  selectedId?: string;
  /** After an answer, marks shown next to choices. */
  marks?: Partial<Record<string, ChoiceMark>>;
  disabled?: boolean;
  onChoose: (id: string) => void;
}

/** Screen readers get the words without backticks. */
const plain = (text: string) => text.replace(/`/g, '');

const MARK_TEXT: Record<ChoiceMark, { icon: string; words: string }> = {
  right: { icon: '✓', words: 'Right answer' },
  wrong: { icon: '✗', words: 'Not this one' },
};

export default function ChoiceList({
  label,
  choices,
  selectedId,
  marks = {},
  disabled,
  onChoose,
}: ChoiceListProps) {
  return (
    <View role="group" aria-label={label} style={styles.list}>
      {choices.map(choice => {
        const mark = marks[choice.id];
        const selected = selectedId === choice.id;
        return (
          <FocusPressable
            key={choice.id}
            role="button"
            aria-label={
              mark ? `${plain(choice.text)}. ${MARK_TEXT[mark].words}` : plain(choice.text)
            }
            aria-selected={selected}
            aria-disabled={disabled}
            disabled={disabled}
            onPress={() => onChoose(choice.id)}
            style={({ focused, pressed }) => [
              styles.choice,
              selected && styles.selected,
              mark === 'right' && styles.right,
              mark === 'wrong' && styles.wrong,
              (focused || pressed) && styles.focused,
            ]}
          >
            <RichText text={choice.text} style={styles.text} />
            {mark ? (
              <Text style={styles.mark}>
                {MARK_TEXT[mark].icon} {MARK_TEXT[mark].words}
              </Text>
            ) : null}
          </FocusPressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.sm },
  choice: {
    minHeight: 44,
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    gap: Spacing.xs,
  },
  selected: { borderColor: Colors.primary, borderWidth: 2 },
  right: { borderColor: Colors.success, borderWidth: 2 },
  wrong: { borderColor: Colors.warning, borderWidth: 2 },
  focused: { outlineColor: Colors.textPrimary, outlineWidth: 2, outlineStyle: 'solid' },
  text: { ...Typography.body, color: Colors.textPrimary },
  mark: { ...Typography.subheadline, color: Colors.textSecondary, fontWeight: '600' },
});
