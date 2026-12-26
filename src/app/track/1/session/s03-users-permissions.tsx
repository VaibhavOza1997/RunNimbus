// Session page for s03-users-permissions. One small route file per written session, so this page's lesson text ships only
// with this page (openspec/changes/scale-foundations, D29). catalog.test.ts checks this file exists.
import React from 'react';

import { s03UsersPermissions } from '@/content/tracks/track-1/s03-users-permissions';
import SessionPage from '@/ui/SessionPage';

export default function Session() {
  return <SessionPage file={s03UsersPermissions} />;
}
