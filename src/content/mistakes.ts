// Shared mistake library. Deliberate mistakes appear only in AI suggestions (never in Cloudy's
// lines or copyable commands). Each has a category, the concept it violates and a source note.
import { ids, type Mistake } from '@/core/content/types';

export const mistakes: Mistake[] = [
  {
    id: ids.mistake('m-ls-misses-hidden'),
    title: 'A plain ls before sharing',
    category: 'secrets',
    conceptId: ids.concept('c-hidden-files'),
    explanation:
      'A plain `ls` skips names that start with a dot, and those hidden files often hold settings, passwords or tokens. Check a folder with `ls -a` before you share it.',
    sourceNote:
      'GNU coreutils manual, "ls invocation": `-a` lists entries whose names begin with `.`; OWASP Secrets Management Cheat Sheet.',
  },
  {
    id: ids.mistake('m-relative-path-rm'),
    title: 'A relative path in rm',
    category: 'destructive-command',
    conceptId: ids.concept('c-paths'),
    explanation:
      'A path with no `/` or `~` at the start begins in whatever folder you are in now. `rm -r logs` deletes the `logs` folder that is here, which may not be the one you meant.',
    sourceNote:
      'GNU Bash manual and POSIX, "Pathname resolution": a relative path is resolved from the current working directory.',
  },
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
  {
    id: ids.mistake('m-curl-pipe-sh'),
    title: 'Piping a download into sh',
    category: 'supply-chain',
    conceptId: ids.concept('c-package-managers'),
    explanation:
      '`curl URL | sh` runs whatever the server sends, at once and unread, with all your permissions. If the site or the download was tampered with, that code runs as you. Use a package manager or pip, or save and read the script first.',
    sourceNote:
      'OWASP Top 10:2021, "A08:2021 Software and Data Integrity Failures" (code from untrusted sources without integrity checks); GNU Bash manual, "Pipelines".',
  },
  {
    id: ids.mistake('m-script-no-x'),
    title: 'Running a script without x',
    category: 'least-privilege',
    conceptId: ids.concept('c-exit-codes-errors'),
    explanation:
      'A new file has no run (`x`) permission, so `./hi.sh` stops with `Permission denied` and exit code 126. Read the error, then add only what is missing with `chmod u+x`, not `sudo` or `777`.',
    sourceNote:
      'GNU Bash manual, "Exit Status" (126 when a command is found but is not executable); GNU coreutils manual, "chmod invocation".',
  },
  {
    id: ids.mistake('m-server-all-interfaces'),
    title: 'Server open to the network',
    category: 'network-exposure',
    conceptId: ids.concept('c-bind-address'),
    explanation:
      '`python3 -m http.server` listens on 0.0.0.0 unless told otherwise, so anyone on the same network can download every file in the folder, hidden ones too. Add `--bind 127.0.0.1` to keep it to your computer.',
    sourceNote:
      'Python docs, "http.server: HTTP servers" (by default the server binds to all interfaces; `--bind` picks an address; not recommended for production).',
  },
  {
    id: ids.mistake('m-port-already-used'),
    title: 'Starting a second server copy',
    category: 'network-exposure',
    conceptId: ids.concept('c-ports-localhost'),
    explanation:
      'Only one process can listen on a port. A second copy fails with `Address already in use` while the first keeps running and listening. Stop the old process with Ctrl-C or `kill` first.',
    sourceNote:
      'Python docs, "errno: Standard errno system symbols" (`EADDRINUSE`: Address already in use); Python docs, "socket: Low-level networking interface" (`bind`).',
  },
  {
    id: ids.mistake('m-container-as-vm'),
    title: 'Treating a container as a VM',
    category: 'reproducibility',
    conceptId: ids.concept('c-container-process'),
    explanation:
      'A container is not a small computer you step into. It runs the command given after the image name and stops when that ends. Commands typed afterwards run on your own computer, so they check the wrong system.',
    sourceNote:
      'Docker docs, "What is a container?" (containers are isolated processes; containers versus virtual machines); Docker docs, "docker container run" (the command after the image runs in the container).',
  },
  {
    id: ids.mistake('m-host-only-works'),
    title: 'It works on my machine',
    category: 'reproducibility',
    conceptId: ids.concept('c-image-container'),
    explanation:
      "Your laptop's Python is not the image's Python: here 3.12.3 against 3.13.18. Code tested only on the laptop may fail where it really runs. Test it inside the same image the team uses.",
    sourceNote:
      'Docker docs, "What is an image?" (an image packages the files, binaries and libraries a container needs); Docker Hub, "python" official image page (tags select the Python version).',
  },
  {
    id: ids.mistake('m-latest-tag'),
    title: 'Using the latest tag',
    category: 'reproducibility',
    conceptId: ids.concept('c-image-tags'),
    explanation:
      '`latest`, or no tag at all, is just a label the publisher moves to new images. It does not mean tested or stable, and two laptops can get different versions. Pin a tag like `python:3.13-slim`.',
    sourceNote:
      'Docker docs, "docker image tag" (a name with no tag defaults to `latest`); Docker docs, "Building best practices", "Pin base image versions" (tags are mutable).',
  },
  {
    id: ids.mistake('m-files-in-container'),
    title: 'Keeping files in a container',
    category: 'destructive-command',
    conceptId: ids.concept('c-container-lifecycle'),
    explanation:
      'Files written inside a container live only in that container. `docker rm` or `--rm` deletes them, and a new `docker run` starts fresh from the image. Keep files you need on your own computer.',
    sourceNote:
      'Docker docs, "Storage" overview (files created in a container are stored in its writable layer and do not persist when the container no longer exists).',
  },
  {
    id: ids.mistake('m-app-binds-container-localhost'),
    title: 'App on container localhost',
    category: 'network-exposure',
    conceptId: ids.concept('c-container-network'),
    explanation:
      "Inside a container, 127.0.0.1 is the container's own localhost. A server listening there cannot be reached through a published port, so requests are reset. Make the app listen on 0.0.0.0 inside, and limit access with `-p 127.0.0.1:...` outside.",
    sourceNote:
      'Docker docs, "Port publishing and mapping" (published ports forward to the container\'s network address); Python docs, "socket: Low-level networking interface" (`bind` address).',
  },
  {
    id: ids.mistake('m-publish-all-interfaces'),
    title: 'Port published to every network',
    category: 'network-exposure',
    conceptId: ids.concept('c-publish-ports'),
    explanation:
      '`-p 8000:8000` with no address publishes on 0.0.0.0 and [::], every network the computer is on, so others on the same Wi-Fi can connect. Write `-p 127.0.0.1:8000:8000` to keep it to your computer.',
    sourceNote:
      'Docker docs, "Port publishing and mapping" (ports are published to all host addresses by default; publishing is insecure by default; bind to 127.0.0.1 for host-only access); Docker docs, "docker container run" (`--publish`).',
  },
  {
    id: ids.mistake('m-secret-on-command-line'),
    title: 'Token typed into docker run',
    category: 'secrets',
    conceptId: ids.concept('c-env-not-secret'),
    explanation:
      '`-e WEATHER_TOKEN=...` puts the token in your shell history, and `docker inspect` shows it to anyone who can run `docker`. Pass it with `--env-file` or `-e WEATHER_TOKEN` from your shell instead.',
    sourceNote:
      'Docker docs, "docker container run" (`--env`, `--env-file`); Docker docs, "docker inspect"; GNU Bash manual, "Bash History Facilities"; OWASP Secrets Management Cheat Sheet.',
  },
  {
    id: ids.mistake('m-secret-baked-env'),
    title: 'Token baked into an image',
    category: 'secrets',
    conceptId: ids.concept('c-env-not-secret'),
    explanation:
      'An `ENV` line with a token seals it into the image. `docker history` shows it to anyone who gets the image, and deleting it later does not remove copies. Pass the token when the container starts.',
    sourceNote:
      'Docker docs, "Build secrets" (build arguments and environment variables persist in the final image and are not for secrets); Docker docs, "Dockerfile reference" (`ENV`); Docker docs, build check "SecretsUsedInArgOrEnv".',
  },
  {
    id: ids.mistake('m-env-file-in-git'),
    title: 'Env file committed to git',
    category: 'secrets',
    conceptId: ids.concept('c-env-not-secret'),
    explanation:
      'Adding weather.env to git uploads the token with the code when you push, and it stays in the project history. List `weather.env` in `.gitignore` and add only the files others need.',
    sourceNote: 'Git documentation, "gitignore"; OWASP Secrets Management Cheat Sheet.',
  },
  {
    id: ids.mistake('m-env-not-passed'),
    title: 'Shell variable not passed',
    category: 'secrets',
    conceptId: ids.concept('c-container-config'),
    explanation:
      "A container does not get your shell's variables, even exported ones. Without `-e WEATHER_TOKEN` or `--env-file`, weather.py starts with no token. `-e NAME` with no value copies it from your shell, so the token is never typed.",
    sourceNote:
      'Docker docs, "docker container run", section "Set environment variables (-e, --env, --env-file)" (a variable named without a value takes the value from your local environment).',
  },
  {
    id: ids.mistake('m-copy-everything'),
    title: 'COPY . . with a secret file',
    category: 'secrets',
    conceptId: ids.concept('c-build-context'),
    explanation:
      '`COPY . .` copies the whole build context into the image, including files like weather.env that hold a token. Anyone with the image can read them. Copy only what the app needs, and list secrets in `.dockerignore`.',
    sourceNote:
      'Docker docs, "Build context" (the .dockerignore file) and "Dockerfile reference" (COPY); OWASP Docker Security Cheat Sheet.',
  },
  {
    id: ids.mistake('m-unpinned-base'),
    title: 'Unpinned base image',
    category: 'supply-chain',
    conceptId: ids.concept('c-dockerfile'),
    explanation:
      '`FROM python` with no tag means `python:latest`, which moves to each new release. Builds can change or break without warning. Use an official image with a pinned tag, like `python:3.13-slim`, and update it on purpose.',
    sourceNote:
      'Docker docs, "Building best practices" (choose the right base image; pin base image versions); Docker docs, "Dockerfile reference" (FROM: the tag defaults to latest).',
  },
  {
    id: ids.mistake('m-container-as-root'),
    title: 'Container running as root',
    category: 'least-privilege',
    conceptId: ids.concept('c-container-root'),
    explanation:
      'With no `USER` line, the app in the container runs as root. Making a user with `useradd` is not enough on its own. Add `USER app` before `CMD`, then check with `whoami` in the container.',
    sourceNote:
      'Docker docs, "Dockerfile reference" (USER) and "Building best practices" (USER: run as non-root when the service does not need privileges); OWASP Docker Security Cheat Sheet (set a user).',
  },
  {
    id: ids.mistake('m-non-root-system-write'),
    title: 'Writing system folders as app',
    category: 'least-privilege',
    conceptId: ids.concept('c-dockerfile-user'),
    explanation:
      'A non-root user cannot write in system folders like /etc, so it fails with `Permission denied`. That is the protection working. Let the app write in its own home folder, and do not switch back to root.',
    sourceNote:
      'Docker docs, "Dockerfile reference" (USER); useradd manual (`man useradd`, `--create-home`); OWASP Docker Security Cheat Sheet (set a user).',
  },
];
