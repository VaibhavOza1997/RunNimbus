import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import type { SessionId } from '@/core/content/types';
import { track } from '@/content/catalog';
import StationMap, { columnsFor, shownCount, stationStops, stopPoints } from '@/ui/StationMap';
import { starText } from '@/ui/stars';

// Link passes its href to the one child, as expo-router's Link asChild does, so the test can read it.
jest.mock('expo-router', () => {
  const ReactActual = jest.requireActual('react');
  return {
    Link: ({ href, children }: { href: string; children: React.ReactElement }) =>
      ReactActual.cloneElement(children, { href }),
  };
});

// Cloudy's own motion is tested elsewhere; a still stand-in keeps this suite free of timers.
jest.mock('@/ui/Cloudy', () => {
  const { View } = jest.requireActual('react-native');
  const ReactActual = jest.requireActual('react');
  return () => ReactActual.createElement(View, { testID: 'cloudy' });
});

const order = track.sessionOrder;
const [s1, s2, s3, s4, s5] = order;
const all = { includeHiddenElements: true };

async function layout(width: number) {
  await fireEvent.layout(screen.getByTestId('station-map', all), { width, height: 0, x: 0, y: 0 });
}

describe('stationStops', () => {
  it('marks done, next, open and planned stops from the catalog and progress', () => {
    const stops = stationStops(
      order,
      [s1, s3],
      { [s1]: 2 } as Partial<Record<SessionId, 1 | 2 | 3>>,
      s2
    );
    expect(stops).toHaveLength(order.length);
    expect(stops.map(s => s.status).slice(0, 5)).toEqual([
      'done',
      'next',
      'done',
      'open',
      'planned',
    ]);
    expect(stops[0]).toMatchObject({ id: s1, number: 1, title: 'Your first commands', stars: 2 });
    expect(stops[2].stars).toBeUndefined();
    expect(stops[4]).toMatchObject({ id: s5, number: 5, status: 'planned' });
    expect(stops.slice(4).every(s => s.status === 'planned')).toBe(true);
  });

  it('has no next stop and no stars on a first visit with nothing passed in', () => {
    const stops = stationStops(order, [], {}, undefined);
    expect(stops.filter(s => s.status === 'open').map(s => s.id)).toEqual([s1, s2, s3, s4]);
    expect(stops.some(s => s.stars)).toBe(false);
  });

  it('never gives stars to a stop that is not finished', () => {
    const stops = stationStops(order, [], { [s4]: 3 } as Partial<Record<SessionId, 1 | 2 | 3>>, s1);
    expect(stops[3].stars).toBeUndefined();
  });
});

describe('layout helpers', () => {
  it('picks 5 columns at 700px and wider, 3 below', () => {
    expect(columnsFor(699)).toBe(3);
    expect(columnsFor(700)).toBe(5);
  });

  it('winds back on every other row and keeps stops inside the width', () => {
    const points = stopPoints(13, 360, 3);
    expect(points[3].y).toBeGreaterThan(points[2].y);
    expect(points[3].x).toBe(points[2].x); // the second row starts under the end of the first
    expect(points[5].x).toBe(points[0].x);
    points.forEach(p => {
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(360);
    });
  });

  it('draws the written stops and fills the last row with planned ones', () => {
    const stops = stationStops(order, [s1], {}, s2);
    expect(shownCount(stops, 3)).toBe(6); // 4 written + 2 planned
    expect(shownCount(stops, 5)).toBe(5); // 4 written + 1 planned
    expect(shownCount(stops.slice(0, 4), 3)).toBe(4);
  });

  it('writes stars as filled then empty', () => {
    expect(starText(2)).toBe('★★☆');
  });
});

describe('StationMap', () => {
  const stops = stationStops(order, [s1], { [s1]: 3 } as Partial<Record<SessionId, 1 | 2 | 3>>, s2);

  it('is hidden from screen readers and draws nothing before it knows its width', async () => {
    await render(<StationMap stops={stops} />);
    expect(screen.queryByTestId('station-map')).toBeNull(); // hidden by default queries
    expect(screen.getByTestId('station-map', all).props.importantForAccessibility).toBe(
      'no-hide-descendants'
    );
    expect(screen.queryByTestId(`stop-${s1}`, all)).toBeNull();
  });

  it('links written stops without keyboard focus, and leaves planned stops as plain text', async () => {
    await render(<StationMap stops={stops} />);
    await layout(360);
    const next = screen.getByTestId(`stop-${s2}`, all);
    expect(next.props.href).toBe(`/track/1/session/${s2}`);
    expect(screen.getByTestId(`stop-${s1}`, all).props.href).toBe(`/track/1/session/${s1}`);
    expect(screen.getByTestId(`stop-${s5}`, all).props.href).toBeUndefined();
    expect(screen.getAllByText('Being built', all)).toHaveLength(2);
    expect(screen.queryByTestId(`stop-${order[6]}`, all)).toBeNull();
    expect(screen.getByTestId('station-more', all)).toHaveTextContent(
      `+${order.length - 6} more being built`
    );
    expect(screen.getByText('★★★', all)).toBeTruthy();
    expect(screen.getAllByTestId('cloudy', all)).toHaveLength(1);
    expect(next).toContainElement(screen.getByTestId('cloudy', all));
  });
});
