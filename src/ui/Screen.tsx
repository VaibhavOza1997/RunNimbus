// Page frame shared by every screen (openspec/changes/production-ready-site): page head, site header,
// one main column and the footer. Header and footer scroll with the page so large text on a small
// phone keeps the whole screen for content (accessibility spec, "Readable text at any size").
import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import AppLink from '@/ui/AppLink';
import Cloudy from '@/ui/Cloudy';
import { ISSUES_URL, REPO_URL, SESSIONS_ANCHOR, SITE_URL } from '@/ui/paths';
import PlainLink from '@/ui/PlainLink';
import { Colors, Spacing, Typography } from '@/ui/theme';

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

function SiteHeader() {
  return (
    <View style={styles.header}>
      <View style={[styles.bar, styles.wideBar]}>
        <View style={styles.brand}>
          <View aria-hidden>
            <Cloudy mood="idle" size={32} />
          </View>
          <AppLink href="/" style={styles.wordmark} label={`${SITE_NAME}, home`}>
            {SITE_NAME}
          </AppLink>
        </View>
        <View role="navigation" aria-label="Site" style={styles.nav}>
          <PlainLink href={SESSIONS_ANCHOR} style={styles.navLink}>
            Sessions
          </PlainLink>
          <AppLink href="/field-guide" style={styles.navLink}>
            Field Guide
          </AppLink>
          <AppLink href="/privacy" style={styles.navLink}>
            Privacy
          </AppLink>
        </View>
      </View>
    </View>
  );
}

function SiteFooter() {
  return (
    <View role="contentinfo" style={styles.footer}>
      <View style={[styles.bar, styles.wideBar, styles.footerBar]}>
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

export default function Screen({
  title,
  meta,
  wide = false,
  children,
}: {
  /** Visible page heading (the one H1). The home page omits it and sets its own. */
  title?: string;
  meta?: PageMeta;
  /** Wider column for the home page; reading pages stay at a comfortable line length. */
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <PageHead meta={meta ?? { title }} />
      <SiteHeader />
      <View role="main" style={[styles.column, wide && styles.wideColumn]}>
        {title ? (
          <Text role="heading" aria-level={1} style={styles.title}>
            {title}
          </Text>
        ) : null}
        {children}
      </View>
      <SiteFooter />
    </ScrollView>
  );
}

export const textStyles = StyleSheet.create({
  body: { ...Typography.body, color: Colors.textPrimary },
  muted: { ...Typography.subheadline, color: Colors.textSecondary },
  heading: { ...Typography.title2, color: Colors.textPrimary },
  link: { ...Typography.body, color: Colors.primary, textDecorationLine: 'underline' },
});

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  content: { flexGrow: 1, alignItems: 'center' },
  header: {
    width: '100%',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    backgroundColor: Colors.background,
  },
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
  wideBar: { maxWidth: 1040 },
  wordmark: {
    ...Typography.title3,
    fontWeight: '800',
    color: Colors.textPrimary,
    textDecorationLine: 'none',
  },
  nav: { flexDirection: 'row', columnGap: Spacing.lg },
  navLink: {
    ...Typography.callout,
    color: Colors.textPrimary,
    minHeight: 44,
    paddingVertical: 10,
    textDecorationLine: 'none',
  },
  column: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 720,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  wideColumn: { maxWidth: 1040 },
  title: { ...Typography.title1, color: Colors.textPrimary },
  footer: {
    width: '100%',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    paddingVertical: Spacing.xl,
  },
  footerBar: { flexDirection: 'column', alignItems: 'flex-start', rowGap: Spacing.sm },
  footerText: { ...Typography.subheadline, color: Colors.textSecondary },
  brand: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  footerLinks: { flexDirection: 'row', flexWrap: 'wrap', columnGap: Spacing.xl },
  footerLink: { ...Typography.subheadline, minHeight: 44, paddingVertical: 10 },
});
