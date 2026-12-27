// Session page for s11-dockerfile. One small route file per written session, so this page's lesson text ships only
// with this page (openspec/changes/scale-foundations, D29). catalog.test.ts checks this file exists.
import React from 'react';

import { s11Dockerfile } from '@/content/tracks/track-1/s11-dockerfile';
import SessionPage from '@/ui/SessionPage';

export default function Session() {
  return <SessionPage file={s11Dockerfile} />;
}
