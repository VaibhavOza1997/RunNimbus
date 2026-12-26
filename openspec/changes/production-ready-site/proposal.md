# Proposal

## Why

The site works, but it does not yet explain itself. `runnimbus.dev/` opens straight onto a bare list of
sessions with no headline, no description of who it is for, and nothing that says how it differs from just
asking an AI assistant. The mentor's feedback (relayed by the owner) is that the site must sell the product
to the right people and make that difference clear. The look is the stock iPhone dark palette carried over
from the legacy scaffold (pure black, system blue, neon green terminal text), which reads as a generic
generated page. There are no page titles or descriptions in the exported HTML, so a shared link shows no
preview text. This change makes the site look and read like finished software without adding any
dependency, backend or tracking.

## What Changes

- Home page `/` (owner decision 2026-12-25: one page, URLs kept): a header with the wordmark and links; a
  hero (headline, one sentence, "Start session 1"); a live example of the "Check the suggestion" step built
  from the real `AiSuggestionPanel` and session 1 content; "How a session works" (the four real parts);
  "Why not just ask an AI?" with a short comparison; the existing Track 1 session list, restyled, with an
  honest status line ("4 of 13 sessions are ready"); a short FAQ; a footer. Returning learners see a
  "Continue" bar at the top. Copy comes from the private copy deck (written with the copywriting skill from
  the positioning canvas); no numbers, testimonials or AI brand names.
- New visual system (owner decision 2026-12-25: light "sky and ink"): warm off-white page, deep ink text,
  one sky-blue brand colour taken from Cloudy, code and terminal blocks kept dark with soft green text, the
  practice AI panel kept dark and dashed so it stays unlike Cloudy. System fonts only. Applied through
  `src/ui/theme.ts` and the components that hard-code colours, so every screen changes together.
- Shared page chrome on every screen: header (wordmark + "Sessions" + "Privacy"), footer (Privacy, source
  code, report a problem), consistent width and spacing, back link in sessions.
- Page titles and descriptions on every route, plus Open Graph tags on the home and share pages, using
  `expo-router/head` (already a dependency).
- Student test: Part A past-behaviour questions asked before testers see the site, and a decision rule
  fixed in advance (written with the mom-test skill). Awaiting the owner's review with task 13.5.

## Capabilities

### New Capabilities
- `site-presentation`: What the home page must contain and must not claim, the visual system's contrast
  and colour rules, shared page chrome, and page metadata.

### Modified Capabilities
<!-- None. accessibility, ai-suggestion-review and guide-character requirements stay as written; this
change must keep passing them. -->

## Impact

- Code: `src/ui/theme.ts`, `src/ui/*` components with hard-coded colours, `src/app/_layout.tsx`,
  `src/app/index.tsx`, a new `src/ui/SiteHeader.tsx`, `src/ui/Head` usage per route, `src/ui/Cloudy.tsx`
  (backdrop so the white cloud shows on a light page).
- Tests: screen tests updated for new text; new tests for the Continue bar, status line and head tags.
- Docs: `docs/architecture/README.md` decision log (D25 to D28), `docs/student-test.md`.
- No new packages, no new network requests, no change to `public/_headers` unless the export adds an
  inline script (checked by `postexport.mjs`).
- Not deployed by this change: deploying stays with the owner.
