# RunNimbus architecture map

A living map of how RunNimbus is built and why. It is updated whenever a design decision changes, so it doubles as a system design study guide.

**Status key:** ✅ built · 🟡 decided, not built yet · ⬜ later / maybe

- Current phase: **Slice 0, static website prototype** (spec: `openspec/changes/foundations-web-prototype/`)
- Last updated: 2026-12-25 (after design.md)

---

## 1. System context (the big picture)

Who and what talks to RunNimbus. This is the "C4 level 1" view: people and systems, no internals.

```mermaid
flowchart LR
    student["👩‍🎓 Student<br/>(phone or laptop browser)"]
    owner["🧑‍💻 Owner / developer"]

    subgraph cf["☁️ Cloudflare (free plan)"]
        dns["DNS for runnimbus.dev"]
        edge["Edge network<br/>HTTPS + bot/DDoS filtering"]
        assets["Workers static assets<br/>(the built website files)"]
        counts["Request counts per page<br/>(Cloudflare's own data, no script) 🟡"]
    end

    gh["GitHub repo<br/>(public source code)"]
    dockerhub["Docker Hub<br/>(only in the optional real run)"]
    studentpc["Student's own computer<br/>(optional real run)"]

    student -->|"1. look up runnimbus.dev"| dns
    student -->|"2. HTTPS request"| edge
    edge --> assets
    edge -.->|"counts visits to /done/track-1 and /start/track-1"| counts
    owner -->|"git push"| gh
    owner -->|"deploy with site-scoped token 🟡 (owner)"| assets
    studentpc -.->|"docker pull (pinned tag)"| dockerhub
```

**What this teaches**
- **Static vs dynamic systems.** There is no server code of ours running anywhere. Cloudflare only hands out files. Every box a request can reach is something we did not write, which is the smallest attack surface possible.
- **The edge.** Cloudflare answers from a data center near the student, so the site is fast worldwide without us running servers in many regions.
- **Trust boundaries.** The dotted line crosses into a system we don't control (Docker Hub, used only in the optional real run). Counting happens at Cloudflare's edge from requests it already sees, so no tracking script runs in the browser (D12). A script is only a fallback, on two pages, with owner approval.

---

## 2. Network map (how bytes travel)

```mermaid
flowchart TB
    subgraph device["Student device"]
        browser["Browser<br/>(runs the app as JavaScript)"]
        storage[("localStorage<br/>progress only")]
    end

    subgraph internet["Public internet"]
        resolver["Student's DNS resolver<br/>(ISP, 1.1.1.1, 8.8.8.8...)"]
    end

    subgraph cloudflare["Cloudflare"]
        ns["Authoritative nameservers<br/>for runnimbus.dev<br/>(DNSSEC: on ✅)"]
        pop["Nearest edge data center<br/>TLS terminates here"]
        files["Static files + _headers ✅<br/>HTML · JS · CSP and security headers"]
    end

    subgraph devbox["Owner's laptop (development only)"]
        metro["Metro dev server<br/>localhost:8081"]
        emu["Android emulator<br/>adb reverse tcp:8081"]
    end

    browser -->|"UDP/TCP 53: where is runnimbus.dev?"| resolver
    resolver -->|"asks"| ns
    ns -->|"answer: Cloudflare IPs"| resolver
    browser -->|"TCP/UDP 443 · HTTPS (HSTS forced: .dev)"| pop
    pop --> files
    browser <--> storage
    emu -->|"127.0.0.1:8081 tunnelled over adb"| metro
```

**What this teaches**
- **DNS** turns a name into an IP address. The resolver asks the domain's authoritative nameservers. DNSSEC would sign those answers so they can't be forged.
- **TLS termination.** HTTPS is decrypted at Cloudflare's edge. `.dev` domains are on the browser HSTS preload list, so plain HTTP is never even attempted.
- **127.0.0.1 vs 0.0.0.0** (also Track 1, Session 6). The dev server listens on the laptop. `adb reverse` tunnels the emulator's `127.0.0.1:8081` to it, so nothing is exposed to the Wi-Fi network.
- **Ports.** 53 is DNS, 443 is HTTPS, 8081 is the local dev server. Only 443 is ever used in production.

---

## 3. Data flow (what data exists and where it goes)

```mermaid
flowchart LR
    subgraph build["Build time (owner's machine / CI)"]
        content["Lesson content files<br/>tracks · sessions · AI suggestions"]
        validate{"Schema + prerequisite<br/>validation tests"}
        bundle["Built static bundle"]
        content --> validate -->|"pass"| bundle
        validate -->|"fail: build stops"| x["❌"]
    end

    subgraph runtime["Run time (student's browser) — trust boundary: nothing leaves except where marked"]
        app["App UI<br/>Cloudy · lessons · AI panel"]
        input["Student input<br/>typed command or tapped choice"]
        matcher["Answer matcher<br/>tokens + rules, never executes"]
        term["Practice terminal<br/>canned output only"]
        progress[("Progress record<br/>schemaVersion · contentVersion<br/>completed session IDs<br/>no name, no ID")]
        exportcode["Export / import code<br/>(student copies it)"]
    end

    done["/done/track-1 static page<br/>(reached by a full page load)"]
    start["/start/track-1 share landing page<br/>(only shared links point here)"]
    edgecount["Cloudflare edge request count<br/>(aggregate, no cookies, no script) 🟡"]

    bundle -->|"served as files"| app
    app --> input --> matcher
    matcher -->|"correct / near-miss hint"| app
    input --> term --> app
    matcher -->|"session finished"| progress
    progress <--> exportcode
    progress -->|"track finished"| done
    done -.->|"page request counted at the edge"| edgecount
    done -->|"share link"| start
    start -.->|"page request counted at the edge"| edgecount
```

**What never leaves the device:** typed answers, mistakes, progress. No timestamps are stored at all (the welcome-back recap was dropped in review because it needed one). There are no accounts and no analytics code in the app, so there is nothing to leak in a breach. The only counting is Cloudflare tallying requests for two public pages (D12).

**What this teaches**
- **Data minimisation.** The safest data is data you never collect. The progress record holds only lesson IDs and version numbers.
- **Validation at the boundary.** Content is checked at build time, so a broken lesson can never ship. Stored progress is checked when read, so corrupted or old data can't crash the app.
- **Schema versioning and migration.** When lessons change, `migrateProgress()` upgrades old saved progress instead of wiping it.
- **Never trust input, but don't mangle it.** Student input is compared, never executed or rendered as HTML. That's why stripping characters, as the legacy code did, adds no security and only breaks correct answers.

---

## 4. Component map (inside the app) ✅ built (groups 2–9)

```mermaid
flowchart TB
    subgraph ui["Screens (src/app)"]
        home["Home + session list /"] --> session["One route file per written session<br/>/track/1/session/sNN-… (D29)"]
        home --> unwritten["Unwritten session page<br/>[id] route"]
        home --> settings["Settings: per-device notice,<br/>progress code, reset"]
        session -->|"full page load<br/>(host counts it)"| done["Completion /done/track-1/<br/>badge + share"]
        done -.->|"shared link only"| start["Share landing /start/track-1/"]
        start -->|"plain link"| session
        footer["Footer on every page"] --> privacy["Privacy /privacy/"]
        nf["404 page"] -->|"plain link"| home
    end
    subgraph comps["Components (src/ui)"]
        player["SessionPlayer"]
        cloudy["Cloudy (4 moods)"]
        aipanel["AI suggestion panel<br/>non-copyable · 'may contain mistakes'"]
        terminal["Practice terminal"]
        inputs["Choices · chips · symbols · typed answer"]
        hook["useProgress<br/>(useSyncExternalStore)"]
    end
    subgraph content["Course content (src/content)"]
        catalog["catalog: order, titles, written?<br/>shared by every page"]
        sessionfile["one file per session<br/>ships only with its page"]
        registry["full registry<br/>validator + tests only"]
    end
    subgraph core["Pure logic (src/core, no React; lint-enforced)"]
        flow["Session flow state machine"]
        contentlib["Content types + validator"]
        matcher["Answer matcher"]
        tsim["Terminal simulator"]
        prog["Progress + export code"]
    end
    subgraph platform["Platform adapters (src/platform)"]
        storage["storage (localStorage)"]
        clip["clipboard · share · full page load"]
    end
    home & unwritten --> catalog
    session --> sessionfile
    session --> player --> flow
    player --> cloudy & aipanel & terminal & inputs
    flow --> matcher
    terminal --> tsim
    home & settings & done --> hook --> prog
    hook --> storage
    done --> clip
```

**Ports and adapters in practice:** `src/core` cannot import React, Expo, screens or browser APIs (lint fails if it tries), so all game rules run in plain unit tests. Browser-only features sit behind small adapters in `src/platform`; Android swaps those, not the rules.

**Content split (D29, D30):** pages read the small catalog; a session's lesson text is imported only by its own route file, so it ships only with that page. ESLint blocks other imports and the build fails if lesson text reaches the shared JavaScript.

**What this teaches:** **separating pure logic from UI.** The matcher, content rules and progress migrations are plain functions that tests can hit thousands of times without a phone or browser. Screens stay thin.

---

## 5. Decision log

Each decision lists what we chose, what we rejected, and the system design idea behind it. IDs match the design brief.

| ID | Decision | Rejected alternatives | Trade-off accepted | Concept to learn |
| --- | --- | --- | --- | --- |
| D1 | Fresh Expo project; old code kept in tag `legacy-scaffold-v0` | Strip the old code in place; plain HTML site | Re-doing setup work | **Technical debt**: when rewriting is cheaper than fixing |
| D2 | Website first, Android later | Both at once | Fewer students on day one | **MVP / iterative delivery**: test the riskiest assumption first |
| D3 | No monetization in the prototype | Ads, donations, paid tier | No revenue | **Scope control**: each feature adds compliance and attack surface |
| D4 | Count completions via static page views | Counter API, Firebase | Numbers are rough and bot-inflatable | **Write endpoints are attack surface** |
| D5 | Cloudflare Workers static assets on runnimbus.dev | GitHub Pages, Cloudflare Pages | One more account to secure | **CDN / edge hosting, security headers** |
| D6 | Content as validated data files with stable IDs | Hard-coded screens, numeric positions | Upfront schema work | **Schema design, stable identifiers, data migrations** |
| D7 | Token/rule answer matcher + tap-to-select | Exact string match, character stripping | Matcher needs tests per lesson | **Input handling vs. sanitisation** |
| D8 | Completion = all simulated sessions; real run is a bonus badge | Require a real Docker run | Can't verify a real run | **Defining success metrics** |
| D9 | Track 1 includes 127.0.0.1 vs 0.0.0.0 | Skip networking entirely | One extra session | **Network exposure / binding addresses** |
| D10 | Minimal Dockerfile session; non-root via `USER` | `docker run --user` | One extra session | **Least privilege** |
| D11 | Declared audience 13+ | 16+ | Must stay ad-free to keep it simple | **Compliance as a design constraint** |
| D12 | Count visits to 2 public pages from Cloudflare's own request data; cookieless script only as an approved fallback | No counting; script first; counter API | Counts include bots (approximate) | **Measuring at the edge vs. in the browser; every third-party script is attack surface** |
| D13 | Expo Router with static HTML per route | Single-page app; hand-written public pages | Framework complexity | **Static site generation vs. client-side routing** |
| D14 | Content as typed TypeScript data + custom validator | JSON + schema library; Markdown/YAML | Lessons are code-like to edit | **Compile-time vs. run-time validation** |
| D15 | System fonts, hand-written tokenizer, storage interface, no browser dialogs, 500-char input cap, template's own lint/TS config | Font CDN, parsing packages, legacy configs | A little more code to own | **Dependency minimisation; ports and adapters** |
| D15b | Expo SDK 58 (current) instead of 54 | Stay on legacy SDK 54 | Emulator's Expo Go needs an update later (Slice 1) | **Check the dependency tree before choosing a version: 54 shipped a high-severity advisory to the browser** |
| D16 | Allow inline styles (`style-src 'unsafe-inline'`), keep scripts strict | Hash every style; drop react-native-web | Injected markup could restyle the page (not run code) | **Risk-ranking CSP directives: scripts matter more than styles** |
| D17 | Ship sessions 1–4 to testers before writing 5–13 | Write all 13 first | Two content milestones | **Validate the riskiest assumption cheaply (thin vertical slice)** |
| D18 | Session flow as a pure state machine (`state + event → state`); the screen only draws it | Logic inside the screen component | One more file | **State machines make every path testable: "show me" was walked through all five stages without a browser** |
| D19 | Progress read with `useSyncExternalStore`; static HTML shows "not loaded" | Read storage in an effect | Slightly more code | **Hydration: build-time HTML has no storage, so server and browser must agree on the first render** |
| D20 | Typed routes turned off | Keep Expo typed routes | Route typos are caught by the build and tests, not by types | **Reproducible builds: a check must not depend on whether a dev server ran recently** |
| D21 | Build fails unless the CSP lists the hash of Expo's inline script | Check the hash by hand once | A few lines in the post-export script | **Shift-left security: an upgrade that changes the script breaks the build, not the live site** |
| D22 | CI uses pinned action commit hashes, a read-only token, no secrets and no deploy step | Version tags such as `@v7`; deploy from CI | Hash updates are manual | **Supply-chain security: a tag can be moved to malicious code, a commit hash cannot** |
| D23 | Practice terminal is a pretend file system plus outputs recorded on a real machine | Run commands in a sandbox (WebContainer or a server) | Only scripted commands give real output | **Least capability: nothing the student types can ever run** |
| D24 | Pages send `Cache-Control: … no-transform` | Find and turn off each Cloudflare feature that rewrites HTML | Relies on Cloudflare honouring a web standard | **Defence in depth: the CSP already blocked the injected analytics beacon; `no-transform` stops it being inserted at all** |
| D25 | Light "sky and ink" theme: off-white page, ink text, one sky blue, dark code blocks with their own text colours | Refined dark theme; follow device light/dark | Every screen restyled; dark blocks need separate tokens | **Accessibility as a test: every colour pair is checked for WCAG AA contrast in `contrast.test.ts`** |
| D26 | One home page at `/` that explains the product, then lists the sessions; Continue first for returning learners | Separate landing page, list moved to `/track/1` | A longer home page | **Stable URLs: links already shared keep working** |
| D27 | Page titles and preview tags as React 19 `<title>`/`<meta>`, checked by `postexport.mjs` | `expo-router/head` (its tags did not reach the export) | One check per build | **Verify the artifact, not the source: the build reads the exported HTML** |
| D28 | Home page example is a real flawed suggestion read from session 3, answer shown only on request | A copied or invented example | Tied to one challenge ID (a test fails if it changes) | **Single source of truth: marketing copy cannot drift from the course** |
| D29 | One route file per written session plus a small shared catalog; lesson text ships only with its own page | One `[id]` route for all sessions; fetch lesson JSON at runtime | Adding a session touches four files (tests catch a missing one) | **Pay for what you use: the home page downloads no lessons; 1,000 sessions cost each page about 2 KB, not 1.5 MB** |
| D30 | Size budgets and a "no lesson text in shared code" check run on the exported files | Rely on reviews to notice growth | A budget can block a build until raised on purpose | **Verify the artifact: a regression fails the build instead of reaching students** |
| D31 | Stars (1 to 3) from wrong answers and "show me", tallied by a pure function beside the flow | Time scores; scoring inside the flow state | A second place to update if the flow gains stages | **Reward learning, not speed: stars measure accuracy only** |
| D32 | A mistake joins the Field Guide when its challenge is finished, with or without help | Unlock only on an unaided catch | Cards are easier to collect | **Revision first: the student who needed help still gets the explanation** |
| D33 | Progress schema 2 adds `stars` and `caught`; bad entries are dropped one by one | Fail the whole record on any bad field | Silent loss of a corrupt entry | **Never lose a learner's progress to one bad value** |
| D34 | Catalog holds mistake titles; only the Field Guide route may import the mistake library | Load the registry on the completion screen | Titles live in two places (a test keeps them equal) | **Pay for what you use: the completion screen loads no lesson files** |
| D35 | Station map is hidden from screen readers and keyboard; the text session list stays the accessible route | Make each map stop a focusable link | Keyboard users do not get the drawing | **One accessible path, announced once** |
| D36 | Home is the app: a welcome on first visit, the station for returning learners; marketing sections removed (`openspec/changes/sticker-notebook`) | Keep the landing page above the station | A returning learner sees the welcome until the page loads | **The first screen is the game** |
| D37 | "Sticker Notebook" look on the existing tokens: ink outlines, hard shadows, graph paper, yellow and peach stickers; the practice AI panel stays dark and dashed | A new palette | Can read young; the student test decides | **One look, contrast-tested** |
| D38 | Bottom tab bar (Station, Field Guide, You) at every width; sessions use a focus frame with a back button | Top nav on desktop, tabs on phones | Desktop users get a phone-style bar | **Same HTML before and after load** |
| D39 | Rubik (all text) and JetBrains Mono ExtraBold (heavy titles only; code stays system monospace), self-hosted Latin subsets (56 KB) in `public/fonts` with their OFL 1.1 texts | A third-party font host | Fallback fonts look wider | **No new host in the CSP** |
| D40 | The back button asks before leaving a session the learner has started; the session wordmark is not a link | The browser's confirm dialog | One extra tap to leave | **No lost runs by accident** |
| D41 | Answer options are shuffled per attempt from a seed the player picks once (`core/session/shuffle.ts`); order is fixed while playing and changes on Play again (`docs/plans/track1-structure.md`) | Shuffle on every render; author the order by hand | A learner comparing two attempts sees different orders | **Position never gives the answer away** |
| D42 | Wrong options may carry their own `feedback`; correct suggestions may ask "why is it safe?" (`safeChoices`, reason stage); the validator requires exactly one right option per list and feedback only on wrong ones | One generic Cloudy line for every wrong answer | More text to write per question | **Judgement, not suspicion** |
| D43 | Play screen marks up the suggestion: a "Flagged" or "Accepted" stamp lands on the Practice AI panel (once, still under reduced motion); each step is a question card whose tab names the step and is yellow on the flag path, blue on the accept path; settled answers stay as ticked lines; Cloudy replies directly under the option, line or command just answered (`src/ui/review/`); tap-fix options show in monospace | Cloudy bubble on top plus a result banner at the bottom, every step drawn the same | Wrong options stay tappable (so "Show me" still appears on two-option steps) | **Show what changed** |
| D44 | The practice terminal's pretend files carry permissions (`start.details`: mode, size, run output). `chmod` (octal or `u+x`-style) changes them, `ls -l`/`-la`/`-A` print Ubuntu-style lines built from them, and `./file` runs only with the owner's `x`, else `Permission denied` | Scripted answers per command (`./hello.sh` ran before `chmod`; `ls -l` never changed) | Listings are generated, so a test pins them to session 1's recorded output | **Real behaviour, not a script** |
| D45 | Linux-basics practice terminals keep shell variables and a real history: `echo` (with `$NAME`/`${NAME}`, not inside single quotes), `NAME=value`, `export`, `unset`, `env` (and `env \| grep WORD`), `history`, `&&` (stops after an error), and `read [-r] [-s] [-p] NAME`, which takes the next line as its value: hidden for `-s` (masked input, no prompt) and never written to history | Scripted answers (`read -rs` returned at once; `history` was a fixed list) | Values typed for `read` live only in page memory; the terminal tells learners to type a made-up value, never a real token | **Real behaviour, not a script** |
| D46 | Practice terminals keep an exit code: built-ins set 0 or 1, a typo 127 (`bash: x: command not found`), `./file` 126 without `x` and 127 when missing, scripted commands their `exit` (default 0). `$?` prints it, `;` always runs the next command and `&&` only after a 0. The copyable check allows exactly `sudo apt update` and `sudo apt install <packages>` (nothing else on the line); every other `sudo` stays flagged | Scripted `cmd; echo $?` answers; banning all copyable `sudo` | Exit codes of built-ins are 0/1, not each program's exact code | **Session 5 teaches real exit codes and the one fair sudo** |
| D47 | Track 1 is `complete`: all 13 sessions exist, so the validator's count rules apply. Docker sessions (s07–s13) use stateless scripted terminals with output recorded on Docker 29.1.3 (`python:3.13-slim`, container names shortened, `docker run -d` IDs cut to 12 characters). s10 and s11 have four items (one more than planned) so each keeps a recorded `broken` item; s13 teaches one review concept (`c-ship-check`) and reuses earlier mistakes, so it adds no stickers. A copyable Dockerfile must have a non-root `USER`, so s11 copies build commands, not its Dockerfile | Planned counts exactly; hand-written Docker output | s10–s13 are longer than the 12-minute target | **Every output is real** |
---

## 6. Open design issues

- ~~Analytics vs. strict CSP.~~ **Resolved by D12:** count at the edge from requests Cloudflare already sees, so the CSP stays `default-src 'self'`; a script exception on two pages is only a fallback. **Concept: move a feature to where it adds no new attack surface.**
- ~~Inline styles vs. CSP.~~ **Resolved by D16** after review: react-native-web writes styles at runtime, so styles get one recorded exception; scripts stay strict.
- ~~Completion counting.~~ **Fixed in review:** an in-app link sends no request, so the edge would count nothing. The completion page is now reached by a full page load. **Concept: in a single-page app the server only sees the first page.**
- ~~Inline scripts vs. CSP.~~ **Resolved 2026-12-25:** the export has exactly one inline script, allowed by its SHA-256 hash. `scripts/postexport.mjs` fails the build if any other inline script appears or the hash is missing from `_headers`. Under `wrangler dev`, every route showed zero CSP violations, and a planted inline script was blocked. **Concept: allow-list by content hash, never by "anything inline".**
- ~~DNSSEC.~~ **Done 2026-12-25:** enabled at the owner's request; the DS record is published at `.dev` and resolvers return authenticated answers. **Concept: a chain of trust from the root zone down to your domain.**
- **Scanned within minutes of launch (2026-12-25).** In the first hour, about 78 automated requests from roughly 10 IP addresses looked for `/.env`, `/config.json`, `/api/config`, AI instruction files (`/CLAUDE.md`, `/AGENTS.md`, `/.github/copilot-instructions.md`) and crypto files (`/.well-known/solana.txt`). All got 404 from Cloudflare's cache. **Concepts: Certificate Transparency** (every new HTTPS certificate is published, and scanners watch the logs), **and attack surface** (a static site has no secrets, server or database for a scan to find).
- **Mail spoofing closed.** `v=spf1 -all` and a DMARC `p=reject` record say the domain sends no mail, so mail servers reject forged `@runnimbus.dev` email. **Concept: SPF and DMARC.**
- **`main` protected on GitHub.** Merging needs a pull request with green CI; force-pushes and branch deletion are blocked. CI has no deploy rights. **Concept: separating "who can change code" from "who can release it".**
- **Base image for the `USER` session** must be verified to run as non-root on a real machine.

---

## 7. Glossary

- **Attack surface:** every place an attacker could send input or try to get in.
- **CDN / edge:** servers around the world that hold copies of your files close to users.
- **CSP (Content Security Policy):** a header that tells the browser which sources of scripts, images and so on are allowed.
- **DNSSEC:** cryptographic signatures on DNS answers.
- **HSTS:** a rule that forces browsers to use HTTPS for a domain.
- **Least privilege:** give every person, process or token only the access it needs.
- **Static site:** pre-built files with no server-side code per request.
- **Trust boundary:** a line where data passes between systems with different owners or trust levels.
