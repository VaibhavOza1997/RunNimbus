// The scripted "AI suggestion" the student reviews (specs/ai-suggestion-review).
// Looks unlike Cloudy and teaching text (dark, dashed border, monospace), always shows the
// "may contain mistakes" label, has a generic name and offers no copy action.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import FocusPressable from '@/ui/FocusPressable';

import { Colors, Radius, Spacing, Typography } from '@/ui/theme';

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
          ⚠ {MISTAKES_LABEL}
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
    backgroundColor: '#161B2E',
    borderColor: '#7B8CDE',
    borderStyle: 'dashed',
    borderWidth: 2,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  header: { gap: Spacing.xs, marginBottom: Spacing.sm },
  name: { ...Typography.subheadline, color: Colors.textSecondary, fontWeight: '600' },
  label: { ...Typography.footnote, color: '#FFD580' },
  line: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    minHeight: 44,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radius.sm,
  },
  selectable: { borderWidth: 1, borderColor: Colors.border },
  selected: { borderColor: '#FFD580', borderWidth: 2, backgroundColor: '#2A2440' },
  focused: { borderColor: Colors.primary, borderWidth: 2 },
  number: { ...Typography.terminal, color: Colors.textTertiary, minWidth: 20, textAlign: 'right' },
  code: { ...Typography.terminal, color: Colors.textPrimary, flex: 1, flexWrap: 'wrap' },
});
