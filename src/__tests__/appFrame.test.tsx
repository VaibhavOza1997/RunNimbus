// App frame (openspec/changes/sticker-notebook, spec "Main navigation" and "Motion respects the
// setting"): one Main navigation, aria-current only on the page itself, none during a session, and a
// wordmark cursor that blinks a few times only when reduced motion is off.
import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';

import Screen from '@/ui/Screen';
import Wordmark from '@/ui/Wordmark';

let mockPath = '/';
let mockStill = true;

jest.mock('expo-router', () => {
  const { Text: RNText } = jest.requireActual('react-native');
  const ReactActual = jest.requireActual('react');
  return {
    Link: ({ children, ...props }: { children: React.ReactNode }) =>
      ReactActual.createElement(RNText, props, children),
    usePathname: () => mockPath,
  };
});
jest.mock('@/ui/motion', () => ({ useReducedMotion: () => mockStill }));

const tab = (label: string) => screen.getByText(label);
// Native test renderer has no "navigation" role query; walk the rendered tree for the role instead.
type Node = { props?: Record<string, unknown>; children?: unknown };
const navigations = (): Node[] => {
  const found: Node[] = [];
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== 'object') return;
    const n = node as Node;
    if (n.props?.role === 'navigation') found.push(n);
    walk(n.children);
  };
  walk(screen.toJSON());
  return found;
};

describe('tab bar', () => {
  it('renders one Main navigation and marks the current page', async () => {
    mockPath = '/field-guide/';
    await render(
      <Screen title="Album" tab="guide">
        <Text>body</Text>
      </Screen>
    );
    expect(navigations()).toHaveLength(1);
    expect(navigations()[0].props?.['aria-label']).toBe('Main');
    expect(tab('Field Guide').props['aria-current']).toBe('page');
    expect(tab('Station').props['aria-current']).toBeUndefined();
    expect(tab('You').props['aria-current']).toBeUndefined();
  });

  it('highlights the parent tab on a child page without calling it the current page', async () => {
    mockPath = '/privacy';
    await render(
      <Screen title="Privacy page" tab="you">
        <Text>body</Text>
      </Screen>
    );
    expect(tab('You').props['aria-current']).toBeUndefined();
  });

  it('is absent in the session focus frame, which has a back link instead', async () => {
    await render(
      <Screen focus={{ href: '/', label: 'Back to the station' }}>
        <Text>body</Text>
      </Screen>
    );
    expect(navigations()).toHaveLength(0);
    expect(screen.getByTestId('back-link').props['aria-label']).toBe('Back to the station');
  });
});

describe('wordmark cursor', () => {
  const cursorStyle = () => {
    const cursor = screen.getByText('_', { includeHiddenElements: true });
    return Object.assign({}, ...[cursor.props.style].flat(Infinity).filter(Boolean));
  };

  it('stays still while reduced motion is on or unknown', async () => {
    mockStill = true;
    await render(<Wordmark />);
    expect(cursorStyle().animationKeyframes).toBeUndefined();
  });

  it('blinks a fixed number of times when reduced motion is off', async () => {
    mockStill = false;
    await render(<Wordmark />);
    expect(cursorStyle().animationIterationCount).toBe(4);
  });
});
