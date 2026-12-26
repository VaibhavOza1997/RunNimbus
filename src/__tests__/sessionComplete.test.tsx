// Phase 1a: a finished session saves its stars and caught mistakes, and the completion screen shows them.
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { registry } from '@/content';
import {
  emptyProgress,
  loadProgress,
  PROGRESS_KEY,
  recordSession,
  serialise,
} from '@/core/progress/progress';
import { memoryStore } from '@/platform/storage';
import SessionPage from '@/ui/SessionPage';
import { createProgressStore } from '@/ui/useProgress';

jest.mock('expo-router', () => {
  const { Text } = require('react-native'); // eslint-disable-line @typescript-eslint/no-require-imports
  return {
    Link: ({ children, ...props }: { children: React.ReactNode }) => (
      <Text {...props}>{children}</Text>
    ),
    usePathname: () => '/',
  };
});

const order = registry.track.sessionOrder;
const s03 = registry.sessions.find(f => f.session.id === 's03-users-permissions')!;
const press = (label: string | RegExp) => fireEvent.press(screen.getByLabelText(label));

async function playS03(wrongFirst: boolean) {
  await press('Next: try it');
  await press('Next: what can go wrong');
  await press('Next: check a suggestion');
  // Challenge 1: chmod 777, tap fix.
  if (wrongFirst) await press('Accept the suggestion');
  await press('Flag a problem with the suggestion');
  await press(/Every user on the machine could change the script/);
  await press(/^Line 2: chmod 777/);
  await press(/^chmod u\+x hello\.sh/);
  await press('Next suggestion');
  // Challenge 2: chmod u+x deploy.sh, a correct suggestion with a "why is it safe?" step.
  await press('Accept the suggestion');
  await press(/Only you, the owner, get run permission/);
  await press('Next suggestion');
  // Challenge 3: sudo mkdir, typed fix.
  await press('Flag a problem with the suggestion');
  await press(/It runs as root/);
  await fireEvent.changeText(screen.getByLabelText('Fixed command'), 'mkdir ~/projects/site');
  await press('Check my answer');
  await press('Finish session');
}

const setup = (saved = emptyProgress('x')) => {
  const kv = memoryStore({ [PROGRESS_KEY]: serialise(saved) });
  return { kv, store: createProgressStore(kv, order) };
};
const stored = (kv: ReturnType<typeof memoryStore>) =>
  loadProgress(kv.get(PROGRESS_KEY), order, 'x').progress;

describe('session complete', () => {
  it('a clean run earns 3 stars and adds both mistakes to the Field Guide', async () => {
    const { kv, store } = setup();
    await render(<SessionPage file={s03} store={store} />);
    await playS03(false);
    expect(screen.getByLabelText('3 of 3 stars')).toBeTruthy();
    expect(screen.getByText('Session 3 complete')).toBeTruthy();
    expect(screen.getByText(s03.session.title)).toBeTruthy();
    expect(screen.getByText('2 new stickers for your Field Guide')).toBeTruthy();
    expect(screen.getByText('chmod 777')).toBeTruthy();
    expect(screen.getByText('sudo on your own files')).toBeTruthy();
    const p = stored(kv);
    expect(p.completed).toContain('s03-users-permissions');
    expect(p.stars['s03-users-permissions' as never]).toBe(3);
    expect(p.caught.sort()).toEqual(['m-chmod-777', 'm-sudo-own-files']);
  });

  it('a replay with a wrong answer shows 2 stars, keeps the best saved, and adds no repeat cards', async () => {
    const before = recordSession(emptyProgress('x'), s03.session.id, 3, [
      'm-chmod-777',
      'm-sudo-own-files',
    ]);
    const { kv, store } = setup(before);
    await render(<SessionPage file={s03} store={store} />);
    await playS03(true);
    expect(screen.getByLabelText('2 of 3 stars')).toBeTruthy();
    expect(screen.queryByTestId('new-field-guide-cards')).toBeNull();
    expect(stored(kv).stars['s03-users-permissions' as never]).toBe(3);
  });

  it('shows the session number while playing and "Play again" starts from part 1', async () => {
    const { store } = setup();
    await render(<SessionPage file={s03} store={store} />);
    expect(screen.getByText('Session 3 · Part 1 of 4: Learn')).toBeTruthy();
    await playS03(false);
    await press('Play again');
    expect(screen.getByText('Session 3 · Part 1 of 4: Learn')).toBeTruthy();
    expect(screen.queryByTestId('session-stars')).toBeNull();
  });
});

describe('leaving a session', () => {
  it('leaves straight away before the first answer, and asks once the learner has started', async () => {
    const { store } = setup();
    await render(<SessionPage file={s03} store={store} />);
    // Nothing to lose yet: the back control is a plain link (no button role), no prompt.
    expect(screen.getByLabelText('Back to the station').props.role).toBeUndefined();
    expect(screen.queryByTestId('leave-confirm')).toBeNull();

    await press('Next: try it');
    expect(screen.getByLabelText('Back to the station').props.role).toBe('button');
    await press('Back to the station');
    expect(screen.getByText(/not saved until you finish/)).toBeTruthy();
    expect(screen.getByText('Leave session')).toBeTruthy();

    await press('Keep playing');
    expect(screen.queryByTestId('leave-confirm')).toBeNull();
    // Still on the same part.
    expect(screen.getByText(/Part 2 of 4/)).toBeTruthy();
  });
});
