// Integration test for task 8.1: walks both fixture sessions end to end through the real UI.
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import React from 'react';

import { validRegistry } from '@/core/content/__fixtures__/valid';
import SessionPlayer from '@/ui/SessionPlayer';

const [s1, s2] = validRegistry.sessions;
const press = (label: string | RegExp) => fireEvent.press(screen.getByLabelText(label));

async function throughParts() {
  expect(screen.getByText('Part 1 of 4: Learn')).toBeTruthy();
  await press('Next: try it');
  expect(screen.getByText('Part 2 of 4: Try it')).toBeTruthy();
  expect(screen.getByTestId('practice-terminal')).toBeTruthy();
  await press('Next: what can go wrong');
  expect(screen.getByText('Part 3 of 4: What can go wrong')).toBeTruthy();
  await press('Next: check a suggestion');
  expect(screen.getByText('Part 4 of 4: Check the suggestion')).toBeTruthy();
}

describe('session player', () => {
  it('session 1: flagging a correct suggestion explains and allows retry; accepting passes', async () => {
    const onFinish = jest.fn();
    await render(<SessionPlayer file={s1} onFinish={onFinish} />);
    await throughParts();
    expect(screen.getByText('May contain mistakes', { exact: false })).toBeTruthy();

    await press('Flag a problem with the suggestion');
    expect(screen.getByText('This one is safe. Read each flag and what it shows.')).toBeTruthy();
    expect(screen.getByText('Not quite yet', { exact: false })).toBeTruthy();

    await press('Accept the suggestion');
    expect(screen.getByText('Accepted. Nothing here changes any file.')).toBeTruthy();
    expect(screen.getByText('This suggestion was fine. Here it is to copy:')).toBeTruthy();
    expect(screen.getByLabelText('Copy the corrected version')).toBeTruthy();

    await press('Finish session');
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('session 2: flag risky → risk → typed fix with near miss; tap fix; two misses → show me', async () => {
    const onFinish = jest.fn();
    await render(<SessionPlayer file={s2} onFinish={onFinish} />);
    await throughParts();

    // Challenge 1: works-but-risky with a typed fix.
    await press('Flag a problem with the suggestion');
    await press('The image can change without warning');
    const input = screen.getByLabelText('Fixed command');
    await fireEvent.changeText(input, 'docker run -d -p 127.0.0.1:8080:80 nginx:latest');
    await press('Check my answer');
    expect(screen.getByText('The tag is still floating. Pin a version like 1.27.')).toBeTruthy();
    await fireEvent.changeText(input, 'docker run --detach -p 127.0.0.1:8080:80 nginx:1.27');
    await press('Check my answer');
    expect(screen.getByText('Works, but risky. Here is the safer version:')).toBeTruthy();
    await press('Next suggestion');

    // Challenge 2: tap fix, with two misses on the risk step to reach "show me".
    await press('Flag a problem with the suggestion');
    expect(screen.queryByLabelText('Show me the answer for this step')).toBeNull();
    await press('The database runs out of memory');
    await press(/^The database runs out of memory/);
    await press('Show me the answer for this step');
    expect(screen.getByText('Tap the line that causes the problem.')).toBeTruthy();
    await press('Line 2: -p 5432:5432');
    await press('-p 127.0.0.1:5432:5432');
    expect(screen.getByText('Yes: 127.0.0.1 keeps it on your own machine.')).toBeTruthy();
    expect(screen.getByText('docker run -d -p 127.0.0.1:5432:5432 postgres:17.2')).toBeTruthy();
    await press('Next suggestion');

    // Challenge 3: correct suggestion accepted.
    await press('Accept the suggestion');
    await press('Finish session');
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('judge step offers "Flag a problem" first, then "Accept it"', async () => {
    await render(<SessionPlayer file={s2} sessionNumber={7} onFinish={jest.fn()} />);
    expect(screen.getByText('Session 7 · Part 1 of 4: Learn')).toBeTruthy();
    await press('Next: try it');
    await press('Next: what can go wrong');
    await press('Next: check a suggestion');
    const [first, second] = screen.getAllByLabelText(
      /^(Flag a problem with the suggestion|Accept the suggestion)$/
    );
    expect(first).toBe(screen.getByLabelText('Flag a problem with the suggestion'));
    expect(second).toBe(screen.getByLabelText('Accept the suggestion'));
  });

  it('accepting a risky suggestion does not pass and costs nothing', async () => {
    await render(<SessionPlayer file={s2} onFinish={jest.fn()} />);
    await throughParts();
    await press('Accept the suggestion');
    expect(screen.getByText('Look at the part after the colon in nginx.')).toBeTruthy();
    expect(screen.getByLabelText('Flag a problem with the suggestion')).toBeTruthy();
  });

  it('stamps the call, keeps settled answers in view and answers under the wrong option', async () => {
    await render(<SessionPlayer file={s2} onFinish={jest.fn()} seed={1} />);
    await throughParts();
    expect(screen.queryByTestId('stamp-flagged')).toBeNull();
    expect(screen.getByText('Your call')).toBeTruthy();
    await press('Flag a problem with the suggestion');
    expect(screen.getByTestId('stamp-flagged')).toBeTruthy();
    expect(screen.getByText('The problem')).toBeTruthy();

    // A wrong option is marked, and Cloudy's reply comes straight after it in the list.
    await press('The port is open to the whole network');
    expect(
      screen.getByLabelText('The port is open to the whole network. Not this one')
    ).toBeTruthy();
    const flat = JSON.stringify(screen.toJSON());
    expect(flat.indexOf('result-wrong')).toBeGreaterThan(flat.indexOf('Not this one'));
    expect(
      within(screen.getByLabelText('What is the risk?')).getByTestId('result-wrong')
    ).toBeTruthy();

    // The right answer moves on and stays in view as a ticked line.
    await press(/^The image can change without warning/);
    expect(screen.getByLabelText('Your answers so far')).toBeTruthy();
    expect(screen.getByText('The fix')).toBeTruthy();
  });
});
