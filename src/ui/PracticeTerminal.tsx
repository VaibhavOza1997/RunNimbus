// Practice terminal (task 7.4). Visual style carried over from legacy-scaffold-v0's NimbusTerminal;
// behaviour comes from src/core/terminal. Output is rendered as plain text only. The legacy
// blinking block cursor was dropped: the input's own caret is enough, and nothing loops.
import React, { useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import type { TerminalScript } from '@/core/content/types';
import { createTerminal, run, waitingForRead, type TerminalLine } from '@/core/terminal/terminal';
import { keepFocusOnSubmit } from '@/ui/keepFocus';
import { Colors, Spacing, Sticker, Typography } from '@/ui/theme';

export const PRACTICE_NOTE = 'Practice terminal: nothing really runs here.';
const MAX_LINES = 200;
const PROMPT = '$ ';

export interface PracticeTerminalProps {
  script: TerminalScript;
  /** Called after every command, for screens that react to what the student typed. */
  onCommand?: (input: string) => void;
}

export default function PracticeTerminal({ script, onCommand }: PracticeTerminalProps) {
  // A new script (another session) starts from its own defined state.
  const initial = useMemo(() => createTerminal(script), [script]);
  const [state, setState] = useState(initial);
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [announcement, setAnnouncement] = useState('');
  const [input, setInput] = useState('');
  const [scriptSeen, setScriptSeen] = useState(script);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  if (scriptSeen !== script) {
    setScriptSeen(script);
    setState(initial);
    setLines([]);
  }

  // While `read` waits, the next line is its value: no prompt, and hidden for `read -s`.
  const reading = waitingForRead(state);
  const submit = () => {
    const result = run(state, input);
    setState(result.state);
    setLines(result.clear ? [] : [...lines, ...result.lines].slice(-MAX_LINES));
    const spoken = result.lines
      .filter(l => l.kind !== 'input')
      .map(l => l.text)
      .join('. ');
    setAnnouncement(result.clear ? 'Screen cleared.' : spoken || 'Done, no output.');
    onCommand?.(input);
    setInput('');
    // Keep focus in the input so typing can continue.
    inputRef.current?.focus();
  };

  return (
    <View style={styles.container} testID="practice-terminal">
      <ScrollView
        ref={scrollRef}
        style={styles.output}
        contentContainerStyle={styles.outputContent}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
      >
        {lines.map((line, index) => (
          <Text
            key={index}
            style={[
              styles.line,
              line.kind === 'error' && styles.error,
              line.kind === 'note' && styles.note,
            ]}
          >
            {line.kind === 'input' ? <Text style={styles.prompt}>{PROMPT}</Text> : null}
            {line.text}
          </Text>
        ))}
      </ScrollView>
      {/* Screen readers hear new output without moving focus. */}
      <Text aria-live="polite" style={styles.visuallyHidden} testID="terminal-announcement">
        {announcement}
      </Text>
      <Text style={styles.practiceNote}>{PRACTICE_NOTE}</Text>
      <View style={styles.inputRow}>
        {reading ? null : (
          <Text style={styles.prompt} aria-hidden>
            {PROMPT}
          </Text>
        )}
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={submit}
          {...keepFocusOnSubmit}
          aria-label={reading ? 'Value for read' : 'Practice terminal command'}
          placeholder={
            reading
              ? reading.secret
                ? 'type a made-up value (hidden)'
                : 'type a value'
              : 'type a command, or help'
          }
          secureTextEntry={!!reading?.secret}
          placeholderTextColor={Colors.onDarkMuted}
          returnKeyType="send"
          autoCorrect={false}
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          selectionColor={Colors.terminalText}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 260,
    backgroundColor: Colors.terminalBg,
    borderRadius: 18,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    boxShadow: Sticker.shadow,
    overflow: 'hidden',
  },
  output: { flex: 1, maxHeight: 320 },
  outputContent: { padding: Spacing.md, paddingBottom: Spacing.sm },
  line: { ...Typography.terminal, color: Colors.terminalText, marginBottom: 2, flexWrap: 'wrap' },
  error: { color: Colors.terminalError },
  note: { color: Colors.onDarkMuted },
  prompt: { ...Typography.terminal, color: Colors.terminalPrompt },
  practiceNote: {
    ...Typography.footnote,
    color: Colors.onDarkMuted,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.onDarkDivider,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 44,
  },
  input: {
    ...Typography.terminal,
    color: Colors.terminalText,
    flex: 1,
    minHeight: 32,
    paddingVertical: 0,
  },
  visuallyHidden: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
});
