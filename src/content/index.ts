// The full content registry, for the validator and tests only. App pages import ./catalog and their own
// session file instead (eslint.config.js enforces it), so lesson text is not in the shared JavaScript.
// The content registry the validator checks. Test tables (*.cases.ts) are not
// imported here; content.test.ts adds them, so they never reach the site bundle.
import type { Registry, SessionFile } from '@/core/content/types';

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

// Catalog facts are re-exported so tests and the validator have one import.
export {
  CONTENT_VERSION,
  isKnownSession,
  PLANNED_TITLES,
  sessionTitle,
  WRITTEN_TITLES,
} from './catalog';

const byId = new Map(registry.sessions.map(file => [file.session.id as string, file]));

/** The written session with this ID, or undefined if it is in the order list but not written yet. */
export function findSession(id: string): SessionFile | undefined {
  return byId.get(id);
}
