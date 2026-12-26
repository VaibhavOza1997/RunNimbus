// Progress as an external store read with useSyncExternalStore (task 5.3 storage interface).
// The static HTML is built without storage, so the server snapshot is "not loaded" (null); the
// browser reads storage on first use. A corrupt record is kept under CORRUPT_KEY and replaced.
import { useSyncExternalStore } from 'react';

import type { SessionId } from '@/core/content/types';
import {
  CORRUPT_KEY,
  loadProgress,
  PROGRESS_KEY,
  serialise,
  type Progress,
} from '@/core/progress/progress';
import { webStore, type KeyValueStore } from '@/platform/storage';
import { CONTENT_VERSION, registry } from '@/content';

export interface ProgressSnapshot {
  progress: Progress;
  corrupted: boolean;
}

export interface ProgressStore {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => ProgressSnapshot;
  getServerSnapshot: () => null;
  save: (progress: Progress) => void;
}

export function createProgressStore(
  store: KeyValueStore,
  sessions: readonly SessionId[],
  contentVersion = CONTENT_VERSION
): ProgressStore {
  let snapshot: ProgressSnapshot | null = null;
  const listeners = new Set<() => void>();

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot() {
      if (!snapshot) {
        const result = loadProgress(store.get(PROGRESS_KEY), sessions, contentVersion);
        if (result.corrupted && result.corruptRaw !== undefined) {
          store.set(CORRUPT_KEY, result.corruptRaw);
          store.set(PROGRESS_KEY, serialise(result.progress));
        }
        snapshot = { progress: result.progress, corrupted: result.corrupted };
      }
      return snapshot;
    },
    getServerSnapshot: () => null,
    save(progress) {
      store.set(PROGRESS_KEY, serialise(progress));
      snapshot = { progress, corrupted: snapshot?.corrupted ?? false };
      listeners.forEach(listener => listener());
    },
  };
}

export const progressStore = createProgressStore(webStore, registry.track.sessionOrder);

export interface ProgressHandle {
  /** null in the static HTML, before the browser has read storage. */
  progress: Progress | null;
  corrupted: boolean;
  save: (progress: Progress) => void;
}

export function useProgress(store: ProgressStore = progressStore): ProgressHandle {
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
  return {
    progress: snapshot?.progress ?? null,
    corrupted: snapshot?.corrupted ?? false,
    save: store.save,
  };
}
