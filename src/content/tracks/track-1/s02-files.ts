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
          text: 'A path names a file or folder. `/home/student/notes.txt` starts at the very top, so it works from anywhere. `notes.txt` starts from the folder you are in. `~` means your home folder, so `~/notes.txt` is the same as `/home/student/notes.txt` here.',
        },
        {
          kind: 'text',
          text: '`mkdir` makes a folder, `touch` makes an empty file, `cp` copies, and `mv` moves or renames.',
        },
        {
          kind: 'code',
          lines: [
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
    challengeIds: [ids.challenge('ch-s02-stray-space')],
  },
  challenges: [
    {
      id: ids.challenge('ch-s02-stray-space'),
      sessionId: session,
      kind: 'works-but-risky',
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
        { id: 'folders', text: '`rm` cannot delete folders at all', isRight: false },
        { id: 'slow', text: 'It will be slow because the folder is big', isRight: false },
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
      ],
    },
    commands: [{ pattern: 'cat notes.txt', output: 'Buy milk' }],
  },
};
