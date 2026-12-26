// A list of answer choices (risk choices and tap fixes). Touch targets are at least 44 px tall;
// results show an icon and words, never colour alone. Keyboard: Tab to reach, Enter or Space to choose.
// Drawn as sticker rows: white, ink outline, small hard shadow.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import FocusPressable from '@/ui/FocusPressable';
import RichText from '@/ui/RichText';

import { Colors, Radius, Spacing, Sticker, Typography } from '@/ui/theme';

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
  /** Shown right under the choice with this id (Cloudy's reply to it). */
  /** The choices are commands: shown in monospace. */
  code?: boolean;
  noteFor?: string;
  note?: React.ReactNode;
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
  code,
  noteFor,
  note,
  onChoose,
}: ChoiceListProps) {
  return (
    <View role="group" aria-label={label} style={styles.list}>
      {choices.map(choice => {
        const mark = marks[choice.id];
        const selected = selectedId === choice.id;
        return (
          <React.Fragment key={choice.id}>
            <FocusPressable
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
              <RichText text={choice.text} style={[styles.text, code && styles.code]} />
              {mark ? (
                <Text style={styles.mark}>
                  {MARK_TEXT[mark].icon} {MARK_TEXT[mark].words}
                </Text>
              ) : null}
            </FocusPressable>
            {noteFor === choice.id ? note : null}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.md },
  choice: {
    minHeight: 52,
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    backgroundColor: Colors.surface,
    boxShadow: Sticker.shadowSmall,
    gap: Spacing.xs,
  },
  selected: { backgroundColor: Colors.sticker, borderWidth: Sticker.border },
  right: { backgroundColor: Colors.primarySoft, borderWidth: Sticker.border },
  wrong: { backgroundColor: Colors.stickerPeach, borderWidth: Sticker.border },
  focused: {
    outlineColor: Colors.primary,
    outlineWidth: 3,
    outlineStyle: 'solid',
    outlineOffset: 3,
  },
  text: { ...Typography.body, fontWeight: '500', color: Colors.textPrimary },
  code: { fontFamily: Typography.terminal.fontFamily, fontSize: 16 },
  mark: { ...Typography.subheadline, color: Colors.textPrimary, fontWeight: '700' },
});
