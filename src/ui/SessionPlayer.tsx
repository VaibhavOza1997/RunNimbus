// Plays one session: draws the flow state from src/core/session/flow and sends it events.
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { SessionFile } from '@/core/content/types';
import {
  canShowMe,
  currentChallenge,
  reduce,
  startFlow,
  type FlowEvent,
  type FlowState,
  type Stage,
} from '@/core/session/flow';
import { addToTally, emptyTally, starsFor, type Tally } from '@/core/session/score';
import type { Stars } from '@/core/progress/progress';
import AiSuggestionPanel from '@/ui/AiSuggestionPanel';
import Blocks from '@/ui/Blocks';
import Button from '@/ui/Button';
import ChoiceList from '@/ui/ChoiceList';
import Cloudy, { type CloudyMood } from '@/ui/Cloudy';
import CorrectedVersion from '@/ui/CorrectedVersion';
import PracticeTerminal from '@/ui/PracticeTerminal';
import ResultBanner from '@/ui/ResultBanner';
import { textStyles } from '@/ui/Screen';
import { Colors, Spacing } from '@/ui/theme';
import TypedAnswer from '@/ui/TypedAnswer';

export const PART_NAMES = {
  teach: 'Learn',
  practice: 'Try it',
  consequence: 'What can go wrong',
  challenge: 'Check the suggestion',
} as const;
export const PART_NUMBER = { teach: 1, practice: 2, consequence: 3, challenge: 4 } as const;

export interface SessionResult {
  stars: Stars;
  caught: string[];
}

export interface SessionPlayerProps {
  file: SessionFile;
  /** Called once, when the last challenge is done, with the run's stars and the mistakes caught. */
  onFinish: (result: SessionResult) => void;
}

function moodFor(state: FlowState): CloudyMood {
  if (!state.feedback) return 'idle';
  return state.feedback.result === 'right' ? 'happy' : 'lookTogether';
}

export default function SessionPlayer({ file, onFinish }: SessionPlayerProps) {
  const [state, setState] = useState<FlowState>(startFlow);
  const [tally, setTally] = useState<Tally>(emptyTally);
  const send = (event: FlowEvent) => {
    const next = reduce(file, state, event);
    const nextTally = addToTally(file, state, event, next, tally);
    setState(next);
    setTally(nextTally);
    if (next.step.kind === 'finished' && state.step.kind !== 'finished')
      onFinish({ stars: starsFor(nextTally), caught: nextTally.caught });
  };
  const { step } = state;
  if (step.kind === 'finished') return null;

  return (
    <View style={styles.player}>
      <Text style={textStyles.muted}>
        Part {PART_NUMBER[step.kind]} of 4: {PART_NAMES[step.kind]}
      </Text>
      {step.kind === 'teach' ? (
        <>
          <Blocks blocks={file.session.parts.teach} />
          <Button label="Next: try it" onPress={() => send({ type: 'next' })} />
        </>
      ) : step.kind === 'practice' ? (
        <>
          <Text style={textStyles.body}>
            Try the commands from this session. Type help to see what this practice terminal knows.
          </Text>
          <PracticeTerminal script={file.terminalScript} />
          <Button label="Next: what can go wrong" onPress={() => send({ type: 'next' })} />
        </>
      ) : step.kind === 'consequence' ? (
        <>
          <Blocks blocks={file.session.parts.consequence} />
          <Button label="Next: check a suggestion" onPress={() => send({ type: 'next' })} />
        </>
      ) : (
        <ChallengeView file={file} state={state} send={send} />
      )}
    </View>
  );
}

function ChallengeView({
  file,
  state,
  send,
}: {
  file: SessionFile;
  state: FlowState;
  send: (event: FlowEvent) => void;
}) {
  const challenge = currentChallenge(file, state)!;
  const step = state.step as Extract<FlowState['step'], { kind: 'challenge' }>;
  const last = step.index === file.challenges.length - 1;
  const risky = challenge.kind !== 'correct' ? challenge : null;

  return (
    <View style={styles.player} key={challenge.id}>
      <Text style={textStyles.muted}>
        Suggestion {step.index + 1} of {file.challenges.length}
      </Text>
      <View style={styles.cloudyRow}>
        <Cloudy mood={moodFor(state)} size={72} />
        <Text style={[textStyles.body, styles.cloudyText]}>{prompts[step.stage]}</Text>
      </View>
      <AiSuggestionPanel
        lines={challenge.aiSuggestion.lines}
        onSelectLine={
          step.stage === 'fixLine' ? line => send({ type: 'selectLine', line }) : undefined
        }
        selectedLine={state.selectedLine ?? undefined}
      />

      {step.stage === 'judge' ? (
        <View style={styles.row}>
          <Button
            label="Accept it"
            accessibilityLabel="Accept the suggestion"
            onPress={() => send({ type: 'accept' })}
          />
          <Button
            label="Flag a problem"
            accessibilityLabel="Flag a problem with the suggestion"
            variant="secondary"
            onPress={() => send({ type: 'flag' })}
          />
        </View>
      ) : null}
      {step.stage === 'risk' && risky ? (
        <ChoiceList
          label="What is the risk?"
          choices={risky.riskChoices.map(({ id, text }) => ({ id, text }))}
          onChoose={id => send({ type: 'chooseRisk', id })}
        />
      ) : null}
      {step.stage === 'fixOption' && risky?.fix.kind === 'tap' ? (
        <ChoiceList
          label={`Pick the fix for line ${risky.fix.faultyLine}`}
          choices={risky.fix.options.map(({ id, text }) => ({ id, text }))}
          onChoose={id => send({ type: 'chooseFix', id })}
        />
      ) : null}
      {step.stage === 'fixTyped' ? (
        <TypedAnswer
          label="Fixed command"
          truncated={state.truncated}
          onSubmit={input => send({ type: 'typeFix', input })}
        />
      ) : null}

      {state.feedback ? (
        <ResultBanner result={state.feedback.result} message={state.feedback.message} />
      ) : null}
      {canShowMe(state) ? (
        <View style={styles.showMe}>
          <Text style={textStyles.muted}>
            Stuck? That is fine. You can see this step answered and keep going.
          </Text>
          <Button
            label="Show me"
            accessibilityLabel="Show me the answer for this step"
            variant="secondary"
            onPress={() => send({ type: 'showMe' })}
          />
        </View>
      ) : null}

      {step.stage === 'result' ? (
        <>
          <CorrectedVersion kind={challenge.kind} lines={challenge.corrected.lines} />
          <Button
            label={last ? 'Finish session' : 'Next suggestion'}
            onPress={() => send({ type: 'next' })}
          />
        </>
      ) : null}
    </View>
  );
}

const prompts: Record<Stage, string> = {
  judge: 'Here is a suggestion. Is it safe to use as it is?',
  risk: 'You flagged it. What is the problem?',
  fixLine: 'Tap the line that causes the problem.',
  fixOption: 'Now pick the fix for that line.',
  fixTyped: 'Type the fixed command.',
  result: 'Done. Here is the version you can use.',
};

const styles = StyleSheet.create({
  player: { gap: Spacing.lg },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  cloudyRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  cloudyText: { flex: 1 },
  showMe: {
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 12,
    backgroundColor: Colors.surface,
  },
});
