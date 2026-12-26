# Tasks

## 1. Content split
- [x] 1.1 Add `src/content/catalog.ts` (order, titles, written flags, CONTENT_VERSION) and switch pages and components to it.
- [x] 1.2 Add `src/ui/SessionPage.tsx` and one route file per written session; `[id].tsx` serves unwritten sessions only.
- [x] 1.3 Move the home example to `src/content/examples.ts`.
- [x] 1.4 Add `src/__tests__/catalog.test.ts`: catalog equals the registry, every written session has a route, the home example equals session 3.
- [x] 1.5 ESLint: pages and components may not import the registry or session content; session routes may not import the registry.

## 2. Lighter shared bundle
- [x] 2.1 Cloudy uses React Native `Animated`; `useReducedMotion` uses `AccessibilityInfo` and starts as reduced. Verify: no "reanimated" in any bundle.
- [x] 2.2 Rewrite Cloudy's reduced-motion test; remove the Reanimated mock and test global.

## 3. Guards and verification
- [x] 3.1 `postexport.mjs`: shared JS budget, page budget, no lesson text in shared scripts, each written session loads its own chunk. Verified by planting a challenge ID in `__common` (build fails) and removing it (passes).
- [x] 3.2 Lint, tests, build, audit-gate pass.
- [x] 3.3 Browser: home to session 3 by client navigation fetches only `s03-users-permissions.js`; unwritten session page and 404 work; Cloudy bobs.
- [x] 3.4 Fresh-context code review; six findings fixed (design.md "Review resolution").
- [x] 3.5 Owner approved (2026-12-25): removed `react-native-reanimated` and its companion `react-native-worklets` (optional peers of expo-router; nothing imports them). npm still installs them as peer packages because react-native-drawer-layout declares them, but they are not bundled. Checks pass.
