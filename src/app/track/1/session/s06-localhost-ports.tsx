// Session page for s06-localhost-ports. One small route file per written session, so this page's lesson text ships only
// with this page (openspec/changes/scale-foundations, D29). catalog.test.ts checks this file exists.
import React from 'react';

import { s06LocalhostPorts } from '@/content/tracks/track-1/s06-localhost-ports';
import SessionPage from '@/ui/SessionPage';

export default function Session() {
  return <SessionPage file={s06LocalhostPorts} />;
}
