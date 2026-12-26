// Privacy page (task 8.7, specs/site-security), under the You tab; each section is a sticker card. Keep it in step with what the site actually does.
import React from 'react';
import { Text } from 'react-native';

import AppLink from '@/ui/AppLink';
import PlainLink from '@/ui/PlainLink';
import { DONE_PATH, HOST_PRIVACY_URL, ISSUES_URL, START_PATH } from '@/ui/paths';
import Screen, { textStyles } from '@/ui/Screen';
import { StickerCard, stickerHeading } from '@/ui/StickerCard';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <StickerCard>
      <Text role="heading" aria-level={2} style={stickerHeading}>
        {title}
      </Text>
      {children}
    </StickerCard>
  );
}

export default function Privacy() {
  return (
    <Screen
      title="Privacy"
      tab="you"
      meta={{
        title: 'Privacy',
        description:
          'RunNimbus collects nothing: no accounts, no ads, no tracking. Your progress stays in your browser.',
      }}
    >
      <Text style={textStyles.body}>
        RunNimbus is a free learning site for people aged 13 and older.
      </Text>
      <Section title="What we collect">
        <Text style={textStyles.body}>
          Nothing. There are no accounts, no sign-up, no ads, no tracking scripts and no cookies.
          RunNimbus does not ask for your name, email or any other personal details.
        </Text>
      </Section>
      <Section title="Your progress">
        <Text style={textStyles.body}>
          Your progress is saved only in your own browser on your own device. It is never sent to
          us. Clearing your browser data removes it. The progress code in Settings contains only
          which sessions you finished, your stars, the Field Guide mistakes you caught and whether
          you marked the real-run badge.
        </Text>
      </Section>
      <Section title="Our host">
        <Text style={textStyles.body}>
          The site is served by Cloudflare. Like any web host, Cloudflare processes the IP address
          of every visitor to deliver pages and protect the site, under its own privacy policy. We
          use Cloudflare’s own page-request totals for two pages, the Track 1 completion page (
          {DONE_PATH}) and the share page ({START_PATH}), to get a rough count of completions and
          shares. We see only totals, never who visited.
        </Text>
        <PlainLink href={HOST_PRIVACY_URL}>Cloudflare privacy policy</PlainLink>
      </Section>
      <Section title="Questions">
        <Text style={textStyles.body}>
          Ask in public on the project’s issue tracker. Please do not post personal details there.
        </Text>
        <PlainLink href={ISSUES_URL}>RunNimbus issue tracker on GitHub</PlainLink>
      </Section>
      <AppLink href="/">Back to the home page</AppLink>
    </Screen>
  );
}
