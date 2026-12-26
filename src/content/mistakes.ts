// Shared mistake library. Deliberate mistakes appear only in AI suggestions (never in Cloudy's
// lines or copyable commands). Each has a category, the concept it violates and a source note.
import { ids, type Mistake } from '@/core/content/types';

export const mistakes: Mistake[] = [
  {
    id: ids.mistake('m-rm-stray-space'),
    title: 'A stray space in rm',
    category: 'destructive-command',
    conceptId: ids.concept('c-rm-no-undo'),
    explanation:
      'A space inside a path splits it into two arguments. `rm -rf ~/projects /old` deletes your projects folder and then tries the top-level folder `/old`, and nothing can bring them back.',
    sourceNote:
      'GNU coreutils manual, "rm: Remove files or directories": removal is permanent, and `-f` silences the questions that might have stopped you.',
  },
  {
    id: ids.mistake('m-chmod-777'),
    title: 'chmod 777',
    category: 'least-privilege',
    conceptId: ids.concept('c-file-permissions'),
    explanation:
      '`chmod 777` lets every user on the machine change or replace the file, not just run it. To make a script runnable, add only what is missing: `chmod u+x`.',
    sourceNote: 'GNU coreutils manual, "chmod"; OWASP principle of least privilege.',
  },
  {
    id: ids.mistake('m-sudo-own-files'),
    title: 'sudo on your own files',
    category: 'least-privilege',
    conceptId: ids.concept('c-users-root'),
    explanation:
      'Using `sudo` for files in your own home folder runs the command as root. Files it creates then belong to root, and a mistake in the command can reach the whole system.',
    sourceNote: 'sudo manual (`man sudo`); OWASP principle of least privilege.',
  },
  {
    id: ids.mistake('m-secret-in-history'),
    title: 'A secret in your shell history',
    category: 'secrets',
    conceptId: ids.concept('c-shell-history'),
    explanation:
      'Typing a real token into a command saves it in your shell history file, where anyone or any program that can read your files can find it later. Read it from a file or a prompt instead.',
    sourceNote: 'OWASP Secrets Management Cheat Sheet; GNU Bash manual, "Bash History Facilities".',
  },
];
