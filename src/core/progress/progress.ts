// On-device progress record. See specs/learner-progress and tasks.md 5.1.
// No names, IDs, device identifiers or timestamps: only completed session IDs, the badge and versions.
import type { SessionId } from '@/core/content/types';

export const PROGRESS_KEY = 'runnimbus.progress';
export const CORRUPT_KEY = 'runnimbus.progress.corrupt';
export const SCHEMA_VERSION = 2;

export type Stars = 1 | 2 | 3;

export interface Progress {
  schemaVersion: number;
  contentVersion: string;
  completed: SessionId[];
  realRunBadge: boolean;
  /** Best stars per finished session, 1 to 3, earned by accuracy (schema 2). Missing = finished before stars existed. */
  stars: Partial<Record<SessionId, Stars>>;
  /** Mistake IDs caught at least once, for the Mistake Field Guide (schema 2). */
  caught: string[];
  /** Fields written by a newer app version; kept untouched so nothing is lost on downgrade. */
  unknown?: Record<string, unknown>;
}

export interface LoadResult {
  progress: Progress;
  /** True when stored data could not be read; the UI shows a plain message (task 8.2). */
  corrupted: boolean;
  /** Raw text to keep under CORRUPT_KEY, when corrupted. */
  corruptRaw?: string;
}

const KNOWN_FIELDS = [
  'schemaVersion',
  'contentVersion',
  'completed',
  'realRunBadge',
  'stars',
  'caught',
  'unknown',
];
/** Longest ID kept from storage; anything longer is not one of ours. */
const MAX_ID = 64;
const isShortId = (id: unknown): id is string =>
  typeof id === 'string' && id.length > 0 && id.length <= MAX_ID;

export function emptyProgress(contentVersion: string): Progress {
  return {
    schemaVersion: SCHEMA_VERSION,
    contentVersion,
    completed: [],
    realRunBadge: false,
    stars: {},
    caught: [],
  };
}

/**
 * Parse, validate and migrate stored progress. Never throws.
 * `knownSessions` is the current content's session list; completions of other IDs are dropped.
 */
export function loadProgress(
  raw: string | null,
  knownSessions: readonly SessionId[],
  contentVersion: string
): LoadResult {
  if (raw === null) return { progress: emptyProgress(contentVersion), corrupted: false };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { progress: emptyProgress(contentVersion), corrupted: true, corruptRaw: raw };
  }
  const parsed = fromUnknown(data, knownSessions, contentVersion);
  if (!parsed) return { progress: emptyProgress(contentVersion), corrupted: true, corruptRaw: raw };
  return { progress: parsed, corrupted: false };
}

/** Validate any value as progress; shared by storage loading and the import code. */
export function fromUnknown(
  data: unknown,
  knownSessions: readonly SessionId[],
  contentVersion: string
): Progress | null {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return null;
  const record = data as Record<string, unknown>;
  if (
    typeof record.schemaVersion !== 'number' ||
    !Number.isInteger(record.schemaVersion) ||
    record.schemaVersion < 1
  )
    return null;
  if (!Array.isArray(record.completed) || !record.completed.every(id => typeof id === 'string'))
    return null;
  if (record.realRunBadge !== undefined && typeof record.realRunBadge !== 'boolean') return null;

  const known = new Set<string>(knownSessions);
  const completed = [...new Set(record.completed as string[])].filter(id =>
    known.has(id)
  ) as SessionId[];

  // Keep fields this version does not understand (written by a newer version), merged with any kept earlier.
  const extra: Record<string, unknown> = {
    ...(isPlainObject(record.unknown) ? record.unknown : {}),
  };
  for (const [key, value] of Object.entries(record)) {
    if (!KNOWN_FIELDS.includes(key)) extra[key] = value;
  }

  return {
    // A newer schema version is kept as is, so an older app never downgrades the record.
    schemaVersion: Math.max(record.schemaVersion, SCHEMA_VERSION),
    contentVersion,
    completed,
    realRunBadge: record.realRunBadge === true,
    // Schema 1 records have neither field. Entries for sessions or mistakes this version does not know are
    // kept (a newer version may have written them); only malformed entries are dropped.
    stars: readStars(record.stars),
    caught: Array.isArray(record.caught) ? [...new Set(record.caught.filter(isShortId))] : [],
    ...(Object.keys(extra).length ? { unknown: extra } : {}),
  };
}

function readStars(value: unknown): Partial<Record<SessionId, Stars>> {
  if (!isPlainObject(value)) return {};
  const stars: Partial<Record<SessionId, Stars>> = {};
  for (const [id, count] of Object.entries(value)) {
    if (isShortId(id) && (count === 1 || count === 2 || count === 3))
      stars[id as SessionId] = count;
  }
  return stars;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Serialise for storage: unknown fields go back to the top level where the newer app expects them. */
export function serialise(progress: Progress): string {
  const { unknown, ...known } = progress;
  return JSON.stringify({ ...(unknown ?? {}), ...known });
}

export function completeSession(progress: Progress, id: SessionId): Progress {
  return progress.completed.includes(id)
    ? progress
    : { ...progress, completed: [...progress.completed, id] };
}

export function isTrackComplete(progress: Progress, sessionOrder: readonly SessionId[]): boolean {
  return sessionOrder.length > 0 && sessionOrder.every(id => progress.completed.includes(id));
}

export function setRealRunBadge(progress: Progress, value: boolean): Progress {
  return { ...progress, realRunBadge: value };
}

/**
 * A finished session: marks it complete, keeps the best stars so far and adds the mistakes caught.
 * Replaying never lowers stars.
 */
export function recordSession(
  progress: Progress,
  id: SessionId,
  stars: Stars,
  caught: readonly string[]
): Progress {
  const done = completeSession(progress, id);
  const best = Math.max(done.stars[id] ?? 0, stars) as Stars;
  return {
    ...done,
    stars: { ...done.stars, [id]: best },
    caught: [...new Set([...done.caught, ...caught])],
  };
}
