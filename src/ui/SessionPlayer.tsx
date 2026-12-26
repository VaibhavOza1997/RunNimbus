// Plays one session: draws the flow state from src/core/session/flow and sends it events.
// Drawn as the "Sticker Notebook" (openspec/changes/sticker-notebook): a sticker progress bar, Cloudy
// beside a speech-bubble sticker, and big block buttons for the game's choices.
import React, { useState, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { Challenge, Choice, SessionFile } from '@/core/content/types';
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
import CloudyNote from '@/ui/review/CloudyNote';
import QuestionCard, { type QuestionTone } from '@/ui/review/QuestionCard';
import ReviewTrail, { type TrailItem } from '@/ui/review/ReviewTrail';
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

function FlagIcon({ size = 22 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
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
function CheckIcon({ size = 22 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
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

type AnswerStage = Exclude<Stage, 'result'>;

/** The card for each step: its tab, colour and question (D43). */
const QUESTIONS: Record<AnswerStage, { tone: QuestionTone; tab: string; question: string }> = {
  judge: { tone: 'call', tab: 'Your call', question: 'Is it safe to use as it is?' },
  risk: { tone: 'flag', tab: 'The problem', question: 'You flagged it. What is the problem?' },
  fixLine: { tone: 'flag', tab: 'The line', question: 'Tap the line that causes the problem.' },
  fixOption: { tone: 'flag', tab: 'The fix', question: 'Now pick the fix for that line.' },
  fixTyped: { tone: 'flag', tab: 'The fix', question: 'Type the fixed command.' },
  reason: {
    tone: 'accept',
    tab: 'Why it is safe',
    question: 'You accepted it. Why is it safe to run?',
  },
};

const rightText = (choices: Choice[]) => choices.find(c => c.isRight)?.text ?? '';
/** Fix options are bare commands; mark them as code for the trail. */
const asCode = (text: string) => (text.includes('`') ? text : `\`${text}\``);

/** What the learner has settled so far, worked out from the stage they have reached. */
function trailFor(challenge: Challenge, stage: Stage): TrailItem[] {
  const items: TrailItem[] = [];
  if (challenge.kind === 'correct') {
    if (stage === 'result' && challenge.safeChoices?.length)
      items.push({
        key: 'reason',
        label: 'Why it is safe',
        text: rightText(challenge.safeChoices),
      });
    return items;
  }
  if (stage === 'judge' || stage === 'risk') return items;
  items.push({ key: 'risk', label: 'The problem', text: rightText(challenge.riskChoices) });
  if (challenge.fix.kind === 'tap') {
    if (stage === 'fixOption' || stage === 'result')
      items.push({ key: 'line', label: 'The line', text: `line ${challenge.fix.faultyLine}` });
    if (stage === 'result')
      items.push({ key: 'fix', label: 'The fix', text: asCode(rightText(challenge.fix.options)) });
  }
  return items;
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
  const challenge = currentChallenge(file, state)!;
  const step = state.step as Extract<FlowState['step'], { kind: 'challenge' }>;
  const last = step.index === file.challenges.length - 1;
  const risky = challenge.kind !== 'correct' ? challenge : null;
  const where = `${challenge.id}:${step.stage}`;
  // Wrong options tapped on this step: they stay marked, and Cloudy answers under the last one.
  const [wrong, setWrong] = useState<{ where: string; ids: string[] }>({ where, ids: [] });
  const wrongIds = wrong.where === where ? wrong.ids : [];

  const order = (choices: Choice[], stage: string) =>
    shuffled(choices, seed, `${challenge.id}:${stage}`).map(({ id, text }) => ({ id, text }));
  const choose = (choices: Choice[], id: string, event: FlowEvent) => {
    if (!choices.find(c => c.id === id)?.isRight)
      setWrong({ where, ids: [...wrongIds.filter(w => w !== id), id] });
    send(event);
  };

  const note = state.feedback ? (
    <CloudyNote result={state.feedback.result} message={state.feedback.message} />
  ) : null;
  const lastWrong = state.feedback ? wrongIds[wrongIds.length - 1] : undefined;
  const marks = Object.fromEntries(wrongIds.map(id => [id, 'wrong' as const]));
  const list = (
    label: string,
    choices: Choice[],
    stage: string,
    event: (id: string) => FlowEvent
  ) => (
    <ChoiceList
      label={label}
      code={stage === 'fix'}
      choices={order(choices, stage)}
      marks={marks}
      noteFor={lastWrong}
      note={note}
      onChoose={id => choose(choices, id, event(id))}
    />
  );
  const showMe = canShowMe(state) ? (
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
  ) : null;

  const stage = step.stage;
  const card = stage === 'result' ? null : QUESTIONS[stage];
  // Stages whose note sits under a tapped option; the others put it at the end of the card.
  const noteInList = (stage === 'risk' || stage === 'reason' || stage === 'fixOption') && lastWrong;

  return (
    <View style={styles.player} key={challenge.id}>
      <Text style={styles.count}>
        Suggestion {step.index + 1} of {file.challenges.length}
      </Text>
      <AiSuggestionPanel
        lines={challenge.aiSuggestion.lines}
        onSelectLine={stage === 'fixLine' ? line => send({ type: 'selectLine', line }) : undefined}
        selectedLine={state.selectedLine ?? undefined}
        stamp={stage === 'judge' ? undefined : risky ? 'flagged' : 'accepted'}
      />
      <ReviewTrail items={trailFor(challenge, stage)} />

      {card ? (
        <QuestionCard
          tone={card.tone}
          tab={card.tab}
          icon={
            card.tone === 'flag' ? (
              <FlagIcon size={16} />
            ) : card.tone === 'accept' ? (
              <CheckIcon size={16} />
            ) : null
          }
          question={card.question}
        >
          {stage === 'judge' ? (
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
          {stage === 'risk' && risky
            ? list('What is the risk?', risky.riskChoices, 'risk', id => ({
                type: 'chooseRisk',
                id,
              }))
            : null}
          {stage === 'reason' && challenge.kind === 'correct' && challenge.safeChoices
            ? list('Why is it safe?', challenge.safeChoices, 'reason', id => ({
                type: 'chooseReason',
                id,
              }))
            : null}
          {stage === 'fixOption' && risky?.fix.kind === 'tap'
            ? list(
                `Pick the fix for line ${risky.fix.faultyLine}`,
                risky.fix.options,
                'fix',
                id => ({
                  type: 'chooseFix',
                  id,
                })
              )
            : null}
          {stage === 'fixTyped' ? (
            <TypedAnswer
              label="Fixed command"
              truncated={state.truncated}
              onSubmit={input => send({ type: 'typeFix', input })}
            />
          ) : null}
          {noteInList ? null : note}
          {showMe}
        </QuestionCard>
      ) : (
        <>
          {note}
          <CorrectedVersion kind={challenge.kind} lines={challenge.corrected.lines} />
          <Button
            block
            label={last ? 'Finish session' : 'Next suggestion'}
            onPress={() => send({ type: 'next' })}
          />
        </>
      )}
    </View>
  );
}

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
  // Inside the question card: a dashed tear-off strip at the bottom.
  showMe: {
    gap: Spacing.sm,
    paddingTop: Spacing.md,
    borderTopWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    borderStyle: 'dashed',
  },
  showMeText: { ...Typography.subheadline, color: Colors.textSecondary },
});
