// Runs the validator over all real content, so `npm run validate` and `npm run build` fail on content errors.
import { formatError, validate } from '@/core/content/validate';

import { registry } from './index';
import { track1Cases } from './tracks/track-1/cases';

describe('Track 1 content', () => {
  it('passes the content validator', () => {
    const errors = validate({ ...registry, cases: track1Cases }).map(formatError);
    expect(errors).toEqual([]);
  });
});
