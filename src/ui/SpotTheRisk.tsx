// The home page's one interactive moment (design.md D28): a real, flawed practice-AI suggestion from
// session 3, with the panel's "may contain mistakes" label and no copy button. The visitor taps the
// line they would not run (or presses "Show the answer"); nothing is scored here, scoring stays in the
// session player. Text comes from the course content,
// so it cannot drift from the session.
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { findSession } from '@/content';
import AiSuggestionPanel from '@/ui/AiSuggestionPanel';
import Button from '@/ui/Button';
import CodeBlock from '@/ui/CodeBlock';
import RichText from '@/ui/RichText';
import { textStyles } from '@/ui/Screen';
import { Colors, Radius, Spacing, Typography } from '@/ui/theme';

export const EXAMPLE_SESSION = 's03-users-permissions';
export const EXAMPLE_CHALLENGE = 'ch-s03-chmod-777';

export function exampleChallenge() {
  const file = findSession(EXAMPLE_SESSION);
  const challenge = file?.challenges.find(c => c.id === EXAMPLE_CHALLENGE);
  if (!file || !challenge || challenge.kind === 'correct' || challenge.fix.kind !== 'tap') {
    return undefined;
  }
  const risk = challenge.riskChoices.find(choice => choice.isRight);
  return {
    sessionTitle: file.session.title,
    lines: challenge.aiSuggestion.lines,
    faultyLine: challenge.fix.faultyLine,
    risk: risk?.text,
    corrected: challenge.corrected.lines,
  };
}

export default function SpotTheRisk() {
  const [picked, setPicked] = useState<number | undefined>(undefined);
  const [shown, setShown] = useState(false);
  const example = exampleChallenge();
  if (!example) return null;

  const pick = (line: number) => {
    setPicked(line);
    setShown(true);
  };
  const right = picked === example.faultyLine;

  return (
    <View style={styles.card} testID="spot-the-risk">
      <Text style={styles.prompt}>Try one: tap the line you would not run.</Text>
      <RichText
        style={textStyles.muted}
        text="`chmod` changes who may read, change or run a file. You learn it properly in session 3, so a guess is fine."
      />
      <AiSuggestionPanel lines={example.lines} onSelectLine={pick} selectedLine={picked} />
      {shown ? (
        <View aria-live="polite" style={styles.answer} testID="spot-the-risk-answer">
          <Text style={[textStyles.body, styles.strong]}>
            {picked === undefined
              ? `Line ${example.faultyLine} is the risk.`
              : right
                ? `Yes, line ${example.faultyLine} is the risk.`
                : `Not that one. Line ${example.faultyLine} is the risk.`}
          </Text>
          <RichText
            style={textStyles.body}
            text={`${example.risk}. With \`777\` that includes any program you run, so bad code could be slipped into the script.`}
          />
          <RichText
            style={textStyles.body}
            text="The safer version, where `u+x` means only you (u) may run it (x):"
          />
          <CodeBlock lines={example.corrected} />
          <Text style={textStyles.muted}>From session 3, {example.sessionTitle}.</Text>
        </View>
      ) : (
        <Button
          label="Show the answer"
          variant="secondary"
          onPress={() => setShown(true)}
          accessibilityLabel="Show the answer for this suggestion"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.xl,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  prompt: { ...Typography.headline, color: Colors.textPrimary },
  answer: { gap: Spacing.sm },
  strong: { fontWeight: '700' },
});
