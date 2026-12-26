import { render, screen, within } from '@testing-library/react-native';
import React from 'react';

import { emptyProgress, PROGRESS_KEY, serialise } from '@/core/progress/progress';
import { memoryStore } from '@/platform/storage';
import { CONTENT_VERSION, registry } from '@/content';
import { MISTAKES, sessionNumber } from '@/content/catalog';
import { mistakes } from '@/content/mistakes';
import { categoryLabel } from '@/ui/FieldGuideCard';
import { pageTitle } from '@/ui/Screen';
import { createProgressStore } from '@/ui/useProgress';

import FieldGuide, {
  countLine,
  FIELD_GUIDE_META,
  fieldGuideEntries,
  INTRO,
} from '@/app/field-guide';

jest.mock('expo-router', () => {
  const { Text } = require('react-native'); // eslint-disable-line @typescript-eslint/no-require-imports
  return { Link: ({ children }: { children: React.ReactNode }) => <Text>{children}</Text> };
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

describe('Mistake Field Guide page', () => {
  it('uses its own title and description', () => {
    expect(pageTitle(FIELD_GUIDE_META)).toBe('Mistake Field Guide · RunNimbus');
    expect(FIELD_GUIDE_META.description).toMatch(/Catch one in a session/);
  });

  it('shows 0 caught and locks every card on a first visit', async () => {
    await render(<FieldGuide store={storeWith()} />);
    expect(headings(1)).toHaveLength(1);
    expect(headings(1)[0]).toHaveTextContent('Mistake Field Guide');
    expect(screen.getByText(INTRO)).toBeTruthy();
    expect(screen.getByTestId('guide-count')).toHaveTextContent(
      `You have caught 0 of ${total} mistakes.`
    );
    expect(screen.getAllByText('Not caught yet')).toHaveLength(total);
    for (const mistake of mistakes) {
      expect(screen.queryByText(mistake.title)).toBeNull();
      expect(screen.queryByText(mistake.sourceNote)).toBeNull();
      // Explanations have inline code, so check a plain-text slice of each.
      const plain = mistake.explanation
        .split('`')
        .sort((a, b) => b.length - a.length)[0]
        .trim();
      expect(screen.queryByText(plain, { exact: false })).toBeNull();
    }
    expect(screen.getAllByText(/^Catch it in session \d+: /)).toHaveLength(total);
  });

  it('opens a caught card with its explanation and a link to its session', async () => {
    const progress = { ...emptyProgress(CONTENT_VERSION), caught: ['m-chmod-777'] };
    await render(<FieldGuide store={storeWith(serialise(progress))} />);
    expect(screen.getByTestId('guide-count')).toHaveTextContent(
      `You have caught 1 of ${total} mistakes.`
    );
    expect(screen.getAllByText('Not caught yet')).toHaveLength(total - 1);

    const card = screen.getByTestId('guide-card-m-chmod-777');
    const cardHeadings = within(card).getAllByRole('heading');
    expect(cardHeadings).toHaveLength(1);
    expect(cardHeadings[0].props['aria-level']).toBe(3);
    expect(cardHeadings[0]).toHaveTextContent('chmod 777');
    expect(within(card).getByText('Too much access')).toBeTruthy();
    expect(
      within(card).getByText(/lets every user on the machine change or replace the file/)
    ).toBeTruthy();
    expect(within(card).getByText('Met in session 3: Users, root and permissions')).toBeTruthy();
    expect(within(card).getByText(chmod.sourceNote)).toBeTruthy(); // no backticks in this note
    expect(within(card).queryByText('Not caught yet')).toBeNull();
  });

  it('gives every card one level-3 heading', async () => {
    await render(<FieldGuide store={storeWith()} />);
    expect(headings(3)).toHaveLength(total);
  });

  it('writes the count line in plain words', () => {
    expect(countLine(2, 4)).toBe('You have caught 2 of 4 mistakes.');
    expect(countLine(0, 1)).toBe('You have caught 0 of 1 mistake.');
  });
});
