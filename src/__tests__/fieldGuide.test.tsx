import { fireEvent, render, screen, within } from '@testing-library/react-native';
import React from 'react';

import { emptyProgress, PROGRESS_KEY, serialise } from '@/core/progress/progress';
import { memoryStore } from '@/platform/storage';
import { CONTENT_VERSION, registry } from '@/content';
import { MISTAKES, sessionNumber } from '@/content/catalog';
import { mistakes } from '@/content/mistakes';
import { categoryLabel } from '@/ui/categories';
import { pageTitle } from '@/ui/Screen';
import { createProgressStore } from '@/ui/useProgress';

import FieldGuide, { countLine, FIELD_GUIDE_META, fieldGuideEntries } from '@/app/field-guide';

jest.mock('expo-router', () => {
  const { Text } = require('react-native'); // eslint-disable-line @typescript-eslint/no-require-imports
  return {
    Link: ({ children }: { children: React.ReactNode }) => <Text>{children}</Text>,
    usePathname: () => '/',
  };
});

const order = registry.track.sessionOrder;
const storeWith = (raw?: string) =>
  createProgressStore(memoryStore(raw === undefined ? {} : { [PROGRESS_KEY]: raw }), order);
const total = mistakes.length;
const headings = (level: number, root = screen) =>
  root.getAllByRole('heading').filter(node => node.props['aria-level'] === level);
const chmod = mistakes.find(m => m.id === 'm-chmod-777')!;

describe('fieldGuideEntries', () => {
  it('lists every mistake in the library exactly once', () => {
    const ids = fieldGuideEntries([]).map(entry => entry.id);
    expect(ids).toHaveLength(total);
    expect(new Set(ids).size).toBe(total);
    expect([...ids].sort()).toEqual(mistakes.map(m => m.id).sort());
    expect([...ids].sort()).toEqual(Object.keys(MISTAKES).sort());
  });

  it('orders by session number, then library order', () => {
    const entries = fieldGuideEntries([]);
    const numbers = entries.map(entry => entry.sessionNumber);
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
    for (const entry of entries) {
      expect(entry.sessionNumber).toBe(sessionNumber(MISTAKES[entry.id].sessionId));
    }
    const libraryIndex = (id: string) => mistakes.findIndex(m => m.id === id);
    for (let i = 1; i < entries.length; i++) {
      if (entries[i].sessionNumber === entries[i - 1].sessionNumber) {
        expect(libraryIndex(entries[i].id)).toBeGreaterThan(libraryIndex(entries[i - 1].id));
      }
    }
  });

  it('marks only caught mistakes and ignores unknown IDs', () => {
    const entries = fieldGuideEntries(['m-chmod-777', 'm-not-real']);
    expect(entries.filter(e => e.caught).map(e => e.id)).toEqual(['m-chmod-777']);
  });
});

describe('categoryLabel', () => {
  it('names the known categories in plain words', () => {
    expect(categoryLabel('destructive-command')).toBe('Destructive command');
    expect(categoryLabel('least-privilege')).toBe('Too much access');
    expect(categoryLabel('secrets')).toBe('Secrets');
  });

  it('falls back to the raw value with dashes as spaces', () => {
    expect(categoryLabel('network-exposure')).toBe('network exposure');
  });
});

const plainSlice = (text: string) =>
  text
    .split('`')
    .sort((a, b) => b.length - a.length)[0]
    .trim();

describe('Mistake Field Guide page', () => {
  it('uses its own title and description', () => {
    expect(pageTitle(FIELD_GUIDE_META)).toBe('Field Guide · RunNimbus');
    expect(FIELD_GUIDE_META.description).toMatch(/Catch one in a session/);
  });

  it('shows 0 caught, an empty slot per mistake and no answers on a first visit', async () => {
    await render(<FieldGuide store={storeWith()} />);
    expect(headings(1)).toHaveLength(1);
    expect(headings(1)[0]).toHaveTextContent('Field Guide');
    expect(screen.getByTestId('guide-count')).toHaveTextContent(`0 of ${total} mistakes caught`);
    expect(screen.getAllByText('?', { includeHiddenElements: true })).toHaveLength(total);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    for (const mistake of mistakes) {
      expect(screen.queryByText(mistake.title)).toBeNull();
      expect(screen.queryByText(mistake.sourceNote)).toBeNull();
      // Explanations have inline code, so check a plain-text slice of each.
      expect(screen.queryByText(plainSlice(mistake.explanation), { exact: false })).toBeNull();
    }
    expect(screen.getAllByText(/^Catch it in session \d+$/)).toHaveLength(total);
    expect(screen.queryByTestId('guide-detail')).toBeNull();
    const first = fieldGuideEntries([])[0];
    expect(screen.getByTestId('guide-empty')).toHaveTextContent(
      new RegExp(`session ${first.sessionNumber}`)
    );
  });

  it('shows a caught sticker and opens the first one in the detail card', async () => {
    const progress = { ...emptyProgress(CONTENT_VERSION), caught: ['m-chmod-777'] };
    await render(<FieldGuide store={storeWith(serialise(progress))} />);
    expect(screen.getByTestId('guide-count')).toHaveTextContent(`1 of ${total} mistakes caught`);
    expect(screen.getAllByText('?', { includeHiddenElements: true })).toHaveLength(total - 1);
    expect(screen.queryByTestId('guide-empty')).toBeNull();

    const sticker = screen.getByTestId('guide-card-m-chmod-777');
    expect(sticker.props.role ?? sticker.props.accessibilityRole).toBe('button');
    expect(within(sticker).getByText('chmod 777')).toBeTruthy();
    expect(within(sticker).getByText('Too much access')).toBeTruthy();
    expect(within(sticker).getByText('Session 3')).toBeTruthy();

    const detail = screen.getByTestId('guide-detail');
    expect(detail.props['aria-label']).toBe('About chmod 777');
    const detailHeadings = within(detail).getAllByRole('heading');
    expect(detailHeadings).toHaveLength(1);
    expect(detailHeadings[0].props['aria-level']).toBe(2);
    expect(detailHeadings[0]).toHaveTextContent('chmod 777');
    expect(
      within(detail).getByText(/lets every user on the machine change or replace the file/)
    ).toBeTruthy();
    expect(within(detail).getByText('Met in session 3: Users, root and permissions')).toBeTruthy();
    expect(within(detail).getByText(chmod.sourceNote)).toBeTruthy(); // no backticks in this note
  });

  it('switches the detail card when another sticker is selected, and marks it pressed', async () => {
    const progress = {
      ...emptyProgress(CONTENT_VERSION),
      caught: ['m-chmod-777', 'm-sudo-own-files'],
    };
    await render(<FieldGuide store={storeWith(serialise(progress))} />);
    const chmodSticker = screen.getByTestId('guide-card-m-chmod-777');
    const sudoSticker = screen.getByTestId('guide-card-m-sudo-own-files');
    expect(chmodSticker.props['aria-pressed']).toBe(true);
    expect(sudoSticker.props['aria-pressed']).toBe(false);
    expect(within(screen.getByTestId('guide-detail')).getAllByRole('heading')[0]).toHaveTextContent(
      'chmod 777'
    );

    await fireEvent.press(sudoSticker);
    expect(screen.getByTestId('guide-card-m-sudo-own-files').props['aria-pressed']).toBe(true);
    expect(screen.getByTestId('guide-card-m-chmod-777').props['aria-pressed']).toBe(false);
    const detail = screen.getByTestId('guide-detail');
    expect(within(detail).getAllByRole('heading')[0]).toHaveTextContent('sudo on your own files');
    expect(within(detail).queryByText(chmod.sourceNote)).toBeNull();
  });

  it('writes the count line in plain words', () => {
    expect(countLine(2, 4)).toBe('2 of 4 mistakes caught');
    expect(countLine(0, 1)).toBe('0 of 1 mistake caught');
  });
});
