// The course catalog: order, titles and which sessions are written. It is small on purpose: every page
// may import it, so it ships in the shared JavaScript. Lesson text lives in each session file and ships
// only with that session's page (openspec/changes/scale-foundations, D29). Tests check this file
// against the full registry in src/content/index.ts, so the two cannot drift.
import type { SessionId } from '@/core/content/types';

import { track1 } from './tracks/track-1';

/** Changes whenever content changes; stored with progress so migrations know what was read. */
export const CONTENT_VERSION = '0.2.0';

export const track = track1;

/** Titles of the sessions that are written. Each one also has its own page in src/app/track/1/session/. */
export const WRITTEN_TITLES: Record<string, string> = {
  's01-terminal': 'Your first commands',
  's02-files': 'Files and folders',
  's03-users-permissions': 'Users, root and permissions',
  's04-env-history': 'Settings and history',
  's05-install-pipes': 'Pipes, errors and installing safely',
  's06-localhost-ports': 'Processes, localhost and ports',
  's07-images-containers': 'Images and containers',
  's08-run-tags': 'Run, stop and tags',
  's09-publish-ports': 'Publishing ports',
  's10-config-secrets': 'Config and secrets',
  's11-dockerfile': 'Writing a Dockerfile',
  's12-non-root-user': 'Running as non-root',
  's13-capstone': 'Capstone: ship weather.py',
};

/** Working titles for sessions not written yet, so the home page shows what Track 1 will cover. */
export const PLANNED_TITLES: Record<string, string> = {};

/**
 * Every mistake in the course: its short name and the session where you meet it. Used by the Field Guide
 * and the completion screen; tests check it against the mistake library and the sessions.
 */
export const MISTAKES: Record<string, { title: string; sessionId: SessionId; category: string }> = {
  'm-ls-misses-hidden': {
    title: 'A plain ls before sharing',
    sessionId: 's01-terminal' as SessionId,
    category: 'secrets',
  },
  'm-relative-path-rm': {
    title: 'A relative path in rm',
    sessionId: 's02-files' as SessionId,
    category: 'destructive-command',
  },
  'm-rm-stray-space': {
    title: 'A stray space in rm',
    sessionId: 's02-files' as SessionId,
    category: 'destructive-command',
  },
  'm-chmod-777': {
    title: 'chmod 777',
    sessionId: 's03-users-permissions' as SessionId,
    category: 'least-privilege',
  },
  'm-sudo-own-files': {
    title: 'sudo on your own files',
    sessionId: 's03-users-permissions' as SessionId,
    category: 'least-privilege',
  },
  'm-secret-in-history': {
    title: 'A secret in your shell history',
    sessionId: 's04-env-history' as SessionId,
    category: 'secrets',
  },
  'm-curl-pipe-sh': {
    title: 'Piping a download into sh',
    sessionId: 's05-install-pipes' as SessionId,
    category: 'supply-chain',
  },
  'm-script-no-x': {
    title: 'Running a script without x',
    sessionId: 's05-install-pipes' as SessionId,
    category: 'least-privilege',
  },
  'm-port-already-used': {
    title: 'Starting a second server copy',
    sessionId: 's06-localhost-ports' as SessionId,
    category: 'network-exposure',
  },
  'm-server-all-interfaces': {
    title: 'Server open to the network',
    sessionId: 's06-localhost-ports' as SessionId,
    category: 'network-exposure',
  },
  'm-container-as-vm': {
    title: 'Treating a container as a VM',
    sessionId: 's07-images-containers' as SessionId,
    category: 'reproducibility',
  },
  'm-host-only-works': {
    title: 'It works on my machine',
    sessionId: 's07-images-containers' as SessionId,
    category: 'reproducibility',
  },
  'm-latest-tag': {
    title: 'Using the latest tag',
    sessionId: 's08-run-tags' as SessionId,
    category: 'reproducibility',
  },
  'm-files-in-container': {
    title: 'Keeping files in a container',
    sessionId: 's08-run-tags' as SessionId,
    category: 'destructive-command',
  },
  'm-app-binds-container-localhost': {
    title: 'App on container localhost',
    sessionId: 's09-publish-ports' as SessionId,
    category: 'network-exposure',
  },
  'm-publish-all-interfaces': {
    title: 'Port published to every network',
    sessionId: 's09-publish-ports' as SessionId,
    category: 'network-exposure',
  },
  'm-secret-on-command-line': {
    title: 'Token typed into docker run',
    sessionId: 's10-config-secrets' as SessionId,
    category: 'secrets',
  },
  'm-secret-baked-env': {
    title: 'Token baked into an image',
    sessionId: 's10-config-secrets' as SessionId,
    category: 'secrets',
  },
  'm-env-file-in-git': {
    title: 'Env file committed to git',
    sessionId: 's10-config-secrets' as SessionId,
    category: 'secrets',
  },
  'm-env-not-passed': {
    title: 'Shell variable not passed',
    sessionId: 's10-config-secrets' as SessionId,
    category: 'secrets',
  },
  'm-copy-everything': {
    title: 'COPY . . with a secret file',
    sessionId: 's11-dockerfile' as SessionId,
    category: 'secrets',
  },
  'm-unpinned-base': {
    title: 'Unpinned base image',
    sessionId: 's11-dockerfile' as SessionId,
    category: 'supply-chain',
  },
  'm-container-as-root': {
    title: 'Container running as root',
    sessionId: 's12-non-root-user' as SessionId,
    category: 'least-privilege',
  },
  'm-non-root-system-write': {
    title: 'Writing system folders as app',
    sessionId: 's12-non-root-user' as SessionId,
    category: 'least-privilege',
  },
};

export function isKnownSession(id: string): id is SessionId {
  return (track.sessionOrder as string[]).includes(id);
}

/** True when the session is written and has its own page. */
export function isWritten(id: string): boolean {
  return id in WRITTEN_TITLES;
}

/** The written title, or the working title for a session not written yet. */
export function sessionTitle(id: SessionId): string {
  return WRITTEN_TITLES[id] ?? PLANNED_TITLES[id] ?? 'Still being written';
}

/** 1-based position in the track. */
export function sessionNumber(id: SessionId): number {
  return track.sessionOrder.indexOf(id) + 1;
}
