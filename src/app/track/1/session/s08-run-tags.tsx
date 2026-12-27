// Session page for s08-run-tags. One small route file per written session, so this page's lesson text ships only
// with this page (openspec/changes/scale-foundations, D29). catalog.test.ts checks this file exists.
import React from 'react';

import { s08RunTags } from '@/content/tracks/track-1/s08-run-tags';
import SessionPage from '@/ui/SessionPage';

export default function Session() {
  return <SessionPage file={s08RunTags} />;
}
