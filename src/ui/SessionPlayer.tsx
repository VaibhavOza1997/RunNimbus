// Plays one session: draws the flow state from src/core/session/flow and sends it events.
// Drawn as the "Sticker Notebook" (openspec/changes/sticker-notebook): a sticker progress bar, Cloudy
// beside a speech-bubble sticker, and big block buttons for the game's choices.
import React, { useState, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { Choice, SessionFile } from '@/core/content/types';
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
import { shuffled } from '@/core/session/shuffle';
import type { Stars } from '@/core/progress/progress';
import AiSuggestionPanel from '@/ui/AiSuggestionPanel';
import Blocks from '@/ui/Blocks';
import Button from '@/ui/Button';
import ChoiceList from '@/ui/ChoiceList';
import Cloudy, { type CloudyMood } from '@/ui/Cloudy';
import CorrectedVersion from '@/ui/CorrectedVersion';
import PracticeTerminal from '@/ui/PracticeTerminal';
import ResultBanner from '@/ui/ResultBanner';
import { Colors, Radius, Spacing, Sticker, Typography } from '@/ui/theme';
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
  /** The session's place in the track, shown as "Session 3 · Part 1 of 4". */
  sessionNumber?: number;
  /** Called once, when the last challenge is done, with the run's stars and the mistakes caught. */
  onFinish: (result: SessionResult) => void;
  /** Called once, on the learner's first action (so leaving can ask first). */
  onStart?: () => void;
  /** Fixes the answer order (tests). By default each attempt gets its own order. */
  seed?: number;
}

function moodFor(state: FlowState): CloudyMood {
  if (!state.feedback) return 'idle';
  return state.feedback.result === 'right' ? 'happy' : 'lookTogether';
}

/** "Session 3 · Part 2 of 4: Try it", plus a four-segment bar that repeats it for sighted readers. */
function PartHeader({
  part,
  sessionNumber,
  title,
}: {
  part: keyof typeof PART_NUMBER;
  sessionNumber?: number;
  title: string;
}) {
  const number = PART_NUMBER[part];
  const where = `Part ${number} of 4: ${PART_NAMES[part]}`;
  return (
    <View style={styles.header}>
      <Text style={styles.eyebrow}>
        {sessionNumber ? `Session ${sessionNumber} · ${where}` : where}
      </Text>
      <View style={styles.bar} aria-hidden importantForAccessibility="no-hide-descendants">
        {[1, 2, 3, 4].map(segment => (
          <View
            key={segment}
            style={[
              styles.segment,
              segment < number && styles.segmentDone,
              segment === number && styles.segmentCurrent,
            ]}
          />
        ))}
      </View>
      <Text role="heading" aria-level={1} style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

/** Cloudy beside a speech-bubble sticker. */
function CloudySays({ mood, children }: { mood: CloudyMood; children: string }) {
  return (
    <View style={styles.cloudyRow}>
      <Cloudy mood={mood} size={64} />
      <View style={styles.bubble}>
        <Text style={styles.bubbleText}>{children}</Text>
      </View>
    </View>
  );
}

const ICON_SIZE = 22;
function FlagIcon() {
  return (
    <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" aria-hidden>
      <Path
        d="M5 21V4M5 4h11l-2 4 2 4H5"
        stroke={Colors.ink}
        strokeWidth={2.6}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
function CheckIcon() {
  return (
    <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" aria-hidden>
      <Path
        d="M5 12.5l4.5 4.5L19 7"
        stroke={Colors.ink}
        strokeWidth={2.6}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function SessionPlayer({
  file,
  sessionNumber,
  onFinish,
  onStart,
  seed: seedProp,
}: SessionPlayerProps) {
  // One order per attempt: stable while playing, different after Play again (the player remounts).
  const [seed] = useState(() => seedProp ?? Math.floor(Math.random() * 2 ** 31));
  const [state, setState] = useState<FlowState>(startFlow);
  const [tally, setTally] = useState<Tally>(emptyTally);
  const started = useRef(false);
  const send = (event: FlowEvent) => {
    if (!started.current) {
      started.current = true;
      onStart?.();
    }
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
      <PartHeader part={step.kind} sessionNumber={sessionNumber} title={file.session.title} />
      {step.kind === 'teach' ? (
        <>
          <View style={styles.page}>
            <Blocks blocks={file.session.parts.teach} />
          </View>
          <Button block label="Next: try it" onPress={() => send({ type: 'next' })} />
        </>
      ) : step.kind === 'practice' ? (
        <>
          <CloudySays mood="idle">
            Try the commands from this session. Type help to see what this practice terminal knows.
          </CloudySays>
          <PracticeTerminal script={file.terminalScript} />
          <Button block label="Next: what can go wrong" onPress={() => send({ type: 'next' })} />
        </>
      ) : step.kind === 'consequence' ? (
        <>
          <View style={styles.page}>
            <Blocks blocks={file.session.parts.consequence} />
          </View>
          <Button block label="Next: check a suggestion" onPress={() => send({ type: 'next' })} />
        </>
      ) : (
        <ChallengeView file={file} state={state} send={send} seed={seed} />
      )}
    </View>
  );
}

function ChallengeView({
  file,
  state,
  send,
  seed,
}: {
  file: SessionFile;
  state: FlowState;
  send: (event: FlowEvent) => void;
  seed: number;
}) {
  const order = (choices: Choice[], stage: string) =>
    shuffled(choices, seed, `${challenge.id}:${stage}`).map(({ id, text }) => ({ id, text }));
  const challenge = currentChallenge(file, state)!;
  const step = state.step as Extract<FlowState['step'], { kind: 'challenge' }>;
  const last = step.index === file.challenges.length - 1;
  const risky = challenge.kind !== 'correct' ? challenge : null;

  return (
    <View style={styles.player} key={challenge.id}>
      <Text style={styles.count}>
        Suggestion {step.index + 1} of {file.challenges.length}
      </Text>
      <CloudySays mood={moodFor(state)}>{prompts[step.stage]}</CloudySays>
      <AiSuggestionPanel
        lines={challenge.aiSuggestion.lines}
        onSelectLine={
          step.stage === 'fixLine' ? line => send({ type: 'selectLine', line }) : undefined
        }
        selectedLine={state.selectedLine ?? undefined}
      />

      {step.stage === 'judge' ? (
        <View style={styles.actions}>
          <Button
            block
            label="Flag a problem"
            accessibilityLabel="Flag a problem with the suggestion"
            variant="highlight"
            icon={<FlagIcon />}
            onPress={() => send({ type: 'flag' })}
          />
          <Button
            block
            label="Accept it"
            accessibilityLabel="Accept the suggestion"
            variant="secondary"
            icon={<CheckIcon />}
            onPress={() => send({ type: 'accept' })}
          />
        </View>
      ) : null}
      {step.stage === 'risk' && risky ? (
        <ChoiceList
          label="What is the risk?"
          choices={order(risky.riskChoices, 'risk')}
          onChoose={id => send({ type: 'chooseRisk', id })}
        />
      ) : null}
      {step.stage === 'reason' && challenge.kind === 'correct' && challenge.safeChoices ? (
        <ChoiceList
          label="Why is it safe?"
          choices={order(challenge.safeChoices, 'reason')}
          onChoose={id => send({ type: 'chooseReason', id })}
        />
      ) : null}
      {step.stage === 'fixOption' && risky?.fix.kind === 'tap' ? (
        <ChoiceList
          label={`Pick the fix for line ${risky.fix.faultyLine}`}
          choices={order(risky.fix.options, 'fix')}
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
          <Text style={styles.showMeText}>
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
            block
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
  reason: 'You accepted it. Why is it safe to run?',
  fixLine: 'Tap the line that causes the problem.',
  fixOption: 'Now pick the fix for that line.',
  fixTyped: 'Type the fixed command.',
  result: 'Done. Here is the version you can use.',
};

const styles = StyleSheet.create({
  player: { gap: Spacing.lg },
  header: { gap: Spacing.sm },
  eyebrow: { ...Typography.footnote, fontWeight: '700', color: Colors.textSecondary },
  bar: { flexDirection: 'row', gap: 6 },
  segment: {
    flex: 1,
    height: 12,
    borderRadius: Radius.sm,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    backgroundColor: Colors.surface,
  },
  segmentDone: { backgroundColor: Colors.primary },
  segmentCurrent: { backgroundColor: Colors.sticker },
  title: {
    ...Typography.title2,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: Spacing.xs,
  },
  count: { ...Typography.footnote, fontWeight: '700', color: Colors.textSecondary },
  // A notebook page for teaching text.
  page: {
    backgroundColor: Colors.surface,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    borderRadius: 18,
    boxShadow: Sticker.shadow,
    padding: Spacing.lg,
  },
  cloudyRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm },
  bubble: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    borderBottomLeftRadius: 4,
    boxShadow: Sticker.shadowSmall,
    paddingVertical: Spacing.md,
    paddingHorizontal: 14,
  },
  bubbleText: { ...Typography.callout, color: Colors.textPrimary },
  actions: { gap: Spacing.md },
  showMe: {
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    borderStyle: 'dashed',
    backgroundColor: Colors.surface,
  },
  showMeText: { ...Typography.subheadline, color: Colors.textSecondary },
});
