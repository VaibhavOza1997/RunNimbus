// Session 4: environment variables and history. Output copied from recorded-output.md (Linux, bash 5.2).
import { ids, type SessionFile } from '@/core/content/types';

const session = ids.session('s04-env-history');

export const s04EnvHistory: SessionFile = {
  file: 'tracks/track-1/s04-env-history.ts',
  session: {
    id: session,
    title: 'Settings and history',
    prerequisites: [ids.session('s03-users-permissions')],
    conceptIds: ['c-env-vars', 'c-shell-history'].map(ids.concept),
    parts: {
      teach: [
        {
          kind: 'text',
          text: 'Environment variables are named settings that programs can read. `HOME` holds your home folder and `USER` holds your username. Put a `$` in front of the name to use the value.',
        },
        { kind: 'code', lines: ['echo $HOME', 'echo $USER'], copyable: true },
        {
          kind: 'text',
          text: '`export NAME=value` sets a variable for this terminal and the programs you start from it. It lasts until you close the terminal or `unset` it.',
        },
        {
          kind: 'code',
          lines: ['export APP_MODE=dev', 'echo $APP_MODE', 'unset APP_MODE'],
          copyable: true,
        },
        {
          kind: 'text',
          text: 'The shell keeps a history of what you type, and `history` lists it. When you close the terminal, it is saved to a file in your home folder. Everything you typed is in there.',
        },
        {
          kind: 'text',
          text: 'So never type a real password or token into a command. `read -rs NAME` waits for you to paste or type a value and press Enter. It shows nothing while you type, which is on purpose, and the value is not saved in history. Then `export NAME` passes it to your programs.',
        },
        { kind: 'code', lines: ['read -rs WEATHER_TOKEN', 'export WEATHER_TOKEN'], copyable: true },
      ],
      practice: ids.terminal('t-s04'),
      consequence: [
        {
          kind: 'text',
          text: 'Leo pasted his API token straight into `export API_TOKEN=...` to test a script. Months later he shared his screen in class and pressed the up arrow to find an old command. The token scrolled past for everyone to see.',
        },
        {
          kind: 'text',
          text: 'It was also sitting in his history file, which his backup tool had copied to two other places. He had to cancel the token and make a new one. Tokens typed into commands do not stay private.',
        },
      ],
    },
    challengeIds: [ids.challenge('ch-s04-echo-home'), ids.challenge('ch-s04-token-history')],
  },
  challenges: [
    {
      id: ids.challenge('ch-s04-echo-home'),
      sessionId: session,
      kind: 'correct',
      testsConceptIds: [ids.concept('c-env-vars')],
      aiSuggestion: { lines: ['# Show which folder is my home folder', 'echo $HOME'] },
      corrected: { lines: ['echo $HOME'], copyable: true },
      cloudy: {
        onCorrect: 'Right: `echo $HOME` just prints the value of `HOME`. It only reads.',
        onWrong:
          'This one is safe: `echo` only prints, and `$HOME` is your home folder. Nothing is changed or saved.',
        onAccept: 'Good: `echo $HOME` prints your home folder and changes nothing.',
      },
    },
    {
      id: ids.challenge('ch-s04-token-history'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-env-vars', 'c-shell-history'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Let my weather script use my API token',
          'export WEATHER_TOKEN=wx-EXAMPLE-not-a-real-token',
          'python3 weather.py',
        ],
        mistakeId: ids.mistake('m-secret-in-history'),
      },
      riskChoices: [
        {
          id: 'history',
          text: 'The real token gets saved in your shell history file',
          isRight: true,
        },
        { id: 'python', text: 'Python cannot read environment variables', isRight: false },
        { id: 'export', text: '`export` sends the token to the internet', isRight: false },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 2,
        options: [
          { id: 'read', text: 'read -rs WEATHER_TOKEN && export WEATHER_TOKEN', isRight: true },
          {
            id: 'quotes',
            text: 'export WEATHER_TOKEN="wx-EXAMPLE-not-a-real-token"',
            isRight: false,
          },
          { id: 'echo', text: 'echo WEATHER_TOKEN=wx-EXAMPLE-not-a-real-token', isRight: false },
        ],
      },
      corrected: {
        lines: ['read -rs WEATHER_TOKEN', 'export WEATHER_TOKEN', 'python3 weather.py'],
        copyable: true,
      },
      cloudy: {
        onCorrect:
          'Exactly: `read -rs` asks for the token without showing it or saving it in history, and the script still gets it.',
        onWrong:
          'Think about where the shell keeps everything you type. Which line puts the token itself into that list?',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('t-s04'),
    sessionId: session,
    commands: [
      { pattern: 'echo $HOME', output: '/home/student' },
      { pattern: 'echo $USER', output: 'student' },
      { pattern: 'export APP_MODE=dev', output: '' },
      { pattern: 'echo $APP_MODE', output: 'dev' },
      { pattern: 'env | grep APP_MODE', output: 'APP_MODE=dev' },
      { pattern: 'unset APP_MODE', output: '' },
      {
        pattern: 'history',
        output: '    1  export APP_MODE=dev\n    2  echo $APP_MODE\n    3  history',
      },
    ],
  },
};
