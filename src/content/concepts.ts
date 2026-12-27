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
  // Session 5: pipes, errors and installing safely
  concept(
    'c-pipes',
    'Pipes and grep',
    'A pipe `|` sends the output of one command into the next. `grep WORD` keeps only the lines that contain WORD.'
  ),
  concept(
    'c-exit-codes-errors',
    'Exit codes and error messages',
    'Every command ends with an exit code: `0` means it worked, anything else means it failed. An error message says which program failed, on what, and why.'
  ),
  concept(
    'c-package-managers',
    'Installing software safely',
    'Install programs with a package manager like `apt` or `brew`, and Python libraries with pip inside a venv. Piping a download straight into `sh` runs code nobody has read.'
  ),
  // Session 6: processes, localhost and ports
  concept(
    'c-processes',
    'Processes',
    'A process is one running copy of a program, with a PID and a user. `ps aux` lists them, Ctrl-C stops the one in your terminal, and `kill PID` stops another.'
  ),
  concept(
    'c-ports-localhost',
    'Ports and localhost',
    'A server is a process listening on a numbered port. `localhost` (127.0.0.1) means this computer, and only one process can listen on a port at a time.'
  ),
  concept(
    'c-bind-address',
    'Who can reach a server',
    'A server listening on 127.0.0.1 can be reached only from this computer. On 0.0.0.0 it listens on every network the computer is on, so others on the same Wi-Fi can reach it.'
  ),
  // Session 7: Images and containers
  concept(
    'c-container-process',
    'A container is a process',
    'A container is a normal process that Docker gives its own private files, network and users. It runs one command and ends when that command ends; it is not a small computer you log into.'
  ),
  concept(
    'c-image-container',
    'Images and containers',
    'An image is the sealed, read-only package a container starts from, with its own Python and files. Image is to container as class is to object, so everyone using one image gets the same setup.'
  ),
  // Session 8: Run, stop and tags
  concept(
    'c-container-lifecycle',
    'Running, stopping and removing containers',
    '`docker run -d --name` starts a container in the background, `docker ps` lists it, `docker stop` stops it and `docker rm` deletes it. Files written inside a container are deleted with it.'
  ),
  concept(
    'c-image-tags',
    'Image tags',
    'A tag after the colon, like `python:3.13-slim`, labels one version of an image. No tag means `latest`, a label that moves to new releases, so pin a tag to get the same image everywhere.'
  ),
  // Session 9: Publishing ports
  concept(
    'c-container-network',
    "A container's own network",
    'A container has its own private network and its own localhost. A server inside must listen on 0.0.0.0 (inside the container) for a published port to reach it.'
  ),
  concept(
    'c-publish-ports',
    'Publishing ports',
    '`-p 127.0.0.1:8000:8000` means your address, your port, then the container port. With no address, Docker publishes on every network. The PORTS column of `docker ps` shows which.'
  ),
  // Session 10: Config and secrets
  concept(
    'c-container-config',
    'Passing settings to a container',
    "A container does not get your shell's variables. `-e NAME=value` sets one, `-e NAME` copies it from your shell, and `--env-file weather.env` passes every line of a file."
  ),
  concept(
    'c-env-not-secret',
    'Environment variables are not secret',
    "Anyone who can run `docker` can read a container's variables with `docker inspect`, and `docker history` shows every `ENV` line of an image. Keep tokens out of commands, images and git."
  ),
  // Session 11: Writing a Dockerfile
  concept(
    'c-dockerfile',
    'Writing a Dockerfile',
    'A Dockerfile is the recipe for an image: `FROM` a pinned base, `WORKDIR`, `COPY`, `RUN`, `ENV` and `CMD`. `docker build -t name:tag .` makes the image; `docker run` makes containers from it.'
  ),
  concept(
    'c-build-context',
    'Build context and .dockerignore',
    'The folder given to `docker build` (often `.`) is the build context: the files a `COPY` line can reach. `COPY . .` copies all of it, so list secrets like weather.env in `.dockerignore`, or copy only what the app needs.'
  ),
  concept(
    'c-image-layers',
    'Image layers',
    'Each Dockerfile instruction adds a layer, and an image is its layers stacked in order. `docker history` lists them. A later step cannot remove what an earlier layer saved.'
  ),
  // Session 12: Running as non-root
  concept(
    'c-container-root',
    'Containers run as root by default',
    'Unless the image says otherwise, a container runs as root (`whoami` prints root). That still matters: a break-out bug or a mounted folder gives that root real power.'
  ),
  concept(
    'c-dockerfile-user',
    'A non-root user in the image',
    '`RUN useradd --create-home app` makes a normal user, and `USER app` makes every later step and the CMD run as it. A non-root user cannot change system folders like /etc. Check with `docker run --rm IMAGE whoami`.'
  ),
  concept(
    'c-copy-chown',
    'Who owns copied files',
    'Files copied into an image belong to root unless `COPY --chown=app` gives them to the app user.'
  ),
  // Session 13: capstone (review only)
  concept(
    'c-ship-check',
    'Checking before you share',
    'Before sharing an image or a command, check four things: a pinned tag, no token in the image or command, the port on 127.0.0.1, and a normal user inside.'
  ),
];
