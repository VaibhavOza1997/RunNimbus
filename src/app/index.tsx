// Home: the app's Station tab (openspec/changes/sticker-notebook). RunNimbus is an app first, so there is
// no landing pitch here. A first visit (and the static HTML, before progress loads) shows the welcome:
// Cloudy, one line on what you will do and "Start session 1". Once a session is finished the page is the
// station: the Track 1 map, the next session and the Field Guide stickers. Both end with the plain
// session list, the accessible path through the track (the map is hidden from screen readers) and the
// target of every "See all sessions" link. Nothing here mentions time away, streaks or missed days.
import { type Href } from 'expo-router';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { SessionId } from '@/core/content/types';
import { isWritten, MISTAKES, sessionNumber, sessionTitle, track } from '@/content/catalog';
import AppLink from '@/ui/AppLink';
import Cloudy from '@/ui/Cloudy';
import LinkButton from '@/ui/LinkButton';
import { scrollToHashTarget } from '@/platform/navigation';
import { DONE_PATH, SESSIONS_ID, sessionPath } from '@/ui/paths';
import Screen, { textStyles, type PageMeta } from '@/ui/Screen';
import { starLabel, starText } from '@/ui/stars';
import StationMap, { stationStops } from '@/ui/StationMap';
import { Colors, Fonts, Radius, Spacing, Sticker, Typography } from '@/ui/theme';
import { useProgress, type ProgressStore } from '@/ui/useProgress';

export const CORRUPT_MESSAGE =
  'Your saved progress on this device could not be read, so it starts fresh. If you saved a progress code, you can bring it back in Settings.';

export const HOME_META: PageMeta = {
  fullTitle: 'RunNimbus: learn the terminal, then check the AI',
  description:
    'Free, short sessions for students who are new to the terminal. Learn an idea, try it in a practice terminal, then find and fix the mistake in a practice AI suggestion. No sign-up.',
  share: { path: '/' },
};

export const HEADLINE = "Learn the terminal by catching a practice AI's mistakes.";
export const CLOUDY_HELLO =
  "Hi, I'm Cloudy. A practice AI will hand you terminal commands with mistakes in them. Let's catch them together.";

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

/** Sum of the best stars of every finished session. */
export function totalStars(stars: Partial<Record<string, number>>): number {
  return Object.values(stars).reduce<number>((sum, n) => sum + (n ?? 0), 0);
}

export interface GuideSticker {
  id: string;
  title: string;
  caught: boolean;
}

/** One sticker per mistake in the course, in course order, marked caught or not. */
export function guideStickers(caught: readonly string[]): GuideSticker[] {
  return Object.entries(MISTAKES)
    .map(([id, m], index) => ({ id, title: m.title, n: sessionNumber(m.sessionId), index }))
    .sort((a, b) => a.n - b.n || a.index - b.index)
    .map(({ id, title }) => ({ id, title, caught: caught.includes(id) }));
}

function StarPill({ stars }: { stars: number }) {
  const label = `${stars} ${stars === 1 ? 'star' : 'stars'}`;
  return (
    <View style={styles.starPill} role="img" aria-label={label} testID="star-count">
      <Text style={styles.starPillText} aria-hidden>{`★ ${stars}`}</Text>
    </View>
  );
}

function CorruptNotice() {
  return (
    <View role="alert" style={styles.notice}>
      <Text style={textStyles.body}>{CORRUPT_MESSAGE}</Text>
      <AppLink href="/settings">Open Settings</AppLink>
    </View>
  );
}

function Welcome() {
  return (
    <View style={styles.welcome} testID="welcome">
      <View style={styles.welcomeArt}>
        <View style={styles.cloudySticker}>
          <Cloudy mood="idle" size={130} backdrop={false} />
        </View>
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{CLOUDY_HELLO}</Text>
        </View>
      </View>
      <View style={styles.welcomeText}>
        <Text role="heading" aria-level={1} style={styles.display}>
          {HEADLINE}
        </Text>
        <View style={styles.actions}>
          <LinkButton href={sessionPath(track.sessionOrder[0]) as Href} block>
            Start session 1
          </LinkButton>
          <AppLink href="/settings" style={styles.codeLink}>
            I have a progress code
          </AppLink>
        </View>
      </View>
    </View>
  );
}

function NextUp({ next, allDone }: { next?: SessionId; allDone: boolean }) {
  return (
    <View style={styles.card} testID="next-up">
      {allDone ? (
        <>
          <Text style={styles.kicker}>Track 1</Text>
          <Text role="heading" aria-level={2} style={styles.cardTitle}>
            You finished Track 1
          </Text>
          <Text style={textStyles.body}>
            Every session stays open if you want to go over one again.
          </Text>
          <LinkButton href={DONE_PATH as Href} block>
            See your Track 1 finish
          </LinkButton>
        </>
      ) : next ? (
        <>
          <Text style={styles.kicker}>{`Next up · session ${sessionNumber(next)}`}</Text>
          <Text role="heading" aria-level={2} style={styles.cardTitle}>
            {sessionTitle(next)}
          </Text>
          <LinkButton href={sessionPath(next) as Href} block>
            Continue
          </LinkButton>
        </>
      ) : (
        <>
          <Text style={styles.kicker}>Next up</Text>
          <Text role="heading" aria-level={2} style={styles.cardTitle}>
            All caught up
          </Text>
          <Text style={textStyles.body}>
            You have finished every session written so far. More are on the way.
          </Text>
        </>
      )}
    </View>
  );
}

const STICKER_COLOURS = [Colors.primarySoft, Colors.stickerPeach];
const STICKER_TILTS = [-2, 1.5, -1, 2];

function GuideStrip({ caught }: { caught: readonly string[] }) {
  const stickers = guideStickers(caught);
  const count = stickers.filter(s => s.caught).length;
  return (
    <View style={styles.strip}>
      <View style={styles.stripHead}>
        <Text role="heading" aria-level={2} style={styles.stripTitle}>
          Field Guide stickers
        </Text>
        <AppLink
          href="/field-guide"
          style={styles.stripLink}
          label={`Field Guide: ${count} of ${stickers.length} mistakes caught`}
        >
          {`${count} of ${stickers.length}`}
        </AppLink>
      </View>
      <View role="list" style={styles.stickers} testID="guide-stickers">
        {stickers.map((s, i) =>
          s.caught ? (
            <View
              key={s.id}
              role="listitem"
              testID={`guide-sticker-${s.id}`}
              style={[
                styles.guideSticker,
                styles.guideCaught,
                {
                  backgroundColor: STICKER_COLOURS[i % STICKER_COLOURS.length],
                  transform: [{ rotate: `${STICKER_TILTS[i % STICKER_TILTS.length]}deg` }],
                },
              ]}
            >
              <Text style={styles.guideTitle}>{s.title}</Text>
            </View>
          ) : (
            <View
              key={s.id}
              role="listitem"
              aria-label="Not caught yet"
              testID={`guide-sticker-${s.id}`}
              style={[styles.guideSticker, styles.guideLocked]}
            >
              <Text style={styles.guideQuestion} aria-hidden>
                ?
              </Text>
            </View>
          )
        )}
      </View>
    </View>
  );
}

function SessionList({
  completed,
  stars,
  next,
  returning,
}: {
  completed: readonly SessionId[];
  stars: Partial<Record<SessionId, 1 | 2 | 3>>;
  next?: SessionId;
  returning: boolean;
}) {
  const order = track.sessionOrder;
  const written = order.filter(id => isWritten(id));
  return (
    <View style={styles.sessions}>
      <Text role="heading" aria-level={2} style={styles.stripTitle} nativeID={SESSIONS_ID}>
        Track 1 sessions
      </Text>
      <View role="list" style={styles.rows}>
        {written.map(id => {
          const done = completed.includes(id);
          const earned = stars[id];
          const isNext = id === next;
          return (
            <View
              key={id}
              role="listitem"
              testID={isNext ? 'next-session' : `session-row-${id}`}
              style={[styles.row, isNext && styles.rowNext]}
            >
              <View style={styles.rowText}>
                <AppLink href={sessionPath(id) as Href} style={styles.rowLink}>
                  {`${sessionNumber(id)}. ${sessionTitle(id)}`}
                </AppLink>
                <Text
                  style={[styles.rowStatus, done && styles.rowDone]}
                  role={done && earned ? 'img' : undefined}
                  aria-label={done && earned ? `Finished, ${starLabel(earned)}` : undefined}
                >
                  {done
                    ? `✓ Finished${earned ? ` ${starText(earned)}` : ''}`
                    : isNext
                      ? returning
                        ? 'Next up'
                        : 'Start here'
                      : 'Not started'}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
      <Text style={textStyles.muted} testID="status-line">
        {statusLine(written.length, order.length)}
        {returning ? ` You have finished ${completed.length} of ${written.length}.` : ''}
      </Text>
    </View>
  );
}

export default function Home({ store }: { store?: ProgressStore }) {
  const { progress, corrupted } = useProgress(store);
  // "See all sessions" links land on /#sessions before the station replaces the welcome above it.
  useEffect(() => {
    if (progress) scrollToHashTarget(SESSIONS_ID);
  }, [progress]);
  const order = track.sessionOrder;
  const completed = progress?.completed ?? [];
  const stars = progress?.stars ?? {};
  // Before progress loads (static HTML, first paint) next is undefined and the welcome shows.
  const next = progress ? nextSession(order, completed) : undefined;
  const allDone = progress !== null && order.every(id => completed.includes(id));
  const returning = completed.length > 0;

  return (
    <Screen
      meta={HOME_META}
      tab="station"
      headerRight={returning ? <StarPill stars={totalStars(stars)} /> : undefined}
    >
      {corrupted ? <CorruptNotice /> : null}
      {returning ? (
        <>
          <View style={styles.district}>
            <Text style={styles.kicker}>Track 1</Text>
            <Text role="heading" aria-level={1} style={styles.districtTitle}>
              Terminal Deck
            </Text>
          </View>
          <StationMap stops={stationStops(order, completed, stars, next)} />
          <NextUp next={next} allDone={allDone} />
          <GuideStrip caught={progress?.caught ?? []} />
        </>
      ) : (
        <Welcome />
      )}
      <SessionList
        completed={completed}
        stars={stars}
        next={progress ? next : order[0]}
        returning={returning}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  starPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.sticker,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    borderRadius: Radius.md,
    boxShadow: `2px 2px 0 ${Colors.ink}`,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  starPillText: { ...Typography.subheadline, fontWeight: '800', color: Colors.textPrimary },
  notice: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    borderLeftWidth: 8,
    borderLeftColor: Colors.warning,
    backgroundColor: Colors.surface,
    boxShadow: Sticker.shadowSmall,
    gap: Spacing.sm,
  },
  // Welcome: stacked on phones, side by side on wider screens.
  welcome: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: Spacing.xxl,
    rowGap: Spacing.xxl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  welcomeArt: { flexGrow: 1, flexBasis: 280, maxWidth: 320, alignItems: 'center', gap: 18 },
  cloudySticker: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: Colors.sticker,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    boxShadow: `6px 6px 0 ${Colors.ink}`,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-5deg' }],
  },
  bubble: {
    backgroundColor: Colors.surface,
    borderWidth: 2.5,
    borderColor: Colors.ink,
    borderRadius: 16,
    boxShadow: Sticker.shadowSmall,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    maxWidth: 300,
  },
  bubbleText: {
    ...Typography.callout,
    lineHeight: 23,
    textAlign: 'center',
    color: Colors.textPrimary,
  },
  welcomeText: { flexGrow: 1, flexBasis: 300, maxWidth: 400, gap: Spacing.xxl },
  display: {
    ...Typography.display,
    fontSize: 34,
    lineHeight: 38,
    color: Colors.textPrimary,
  },
  actions: { gap: Spacing.md },
  codeLink: {
    ...Typography.subheadline,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
    alignSelf: 'center',
  },
  // Station
  district: { gap: 2 },
  districtTitle: { ...Typography.title2, fontWeight: '800', color: Colors.textPrimary },
  kicker: { ...Typography.footnote, fontWeight: '700', color: Colors.textSecondary },
  card: {
    backgroundColor: Colors.surface,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    borderRadius: 18,
    boxShadow: Sticker.shadowLarge,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  cardTitle: { ...Typography.title1, fontSize: 26, lineHeight: 30, color: Colors.textPrimary },
  strip: { gap: Spacing.sm, paddingTop: Spacing.sm },
  stripHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stripTitle: { ...Typography.headline, fontWeight: '800', color: Colors.textPrimary },
  stripLink: { ...Typography.footnote, fontWeight: '700', color: Colors.textPrimary },
  stickers: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  guideSticker: {
    flexGrow: 1,
    flexBasis: 140,
    minHeight: 60,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  guideCaught: { borderWidth: 2.5, borderColor: Colors.ink },
  guideLocked: {
    borderWidth: Sticker.borderThin,
    borderStyle: 'dashed',
    borderColor: Colors.textSecondary,
  },
  guideTitle: {
    fontFamily: Fonts.mono,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '700',
    textAlign: 'center',
    color: Colors.textPrimary,
  },
  guideQuestion: { fontSize: 22, lineHeight: 26, fontWeight: '700', color: Colors.textSecondary },
  // Session list
  sessions: { gap: Spacing.sm, paddingTop: Spacing.xl },
  rows: { gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.surface,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    borderRadius: Radius.lg,
    boxShadow: Sticker.shadowSmall,
  },
  rowNext: { borderWidth: Sticker.border, backgroundColor: Colors.primarySoft },
  rowText: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: Spacing.md,
  },
  rowLink: { ...Typography.headline, fontWeight: '700', color: Colors.textPrimary },
  rowStatus: { ...Typography.footnote, fontWeight: '600', color: Colors.textSecondary },
  rowDone: { color: Colors.success },
});
