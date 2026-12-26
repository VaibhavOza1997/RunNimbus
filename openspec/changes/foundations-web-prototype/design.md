# Design

## Context

See `proposal.md` (Why) for motivation and the `specs/` folder for required behaviour. This document covers how the prototype is built.

Terms used throughout:
- **Session:** one 5 to 10 minute unit of Track 1 (teach, practice, consequence, AI suggestion). The specs never say "lesson".
- **Slice 0:** this change, the static web prototype. **Slice 1:** a later change that adds the Android app.
- **Owner:** the project's maintainer, who approves installs, account changes and publishing. **The assistant:** the AI coding assistant that drafted this change.
- **Counted pages:** the completion page `/done/track-1/` and the share landing page `/start/track-1/`, the only two pages whose visits are counted (D12).

Current state:
- The repository holds a legacy Expo SDK 54 scaffold (tag `legacy-scaffold-v0`): about 3,300 lines of TypeScript. Its business model (energy system, Pro tier, accounts) and data model (numeric step positions, GCP content) don't fit this change, and its answer checker strips characters that correct answers need. `npm audit` reports 37 known vulnerabilities in its dependency tree.
- The owner has a Cloudflare account with two-factor login and has bought `runnimbus.dev` (auto-renew, transfer lock and WHOIS privacy on; DNSSEC not yet enabled).
- A local Android emulator and Node.js 22 are set up for development. Android is not a release target in this change.

Constraints that shape every decision below:
- **$0 to build and run**, apart from the domain renewal the owner already approved.
- **No new package, tool or account without the owner's approval.** Each one adds supply-chain risk.
- **No personal data collected, and no secrets in the repository or the bundle.**
- **No server code and no write endpoints.** The site is static files only.
- **The repository is public**, so nothing personal goes into committed files.

## Goals / Non-Goals

**Goals:**
- A static web build that a student can open on a phone browser and use to finish all 13 Track 1 sessions, loading only files from the site's own origin.
- Delivered in two milestones: sessions 1 to 4 go to 2 or 3 testers on a preview URL first, and sessions 5 to 13 are written after their feedback (tasks group 9).
- Pure, unit-tested logic (content validation, answer matching, practice terminal state, progress migration) kept separate from screens, so most behaviour is testable without a browser.
- A fresh, small dependency tree with zero critical or high runtime audit findings.
- Content written as data, so later tracks add files rather than code paths.

**Non-Goals:**
- A general-purpose shell emulator or any real command execution.
- Server-side rendering per request, an API, a database, or any cloud function.
- A generic multi-track engine beyond what Track 1 needs. The schema stays ready for Track 2, but no machinery is built for it.
- Native Android builds and store packaging.
- Analytics code inside the learning app. Counting is limited to the two counted pages (see Decision 12).
- Offline use. Sessions keep working if the network drops after a page has loaded, but there is no service worker and no offline promise.
- Locking sessions behind prerequisites. Students may open any session; prerequisites only drive the teach-before-test check.

## Architecture

### Components

```
src/app/                  Expo Router routes (SDK 58 keeps routes under src/; folder routes export as <path>/index.html)
  index                   Track map (the app's home screen; not counted)
  start/track-1/index     Share landing page: what Track 1 is, "Start session 1" (counted)
  track/1/session/[id]    Session player (statically generated for every known session ID)
  done/track-1/index      Static completion page with the share card (counted)
  +not-found              Static not-found page linking to the track map (copied to 404.html after export)
  settings/index          Progress notice, export/import code, reset
  privacy/index           Static plain-English privacy page (linked from every screen)
src/content/              Track 1 data as typed TypeScript files
  concepts, mistakes      Shared libraries reused across tracks
  flags                   Flag table for the docker subcommands Track 1 accepts (data the matcher reads)
  tracks/track-1          Session order list and session definitions
  tracks/track-1/*.cases  Matcher test tables (imported only by tests, never by the app)
src/core/                 Pure logic, no UI imports, fully unit-tested
  content/                Schema types and the validator (teach-before-test, IDs, safe commands)
  matcher/                Tokenizer, normaliser and rule matcher with near-miss hints
  terminal/               Per-session terminal state machine and canned output lookup
  progress/               Progress record, read-validation, migrations, export/import code
src/ui/                   Presentational components
  Cloudy, AiSuggestionPanel, PracticeTerminal, ChoiceList, TokenChips, SymbolRow
src/platform/storage      Storage interface; web implementation uses localStorage
public/_headers           Security headers served by the host
scripts/postexport.mjs    After export: 404.html, remove _sitemap and placeholder pages, inline-script check
scripts/audit-gate.mjs    Fails on critical/high audit findings without an approved exception
```

**Rule:** `src/core/` never imports from `src/ui/`, `src/app/` or any platform module. (`@/` means `src/`.) Screens call core functions and render the results. This keeps the parts that need the most testing free of UI and browser dependencies.

### Data and control flow

1. **Build time:** `npm run build` runs type-check and the content validator first, then the export, so a deploy can't skip validation. Any failure stops the build. Expo's static web export then produces one HTML page per route plus the JavaScript bundle. All course content is compiled into the bundle.
2. **First load:** the browser loads the page for the requested URL, then the bundle. The app only ever requests files from its own origin. Moving between the track map, sessions and settings happens inside the app.
3. **A session:** the session player walks the parts in order: teach, practice, consequence, AI suggestion. Typed input goes to the matcher (`match(input, challenge) → pass | nearMiss(hint) | fail`). Terminal input goes to the terminal state machine, which uses the matcher to recognise expected commands and returns canned output. Tapped choices are compared by ID.
4. **Progress:** when a session finishes, the core progress module returns a new progress record, and the storage interface saves it. On app start, the stored record is read, validated, and migrated if needed (see `learner-progress` spec).
5. **Completion:** when a session finishes and every session in the track is now finished, the app sends the browser to `/done/track-1/` with a full page load (`window.location.assign`), so the host sees one request per completion. Links out of the two counted pages are also full page loads. The share action uses the browser's share sheet, or copies the fixed link `https://runnimbus.dev/start/track-1/` if sharing isn't available. Nothing in the app links to `/start/track-1/`, so its visits come from shared links (and bots).

### Content schema (illustrative, not final code)

```
Track     { id, title, status: partial | complete, sessionOrder: SessionId[] }
Registry  { track, sessions: { file, session }[], challenges, concepts, mistakes, cases: { [ChallengeId]: Cases } }  (src/content/index.ts)
Session   { id, title, prerequisites: SessionId[], conceptIds: ConceptId[],
            parts: { teach: Block[], practice: TerminalScriptId, consequence: Block[] },
            challengeIds: ChallengeId[] }
Block     = { kind: text, text } | { kind: code, lines: string[], copyable: boolean }
Concept   { id, title, summary }
Mistake   { id, category: least-privilege | supply-chain | secrets | network-exposure | reproducibility | destructive-command,
            conceptId, explanation, sourceNote }
Challenge { id, sessionId, kind: works-but-risky | broken | correct,
            testsConceptIds: ConceptId[],
            aiSuggestion: { lines: string[], mistakeId?: MistakeId },
            riskChoices?: Choice[],              Choice = { id, text, isRight }
            fix: TapFix | TypedFix,              TapFix = { faultyLine, options: Choice[] }
                                                 TypedFix = { accepted: string[], nearMisses: { input, hint }[] }
            corrected: { lines: string[], copyable: true },
            cloudy: { onCorrect: string, onWrong: string, onAccept?: string } }
TerminalScript { id, sessionId, start: { cwd, files: string[] }?, commands: { pattern, output, effect? }[] }
RealRunStep    { title, command, copyable: true }      (session 13 only)
```

The compiler enforces the shape: required fields, ID types, and the rule that only `aiSuggestion` can hold a `mistakeId` (Cloudy lines are plain strings with no mistake field). The validator enforces what types can't express:
- unique IDs and known references;
- an acyclic prerequisite graph;
- **teach before test:** every ID in a challenge's `testsConceptIds`, and the concept of its mistake, appears in `conceptIds` of the same session or of a session reachable through `prerequisites`;
- only when the track's `status` is `complete` (milestone A ships `partial` to testers): every ID in the order list has a session and at least two challenges are `correct`;
- **safe copyable commands:** every `copyable` code block, `corrected` version and `RealRunStep` passes a deny list: no `sudo`, `--privileged`, `-u 0`/`--user 0`/`--user root`; images carry a pinned tag that isn't `latest`; every `-p`/`--publish` starts with `127.0.0.1:`; no `-e`/`--env` whose name contains PASSWORD, SECRET, TOKEN or KEY with a literal value; no `curl … | sh`; any Dockerfile shown as copyable has a `USER` line that isn't root. Whether a command is otherwise safe is checked by human review (task 9.6);
- a test table (`*.cases.ts`) exists for every challenge with a typed fix.

Validator messages use one format: `<file> <id>: <rule> - <what to fix>`, for example `tracks/track-1/s09.ts ch-ports-1: unsafe-copyable - publish port without 127.0.0.1`.

The terminal keeps a flat list of file paths and a current folder, not a full file system.

### Hosting and deployment

- **Host:** Cloudflare Workers static assets serving the exported `dist/` folder, with `runnimbus.dev` as the custom domain. No Worker script runs on requests; static files only. `wrangler.jsonc` sets `not_found_handling: "404-page"` and `html_handling: "auto-trailing-slash"`.
- **Headers:** a `_headers` file sets the Content Security Policy `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'`, where `script-src` also carries `'sha256-67fhrP0+BkBqmgGGXTtgiVO/9EQs3QruYNU/7fnRkI8='` for the one inline script Expo SDK 58 writes on every page (`globalThis.__EXPO_ROUTER_HYDRATE__=true;`, checked on 2026-12-25), plus `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and a `Permissions-Policy` that disables camera, microphone, geolocation and similar features. The `style-src 'unsafe-inline'` part is a recorded exception (D16). If the static export needs an inline script, its hash is added to `script-src`; `'unsafe-inline'` is never allowed for scripts.
- **Deploy:** the owner creates a Cloudflare API token limited to editing this one site's assets and keeps it in an environment variable outside the repository. Deploys use the Wrangler CLI, which needs owner approval to install. `wrangler versions upload` creates a version with a private preview URL; `wrangler versions deploy` makes it live. Rolling back means deploying the previous version again.
- **Repository protections:** GitHub secret scanning, push protection and Dependabot alerts enabled. These are repository setting changes, so they need owner approval.

## Decisions

Decisions D1 to D11 were made during brainstorming. All of them in one line each:
- D1 fresh Expo project, legacy code kept in a tag; D2 web first, Android later; D3 no monetization; D4 counting through static pages (refined by D12); D5 Cloudflare Workers static assets; D6 content as bundled, validated data with stable IDs; D7 token-and-rule matcher; D8 completion means every simulated session finished, the real run is a self-reported badge; D9 Track 1 networking stops at localhost, ports and 127.0.0.1 vs 0.0.0.0; D10 a minimal Dockerfile session with a `USER` line; D11 declared audience 13+.

Those that shape the build are repeated below with their rejected alternatives.

**D1. Fresh Expo project in the same repository; legacy code kept in the tag `legacy-scaffold-v0`.** Copy over only the Cloudy artwork, theme, terminal visuals and Prettier config; lint, test and TypeScript config come from the fresh template (D15).
- Rejected by author: strip the legacy code in place. Most product code would change anyway, and a fresh project starts without inherited stubs and known vulnerabilities.
- Rejected by author: a plain static site without Expo. Expo lets the same code become the Android app later.
- Rejected by author: a new repository. Keeping one repository keeps the history and the public portfolio in one place.

**D2. Website first; Android in a later change.**
- Rejected by author: Android and web in the first release. Android adds the Play fee, a closed test and compliance work before the learning loop is validated.

**D3. No monetization of any kind in the prototype.**
- Rejected by author: ads, donations, sponsor slots, a paid tier. No monetization hooks are built, not even switched-off ones.

**D5. Cloudflare Workers static assets on runnimbus.dev.**
- Rejected by author: GitHub Pages. It can't set response headers.
- Rejected by author: Cloudflare Pages. Cloudflare now directs new static sites to Workers static assets.

**D7. Token-and-rule answer matcher; tap-to-select for "catch" steps.**
- Rejected by author: exact string comparison and character stripping. Brittle, painful on phones, and it rejects correct answers.

**D10. Minimal Dockerfile session with a `USER` line for the non-root fix.**
- Rejected by author: `docker run --user` only. A `USER` line matches real projects and leads into Kubernetes.

**D12. Edge request counts first, with a script fallback (owner's choice).** Completions and shares are counted as aggregate visits to the two counted pages, `/done/track-1/` and `/start/track-1/`, using Cloudflare's own per-path request data for the site. No script runs and the CSP stays `default-src 'self'`. These counts include bots, so they are labelled approximate. If the free plan cannot break requests down by path, the fallback is Cloudflare Web Analytics' cookieless script on those two pages only, as a recorded CSP exception scoped to those paths in `_headers` (script origin `static.cloudflareinsights.com`, beacon origin `cloudflareinsights.com`). Because entry to and exit from both pages are full page loads, the script never stays loaded inside the learning app. The fallback needs the owner's approval when it is triggered, and the same change updates the privacy page. The 5 to 10 student interviews stay the main success measure for Slice 0.
- Rejected by author: an in-app link to the completion page. It sends no request, so nothing is counted.
- Rejected by author: counting shares on the home page or with a query string on `/`. Every app visit would count as a share.
- Rejected by author: no counting at all. The owner wants numbers beyond the testers.
- Rejected by author: the analytics script as the first choice. It adds third-party code, so it is kept only as a fallback.
- Rejected by author: a counter endpoint or Firebase-style SDK. A public write target bots would inflate, plus third-party identifiers.

**D13. Expo Router with static rendering for real per-route HTML pages (owner accepted the assistant's recommendation).** Unknown paths get the static `+not-found` page with a link to the track map.
- Rejected: a single-page app with in-app navigation. Shared links depend on a host fallback rule and show a blank page until JavaScript loads.
- Rejected: hand-written HTML for the public pages next to a single-page app. Two systems drift out of sync.

**D14. Course content as typed TypeScript data files plus a custom validator (owner's choice).**
- Rejected by author: JSON with a schema library. It needs a new package, and prerequisites still need custom checks.
- Rejected by author: Markdown with YAML front matter. It needs a parser and a schema layer, which is the most tooling to maintain.

**D15. Mechanical choices (no defensible alternative under the constraints).**
- System fonts only: no font requests to other origins.
- A hand-written, quote-aware tokenizer instead of a shell-parsing package: the needed grammar is small, and it avoids a dependency.
- A storage interface with a `localStorage` implementation on web: no extra package, and Android can supply its own later.
- Handwritten AI suggestions, never a live language model. Rejected by author: a live LLM costs money per use, needs an API key, and produces unpredictable mistakes.
- No browser `alert`, `confirm` or `prompt` dialogs. Reset confirmation uses an in-app dialog, so it is accessible and testable.
- Matcher input limit: 500 characters.
- Expo SDK 58, the current release when checked on 2026-12-25. Rejected by author: SDK 54 (the legacy version), whose `expo-router` pulls a `decode-uri-component` version with a high-severity advisory into the browser bundle; SDK 58's runtime tree had 0 high or critical findings.
- Project setup takes the template's TypeScript config and adds ESLint with `eslint-config-expo` flat config (the SDK 58 template has no lint setup); only `.prettierrc` and the Cloudy, theme and terminal source files come from the legacy code. The legacy storage helper is not reused (it wraps AsyncStorage and SecureStore, both removed); only its pattern of one storage module is kept.

**D16. `style-src 'unsafe-inline'` as the one standing CSP exception (assistant's recommendation, accepted by the owner when resolving the review).** react-native-web writes styles into the page at runtime, and hashes can't cover styles generated while the page runs. Allowing inline styles lets an attacker who can already inject markup restyle the page, but not run code. `script-src 'self'` stays strict.
- Rejected by author: hashing every style. It isn't possible for runtime styles.
- Rejected by author: dropping react-native-web for plain HTML. It loses the shared Android code path (D1).

**D17. Ship sessions 1 to 4 to testers before writing sessions 5 to 13 (assistant's recommendation, accepted by the owner when resolving the review).** The loop is tested with real students before most of the content exists, so a flaw in the loop costs four sessions of rework, not thirteen.
- Rejected by author: write all 13 sessions first. A loop problem found late means rewriting everything.

## Risks / Trade-offs

- [Static export needs inline scripts, which a strict CSP blocks] → SDK 58 writes one fixed inline script, allowed by hash. `scripts/postexport.mjs` fails the build if any other inline script appears (for example after an Expo upgrade). Never allow `'unsafe-inline'` for scripts.
- [Bundling all content makes the first load larger] → Track 1 is text plus a few small images. Measure bundle size in the build and set a budget. Split by track only when Track 2 exists.
- [The content validator is the single point of failure for teaching guarantees] → It gets its own tests, including deliberately broken fixtures that must fail.
- [Typing commands on phones] → Tap-to-select is the default for catch steps, token chips and a symbol row help with typed steps, and the matcher normalises curly quotes and dashes. Test on a real phone browser and on the Android emulator's Chrome.
- [Progress wiped by browser data clearing or Safari's roughly 7-day eviction] → Export/import code and a plain per-device notice. Rejected by author: suggesting "add to home screen" on iOS, because a home-screen web app gets separate storage and progress would look lost.
- [The real-run finale fails on locked-down or unsupported computers] → It stays optional, never affects completion, and links to official install docs plus a troubleshooting list.
- [The base image for the `USER` session may not run as non-root] → Pick and pin an image, and test the exact commands on a real machine before writing the session.
- [Edge counts include bots and may lack per-path detail on the free plan] → Label numbers as approximate. If per-path detail is missing, trigger the D12 fallback (script on two pages, owner approval) rather than adding anything to the learning app.
- [Expo Router static rendering adds framework complexity] → Keep routes few and data-free. Session pages are generated from the session order list.
- [Supply-chain compromise of a dependency] → Fresh minimal tree, lockfile committed, audit gate before release, Dependabot alerts, and owner approval for every new package.
- [The audit gate can't pass because of a finding in build-only tooling] → The gate covers packages that end up in `dist/`. A finding that can't reach `dist/` is recorded in `docs/security/audit-exceptions.md` (advisory ID, package, why it can't reach the bundle, review date) and needs the owner's approval. Any `overrides` entry also needs owner approval.
- [Account takeover of GitHub or Cloudflare] → Two-factor login with an authenticator app or security key on both, and a site-scoped deploy token. Recommended: turn off email-code two-factor on Cloudflare, since its sign-in is through Google.
- [13 sessions may exceed the 1–2 week target] → Ask testers how long sessions took. Trim or merge sessions in a follow-up change.

## Migration Plan

1. Tag the legacy code as `legacy-scaffold-v0` (done locally; pushing the tag needs owner approval).
2. On a new branch, generate the fresh Expo SDK 58 project in a temporary folder (owner approves the package download), remove the legacy app code, and move the template in. Copy over Cloudy, the theme, the terminal visuals and `.prettierrc` (D15).
3. Build core modules and content behind tests, then screens.
4. Rewrite `README.md` and `CLAUDE.md` for the new product. Keep personal reasons out of committed files.
5. First deploy to a non-public preview URL on Cloudflare, check headers and CSP, then attach `runnimbus.dev`.
6. **Rollback:** the site keeps its previous deployed version and can be re-activated instantly. The legacy code is always recoverable from the tag. No data migration is needed, since there are no servers or databases, and the legacy app never had real users.

## Open Questions

- Which pinned base image will the `USER` session and the real-run finale use? It must run as non-root on Linux, macOS and Windows (WSL2). Decided during content writing after a real-machine test; it doesn't change the specs or the approach.
- Does Cloudflare's free plan show per-path request counts for a static-assets site? Checked at first deploy (task 10.7). If not, the D12 fallback applies, which only adds a CSP exception and a script tag on two pages.
- Licenses for code and course content (for example MIT or Apache-2.0 for code, CC BY-NC-SA for course content). The owner decides before public launch.
