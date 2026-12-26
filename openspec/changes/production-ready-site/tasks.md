# Tasks

No task installs anything, reads secrets or deploys. Deploying stays with the owner.

## 1. Visual system

- [x] 1.1 Replace `src/ui/theme.ts` colours and type scale with the D25 tokens; keep token names that other files use where the meaning is the same. Verify: `npm run type-check`.
- [x] 1.2 Add `src/__tests__/contrast.test.ts` computing WCAG ratios for every text/background pair in the design table. Verify: the test passes.
- [x] 1.3 Replace hard-coded colours in `src/ui/*` (AiSuggestionPanel, Screen, RichText, Button, CorrectedVersion, TypedAnswer, PracticeTerminal, Cloudy) with tokens; give Cloudy a skySoft backdrop. Verify: `grep -rn "#[0-9A-Fa-f]\{6\}" src/ui src/app` lists only `theme.ts` and Cloudy artwork.

## 2. Page chrome and metadata

- [x] 2.1 Add `SiteHeader` (wordmark linking to `/`, "Sessions", "Privacy") and a footer (Privacy, source code, report a problem) in `Screen.tsx`, inside the scroll view. Verify: screen test finds both on every route.
- [x] 2.2 Add title and description to every route as React 19 title/meta elements (D27); Open Graph on `/` and `/start/track-1/`. Verify: `dist/index.html` contains them after `npm run build`; `postexport.mjs` still passes.

## 3. Home page

- [x] 3.1 Build the hero, the live suggestion panel, "How a session works", "Why not just ask an AI?", status line, FAQ, from `.agents/home-copy.md`. Verify: screen tests for each heading and the status line.
- [x] 3.2 Continue bar for returning learners and the all-finished message; keep the corrupt-progress notice. Verify: tests with stored progress.

## 4. Verification

- [x] 4.1 `npm run lint`, `npm test`, `npm run build`, `npm run audit-gate` pass.
- [x] 4.2 Browser pass on every route at 360 px and 1280 px via `npx wrangler dev`, keyboard focus visible, reduced motion respected, no horizontal scroll. Verify: screenshots reviewed.
- [ ] 4.3 Goldfish review of the built home page (fresh-context reviewers), findings resolved.
- [x] 4.4 Update `docs/architecture/README.md` decision log with D25 to D28.
- [x] 4.5 Brand assets: Cloudy app icon, favicon and a 1200x630 link preview image (`public/og-image.png`), drawn from the same shapes as `src/ui/Cloudy.tsx`; sources in `assets/brand/`.
- [ ] 4.6 Owner review of `docs/student-test.md` (foundations task 13.5) before any tester session.
