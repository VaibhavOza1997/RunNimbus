// Session page for s04-env-history. One small route file per written session, so this page's lesson text ships only
// with this page (openspec/changes/scale-foundations, D29). catalog.test.ts checks this file exists.
import React from 'react';

import { s04EnvHistory } from '@/content/tracks/track-1/s04-env-history';
import SessionPage from '@/ui/SessionPage';

export default function Session() {
  return <SessionPage file={s04EnvHistory} />;
}
