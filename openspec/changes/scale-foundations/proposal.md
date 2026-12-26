# Proposal

## Why

Phase 0 of `docs/plans/game-and-scale.md` (owner-approved 2026-12-25). The course is meant to grow from 4
written sessions to about 100, and maybe 1,000. Measured before this change, every page downloaded the
whole course: all lesson text shipped inside the shared `__common` JavaScript chunk, and the shared
JavaScript was 485 KB gzipped. About 143 KB of that was the Reanimated animation library, used only to make
Cloudy bob. At 1,000 sessions, every visitor would have downloaded about 1.5 MB of lessons they were not
reading. Hosting is not the limit (1,000 sessions use about 6% of the 20,000-file free-plan limit); the
download is.

## What Changes

- **Per-session content.** Each written session gets its own small route file that imports only its own
  content file. With Expo SDK 58 async routes, that content ships only with that page.
- **A small catalog** (`src/content/catalog.ts`) holds order, titles and which sessions are written. Pages
  and components use it instead of the full registry, which stays for the validator and tests.
- **The home example** moves to `src/content/examples.ts`, checked against session 3 by a test.
- **Cloudy animates with React Native's built-in `Animated`**; Reanimated is no longer bundled.
- **Guards:** ESLint stops pages importing the full registry or another session's content; the
  post-export script fails the build if lesson text reaches the shared JavaScript, if a written session
  page does not load its own chunk, or if a size budget is exceeded.

## Impact

- Code: `src/content/catalog.ts`, `src/content/examples.ts`, `src/ui/SessionPage.tsx`,
  `src/app/track/1/session/s0*.tsx`, `[id].tsx` (unwritten sessions only), pages switched to the catalog,
  `src/ui/Cloudy.tsx`, `src/ui/motion.ts`, `eslint.config.js`, `scripts/postexport.mjs`.
- Tests: `src/__tests__/catalog.test.ts`; Cloudy's reduced-motion test rewritten.
- Adding a session now needs: its content file, a registry entry, a catalog title and a route file. Tests
  fail if any is missing. A generator for these comes in phase 4.
- No change to URLs, stored progress or progress codes.
- `react-native-reanimated` and `react-native-worklets` removed from package.json (owner-approved).
