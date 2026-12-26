// Fixed public paths. The two counted pages must not change without updating the counting notes.
export const DONE_PATH = '/done/track-1/';
export const START_PATH = '/start/track-1/';
export const SITE_URL = 'https://runnimbus.dev';
export const ISSUES_URL = 'https://github.com/VaibhavOza1997/RunNimbus/issues';
export const HOST_PRIVACY_URL = 'https://www.cloudflare.com/privacypolicy/';
export const sessionPath = (id: string) => `/track/1/session/${id}`;
/** Fixed share text (task 8.5). It never includes progress, names or identifiers. */
export const SHARE_TEXT = `I finished Track 1 of RunNimbus: terminal to first container. ${SITE_URL}${START_PATH}`;
