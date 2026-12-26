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
};

/** Working titles for sessions not written yet, so the home page shows what Track 1 will cover. */
export const PLANNED_TITLES: Record<string, string> = {
  's05-install-pipes': 'Installing tools and pipes',
  's06-localhost-ports': 'Localhost and ports',
  's07-images-containers': 'Images and containers',
  's08-run-tags': 'Running containers and tags',
  's09-publish-ports': 'Publishing ports',
  's10-config-secrets': 'Config and secrets',
  's11-dockerfile': 'Your first Dockerfile',
  's12-non-root-user': 'Running as a non-root user',
  's13-capstone': 'Capstone: put it all together',
};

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
