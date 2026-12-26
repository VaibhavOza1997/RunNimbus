import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { exportCode } from '@/core/progress/code';
import { emptyProgress, PROGRESS_KEY, serialise } from '@/core/progress/progress';
import { memoryStore } from '@/platform/storage';
import { CONTENT_VERSION, registry } from '@/content';
import { SHARE_TEXT } from '@/ui/paths';
import { createProgressStore } from '@/ui/useProgress';

import DoneTrack1 from '@/app/done/track-1';
import TrackMap, { CORRUPT_MESSAGE, nextSession } from '@/app/index';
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
    expect(screen.getByText(`0 of ${order.length} sessions finished`)).toBeTruthy();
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
