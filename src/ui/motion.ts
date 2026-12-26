// Reduced-motion switch shared by every animated component (specs/accessibility "Reduced motion").
// React Native's AccessibilityInfo reads the device setting; react-native-web answers it from the
// browser's prefers-reduced-motion media query, so no browser API is touched here.
//
// One listener for the whole app, shared through useSyncExternalStore: react-native-web keys its
// listeners by function source text, so one listener per component would overwrite each other.
// The value starts as true (still) until the setting is known, so someone who turned motion off never
// sees a first bob.
import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';

let reduceMotion = true;
let known = false;
let started = false;
const listeners = new Set<() => void>();

function set(value: boolean) {
  known = true;
  if (value === reduceMotion) return;
  reduceMotion = value;
  listeners.forEach(listener => listener());
}

function start() {
  if (started) return;
  started = true;
  AccessibilityInfo.addEventListener('reduceMotionChanged', set);
  AccessibilityInfo.isReduceMotionEnabled()
    .then(value => {
      if (!known) set(value);
    })
    .catch(() => {});
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** True when the person asked for reduced motion, or while the setting is not known yet. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => reduceMotion,
    () => true
  );
}

/** Tests only: forget the setting so the next component asks again. */
export function resetReducedMotionForTests() {
  reduceMotion = true;
  known = false;
  started = false;
  listeners.clear();
}
