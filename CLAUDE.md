# RunNimbus — working rules

- **Rule 0:** Never read personal data or secrets (`.env`, keys, tokens, credentials). Ask the owner first.
- **Rule 1:** Everything must be buildable and runnable for $0. Call out any one-time cost before suggesting it.
  Anything put online must be secure by default (static where possible, least privilege, no secrets in the bundle).
- Never install new software/packages/apps or register for any account/service without asking first.
- Propose before doing; don't start work on your own initiative.
- Verify in a real emulator/browser, not just `tsc`/`jest`.

## Product
Learning game for students who know one language's basics and are new to the terminal: learn a concept,
then catch and fix a scripted "AI suggestion" mistake, guided by Cloudy (encouraging, never wrong).
Track 1 = terminal to first container; Kubernetes is the destination of later tracks.
Prototype = static website, ZERO revenue (no ads, donations, sponsors or paid tier), no backend,
no accounts, no telemetry SDK. Android later. Design brief: concepts_brief.md.

## Commands
Node lives in `~/.local/node/bin` (add it to `PATH`). Set `EXPO_NO_TELEMETRY=1` (and `CI=1` for builds).
`npm run lint` · `npm test` · `npm run type-check` · `npm run validate` (course content) ·
`npm run build` (type-check + validate + static export to `dist/` + CSP/inline-script check) ·
`npm run audit-gate` · `npx expo start --web` · `npx wrangler dev` (serves `dist/` with `public/_headers`, no login).
Never run `wrangler deploy`/`versions upload` without the owner: the deploy token is theirs and never shown to Claude.

## Architecture
- `src/app/` routes only (Expo Router, `web.output: "static"`, typed routes off). Tests never go here: use `src/__tests__/`.
- `src/core/` plain TypeScript, no React/RN/Expo/UI/browser storage (enforced by ESLint).
- `src/platform/` the only place for browser APIs (`localStorage`, clipboard, share, full page loads).
- `src/ui/` components; `src/content/` the course (validated by `npm run validate`).
- Design: `openspec/changes/foundations-web-prototype/` (tasks.md is the work list) and
  `docs/architecture/README.md` (keep its maps and decision log current).
