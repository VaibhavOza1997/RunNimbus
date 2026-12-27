// Track 1: Foundations, terminal to first container. Session files are added in tasks 9.3, 9.6 and 9.7.
import { ids, type Track } from '@/core/content/types';

export const track1: Track = {
  id: ids.track('track-1'),
  title: 'Foundations: Terminal to First Container',
  // All 13 sessions exist (milestone B), so the validator's count rules apply.
  status: 'complete',
  sessionOrder: [
    's01-terminal',
    's02-files',
    's03-users-permissions',
    's04-env-history',
    's05-install-pipes',
    's06-localhost-ports',
    's07-images-containers',
    's08-run-tags',
    's09-publish-ports',
    's10-config-secrets',
    's11-dockerfile',
    's12-non-root-user',
    's13-capstone',
  ].map(ids.session),
};
