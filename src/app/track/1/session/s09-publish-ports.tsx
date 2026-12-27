// Session page for s09-publish-ports. One small route file per written session, so this page's lesson text ships only
// with this page (openspec/changes/scale-foundations, D29). catalog.test.ts checks this file exists.
import React from 'react';

import { s09PublishPorts } from '@/content/tracks/track-1/s09-publish-ports';
import SessionPage from '@/ui/SessionPage';

export default function Session() {
  return <SessionPage file={s09PublishPorts} />;
}
