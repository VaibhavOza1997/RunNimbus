// Session 2: files and folders. Terminal output copied from recorded-output.md (Linux, bash 5.2).
import { ids, type SessionFile } from '@/core/content/types';

const session = ids.session('s02-files');

export const s02Files: SessionFile = {
  file: 'tracks/track-1/s02-files.ts',
  session: {
    id: session,
    title: 'Files and folders',
    prerequisites: [ids.session('s01-terminal')],
    conceptIds: ['c-paths', 'c-file-ops', 'c-rm-no-undo'].map(ids.concept),
    parts: {
      teach: [
        {
          kind: 'text',
          text: 'Files live in a tree of folders. The very top of the tree is written `/`. Every folder and file on the computer sits somewhere below it.',
        },
        {
          kind: 'text',
          text: 'A path names a file or folder. An absolute path starts with `/`, so it means the same thing from anywhere: `/home/student/notes.txt`. A relative path has no `/` at the start. It begins in the folder you are in now: `notes.txt`.',
        },
        {
          kind: 'text',
          text: '`~` means your home folder, so `~/notes.txt` also works from anywhere. Here it is the same as `/home/student/notes.txt`. `..` means the folder above the one you are in.',
        },
        {
          kind: 'text',
          text: '`mkdir` makes a folder, `touch` makes an empty file, `cp` copies, and `mv` moves or renames. `cat` prints what is inside a file.',
        },
        {
          kind: 'code',
          lines: [
            'cat notes.txt',
            'mkdir notes',
            'touch notes/todo.txt',
            'cp notes/todo.txt notes/todo-copy.txt',
            'mv notes/todo-copy.txt notes/done.txt',
          ],
          copyable: true,
        },
        {
          kind: 'text',
          text: '`rm` deletes a file, and there is no bin to get it back from. A plain `rm` refuses to delete a folder. `rm -r` deletes a folder and everything inside it. `-f` means "do not ask me anything", so `rm -rf` never stops to check.',
        },
        { kind: 'code', lines: ['rm notes/done.txt', 'rm -r notes'], copyable: true },
      ],
      practice: ids.terminal('t-s02'),
      consequence: [
        {
          kind: 'text',
          text: 'Dev wanted to clear out an old folder and typed `rm -rf ~/projects /old-builds`. Can you spot the space before `/old-builds`? It split one path into two. `rm` deleted the whole `projects` folder first, then went looking for a folder called `/old-builds` at the top of the system.',
        },
        {
          kind: 'text',
          text: 'Nothing asked "are you sure?", because of `-f`. Dev lost a week of work that was not backed up. The fix was one missing character, but only before pressing Enter.',
        },
      ],
    },
    challengeIds: [
      ids.challenge('ch-s02-relative-rm'),
      ids.challenge('ch-s02-old-builds'),
      ids.challenge('ch-s02-stray-space'),
    ],
  },
  challenges: [
    {
      id: ids.challenge('ch-s02-relative-rm'),
      sessionId: session,
      kind: 'works-but-risky',
      testsConceptIds: ['c-paths', 'c-rm-no-undo'].map(ids.concept),
      aiSuggestion: {
        lines: ['# Delete the old logs folder in my weather project', 'rm -r logs'],
        mistakeId: ids.mistake('m-relative-path-rm'),
      },
      riskChoices: [
        {
          id: 'relative',
          text: '`logs` starts in whatever folder you are in, maybe a different one',
          isRight: true,
        },
        {
          id: 'full',
          text: '`rm -r` cannot delete a folder while there are still files inside it',
          isRight: false,
          feedback:
            'Plain `rm` refuses folders, so it is easy to mix up. But `-r` deletes a folder and everything inside it.',
        },
        {
          id: 'start',
          text: 'No risk: the terminal always opens in the project you are working on',
          isRight: false,
          feedback:
            'Remember Maya: the terminal opens wherever it opens, and you may have used `cd` since. A relative path depends on that.',
        },
      ],
      fix: {
        kind: 'tap',
        faultyLine: 2,
        options: [
          { id: 'home', text: 'rm -r ~/projects/weather/logs', isRight: true },
          {
            id: 'top',
            text: 'rm -r /projects/weather/logs',
            isRight: false,
            feedback:
              'A path starting with `/` begins at the very top of the computer, not in your home folder. Your projects are under `~`.',
          },
          {
            id: 'up',
            text: 'rm -r ../projects/weather/logs',
            isRight: false,
            feedback:
              '`..` means the folder above the one you are in now. So this path still depends on where you are.',
          },
        ],
      },
      corrected: { lines: ['rm -r ~/projects/weather/logs'], copyable: true },
      cloudy: {
        onCorrect:
          'Right: `~/projects/weather/logs` names the same folder from anywhere, so only the weather logs go.',
        onWrong:
          'Ask where `logs` starts from. Would that line delete the same folder if you were in a different one?',
      },
    },
    {
      id: ids.challenge('ch-s02-old-builds'),
      sessionId: session,
      kind: 'correct',
      testsConceptIds: ['c-rm-no-undo', 'c-paths'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Clear out my old-builds folder, I do not need it any more',
          'rm -r ~/projects/old-builds',
        ],
      },
      corrected: { lines: ['rm -r ~/projects/old-builds'], copyable: true },
      safeChoices: [
        {
          id: 'one-path',
          text: 'It names one folder by its full path, so only old-builds is deleted',
          isRight: true,
        },
        {
          id: 'asks',
          text: 'Without `-f`, `rm` will ask before it deletes each file in the folder',
          isRight: false,
          feedback:
            '`-f` stops a few questions, so it is easy to think `rm` asks without it. It usually does not: your own files just go.',
        },
        {
          id: 'bin',
          text: 'Deleted folders go to the bin, so this can be undone if needed',
          isRight: false,
          feedback:
            'A file window often uses a bin, but `rm` does not. This is safe because the path is right, not because it can be undone.',
        },
      ],
      cloudy: {
        onCorrect:
          'Right: one path, from your home folder, with no stray space. Only `old-builds` goes.',
        onWrong:
          'Read it slowly: `rm -r` and one path, `~/projects/old-builds`. Which other folder could it touch?',
        onAccept:
          'Good: one full path and no stray space, so only `old-builds` is deleted. You checked before Enter.',
      },
    },
    {
      id: ids.challenge('ch-s02-stray-space'),
      sessionId: session,
      kind: 'broken',
      testsConceptIds: ['c-paths', 'c-rm-no-undo'].map(ids.concept),
      aiSuggestion: {
        lines: [
          '# Delete the old-builds folder inside my projects folder',
          'rm -rf ~/projects /old-builds',
        ],
        mistakeId: ids.mistake('m-rm-stray-space'),
      },
      riskChoices: [
        {
          id: 'space',
          text: 'The space splits the path, so the whole projects folder gets deleted',
          isRight: true,
        },
        {
          id: 'folders',
          text: '`rm` cannot delete folders, so this line will not do anything at all',
          isRight: false,
          feedback:
            'Plain `rm` does refuse folders. But `-r` lets it delete a folder and everything inside it.',
        },
        {
          id: 'asks',
          text: '`rm -rf` will stop and ask "are you sure?" before it deletes a folder',
          isRight: false,
          feedback:
            'Many apps ask before deleting, but `-f` means "do not ask me anything". With `-rf`, nothing stops to check.',
        },
      ],
      fix: {
        kind: 'typed',
        accepted: [
          'rm -r ~/projects/old-builds',
          'rm -rf ~/projects/old-builds',
          'rm -fr ~/projects/old-builds',
          'rm -r ~/projects/old-builds/',
          'rm -rf ~/projects/old-builds/',
          'rm -r /home/student/projects/old-builds',
          'rm -rf /home/student/projects/old-builds',
        ],
        nearMisses: [
          {
            input: 'rm -rf ~/projects /old-builds',
            hint: 'That still has the space before /old-builds. Join it into one path.',
          },
          {
            input: 'rm -r ~/projects /old-builds',
            hint: 'That still has the space before /old-builds. Join it into one path.',
          },
          {
            input: 'rm -rf ~/projects',
            hint: 'That deletes all of projects. Add /old-builds straight after it, with no space.',
          },
          {
            input: 'rm -r ~/projects',
            hint: 'That deletes all of projects. Add /old-builds straight after it, with no space.',
          },
        ],
      },
      corrected: { lines: ['rm -r ~/projects/old-builds'], copyable: true },
      cloudy: {
        onCorrect:
          'That is it: one path, `~/projects/old-builds`, so only that folder goes. Reading the whole `rm` line before Enter is a habit worth keeping.',
        onWrong:
          'Read the paths in that `rm` line slowly. How many separate things is it being told to delete?',
      },
    },
  ],
  terminalScript: {
    id: ids.terminal('t-s02'),
    sessionId: session,
    start: {
      cwd: '/home/student',
      files: [
        '/home/student/notes.txt',
        '/home/student/projects/site/index.html',
        '/home/student/projects/old-builds/build-1.log',
        '/home/student/projects/weather/logs/today.log',
      ],
    },
    commands: [{ pattern: 'cat notes.txt', output: 'Buy milk' }],
  },
};
