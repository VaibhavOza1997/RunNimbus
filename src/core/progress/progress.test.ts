import { ids } from '@/core/content/types';

import {
  CORRUPT_KEY,
  completeSession,
  emptyProgress,
  isTrackComplete,
  recordSession,
  loadProgress,
  PROGRESS_KEY,
  serialise,
} from './progress';

const s = (n: number) => ids.session(`s0${n}`);
const v1 = [1, 2, 3, 4, 5].map(s);

describe('progress', () => {
  it('starts empty on first visit', () => {
    expect(loadProgress(null, v1, 'c1')).toEqual({
      progress: emptyProgress('c1'),
      corrupted: false,
    });
  });

  it('round-trips through storage text', () => {
    const p = completeSession(completeSession(emptyProgress('c1'), s(1)), s(2));
    expect(loadProgress(serialise(p), v1, 'c1').progress.completed).toEqual([s(1), s(2)]);
  });

  it('starts fresh on corrupted data, keeps the raw text and flags it', () => {
    for (const raw of [
      '{not json',
      '"text"',
      '[1,2]',
      '{"schemaVersion":"x","completed":[]}',
      '{"schemaVersion":1,"completed":[3]}',
    ]) {
      const result = loadProgress(raw, v1, 'c1');
      expect(result.corrupted).toBe(true);
      expect(result.corruptRaw).toBe(raw);
      expect(result.progress.completed).toEqual([]);
    }
  });

  it('keeps completed sessions when content adds a session', () => {
    const old = { ...emptyProgress('c1'), completed: v1 };
    const v2 = [s(1), s(2), ids.session('s02b-new'), s(3), s(4), s(5)];
    const loaded = loadProgress(serialise(old), v2, 'c2').progress;
    expect(loaded.completed).toEqual(v1);
    expect(loaded.contentVersion).toBe('c2');
  });

  it('ignores completions of sessions that no longer exist', () => {
    const old = { ...emptyProgress('c1'), completed: [s(1), ids.session('removed')] };
    expect(loadProgress(serialise(old), v1, 'c2').progress.completed).toEqual([s(1)]);
  });

  it('keeps fields from a newer version untouched when an older app reads them', () => {
    const newer = JSON.stringify({
      schemaVersion: 3,
      contentVersion: 'c9',
      completed: ['s01'],
      realRunBadge: true,
      streakFreeze: { a: 1 },
    });
    const loaded = loadProgress(newer, v1, 'c1').progress;
    expect(loaded.completed).toEqual([s(1)]);
    expect(loaded.schemaVersion).toBe(3);
    expect(loaded.unknown).toEqual({ streakFreeze: { a: 1 } });
    expect(JSON.parse(serialise(loaded))).toMatchObject({
      streakFreeze: { a: 1 },
      schemaVersion: 3,
    });
  });

  it('stores no timestamps or identifiers', () => {
    expect(Object.keys(JSON.parse(serialise(emptyProgress('c1')))).sort()).toEqual([
      'caught',
      'completed',
      'contentVersion',
      'realRunBadge',
      'schemaVersion',
      'stars',
    ]);
  });

  it('moves schema 1 records to schema 2 without losing finished sessions', () => {
    const old = JSON.stringify({
      schemaVersion: 1,
      contentVersion: 'c0',
      completed: [s(1)],
      realRunBadge: false,
    });
    const { progress, corrupted } = loadProgress(old, v1, 'c1');
    expect(corrupted).toBe(false);
    expect(progress).toMatchObject({ schemaVersion: 2, completed: [s(1)], stars: {}, caught: [] });
  });

  it('drops malformed star and mistake entries, keeps ones a newer version may know', () => {
    const raw = JSON.stringify({
      schemaVersion: 2,
      contentVersion: 'c1',
      completed: [s(1)],
      stars: { [s(1)]: 3, [s(2)]: 7, 'k8s-01-pods': 2, ['x'.repeat(65)]: 1 },
      caught: ['m-chmod-777', 'm-chmod-777', 42, '', 'k8s-mistake', 'y'.repeat(65)],
    });
    const { progress } = loadProgress(raw, v1, 'c1');
    expect(progress.stars).toEqual({ [s(1)]: 3, 'k8s-01-pods': 2 });
    expect(progress.caught).toEqual(['m-chmod-777', 'k8s-mistake']);
    // An older app saving this record writes the newer entries back.
    expect(JSON.parse(serialise(progress)).stars['k8s-01-pods']).toBe(2);
  });

  it('records a session: best stars win and caught mistakes add up', () => {
    let p = recordSession(emptyProgress('c1'), s(1), 3, ['m-a']);
    p = recordSession(p, s(1), 1, ['m-b', 'm-a']);
    expect(p.completed).toEqual([s(1)]);
    expect(p.stars[s(1)]).toBe(3);
    expect(p.caught).toEqual(['m-a', 'm-b']);
  });

  it('knows when a track is complete, in any order', () => {
    const p = { ...emptyProgress('c1'), completed: [s(3), s(1), s(2)] };
    expect(isTrackComplete(p, [s(1), s(2), s(3)])).toBe(true);
    expect(isTrackComplete(p, v1)).toBe(false);
  });

  it('uses fixed keys with no user ID', () => {
    expect(PROGRESS_KEY).toBe('runnimbus.progress');
    expect(CORRUPT_KEY).toBe('runnimbus.progress.corrupt');
  });
});
