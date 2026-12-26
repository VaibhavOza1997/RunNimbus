# Design

## Measurements (2026-12-25, gzip -9)

| | Before | After |
|---|---|---|
| Shared JavaScript (loaded by every page) | 485 KB | 346 KB |
| `__common` chunk | 185 KB (all lesson text + Reanimated) | 42 KB (no lesson text) |
| `entry` chunk (React, React Native Web, router) | 301 KB | 301 KB |
| One session's own chunk | (in `__common`) | 1.7 to 2.2 KB |
| Lesson text loaded by the home page | all sessions | none (only the small home example) |

Projection after this change: each new session adds about 2 KB gzipped to its own page only, and a few
dozen bytes to the shared catalog. 1,000 sessions would add roughly 40 KB to the shared JavaScript (the
catalog), not 1.5 MB.

## Decisions

**D29. One route file per written session, a small shared catalog.** Async routes (on by default for web
in SDK 58) split code per route file, and the static export links each page's chunks into its HTML. A
single `[id]` route would put every session in one chunk, so each written session gets a three-line route
file; `[id]` now serves only unwritten sessions. The catalog duplicates titles; tests compare it with the
registry.
- Rejected: `import()` per session inside `[id]`. Static rendering would need Suspense data loading; more
  moving parts for the same result.
- Rejected: lesson JSON fetched at runtime. Breaks the "content is in the static HTML" property and needs a
  loading state.
- Rejected for now: generating the route files in the build. Worth it at about 30 sessions (phase 4).

**D30. Size budgets checked on the exported files.** `postexport.mjs` measures the scripts every page loads
(gzip -9) against 360 KB, every HTML page against 80 KB, and fails if a challenge ID (`ch-sNN-`, which
appears only in lesson content) is in a shared script. The planned target is 250 KB of shared JavaScript;
most of what is left is the framework entry chunk, which this change does not touch.

**Reduced motion starts on.** `useReducedMotion` returns true until the setting is known, so someone who
turned motion off never sees a first bob.

## Risks

- Forgetting a route file for a new session: caught by `catalog.test.ts` and by the post-export check.
- Expo changing its chunking: the post-export check fails the build instead of shipping a regression.
- The entry chunk (301 KB) remains the largest cost; reducing it means changing framework pieces and is
  out of scope.

## Review resolution

A fresh-context code review found no build or progress bugs, and six defects, all fixed:
1. The ESLint rule could be bypassed with relative imports (`../content`): now regex patterns cover alias
   and relative paths; a test checks each session route imports only its own session file.
2. The reduced-motion test passed even if Cloudy ignored the setting: rewritten; verified it fails when the
   check is removed.
3. react-native-web keys `AccessibilityInfo` listeners by function source, so several Cloudys overwrote
   each other's listener: `useReducedMotion` now keeps one app-wide listener behind `useSyncExternalStore`.
4. A written session opened by its `.html` name showed "still being written": `[id]` now redirects it.
5. The post-export "own chunk" check could skip a written session silently: written sessions now come from
   the route files, and a missing page or own chunk fails the build (verified by removing a page).
6. "Shared" scripts are now computed over real pages only (not the 404 pages), and the page budget counts
   bytes.
