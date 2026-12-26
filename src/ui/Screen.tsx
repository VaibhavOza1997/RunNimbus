// Page frame shared by every screen (openspec/changes/production-ready-site, sticker-notebook): page
// head, a header with the runnimbus_ wordmark, one main column on graph paper, a small footer and the
// app's tab bar (Station, Field Guide, You). Sessions use the "focus" frame: a back button, no tab bar.
// The header scrolls with the page so large text on a small phone keeps the screen for content.
import React, { useState } from 'react';
import { type Href, Link, usePathname } from 'expo-router';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import AppLink from '@/ui/AppLink';
import Button from '@/ui/Button';
import FocusPressable from '@/ui/FocusPressable';
import LinkButton from '@/ui/LinkButton';
import { ISSUES_URL, REPO_URL, SITE_URL } from '@/ui/paths';
import PlainLink from '@/ui/PlainLink';
import { Colors, paperBackground, Radius, Spacing, Sticker, Typography } from '@/ui/theme';
import Wordmark from '@/ui/Wordmark';

export const SITE_NAME = 'RunNimbus';

export interface PageMeta {
  /** Page title, without the site name. Omit on the home page, which uses its own full title. */
  title?: string;
  description?: string;
  /** Open Graph tags for pages people share (home and share page). Path is the page's public path. */
  share?: { path: string };
  /** Full title override (home page). */
  fullTitle?: string;
}

export function pageTitle(meta: PageMeta): string {
  return meta.fullTitle ?? (meta.title ? `${meta.title} · ${SITE_NAME}` : SITE_NAME);
}

// React 19 moves <title> and <meta> rendered anywhere into the document head, both in the static
// export and in the browser (design.md D27). Web only: native apps have no document head.
function PageHead({ meta }: { meta: PageMeta }) {
  if (Platform.OS !== 'web') return null;
  const title = pageTitle(meta);
  const share = meta.share;
  return (
    <>
      <title>{title}</title>
      {meta.description ? <meta name="description" content={meta.description} /> : null}
      <meta name="theme-color" content={Colors.background} />
      {/* Self-hosted fonts (D39): one same-site stylesheet, the main font fetched early. */}
      <link rel="preload" href="/fonts/Rubik.woff2" as="font" type="font/woff2" crossOrigin="" />
      <link rel="stylesheet" href="/fonts/fonts.css" precedence="default" />
      {share ? <meta property="og:type" content="website" /> : null}
      {share ? <meta property="og:site_name" content={SITE_NAME} /> : null}
      {share ? <meta property="og:title" content={title} /> : null}
      {share && meta.description ? (
        <meta property="og:description" content={meta.description} />
      ) : null}
      {share ? <meta property="og:url" content={`${SITE_URL}${share.path}`} /> : null}
      {share ? <meta property="og:image" content={`${SITE_URL}/og-image.png`} /> : null}
      {share ? <meta name="twitter:card" content="summary_large_image" /> : null}
    </>
  );
}

export type Tab = 'station' | 'guide' | 'you';

const TABS: { id: Tab; label: string; href: string }[] = [
  { id: 'station', label: 'Station', href: '/' },
  { id: 'guide', label: 'Field Guide', href: '/field-guide' },
  { id: 'you', label: 'You', href: '/settings' },
];

function BackArrow() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" aria-hidden>
      <Path
        d="M15 5l-7 7 7 7"
        stroke={Colors.ink}
        strokeWidth={2.8}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function SiteHeader({ right, back }: { right?: React.ReactNode; back?: BackLink }) {
  const [asking, setAsking] = useState(false);
  const guarded = Boolean(back?.confirm);
  return (
    <View style={styles.header}>
      <View style={styles.bar}>
        <View style={styles.brand}>
          {back && guarded ? (
            <FocusPressable
              role="button"
              aria-label={back.label}
              aria-expanded={asking}
              onPress={() => setAsking(a => !a)}
              style={({ focused }) => [styles.back, focused && styles.backFocused]}
              testID="back-link"
            >
              <BackArrow />
            </FocusPressable>
          ) : back ? (
            <Link
              href={back.href as Href}
              aria-label={back.label}
              style={styles.back}
              testID="back-link"
            >
              <BackArrow />
            </Link>
          ) : null}
          {back ? (
            // In the focus frame the back button is the one way out, so a guarded exit stays guarded.
            <View style={styles.wordmark}>
              <Wordmark />
            </View>
          ) : (
            <AppLink href="/" style={styles.wordmark} label={`${SITE_NAME}, home`}>
              <Wordmark />
            </AppLink>
          )}
        </View>
        {right}
      </View>
      {back?.confirm && asking ? (
        <View
          role="alertdialog"
          aria-label="Leave this session?"
          style={styles.leave}
          testID="leave-confirm"
        >
          <Text style={styles.leaveText}>{back.confirm}</Text>
          <View style={styles.leaveRow}>
            <Button label="Keep playing" onPress={() => setAsking(false)} />
            <LinkButton href={back.href} variant="secondary">
              Leave session
            </LinkButton>
          </View>
        </View>
      ) : null}
    </View>
  );
}

/** The app's main navigation. Fixed to the bottom of the window on the web, like an app. */
function TabBar({ active }: { active?: Tab }) {
  // aria-current only on the page itself; child pages (Privacy under You) keep the highlight alone.
  const path = usePathname().replace(/\/+$/, '') || '/';
  return (
    <View style={styles.tabBar}>
      <View role="navigation" aria-label="Main" style={styles.tabRow}>
        {TABS.map(tab => {
          const current = tab.id === active;
          return (
            <Link
              key={tab.id}
              href={tab.href as Href}
              aria-current={current && path === tab.href ? 'page' : undefined}
              style={[styles.tab, current && styles.tabCurrent]}
            >
              {tab.label}
            </Link>
          );
        })}
      </View>
    </View>
  );
}

function SiteFooter() {
  return (
    <View role="contentinfo" style={styles.footer}>
      <View style={[styles.bar, styles.footerBar]}>
        <Text style={styles.footerText}>
          RunNimbus is a free learning project. No accounts, no ads, no tracking.
        </Text>
        <View style={styles.footerLinks}>
          <AppLink href="/settings" style={styles.footerLink}>
            Settings and progress code
          </AppLink>
          <AppLink href="/privacy" style={styles.footerLink}>
            Privacy
          </AppLink>
          <PlainLink href={REPO_URL} style={styles.footerLink}>
            Source code on GitHub
          </PlainLink>
          <PlainLink href={ISSUES_URL} style={styles.footerLink}>
            Report a problem
          </PlainLink>
        </View>
      </View>
    </View>
  );
}

export interface BackLink {
  href: string;
  label: string;
  /** When set, the back button asks before leaving and shows this text. */
  confirm?: string;
}

export default function Screen({
  title,
  meta,
  wide = false,
  tab,
  focus,
  headerRight,
  children,
}: {
  /** Visible page heading (the one H1). The home page omits it and sets its own. */
  title?: string;
  meta?: PageMeta;
  /** Wider column for pages with grids; reading pages stay at a comfortable line length. */
  wide?: boolean;
  /** The tab bar entry to mark as the current page. */
  tab?: Tab;
  /** Focus frame for sessions: a back button in the header, no tab bar or footer. */
  focus?: BackLink;
  /** Small items at the right of the header, such as the star count. */
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.frame}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <PageHead meta={meta ?? { title }} />
        <SiteHeader right={headerRight} back={focus} />
        <View role="main" style={[styles.column, wide && styles.wideColumn]}>
          {title ? (
            <Text role="heading" aria-level={1} style={styles.title}>
              {title}
            </Text>
          ) : null}
          {children}
        </View>
        {focus ? null : <SiteFooter />}
      </ScrollView>
      {/* Outside the scroller, so it never covers focused content or the footer. */}
      {focus ? null : <TabBar active={tab} />}
    </View>
  );
}

export const textStyles = StyleSheet.create({
  body: { ...Typography.body, color: Colors.textPrimary },
  muted: { ...Typography.subheadline, color: Colors.textSecondary },
  heading: { ...Typography.title2, color: Colors.textPrimary },
  link: { ...Typography.body, color: Colors.primary, textDecorationLine: 'underline' },
});

const TAB_BAR_HEIGHT = 64;

const styles = StyleSheet.create({
  frame: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1, backgroundColor: Colors.background, ...(paperBackground as object) },
  content: { flexGrow: 1, alignItems: 'center' },
  header: { width: '100%', alignItems: 'center', paddingTop: Spacing.md },
  bar: {
    width: '100%',
    maxWidth: 720,
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: Spacing.lg,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  wordmark: {
    textDecorationLine: 'none',
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: 6,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: Sticker.borderThin,
    borderColor: Colors.ink,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    display: 'flex',
  },
  backFocused: {
    outlineColor: Colors.primary,
    outlineWidth: 3,
    outlineStyle: 'solid',
    outlineOffset: 3,
  },
  leave: {
    width: '100%',
    maxWidth: 720 - 2 * Spacing.lg,
    marginTop: Spacing.md,
    padding: Spacing.lg,
    gap: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: Sticker.border,
    borderColor: Colors.ink,
    backgroundColor: Colors.stickerPeach,
    boxShadow: Sticker.shadowSmall,
  },
  leaveText: { ...Typography.body, color: Colors.textPrimary },
  leaveRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  column: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 720,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  wideColumn: { maxWidth: 1040 },
  title: { ...Typography.title1, fontSize: 30, lineHeight: 36, color: Colors.textPrimary },
  footer: {
    width: '100%',
    alignItems: 'center',
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  footerBar: { flexDirection: 'column', alignItems: 'flex-start', rowGap: Spacing.xs },
  footerText: { ...Typography.footnote, color: Colors.textSecondary },
  footerLinks: { flexDirection: 'row', flexWrap: 'wrap', columnGap: Spacing.lg },
  footerLink: { ...Typography.footnote, minHeight: 44, paddingVertical: 12 },
  tabBar: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderTopWidth: Sticker.borderThin,
    borderTopColor: Colors.ink,
  },
  tabRow: {
    width: '100%',
    maxWidth: 720,
    minHeight: TAB_BAR_HEIGHT,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tab: {
    ...Typography.callout,
    fontWeight: '600',
    color: Colors.textSecondary,
    minWidth: 88,
    minHeight: 44,
    paddingVertical: 10,
    textAlign: 'center',
    textDecorationLine: 'none',
    borderBottomWidth: 4,
    borderBottomColor: 'transparent',
  },
  tabCurrent: { fontWeight: '800', color: Colors.textPrimary, borderBottomColor: Colors.primary },
});
