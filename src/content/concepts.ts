// Shared concept library. Any track can reference these by ID; IDs never encode position.
// Milestone A (sessions 1–4) concepts; later sessions add theirs in tasks 9.6 and 9.7.
import { ids, type Concept } from '@/core/content/types';

const concept = (id: string, title: string, summary: string): Concept => ({
  id: ids.concept(id),
  title,
  summary,
});

export const concepts: Concept[] = [
  // Session 1: the terminal
  concept(
    'c-prompt',
    'The prompt',
    'The terminal shows a prompt (often `$`) when it is ready. You type a command after it and press Enter.'
  ),
  concept(
    'c-command-parts',
    'Commands, flags and arguments',
    'A command is a program name, then flags that change how it behaves (like `-l`), then arguments that say what to act on (like a folder name).'
  ),
  concept(
    'c-navigation',
    'Moving around folders',
    '`pwd` prints the folder you are in, `ls` lists what is inside it, and `cd` moves you to another folder.'
  ),
  concept(
    'c-hidden-files',
    'Hidden files',
    'Names that start with a dot are hidden from a plain `ls`. `ls -a` shows them; they often hold settings.'
  ),

  // Session 2: files
  concept(
    'c-paths',
    'Paths',
    'A path names a file or folder. `/home/student/notes.txt` starts from the top (absolute); `notes.txt` starts from where you are (relative). `~` is your home folder and `..` is the folder above.'
  ),
  concept(
    'c-file-ops',
    'Making, copying and moving files',
    '`mkdir` makes a folder, `touch` makes an empty file, `cp` copies and `mv` moves or renames.'
  ),
  concept(
    'c-rm-no-undo',
    'Deleting has no undo',
    '`rm` deletes for good: there is no bin to restore from. `rm -r` deletes a folder and everything inside it, so read the whole command before pressing Enter.'
  ),

  // Session 3: users and permissions
  concept(
    'c-users-root',
    'Users and root',
    'Every command runs as a user. `whoami` shows which. The `root` user can change anything on the system, and `sudo` runs one command as root.'
  ),
  concept(
    'c-file-permissions',
    'File permissions',
    '`ls -l` shows who may read (r), write (w) and run (x) a file: first its owner, then its group, then everyone else. `chmod` changes them.'
  ),
  concept(
    'c-least-privilege',
    'Least privilege',
    'Give a person or program only the access it needs, and nothing more. Then a mistake or an attacker can do less damage.'
  ),

  // Session 4: environment variables and history
  concept(
    'c-env-vars',
    'Environment variables',
    'Named settings that programs read, like `HOME`. `export NAME=value` sets one for this terminal session, and `echo $NAME` prints it.'
  ),
  concept(
    'c-shell-history',
    'Shell history',
    'The shell remembers the commands you type, and `history` lists them. They are saved to a file in your home folder, including anything secret you typed.'
  ),
];
