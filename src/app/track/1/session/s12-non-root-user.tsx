// Session page for s12-non-root-user. One small route file per written session, so this page's lesson text ships only
// with this page (openspec/changes/scale-foundations, D29). catalog.test.ts checks this file exists.
import React from 'react';

import { s12NonRootUser } from '@/content/tracks/track-1/s12-non-root-user';
import SessionPage from '@/ui/SessionPage';

export default function Session() {
  return <SessionPage file={s12NonRootUser} />;
}
