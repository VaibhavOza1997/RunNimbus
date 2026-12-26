# Proposal

## Why

Students who know the basics of one programming language now use AI tools that write commands, Dockerfiles and config for them, and those tools make mistakes. RunNimbus teaches the fundamentals needed to catch and fix those mistakes, starting with the terminal and containers. The existing scaffold (tagged `legacy-scaffold-v0`) was built around an energy paywall, a paid tier, accounts and GCP-level content, and its answer checker strips quotes and other characters, so correct answers that need them (for example `DB_PASSWORD="P@ssw0rd!"`) can never pass. This change rebuilds the app from a fresh Expo project as a static, zero-revenue website prototype to test the core learning loop with real students before adding Android or anything else.

## What Changes

- **BREAKING**: Replace the legacy scaffold with a fresh Expo project. The old code stays reachable through the git tag `legacy-scaffold-v0`. Only the Cloudy artwork, the theme, the terminal visuals and the Prettier configuration are carried over; lint, test and TypeScript configuration come from the fresh template.
- Remove the energy ("signals") system, the Pro tier and pricing, purchase and ad stubs, auth, social feed, leaderboard, API client, Supabase/RevenueCat stubs, SecureStore, and the GCP saga.
- Add Track 1, "Foundations: Terminal to First Container": 13 sessions of 5 to 10 minutes covering the terminal, files, users/root/permissions, environment variables and shell history, installing software and pipes, just-enough networking (localhost, ports, 127.0.0.1 vs 0.0.0.0), images vs containers, running containers and tags, publishing ports, config and secrets, a minimal Dockerfile, running as non-root with a `USER` line, and a capstone. Sessions 1 to 4 are tested with 2 or 3 students before sessions 5 to 13 are written (design.md D17).
- Add the core loop for every session: teach the concept, do it correctly, see what goes wrong, then judge a scripted "AI suggestion" (some are correct, most contain one realistic mistake already taught) and fix it.
- Add a scripted practice terminal that matches input against expected answers and never executes anything.
- Add an answer matcher that compares commands by their parts (quote-aware tokens, flag order and short/long flags normalised, smart quotes and dashes normalised) with near-miss hints; "catch" steps are tap-to-select.
- Add Cloudy as an encouraging guide with no guilt mechanics who never makes the mistakes; mistakes appear only in a separate, non-copyable AI suggestion panel.
- Add on-device progress with schema versioning, safe migration, reset, and an export/import progress code. No accounts.
- Add a static completion page (`/done/track-1/`, reached with a full page load) and a share card that links to a static share landing page (`/start/track-1/`). Visits to those two pages are counted from Cloudflare's own request data, with a cookieless-script fallback on those pages only if needed; nothing is counted inside the learning app (see design.md D12).
- Add an optional real-run finale with safe copyable commands (pinned tags, non-root, `127.0.0.1` ports, clean-up commands) and links to official Docker install docs.
- Ship as a static website on Cloudflare (Workers static assets) at `runnimbus.dev` with a strict Content Security Policy (the one standing exception is inline styles, design.md D16) and security headers, no backend, no write endpoints, no telemetry SDK, and no third-party scripts.
- Add a static plain-English privacy page stating what is and is not collected.
- No monetization of any kind in the prototype: no ads, donations, sponsor slots, paid tier or purchases. Declared audience 13+.

## Capabilities

### New Capabilities
- `learning-content`: The structure and rules of course content: tracks, sessions, concepts, the mistake catalogue, AI suggestions, prerequisites, stable IDs, and build-time validation that nothing is tested before it is taught.
- `ai-suggestion-review`: The core challenge in which the student judges a scripted AI suggestion (accept, or name the risk) and fixes it, including correct suggestions and the rule that the suggestion panel is non-copyable and clearly marked as possibly wrong.
- `answer-matching`: How student input is judged: quote-aware tokenising, normalisation, unordered flags for the commands in a small flag table, a 500-character limit, multiple accepted answers, near-miss hints, tap-to-select choices, and no character stripping.
- `practice-terminal`: The scripted terminal simulation: canned output for expected commands, friendly replies for help, empty and unknown input, a visible "nothing runs" note, and a guarantee that input is never executed or rendered as markup.
- `guide-character`: Cloudy's role and behaviour: encouraging and specific feedback, no guilt or streak penalties and no tracking of time away, never the source of mistakes, mood driven by challenge events, adaptive help after repeated misses.
- `learner-progress`: On-device progress: a fixed storage key with no user ID, schema and content versions, validation on read, migration, reset, export/import code, and plain-language notice that progress is per device.
- `track-completion`: Finishing a track: the completion definition (all simulated sessions), the static completion page reached with a full page load, the share card and the separate share landing page, the optional real-run badge and its safe command set, and directional cookieless counting of those two pages.
- `site-security`: Security guarantees of the static site: no backend or write endpoints, strict CSP and headers, no third-party scripts, no query-string reflection, dependency policy (zero critical/high findings in shipped dependencies, recorded exceptions for build-only tooling, every new dependency approved), a static not-found page for unknown paths, and account protections for hosting.
- `accessibility`: WCAG 2.2 AA target: font scaling, reduced motion, no colour-only feedback, screen-reader labels, and minimum touch-target sizes, on phone-width browsers.

### Modified Capabilities
<!-- None: there are no existing specs under openspec/specs/. -->

## Impact

- **Code**: `src/` is rebuilt from a fresh Expo project; most legacy files are deleted (recoverable from `legacy-scaffold-v0`). `App.tsx`, `app.json`, `package.json` and `package-lock.json` are regenerated.
- **Dependencies**: The dependency list shrinks; `expo-device`, `expo-application`, `@react-navigation/stack`, `expo-dev-client`, `expo-secure-store` and `@react-native-async-storage/async-storage` go away. Creating the fresh project and adding any package requires the owner's approval first; every package beyond the template is listed in one approval task (tasks.md 1.4).
- **Docs**: `README.md` and `CLAUDE.md` are rewritten around the static, zero-revenue prototype.
- **Hosting**: Cloudflare Workers static assets on `runnimbus.dev`; deploys use a site-scoped API token created by the owner; deploying needs the Wrangler CLI (owner approval required).
- **Tooling**: OpenSpec 1.17.0 (https://github.com/Fission-AI/OpenSpec, installed outside the repo) manages this change.
- **Cost**: Building stays $0. The only recurring cost is the `runnimbus.dev` domain renewal.
- **Out of scope for this change**: the Android store release, any monetization, Kubernetes or cloud tracks, accounts, leaderboards and live AI.
