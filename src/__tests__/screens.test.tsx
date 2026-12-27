import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { exportCode } from '@/core/progress/code';
import { emptyProgress, PROGRESS_KEY, serialise } from '@/core/progress/progress';
import { memoryStore } from '@/platform/storage';
import { CONTENT_VERSION, registry, sessionTitle } from '@/content';
import { MISTAKES } from '@/content/catalog';
import { SHARE_TEXT } from '@/ui/paths';
import { createProgressStore } from '@/ui/useProgress';

import DoneTrack1 from '@/app/done/track-1';
import TrackMap, {
  CLOUDY_HELLO,
  CORRUPT_MESSAGE,
  guideStickers,
  HEADLINE,
  HOME_META,
  nextSession,
  readyCount,
  statusLine,
  totalStars,
} from '@/app/index';
import { pageTitle } from '@/ui/Screen';
import Settings, { DEVICE_NOTICE, IMPORT_ERRORS } from '@/app/settings';

jest.mock('expo-router', () => {
  const { Text } = require('react-native'); // eslint-disable-line @typescript-eslint/no-require-imports
  return {
    Link: ({ children }: { children: React.ReactNode }) => <Text>{children}</Text>,
    usePathname: () => '/',
  };
});

const order = registry.track.sessionOrder;
const storeWith = (raw?: string) => {
  const kv = memoryStore(raw === undefined ? {} : { [PROGRESS_KEY]: raw });
  return { kv, store: createProgressStore(kv, order) };
};

describe('track map', () => {
  it('shows the corrupt-progress message and keeps the bad data', async () => {
    const { kv, store } = storeWith('{broken');
    await render(<TrackMap store={store} />);
    expect(screen.getByText(CORRUPT_MESSAGE)).toBeTruthy();
    expect(kv.get('runnimbus.progress.corrupt')).toBe('{broken');
    expect(screen.getByTestId('welcome')).toBeTruthy();
  });

  it('welcomes a first visit with Cloudy, the headline and two ways in, and nothing about time away', async () => {
    const { store } = storeWith();
    await render(<TrackMap store={store} />);
    expect(screen.queryByText(CORRUPT_MESSAGE)).toBeNull();
    expect(screen.queryByText(/streak|missed|days|since/i)).toBeNull();
    expect(screen.queryByTestId('next-up')).toBeNull();
    expect(screen.queryByTestId('star-count')).toBeNull();
    expect(screen.getByText(HEADLINE)).toBeTruthy();
    expect(screen.getByText(CLOUDY_HELLO)).toBeTruthy();
    expect(screen.getByText('Start session 1')).toBeTruthy();
    expect(screen.getByText('I have a progress code')).toBeTruthy();
    expect(screen.getByTestId('next-session')).toHaveTextContent(/Start here/);
    expect(screen.getByTestId('status-line')).toHaveTextContent(
      statusLine(readyCount(order), order.length)
    );
  });

  it('shows the station to a returning learner: stars, next session and Field Guide stickers', async () => {
    expect(nextSession(order, [])).toBe('s01-terminal');
    expect(nextSession(order, [order[0], order[2]])).toBe('s02-files');

    const { store } = storeWith(
      serialise({
        ...emptyProgress(CONTENT_VERSION),
        completed: [order[0], order[2]],
        stars: { [order[0]]: 3, [order[2]]: 2 },
        caught: ['m-chmod-777'],
      })
    );
    await render(<TrackMap store={store} />);
    expect(screen.queryByTestId('welcome')).toBeNull();
    expect(screen.getByLabelText('5 stars')).toBeTruthy();
    expect(screen.getByTestId('next-up')).toHaveTextContent(/Next up · session 2/);
    expect(screen.getByTestId('next-up')).toHaveTextContent(/Files and folders/);
    expect(screen.getByTestId('next-up')).toHaveTextContent(/Continue/);
    expect(screen.getByTestId('next-session')).toHaveTextContent(/2\. Files and folders/);
    expect(screen.getByTestId('next-session')).toHaveTextContent(/Next up/);
    expect(screen.getByText(`1 of ${Object.keys(MISTAKES).length}`)).toBeTruthy();
    expect(screen.getByTestId('guide-sticker-m-chmod-777')).toHaveTextContent('chmod 777');
    expect(screen.getByTestId('guide-sticker-m-rm-stray-space')).toHaveTextContent('?');
    expect(screen.getByLabelText('Finished, 3 of 3 stars')).toBeTruthy();
  });
});

describe('home page content (spec site-presentation)', () => {
  it('gives every unwritten session a working title', () => {
    for (const id of order) expect(sessionTitle(id)).not.toBe('Still being written');
  });

  it('says honestly how many sessions are ready', () => {
    expect(statusLine(4, 13)).toBe('4 of 13 sessions are ready. The rest are still being written.');
    expect(statusLine(13, 13)).toBe('All 13 sessions are ready.');
    expect(readyCount(order)).toBeLessThanOrEqual(order.length);
  });

  it('adds up the best stars and lists Field Guide stickers in course order', () => {
    expect(totalStars({})).toBe(0);
    expect(totalStars({ a: 3, b: 2 })).toBe(5);
    const stickers = guideStickers(['m-sudo-own-files']);
    expect(stickers.map(s => s.id).slice(0, 6)).toEqual([
      'm-ls-misses-hidden',
      'm-relative-path-rm',
      'm-rm-stray-space',
      'm-chmod-777',
      'm-sudo-own-files',
      'm-secret-in-history',
    ]);
    expect(stickers).toHaveLength(Object.keys(MISTAKES).length);
    expect(stickers.filter(s => s.caught).map(s => s.id)).toEqual(['m-sudo-own-files']);
  });

  it('has no landing-page pitch, and makes no invented claims', async () => {
    const { store } = storeWith();
    await render(<TrackMap store={store} />);
    const words: string[] = [];
    const collect = (node: unknown): void => {
      if (typeof node === 'string') words.push(node);
      else if (Array.isArray(node)) node.forEach(collect);
      else if (node && typeof node === 'object' && 'children' in node)
        collect((node as { children: unknown }).children);
    };
    collect(screen.toJSON());
    const text = words.join(' ');
    expect(text).toMatch(/Learn the terminal/);
    expect(text).not.toMatch(/Why not just ask an AI|How a session works|Coming next|Questions/);
    const banned =
      /\d+\s*%|\$\s*\d|students? (love|trust)|\d[\d,]*\+? (users|students|learners)|\brated\b|testimonial|limited time|hurry|only today|chatgpt|claude|gemini|copilot|openai|anthropic/i;
    expect(text).not.toMatch(banned);
    expect(HOME_META.description).not.toMatch(banned);
  });

  it('builds page titles with the site name', () => {
    expect(pageTitle(HOME_META)).toBe('RunNimbus: learn the terminal, then check the AI');
    expect(pageTitle({ title: 'Privacy' })).toBe('Privacy · RunNimbus');
  });
});

describe('track map, all written sessions finished', () => {
  // Only reachable while some sessions are unwritten; with all 13 written, finishing them is the
  // whole track, covered by the next test.
  const someUnwritten = readyCount(order) < order.length;
  (someUnwritten ? it : it.skip)('says more sessions are on the way', async () => {
    const { store } = storeWith(
      serialise({ ...emptyProgress(CONTENT_VERSION), completed: order.slice(0, readyCount(order)) })
    );
    await render(<TrackMap store={store} />);
    expect(
      screen.getByText('You have finished every session written so far. More are on the way.')
    ).toBeTruthy();
    expect(screen.queryByText('Continue')).toBeNull();
  });

  it('links to the completion page when the whole track is done', async () => {
    const { store } = storeWith(
      serialise({ ...emptyProgress(CONTENT_VERSION), completed: [...order] })
    );
    await render(<TrackMap store={store} />);
    expect(screen.getByText('See your Track 1 finish')).toBeTruthy();
  });
});

describe('settings', () => {
  it('shows the per-device notice and the export code', async () => {
    const { store } = storeWith();
    await render(<Settings store={store} />);
    expect(screen.getByText(DEVICE_NOTICE)).toBeTruthy();
    expect(screen.getByTestId('export-code')).toHaveTextContent(/^RN1\./);
  });

  it('rejects an invalid code with a plain message and keeps progress', async () => {
    const saved = { ...emptyProgress(CONTENT_VERSION), completed: [order[0]] };
    const { kv, store } = storeWith(serialise(saved));
    await render(<Settings store={store} />);
    const code = exportCode(saved);
    await fireEvent.changeText(
      screen.getByLabelText('Progress code to load'),
      code.slice(0, -1) + (code.endsWith('0') ? '1' : '0')
    );
    await fireEvent.press(screen.getByLabelText('Load this progress code'));
    expect(screen.getByText(IMPORT_ERRORS.checksum)).toBeTruthy();
    expect(JSON.parse(kv.get(PROGRESS_KEY)!).completed).toEqual([order[0]]);
  });

  it('imports a valid code', async () => {
    const { kv, store } = storeWith();
    await render(<Settings store={store} />);
    const code = exportCode({ ...emptyProgress(CONTENT_VERSION), completed: [order[1]] });
    await fireEvent.changeText(screen.getByLabelText('Progress code to load'), code);
    await fireEvent.press(screen.getByLabelText('Load this progress code'));
    expect(JSON.parse(kv.get(PROGRESS_KEY)!).completed).toEqual([order[1]]);
  });

  it('resets only after the in-app confirmation', async () => {
    const { kv, store } = storeWith(
      serialise({ ...emptyProgress(CONTENT_VERSION), completed: [order[0]] })
    );
    await render(<Settings store={store} />);
    await fireEvent.press(screen.getByLabelText('Reset progress'));
    expect(JSON.parse(kv.get(PROGRESS_KEY)!).completed).toEqual([order[0]]);
    await fireEvent.press(screen.getByLabelText('Cancel'));
    await fireEvent.press(screen.getByLabelText('Reset progress'));
    await fireEvent.press(screen.getByLabelText('Yes, reset my progress'));
    expect(JSON.parse(kv.get(PROGRESS_KEY)!).completed).toEqual([]);
  });
});

describe('completion page', () => {
  it('uses the fixed share text', () => {
    expect(SHARE_TEXT).toBe(
      'I finished Track 1 of RunNimbus: terminal to first container. https://runnimbus.dev/start/track-1/'
    );
  });

  it('lets a finished student toggle the self-reported badge', async () => {
    const { kv, store } = storeWith(
      serialise({ ...emptyProgress(CONTENT_VERSION), completed: [...order] })
    );
    await render(<DoneTrack1 store={store} />);
    expect(screen.getByText(/not a certificate/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('I did the real run'));
    expect(JSON.parse(kv.get(PROGRESS_KEY)!).realRunBadge).toBe(true);
    expect(screen.getByText('Real-run badge earned')).toBeTruthy();
  });
});
