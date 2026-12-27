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
import { s05InstallPipes } from './tracks/track-1/s05-install-pipes';
import { s06LocalhostPorts } from './tracks/track-1/s06-localhost-ports';
import { s07ImagesContainers } from './tracks/track-1/s07-images-containers';
import { s08RunTags } from './tracks/track-1/s08-run-tags';
import { s09PublishPorts } from './tracks/track-1/s09-publish-ports';
import { s10ConfigSecrets } from './tracks/track-1/s10-config-secrets';
import { s11Dockerfile } from './tracks/track-1/s11-dockerfile';
import { s12NonRootUser } from './tracks/track-1/s12-non-root-user';
import { s13Capstone } from './tracks/track-1/s13-capstone';

// Milestone A: sessions 1–4 (D17); milestone B: sessions 5–13.
const track1Sessions: SessionFile[] = [
  s01Terminal,
  s02Files,
  s03UsersPermissions,
  s04EnvHistory,
  s05InstallPipes,
  s06LocalhostPorts,
  s07ImagesContainers,
  s08RunTags,
  s09PublishPorts,
  s10ConfigSecrets,
  s11Dockerfile,
  s12NonRootUser,
  s13Capstone,
];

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
