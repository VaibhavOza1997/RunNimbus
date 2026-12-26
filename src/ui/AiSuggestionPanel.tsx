// The scripted "AI suggestion" the student reviews (specs/ai-suggestion-review).
// Looks unlike Cloudy and teaching text (dark on a light page, dashed border, monospace), always shows the
// "may contain mistakes" label, has a generic name and offers no copy action. In the Sticker Notebook it
// keeps its dark dashed look and only takes the sticker radius and a slight tilt.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import FocusPressable from '@/ui/FocusPressable';

import { Colors, Radius, Spacing, Sticker, Typography } from '@/ui/theme';

export const SUGGESTION_NAME = 'Practice AI';
export const MISTAKES_LABEL = 'May contain mistakes. Check it before you use it.';

export interface AiSuggestionPanelProps {
  lines: string[];
  /** When given, each line can be selected (the "which line is wrong?" step). Numbers are 1-based. */
  onSelectLine?: (line: number) => void;
  selectedLine?: number;
}

export default function AiSuggestionPanel({
  lines,
  onSelectLine,
  selectedLine,
}: AiSuggestionPanelProps) {
  return (
    <View style={styles.panel} testID="ai-suggestion">
      <View style={styles.header}>
        <Text style={styles.name}>{SUGGESTION_NAME} suggests:</Text>
        <Text style={styles.label} testID="mistakes-label">
          {MISTAKES_LABEL}
        </Text>
      </View>
      {lines.map((text, index) => {
        const number = index + 1;
        const content = (
          <>
            <Text style={styles.number} aria-hidden>
              {number}
            </Text>
            <Text style={styles.code} selectable={false}>
              {text}
            </Text>
          </>
        );
        const selected = selectedLine === number;
        if (!onSelectLine) {
          return (
            <View
              key={number}
              style={[styles.line, selected && styles.selected]}
              accessible
              aria-label={`Line ${number}${selected ? ', chosen' : ''}: ${text}`}
            >
              {content}
            </View>
          );
        }
        return (
          <FocusPressable
            key={number}
            role="button"
            aria-label={`Line ${number}: ${text}`}
            aria-selected={selected}
            onPress={() => onSelectLine(number)}
            style={({ focused, pressed }) => [
              styles.line,
              styles.selectable,
              selected && styles.selected,
              (focused || pressed) && styles.focused,
            ]}
          >
            {content}
          </FocusPressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: Colors.aiBg,
    borderColor: Colors.aiBorder,
    borderStyle: 'dashed',
    borderWidth: 2.5,
    borderRadius: 18,
    paddingTop: 14,
    paddingHorizontal: 14,
    paddingBottom: Spacing.lg,
    gap: Spacing.xs,
    transform: [{ rotate: '-0.6deg' }],
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  name: { ...Typography.subheadline, color: Colors.onDark, fontWeight: '700' },
  // A yellow tag, so the warning is the first thing seen on the dark panel.
  label: {
    ...Typography.caption1,
    fontWeight: '800',
    color: Colors.aiBg,
    backgroundColor: Colors.aiLabel,
    borderRadius: Radius.sm,
    paddingVertical: 2,
    paddingHorizontal: Spacing.sm,
    overflow: 'hidden',
  },
  line: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    paddingVertical: 6,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.md,
  },
  // Only lines that can be tapped need the 44 px tap height.
  selectable: {
    borderWidth: Sticker.borderThin,
    borderColor: Colors.onDarkDivider,
    minHeight: 44,
    alignItems: 'center',
  },
  selected: {
    borderColor: Colors.aiLabel,
    borderWidth: Sticker.borderThin,
    backgroundColor: Colors.aiSelectedBg,
  },
  focused: {
    outlineColor: Colors.focusOnDark,
    outlineWidth: 3,
    outlineStyle: 'solid',
    outlineOffset: 1,
  },
  number: {
    ...Typography.terminal,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.onDarkMuted,
    minWidth: 16,
    textAlign: 'right',
  },
  code: {
    ...Typography.terminal,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.terminalText,
    flex: 1,
    flexWrap: 'wrap',
  },
});
