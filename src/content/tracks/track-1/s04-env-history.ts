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
          text: 'Your own code can read them too. In Python it is `os.environ["HOME"]`, and in JavaScript with Node it is `process.env.HOME`. That is how a program gets settings without writing them into the code.',
        },
        {
          kind: 'text',
          text: '`export NAME=value` sets a variable for this terminal. Programs you start from it get a copy, so your code can read it. It lasts until you close the terminal or `unset` it. Nothing is saved for next time.',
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
          text: 'A token is a long secret code, like a password, that lets a program use an online service as you. So never type a real password or token into a command: it lands in your history.',
        },
        {
          kind: 'text',
          text: '`read -rs NAME` waits for you to paste or type a value and press Enter. It shows nothing while you type, which is on purpose, and the value is not saved in history. Then `export NAME` passes it to your programs.',
        },
        { kind: 'code', lines: ['read -rs WEATHER_TOKEN', 'export WEATHER_TOKEN'], copyable: true },
        {
          kind: 'text',
          text: 'You can also put both on one line with `&&`: `read -rs WEATHER_TOKEN && export WEATHER_TOKEN`. `&&` runs the second command only if the first one worked.',
        },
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
      safeChoices: [
        {
          id: 'prints',
          text: '`echo` only prints a value, and your home folder is no secret',
          isRight: true,
        },
        {
          id: 'no-sudo',
          text: 'It has no `sudo`, so it cannot change anything on the computer',
          isRight: false,
          feedback:
            'Commands without `sudo` can still change or delete your own files. This one is safe because `echo` only prints.',
        },
        {
          id: 'no-history',
          text: 'It has no `export`, so this line is never saved in your history',
          isRight: false,
          feedback:
            'Every command you type goes into history, this one too. That is fine here, because it holds no secret.',
        },
      ],
      cloudy: {
        onCorrect: 'Right: `echo $HOME` just prints the value of `HOME`. It only reads.',
        onWrong:
          'This one is safe: `echo` only prints, and `$HOME` is your home folder. Nothing is changed, and no secret is typed.',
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
          text: 'Your token gets saved in your shell history file',
          isRight: true,
        },
        {
          id: 'python',
          text: 'Python cannot read environment variables at all',
          isRight: false,
          feedback:
            'It can: `os.environ["WEATHER_TOKEN"]` reads it. The script works. The risk is where the token ends up.',
        },
        {
          id: 'export',
          text: '`export` saves the token on the computer for good',
          isRight: false,
          feedback:
            'Close: the token is saved, but not by `export`. Exported values vanish when the terminal closes. The history file keeps the typed line.',
        },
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
            feedback:
              'Quotes look like they wrap the token up safely, but they only group text. The whole line, token too, still goes into history.',
          },
          {
            id: 'echo',
            text: 'echo WEATHER_TOKEN=wx-EXAMPLE-not-a-real-token',
            isRight: false,
            feedback:
              '`echo` only prints, so the script never gets the token. And the token is still typed into the command, so history keeps it.',
          },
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
    start: {
      cwd: '/home/student',
      files: ['/home/student/notes.txt', '/home/student/projects/weather/weather.py'],
    },
    commands: [
      { pattern: 'echo $HOME', output: '/home/student' },
      { pattern: 'echo $USER', output: 'student' },
      { pattern: 'export APP_MODE=dev', output: '' },
      { pattern: 'echo $APP_MODE', output: 'dev' },
      { pattern: 'unset APP_MODE', output: '' },
      { pattern: 'read -rs WEATHER_TOKEN', output: '' },
      { pattern: 'export WEATHER_TOKEN', output: '' },
      { pattern: 'read -rs WEATHER_TOKEN && export WEATHER_TOKEN', output: '' },
      {
        pattern: 'history',
        output: '    1  export APP_MODE=dev\n    2  echo $APP_MODE\n    3  history',
      },
    ],
  },
};
