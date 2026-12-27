// Session page for s07-images-containers. One small route file per written session, so this page's lesson text ships only
// with this page (openspec/changes/scale-foundations, D29). catalog.test.ts checks this file exists.
import React from 'react';

import { s07ImagesContainers } from '@/content/tracks/track-1/s07-images-containers';
import SessionPage from '@/ui/SessionPage';

export default function Session() {
  return <SessionPage file={s07ImagesContainers} />;
}
