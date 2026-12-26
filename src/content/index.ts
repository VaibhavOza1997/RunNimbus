// The content registry the app loads and the validator checks. Test tables (*.cases.ts) are not
// imported here; content.test.ts adds them, so they never reach the site bundle.
import type { Registry, SessionFile, SessionId } from '@/core/content/types';

import { concepts } from './concepts';
import { mistakes } from './mistakes';
import { track1 } from './tracks/track-1';
import { s01Terminal } from './tracks/track-1/s01-terminal';
import { s02Files } from './tracks/track-1/s02-files';
import { s03UsersPermissions } from './tracks/track-1/s03-users-permissions';
import { s04EnvHistory } from './tracks/track-1/s04-env-history';

// Milestone A: sessions 1–4 (D17). Sessions 5–13 come in milestone B.
const track1Sessions: SessionFile[] = [s01Terminal, s02Files, s03UsersPermissions, s04EnvHistory];

export const registry: Registry = {
  track: track1,
  sessions: track1Sessions,
  concepts,
  mistakes,
  cases: {},
};

/** Changes whenever content changes; stored with progress so migrations know what was read. */
export const CONTENT_VERSION = '0.1.0';

const byId = new Map(registry.sessions.map(file => [file.session.id as string, file]));

/** The written session with this ID, or undefined if it is in the order list but not written yet. */
export function findSession(id: string): SessionFile | undefined {
  return byId.get(id);
}

export function isKnownSession(id: string): id is SessionId {
  return (registry.track.sessionOrder as string[]).includes(id);
}

/** Title for the track map: the written title, or a placeholder for sessions not written yet. */
export function sessionTitle(id: SessionId): string {
  return byId.get(id)?.session.title ?? 'Coming soon';
}
