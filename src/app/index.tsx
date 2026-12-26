// Home page (openspec/changes/production-ready-site, D26): explains what RunNimbus is and who it is
// for, shows one real practice-AI suggestion to check, then lists the Track 1 sessions.
// Returning learners see "Continue" first. Nothing here mentions time away, streaks or missed days,
// and every claim on it is checkable in the repo (spec "Honest claims only").
import { type Href } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { SessionId } from '@/core/content/types';
import { isWritten, sessionTitle, track } from '@/content/catalog';
import AppLink from '@/ui/AppLink';
import Cloudy from '@/ui/Cloudy';
import LinkButton from '@/ui/LinkButton';
import { SESSIONS_ID, sessionPath } from '@/ui/paths';
import Screen, { textStyles, type PageMeta } from '@/ui/Screen';
import { PART_NAMES } from '@/ui/SessionPlayer';
import SpotTheRisk from '@/ui/SpotTheRisk';
import { starLabel, starText } from '@/ui/stars';
import StationMap, { stationStops } from '@/ui/StationMap';
import { Colors, Radius, Spacing, Typography } from '@/ui/theme';
import { useProgress, type ProgressStore } from '@/ui/useProgress';

export const CORRUPT_MESSAGE =
  'Your saved progress on this device could not be read, so it starts fresh. If you saved a progress code, you can bring it back in Settings.';

export const HOME_META: PageMeta = {
  fullTitle: 'RunNimbus: learn the terminal, then check the AI',
  description:
    'Free, short sessions for students who are new to the terminal. Learn an idea, try it in a practice terminal, then find and fix the mistake in a practice AI suggestion. No sign-up.',
  share: { path: '/' },
};

export const HEADLINE = 'Learn the terminal. Then check the AI.';

export const STEPS: { name: string; text: string }[] = [
  { name: PART_NAMES.teach, text: 'One idea in plain words, with the commands that go with it.' },
  {
    name: PART_NAMES.practice,
    text: 'Type the commands in a practice terminal on the page. Nothing you type runs on your computer.',
  },
  {
    name: PART_NAMES.consequence,
    text: 'A short story of what happens when someone runs a command without knowing this.',
  },
  {
    name: PART_NAMES.challenge,
    text: 'The practice AI suggests a command. Decide if it is safe, name the risk and fix it. Cloudy explains each answer.',
  },
];

export const FAQ: { q: string; a: string }[] = [
  {
    q: 'Who is it for?',
    a: 'Anyone 13 or older who knows the basics of one programming language and has used the terminal little or not at all.',
  },
  {
    q: 'Do I need to install anything?',
    a: 'No. The sessions run in your browser, on a phone or a computer. The last session, still being written, adds an optional run on your own computer.',
  },
  {
    q: 'Is it really free?',
    a: 'Yes. There are no ads, no paid version and no account. Your progress is saved in this browser on this device, so clearing your browser data removes it. You can copy a progress code in Settings to move it.',
  },
  {
    q: 'What comes after Track 1?',
    a: 'Track 1 ends with your first container: a way to package a program so it runs the same on any computer. Later tracks are planned to go on to Kubernetes, a tool for running many containers together.',
  },
];

export function nextSession(
  order: readonly SessionId[],
  completed: readonly SessionId[]
): SessionId | undefined {
  return order.find(id => !completed.includes(id) && isWritten(id));
}

export function readyCount(order: readonly SessionId[]): number {
  return order.filter(id => isWritten(id)).length;
}

export function statusLine(ready: number, total: number): string {
  return ready === total
    ? `All ${total} sessions are ready.`
    : `${ready} of ${total} sessions are ready. The rest are still being written.`;
}

function Heading({ children, nativeID }: { children: string; nativeID?: string }) {
  return (
    <Text role="heading" aria-level={2} style={styles.h2} nativeID={nativeID}>
      {children}
    </Text>
  );
}

export default function Home({ store }: { store?: ProgressStore }) {
  const { progress, corrupted } = useProgress(store);
  const order = track.sessionOrder;
  const completed = progress?.completed ?? [];
  const next = progress ? nextSession(order, completed) : undefined;
  const allDone = progress !== null && order.every(id => completed.includes(id));
  const returning = completed.length > 0;
  const ready = readyCount(order);
  const first = order[0];
  const written = order.filter(id => isWritten(id));
  const planned = order.filter(id => !isWritten(id));

  return (
    <Screen meta={HOME_META} wide>
      {returning ? (
        <View style={styles.continueBar} testID="continue-bar">
          <Cloudy mood={allDone ? 'celebrating' : 'happy'} size={56} />
          <View style={styles.flex}>
            <Text style={textStyles.body}>
              {allDone
                ? 'You finished Track 1. Every session stays open if you want to go over one again.'
                : next
                  ? `Welcome back. Next up: ${sessionTitle(next)}.`
                  : 'Welcome back. You have finished every session written so far. More are on the way.'}
            </Text>
          </View>
          {next && !allDone ? (
            <LinkButton href={sessionPath(next) as Href}>Continue</LinkButton>
          ) : null}
        </View>
      ) : null}
      {corrupted ? (
        <View role="alert" style={styles.notice}>
          <Text style={textStyles.body}>{CORRUPT_MESSAGE}</Text>
          <AppLink href="/settings">Open Settings</AppLink>
        </View>
      ) : null}

      <View style={styles.hero}>
        <View style={styles.heroText}>
          <Text style={styles.category}>Terminal basics for students who already code</Text>
          <Text role="heading" aria-level={1} style={styles.display}>
            {HEADLINE}
          </Text>
          <Text style={styles.lede}>
            An AI assistant hands you an answer. RunNimbus teaches you to catch it when it is wrong.
            Learn one idea about the terminal, the window where you type commands, try it in a
            practice terminal, then find and fix a mistake we planted in a scripted AI suggestion.
          </Text>
          <LinkButton
            href={sessionPath(first) as Href}
            variant={returning ? 'secondary' : 'primary'}
          >
            {returning ? 'Start from session 1' : 'Start session 1'}
          </LinkButton>
          <Text style={textStyles.muted}>
            Free. No sign-up. Your progress stays in this browser.
          </Text>
          <View style={styles.guide}>
            <Cloudy mood="idle" size={64} />
            <Text style={[textStyles.muted, styles.flex]}>
              This is Cloudy, your guide. The mistakes always come from the practice AI, and Cloudy
              explains each one.
            </Text>
          </View>
        </View>
        <View style={styles.heroDemo}>
          <SpotTheRisk />
        </View>
      </View>

      <View style={[styles.section, styles.reading]}>
        <Heading>Why not just ask an AI?</Heading>
        <Text style={textStyles.body}>
          AI assistants often sound just as sure when they are wrong, and it is up to you to notice.
          Keep using them. RunNimbus gives you practice at exactly that moment.
        </Text>
        <Text style={textStyles.body}>
          The practice AI is not a real AI. We wrote its suggestions and put the mistakes in on
          purpose: a delete command where one extra space deletes far more than you meant, a script
          anyone can change, a secret left in the list of commands your terminal remembers. You
          learn the idea first, then look for the problem, and Cloudy explains what was risky and
          how to fix it.
        </Text>
        <Text style={textStyles.body}>
          Practice AI suggestions have no copy button, so you cannot paste one by accident. Only the
          fixed commands do, and each one passes an automatic check for known risky patterns, such
          as using sudo or writing a secret into the command.
        </Text>
      </View>

      <View style={styles.section}>
        <Heading>How a session works</Heading>
        <View role="list" style={styles.steps}>
          {STEPS.map((step, index) => (
            <View key={step.name} role="listitem" style={styles.step}>
              <Text style={styles.stepNumber} aria-hidden>
                {index + 1}
              </Text>
              <View style={styles.flex}>
                <Text style={styles.stepName}>{step.name}</Text>
                <Text style={textStyles.body}>{step.text}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Heading nativeID={SESSIONS_ID}>Track 1: from the terminal to your first container</Heading>
        <Text style={textStyles.muted} testID="status-line">
          {statusLine(ready, order.length)}
          {returning ? ` You have finished ${completed.length} of ${ready}.` : ''}
        </Text>
        <StationMap stops={stationStops(order, completed, progress?.stars ?? {}, next)} />
        <View role="list" style={styles.list}>
          {written.map(id => {
            const done = completed.includes(id);
            const stars = progress?.stars[id];
            const isNext = id === next;
            return (
              <View
                key={id}
                role="listitem"
                testID={isNext ? 'next-session' : undefined}
                style={[styles.item, isNext && styles.next]}
              >
                <AppLink
                  href={sessionPath(id) as Href}
                >{`${order.indexOf(id) + 1}. ${sessionTitle(id)}`}</AppLink>
                <Text
                  style={[textStyles.muted, done && styles.done]}
                  role={done && stars ? 'img' : undefined}
                  aria-label={done && stars ? `Finished, ${starLabel(stars)}` : undefined}
                >
                  {done
                    ? `✓ Finished${stars ? ` ${starText(stars)}` : ''}`
                    : isNext
                      ? returning
                        ? 'Next up'
                        : 'Start here'
                      : 'Not started'}
                </Text>
              </View>
            );
          })}
        </View>
        {planned.length ? (
          <Text style={[textStyles.muted, styles.list]} testID="coming-next">
            {`Coming next, sessions ${order.indexOf(planned[0]) + 1} to ${order.length}: ${planned
              .map(id => sessionTitle(id))
              .join(', ')}.`}
          </Text>
        ) : null}
      </View>

      <View style={[styles.section, styles.reading]}>
        <Heading>Questions</Heading>
        {FAQ.map(item => (
          <View key={item.q} style={styles.faq}>
            <Text role="heading" aria-level={3} style={styles.h3}>
              {item.q}
            </Text>
            <Text style={textStyles.body}>{item.a}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  continueBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primarySoft,
  },
  notice: {
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderLeftWidth: 6,
    borderLeftColor: Colors.warning,
    backgroundColor: Colors.surface,
    gap: Spacing.sm,
  },
  hero: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: Spacing.xxxl,
    rowGap: Spacing.xl,
    paddingTop: Spacing.md,
  },
  heroText: { flexGrow: 1, flexShrink: 1, flexBasis: 360, gap: Spacing.lg, maxWidth: 520 },
  heroDemo: { flexGrow: 1, flexShrink: 1, flexBasis: 360, maxWidth: 480 },
  category: { ...Typography.callout, color: Colors.textSecondary, fontWeight: '600' },
  display: { ...Typography.display, color: Colors.textPrimary },
  lede: { ...Typography.title3, fontWeight: '400', lineHeight: 28, color: Colors.textPrimary },
  guide: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  section: { gap: Spacing.lg, paddingTop: Spacing.section - Spacing.lg },
  reading: { maxWidth: 680 },
  h2: { ...Typography.title1, color: Colors.textPrimary },
  h3: { ...Typography.title3, color: Colors.textPrimary },
  steps: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.lg },
  step: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 220,
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  stepNumber: {
    ...Typography.headline,
    width: 36,
    height: 36,
    lineHeight: 36,
    borderRadius: 18,
    textAlign: 'center',
    color: Colors.primary,
    backgroundColor: Colors.primarySoft,
  },
  stepName: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.xs },
  list: { gap: Spacing.sm, maxWidth: 680 },
  item: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  next: { borderWidth: 2, borderColor: Colors.primary },
  done: { color: Colors.success },
  faq: { gap: Spacing.xs },
});
