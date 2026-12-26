import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { ids, type TerminalScript } from '@/core/content/types';
import AiSuggestionPanel, { MISTAKES_LABEL, SUGGESTION_NAME } from '@/ui/AiSuggestionPanel';
import ChoiceList from '@/ui/ChoiceList';
import Cloudy, { CLOUDY_MOODS } from '@/ui/Cloudy';
import CorrectedVersion, { KIND_LABELS } from '@/ui/CorrectedVersion';
import PracticeTerminal, { PRACTICE_NOTE } from '@/ui/PracticeTerminal';
import ResultBanner from '@/ui/ResultBanner';
import SymbolRow from '@/ui/SymbolRow';
import TokenChips from '@/ui/TokenChips';
import TypedAnswer, { TOO_LONG_MESSAGE } from '@/ui/TypedAnswer';

const suggestion = ['FROM nginx:latest', 'COPY site/ /usr/share/nginx/html/'];

describe('Cloudy', () => {
  it.each(CLOUDY_MOODS)('renders the %s mood', async mood => {
    await render(<Cloudy mood={mood} />);
    expect(screen.getByTestId(`cloudy-${mood}`, { includeHiddenElements: true })).toBeTruthy();
  });

  it('loops only when reduced motion is off', async () => {
    const { withRepeat } = jest.requireMock('react-native-reanimated');
    withRepeat.mockClear();
    await render(<Cloudy mood="idle" />);
    expect(withRepeat).toHaveBeenCalled();

    withRepeat.mockClear();
    globalThis.__REDUCED_MOTION__ = true;
    try {
      for (const mood of CLOUDY_MOODS) await render(<Cloudy mood={mood} />);
      expect(withRepeat).not.toHaveBeenCalled();
    } finally {
      globalThis.__REDUCED_MOTION__ = false;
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
