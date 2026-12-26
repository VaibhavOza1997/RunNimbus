import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { exportCode } from '@/core/progress/code';
import { emptyProgress, PROGRESS_KEY, serialise } from '@/core/progress/progress';
import { memoryStore } from '@/platform/storage';
import { CONTENT_VERSION, registry, sessionTitle } from '@/content';
import { SHARE_TEXT } from '@/ui/paths';
import { createProgressStore } from '@/ui/useProgress';

import DoneTrack1 from '@/app/done/track-1';
import TrackMap, {
  CORRUPT_MESSAGE,
  FAQ,
  HEADLINE,
  HOME_META,
  nextSession,
  readyCount,
  statusLine,
  STEPS,
} from '@/app/index';
import { PART_NAMES } from '@/ui/SessionPlayer';
import { pageTitle } from '@/ui/Screen';
import { exampleChallenge } from '@/ui/SpotTheRisk';
import Settings, { DEVICE_NOTICE, IMPORT_ERRORS } from '@/app/settings';

jest.mock('expo-router', () => {
  const { Text } = require('react-native'); // eslint-disable-line @typescript-eslint/no-require-imports
  return { Link: ({ children }: { children: React.ReactNode }) => <Text>{children}</Text> };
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
  });

  it('shows no corrupt message for a first visit, and nothing about time away', async () => {
    const { store } = storeWith();
    await render(<TrackMap store={store} />);
    expect(screen.queryByText(CORRUPT_MESSAGE)).toBeNull();
    expect(screen.queryByText(/streak|missed|days|since/i)).toBeNull();
    expect(screen.queryByTestId('continue-bar')).toBeNull();
    expect(screen.getByText(HEADLINE)).toBeTruthy();
    expect(screen.getByText('Start session 1')).toBeTruthy();
    expect(screen.getByTestId('status-line')).toHaveTextContent(
      statusLine(readyCount(order), order.length)
    );
  });

  it('highlights the next unfinished written session with a neutral greeting', async () => {
    expect(nextSession(order, [])).toBe('s01-terminal');
    expect(nextSession(order, [order[0], order[2]])).toBe('s02-files');

    const { store } = storeWith(
      serialise({ ...emptyProgress(CONTENT_VERSION), completed: [order[0]] })
    );
    await render(<TrackMap store={store} />);
    expect(screen.getByTestId('next-session')).toHaveTextContent(/2\. Files and folders/);
    expect(screen.getByText('Welcome back. Next up: Files and folders.')).toBeTruthy();
    expect(screen.getByTestId('continue-bar')).toHaveTextContent(/Continue/);
    expect(screen.getByText('Start from session 1')).toBeTruthy();
  });
});

describe('home page content (spec site-presentation)', () => {
  it('names the four session parts exactly as the session player does', () => {
    expect(STEPS.map(step => step.name)).toEqual(Object.values(PART_NAMES));
  });

  it('gives every unwritten session a working title', () => {
    for (const id of order) expect(sessionTitle(id)).not.toBe('Still being written');
  });

  it('says honestly how many sessions are ready', () => {
    expect(statusLine(4, 13)).toBe('4 of 13 sessions are ready. The rest are still being written.');
    expect(statusLine(13, 13)).toBe('All 13 sessions are ready.');
    expect(readyCount(order)).toBeLessThanOrEqual(order.length);
  });

  it('makes no invented claims: no metrics, testimonials, prices, urgency or AI brand names', async () => {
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
    const banned =
      /\d+\s*%|\$\s*\d|students? (love|trust)|\d[\d,]*\+? (users|students|learners)|\brated\b|testimonial|limited time|hurry|only today|chatgpt|claude|gemini|copilot|openai|anthropic/i;
    expect(text).not.toMatch(banned);
    expect(FAQ.map(item => item.a).join(' ')).not.toMatch(banned);
    expect(HOME_META.description).not.toMatch(banned);
  });

  it('shows a real flawed suggestion and reveals the answer only when asked', async () => {
    const example = exampleChallenge();
    expect(example?.faultyLine).toBe(2);
    expect(example?.lines.join('\n')).toMatch(/chmod 777/);
    const { store } = storeWith();
    await render(<TrackMap store={store} />);
    expect(screen.queryByTestId('spot-the-risk-answer')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Show the answer for this suggestion'));
    expect(screen.getByTestId('spot-the-risk-answer')).toHaveTextContent(/Line 2 is the risk/);
  });

  it('lets the visitor tap a line, then tells them if it was the risky one', async () => {
    const { store } = storeWith();
    await render(<TrackMap store={store} />);
    await fireEvent.press(screen.getByLabelText(/^Line 1:/));
    expect(screen.getByTestId('spot-the-risk-answer')).toHaveTextContent(
      /Not that one\. Line 2 is the risk/
    );
    await fireEvent.press(screen.getByLabelText(/^Line 2:/));
    expect(screen.getByTestId('spot-the-risk-answer')).toHaveTextContent(/Yes, line 2 is the risk/);
  });

  it('lists written sessions, folds the rest into one line, and says "Start here" on a first visit', async () => {
    const { store } = storeWith();
    await render(<TrackMap store={store} />);
    expect(screen.getByTestId('next-session')).toHaveTextContent(/Start here/);
    expect(screen.getByTestId('coming-next')).toHaveTextContent(
      /Coming next, sessions 5 to 13: .*Images and containers/
    );
  });

  it('builds page titles with the site name', () => {
    expect(pageTitle(HOME_META)).toBe('RunNimbus: learn the terminal, then check the AI');
    expect(pageTitle({ title: 'Privacy' })).toBe('Privacy · RunNimbus');
  });
});

describe('track map, all written sessions finished', () => {
  it('says more sessions are on the way', async () => {
    const { store } = storeWith(
      serialise({ ...emptyProgress(CONTENT_VERSION), completed: order.slice(0, 4) })
    );
    await render(<TrackMap store={store} />);
    expect(
      screen.getByText(
        'Welcome back. You have finished every session written so far. More are on the way.'
      )
    ).toBeTruthy();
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
    expect(screen.getByText('🏅 Real-run badge earned')).toBeTruthy();
  });
});
