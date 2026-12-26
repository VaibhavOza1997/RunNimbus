import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { AccessibilityInfo, Animated } from 'react-native';

import { ids, type TerminalScript } from '@/core/content/types';
import AiSuggestionPanel, { MISTAKES_LABEL, SUGGESTION_NAME } from '@/ui/AiSuggestionPanel';
import ChoiceList from '@/ui/ChoiceList';
import Cloudy, { CLOUDY_MOODS } from '@/ui/Cloudy';
import { resetReducedMotionForTests } from '@/ui/motion';
import CorrectedVersion, { KIND_LABELS } from '@/ui/CorrectedVersion';
import PracticeTerminal, { PRACTICE_NOTE } from '@/ui/PracticeTerminal';
import ResultBanner from '@/ui/ResultBanner';
import SymbolRow from '@/ui/SymbolRow';
import TokenChips from '@/ui/TokenChips';
import TypedAnswer, { TOO_LONG_MESSAGE } from '@/ui/TypedAnswer';

const suggestion = ['FROM nginx:latest', 'COPY site/ /usr/share/nginx/html/'];

describe('Cloudy', () => {
  // Animated steps frames on timers under Jest; fake timers keep those steps out of other tests.
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it.each(CLOUDY_MOODS)('renders the %s mood', async mood => {
    await render(<Cloudy mood={mood} />);
    expect(screen.getByTestId(`cloudy-${mood}`, { includeHiddenElements: true })).toBeTruthy();
  });

  it('loops only when reduced motion is off, and stops when it is turned on', async () => {
    const realLoop = Animated.loop;
    const stops: jest.Mock[] = [];
    let onChange: (enabled: boolean) => void = () => {};
    const reduceMotion = jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled');
    const listen = jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(((
      _event: string,
      handler: (enabled: boolean) => void
    ) => {
      onChange = handler;
      return { remove: () => {} };
    }) as typeof AccessibilityInfo.addEventListener);
    const loop = jest.spyOn(Animated, 'loop').mockImplementation((...args) => {
      const animation = realLoop(...args);
      const stop = jest.fn(animation.stop);
      stops.push(stop);
      return { ...animation, stop };
    });
    const timing = jest.spyOn(Animated, 'timing');
    try {
      // Motion allowed: idle loops; turning reduced motion on stops the loop.
      resetReducedMotionForTests();
      reduceMotion.mockResolvedValue(false);
      const idle = await render(<Cloudy mood="idle" />);
      await act(async () => {});
      expect(loop).toHaveBeenCalledTimes(1);
      await act(async () => onChange(true));
      expect(stops[0]).toHaveBeenCalled();
      await idle.unmount();

      // Reduced motion: no mood starts any animation, from the first render on.
      for (const mood of CLOUDY_MOODS) {
        resetReducedMotionForTests();
        reduceMotion.mockResolvedValue(true);
        loop.mockClear();
        timing.mockClear();
        const view = await render(<Cloudy mood={mood} />);
        await act(async () => {});
        expect(loop).not.toHaveBeenCalled();
        expect(timing).not.toHaveBeenCalled();
        await view.unmount();
      }

      // Two Cloudys share one listener.
      resetReducedMotionForTests();
      listen.mockClear();
      reduceMotion.mockResolvedValue(true);
      await render(
        <>
          <Cloudy mood="idle" />
          <Cloudy mood="happy" />
        </>
      );
      expect(listen).toHaveBeenCalledTimes(1);
    } finally {
      reduceMotion.mockRestore();
      listen.mockRestore();
      loop.mockRestore();
      timing.mockRestore();
      resetReducedMotionForTests();
    }
  });

  it('has no worried or sad mood', async () => {
    expect(CLOUDY_MOODS).not.toContain('worried');
    expect(CLOUDY_MOODS).not.toContain('fail');
  });
});

describe('AiSuggestionPanel', () => {
  it('shows the generic name and mistakes label, and no copy control', async () => {
    await render(<AiSuggestionPanel lines={suggestion} />);
    expect(screen.getByText(MISTAKES_LABEL, { exact: false })).toBeTruthy();
    expect(screen.getByText(`${SUGGESTION_NAME} suggests:`)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /copy/i })).toBeNull();
    expect(SUGGESTION_NAME).not.toMatch(/gpt|claude|gemini|copilot|chatgpt/i);
  });

  it('labels each line with its number and lets it be selected', async () => {
    const onSelectLine = jest.fn();
    await render(<AiSuggestionPanel lines={suggestion} onSelectLine={onSelectLine} />);
    await fireEvent.press(screen.getByLabelText('Line 1: FROM nginx:latest'));
    expect(onSelectLine).toHaveBeenCalledWith(1);
  });
});

describe('CorrectedVersion', () => {
  it.each(['works-but-risky', 'broken', 'correct'] as const)(
    'shows the copy control and the %s label',
    async kind => {
      await render(<CorrectedVersion kind={kind} lines={['FROM nginx:1.27']} />);
      expect(screen.getByText(KIND_LABELS[kind])).toBeTruthy();
      expect(screen.getByLabelText('Copy the corrected version')).toBeTruthy();
    }
  );
});

describe('PracticeTerminal', () => {
  const script: TerminalScript = {
    id: ids.terminal('t'),
    sessionId: ids.session('s'),
    commands: [{ pattern: 'docker ps', output: 'CONTAINER ID' }],
  };

  it('shows the practice note and renders markup as plain text', async () => {
    await render(<PracticeTerminal script={script} />);
    expect(screen.getByText(PRACTICE_NOTE)).toBeTruthy();
    const input = screen.getByLabelText('Practice terminal command');
    await fireEvent.changeText(input, '<script>alert(1)</script>');
    await fireEvent(input, 'submitEditing');
    expect(screen.getByText('$ <script>alert(1)</script>')).toBeTruthy();
  });

  it('announces new output', async () => {
    await render(<PracticeTerminal script={script} />);
    const input = screen.getByLabelText('Practice terminal command');
    await fireEvent.changeText(input, 'docker ps');
    await fireEvent(input, 'submitEditing');
    expect(screen.getByTestId('terminal-announcement')).toHaveTextContent('CONTAINER ID');
  });

  it('hides the value while read -s waits, then goes back to commands', async () => {
    const shell: TerminalScript = {
      id: ids.terminal('t-sh'),
      sessionId: ids.session('s04'),
      start: { cwd: '/home/student', files: [] },
      commands: [],
    };
    await render(<PracticeTerminal script={shell} />);
    const command = screen.getByLabelText('Practice terminal command');
    await fireEvent.changeText(command, 'read -rs WEATHER_TOKEN');
    await fireEvent(command, 'submitEditing');
    const value = screen.getByLabelText('Value for read');
    expect(value.props.secureTextEntry).toBe(true);
    await fireEvent.changeText(value, 'made-up-123');
    await fireEvent(value, 'submitEditing');
    expect(screen.getByLabelText('Practice terminal command')).toBeTruthy();
    expect(screen.queryByText(/made-up-123/)).toBeNull();
  });
});

describe('ChoiceList', () => {
  it('reports the chosen id and shows marks with words, not only colour', async () => {
    const onChoose = jest.fn();
    const choices = [
      { id: 'a', text: 'The tag can change' },
      { id: 'b', text: 'The file is too big' },
    ];
    const { rerender } = await render(
      <ChoiceList label="What is risky?" choices={choices} onChoose={onChoose} />
    );
    await fireEvent.press(screen.getByLabelText('The tag can change'));
    expect(onChoose).toHaveBeenCalledWith('a');
    await rerender(
      <ChoiceList
        label="What is risky?"
        choices={choices}
        onChoose={onChoose}
        marks={{ a: 'right', b: 'wrong' }}
      />
    );
    expect(screen.getByText('✓ Right answer')).toBeTruthy();
    expect(screen.getByText('✗ Not this one')).toBeTruthy();
  });
});

describe('ResultBanner', () => {
  it.each([
    ['right', 'Right'],
    ['wrong', 'Not quite yet'],
    ['nearMiss', 'Almost'],
  ] as const)('shows %s with an icon and words', async (result, title) => {
    await render(<ResultBanner result={result} message="Look at the tag." />);
    expect(screen.getByText(title, { exact: false })).toBeTruthy();
    expect(screen.getByText('Look at the tag.')).toBeTruthy();
  });
});

describe('TypedAnswer', () => {
  it('builds an answer from chips and symbols and submits it', async () => {
    const onSubmit = jest.fn();
    await render(
      <TypedAnswer label="Fixed command" tokens={['docker', 'run']} onSubmit={onSubmit} />
    );
    await fireEvent.press(screen.getByLabelText('Insert docker'));
    await fireEvent.press(screen.getByLabelText('Insert run'));
    await fireEvent.press(screen.getByLabelText('Insert double dash'));
    await fireEvent.press(screen.getByLabelText('Check my answer'));
    expect(onSubmit).toHaveBeenCalledWith('docker run --');
  });

  it('shows the too-long message when the matcher reports a cut', async () => {
    const { rerender } = await render(<TypedAnswer label="Fixed command" onSubmit={jest.fn()} />);
    expect(screen.queryByText(TOO_LONG_MESSAGE)).toBeNull();
    await rerender(<TypedAnswer label="Fixed command" truncated onSubmit={jest.fn()} />);
    expect(screen.getByText(TOO_LONG_MESSAGE)).toBeTruthy();
  });
});

describe('chips and symbols', () => {
  it('insert their text', async () => {
    const onInsert = jest.fn();
    await render(
      <>
        <TokenChips tokens={['-p']} onInsert={onInsert} />
        <SymbolRow onInsert={onInsert} />
      </>
    );
    await fireEvent.press(screen.getByLabelText('Insert -p'));
    await fireEvent.press(screen.getByLabelText('Insert colon'));
    expect(onInsert.mock.calls).toEqual([['-p'], [':']]);
  });
});

describe('AiSuggestionPanel chosen line', () => {
  it('keeps the chosen line marked after the line step', async () => {
    await render(<AiSuggestionPanel lines={suggestion} selectedLine={2} />);
    expect(screen.getByLabelText('Line 2, chosen: COPY site/ /usr/share/nginx/html/')).toBeTruthy();
  });
});

describe('RichText', () => {
  it('splits backtick spans into code parts and keeps a lone backtick as text', () => {
    const { splitCode } = jest.requireActual('@/ui/RichText');
    expect(splitCode('Run `ls -la` now')).toEqual([
      { code: false, text: 'Run ' },
      { code: true, text: 'ls -la' },
      { code: false, text: ' now' },
    ]);
    expect(splitCode('a ` b')).toEqual([{ code: false, text: 'a ` b' }]);
  });
});
