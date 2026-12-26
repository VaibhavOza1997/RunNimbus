// A written session's page: the player, then the "session complete" screen. Each session has its own
// route file in src/app/track/1/session/ that passes in only its own content, so a page downloads only
// its own lesson text (openspec/changes/scale-foundations, D29). Both screens use the focus frame: a
// back button, no tab bar. The complete screen follows the Sticker Notebook mock (Complete.dc.html).
import { type Href } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { isWritten, MISTAKES, sessionNumber, sessionTitle, track } from '@/content/catalog';
import type { SessionFile } from '@/core/content/types';
import { isTrackComplete, recordSession, type Stars } from '@/core/progress/progress';
import { fullPageLoad } from '@/platform/navigation';
import AppLink from '@/ui/AppLink';
import { categoryLabel } from '@/ui/categories';
import FocusPressable from '@/ui/FocusPressable';
import LinkButton from '@/ui/LinkButton';
import { useReducedMotion } from '@/ui/motion';
import { DONE_PATH, sessionPath } from '@/ui/paths';
import Screen from '@/ui/Screen';
import SessionPlayer, { type SessionResult } from '@/ui/SessionPlayer';
import { starLabel } from '@/ui/stars';
import { Colors, Fonts, Radius, Spacing, Sticker, Typography } from '@/ui/theme';
import { type ProgressStore, useProgress } from '@/ui/useProgress';

const FOCUS = { href: '/', label: 'Back to the station' };
// Shown once the learner has started: leaving loses the run, which is only saved at the end.
const LEAVE_WARNING = 'Leave this session? Your answers so far are not saved until you finish.';

export default function SessionPage({ file, store }: { file: SessionFile; store?: ProgressStore }) {
  const { progress, save } = useProgress(store);
  const [finished, setFinished] = useState<{ result: SessionResult; newCards: string[] } | null>(
    null
  );
  // A new key re-mounts the player for "Play again", so it starts from part 1.
  const [run, setRun] = useState(0);
  const [started, setStarted] = useState(false);
  const id = file.session.id;
  const order = track.sessionOrder;
  const number = sessionNumber(id);

  const onFinish = (result: SessionResult) => {
    const newCards = result.caught.filter(m => !progress?.caught.includes(m));
    if (!progress) return setFinished({ result, newCards });
    const next = recordSession(progress, id, result.stars, result.caught);
    save(next);
    // A full page load, so the host counts the completion page (specs/track-completion).
    if (isTrackComplete(next, order)) fullPageLoad(DONE_PATH);
    else setFinished({ result, newCards });
  };

  if (finished) {
    const { result, newCards } = finished;
    const nextId = order.find(
      sessionId =>
        sessionId !== id && !progress?.completed.includes(sessionId) && isWritten(sessionId)
    );
    return (
      <Screen key={`done-${run}`} meta={{ title: `${file.session.title}: complete` }} tab="station">
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>Session {number} complete</Text>
          <Text role="heading" aria-level={1} style={styles.title}>
            {file.session.title}
          </Text>
        </View>
        <StarStickers stars={result.stars} />
        <Text style={styles.note}>{STAR_NOTE[result.stars]} It is saved on this device.</Text>
        {newCards.length ? (
          <View style={styles.card} testID="new-field-guide-cards">
            <Text style={styles.cardHeading} role="heading" aria-level={2}>
              {newCards.length === 1
                ? '1 new sticker for your Field Guide'
                : `${newCards.length} new stickers for your Field Guide`}
            </Text>
            <View style={styles.stickers}>
              {newCards.map((m, index) => (
                <MistakeSticker
                  key={m}
                  title={MISTAKES[m]?.title ?? m}
                  category={MISTAKES[m] ? categoryLabel(MISTAKES[m].category) : undefined}
                  index={index}
                />
              ))}
            </View>
            <AppLink href="/field-guide" style={styles.inlineLink}>
              Open the Field Guide
            </AppLink>
          </View>
        ) : null}
        <View style={styles.actions}>
          {nextId ? (
            <LinkButton block href={sessionPath(nextId) as Href}>
              {`Next: ${sessionTitle(nextId)}`}
            </LinkButton>
          ) : null}
          <View style={styles.links}>
            <FocusPressable
              role="button"
              aria-label="Play again"
              onPress={() => {
                setFinished(null);
                setStarted(false);
                setRun(r => r + 1);
              }}
              style={({ focused }) => [styles.textButton, focused && styles.focused]}
            >
              <Text style={styles.linkText}>Play again</Text>
            </FocusPressable>
            <AppLink href="/" style={styles.link}>
              Back to the station
            </AppLink>
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      key={`play-${run}`}
      meta={{
        title: file.session.title,
        description: `RunNimbus Track 1, session ${number}: ${file.session.title}. Learn the idea, try it in a practice terminal, then check a practice AI suggestion.`,
      }}
      focus={started ? { ...FOCUS, confirm: LEAVE_WARNING } : FOCUS}
    >
      <SessionPlayer
        key={run}
        file={file}
        sessionNumber={number || undefined}
        onFinish={onFinish}
        onStart={() => setStarted(true)}
      />
    </Screen>
  );
}

const STAR_PATH = 'M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z';
const STAR_POSE = [{ rotate: '-8deg' }, { translateY: -10 }, { rotate: '8deg' }] as const;

/** Three star stickers: earned ones are yellow, the rest a dashed outline. Read as "2 of 3 stars". */
function StarStickers({ stars }: { stars: Stars }) {
  return (
    <View style={styles.stars} role="img" aria-label={starLabel(stars)} testID="session-stars">
      {STAR_POSE.map((pose, index) => {
        const earned = index < stars;
        return (
          <View
            key={index}
            style={[
              styles.star,
              earned ? styles.starEarned : styles.starEmpty,
              { transform: [pose] },
            ]}
          >
            <Svg width={earned ? 38 : 34} height={earned ? 38 : 34} viewBox="0 0 24 24" aria-hidden>
              {earned ? (
                <Path d={STAR_PATH} fill={Colors.ink} />
              ) : (
                <Path
                  d={STAR_PATH}
                  fill="none"
                  stroke={Colors.textSecondary}
                  strokeWidth={1.6}
                  strokeLinejoin="round"
                />
              )}
            </Svg>
          </View>
        );
      })}
    </View>
  );
}

const TILTS = ['-4deg', '3deg', '-2deg', '4deg'];

/** A new Field Guide card as a tilted sticker. Pops in unless reduced motion is on; still at rest. */
function MistakeSticker({
  title,
  category,
  index,
}: {
  title: string;
  category?: string;
  index: number;
}) {
  const reduceMotion = useReducedMotion();
  const tilt = TILTS[index % TILTS.length];
  const pop = reduceMotion
    ? null
    : ({
        animationKeyframes: [
          {
            from: { transform: [{ rotate: tilt }, { scale: 1.3 }] },
            to: { transform: [{ rotate: tilt }, { scale: 1 }] },
          },
        ],
        animationDuration: '450ms',
        animationDelay: `${index * 120}ms`,
        animationTimingFunction: 'cubic-bezier(.2,1.6,.4,1)',
        animationFillMode: 'both',
      } as object);
  return (
    <View
      style={[
        styles.sticker,
        index % 2 === 0 ? styles.stickerBlue : styles.stickerPeach,
        { transform: [{ rotate: tilt }] },
        pop,
      ]}
    >
      {category ? (
        <Text style={[styles.stickerCategory, index % 2 === 1 && styles.stickerCategoryPeach]}>
          {category}
        </Text>
      ) : null}
      <Text style={styles.stickerTitle}>{title}</Text>
    </View>
  );
}

// Stars measure accuracy only: wrong answers and "show me" (src/core/session/score.ts).
const STAR_NOTE: Record<Stars, string> = {
  3: 'You caught every problem with no wrong answers.',
  2: 'You caught every problem with a wrong answer or two along the way.',
  1: 'Replay it any time to catch the problems on your own.',
};

const styles = StyleSheet.create({
  heading: { alignItems: 'center', gap: Spacing.sm, paddingTop: Spacing.sm },
  eyebrow: { ...Typography.subheadline, fontWeight: '700', color: Colors.textSecondary },
  title: {
    ...Typography.title1,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.6,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  stars: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingTop: Spacing.md,
  },
  star: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starEarned: {
    backgroundColor: Colors.sticker,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    boxShadow: Sticker.shadowSmall,
  },
  starEmpty: { borderWidth: 2.5, borderStyle: 'dashed', borderColor: Colors.textSecondary },
  note: { ...Typography.subheadline, color: Colors.textSecondary, textAlign: 'center' },
  card: {
    backgroundColor: Colors.surface,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    borderRadius: 18,
    boxShadow: Sticker.shadowLarge,
    padding: Spacing.lg,
    gap: 14,
  },
  cardHeading: { ...Typography.headline, fontWeight: '800', color: Colors.textPrimary },
  stickers: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  sticker: {
    flexGrow: 1,
    flexBasis: 130,
    maxWidth: 220,
    minHeight: 76,
    borderRadius: Radius.lg,
    borderWidth: 2.5,
    borderColor: Colors.ink,
    boxShadow: Sticker.shadowSmall,
    padding: 10,
    justifyContent: 'flex-end',
  },
  stickerBlue: { backgroundColor: Colors.primarySoft },
  stickerPeach: { backgroundColor: Colors.stickerPeach },
  stickerCategory: { ...Typography.caption1, fontWeight: '700', color: Colors.primary },
  stickerCategoryPeach: { color: Colors.stickerPeachText },
  stickerTitle: {
    fontFamily: Fonts.mono,
    fontWeight: '800',
    fontSize: 15,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  inlineLink: {
    ...Typography.subheadline,
    fontWeight: '600',
    color: Colors.primary,
    alignSelf: 'flex-start',
    minHeight: 44,
    paddingVertical: 11,
  },
  actions: { gap: Spacing.md, paddingTop: Spacing.sm },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: Spacing.xl,
  },
  textButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: Spacing.xs },
  focused: {
    outlineColor: Colors.primary,
    outlineWidth: 3,
    outlineStyle: 'solid',
    outlineOffset: 2,
  },
  linkText: {
    ...Typography.subheadline,
    fontWeight: '600',
    color: Colors.textPrimary,
    textDecorationLine: 'underline',
  },
  link: {
    ...Typography.subheadline,
    fontWeight: '600',
    color: Colors.textPrimary,
    minHeight: 44,
    paddingVertical: 11,
    paddingHorizontal: Spacing.xs,
  },
});
