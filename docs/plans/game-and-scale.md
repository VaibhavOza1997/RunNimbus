# Plan: from plain prototype to a learning game that can hold 1,000 sessions

Status: owner decisions taken 2026-12-25 (section 6). Nothing here is built yet. Each phase becomes its own OpenSpec
change before work starts. Constraints carried over unchanged: $0, static site, no accounts, no ads, no
tracking, ages 13+, Cloudy is always right, and no mechanics that punish time away (no streaks, no
"you missed a day").

## 1. The honest diagnosis

The owner's feedback: the site reads like "a random worded website". The rival in the owner's head is a
gamified learning site, not a flashcard tool. Measured against that, today's RunNimbus is missing:

| A gamified site gives you | RunNimbus today |
|---|---|
| A place: a map or world you move through | A list of links |
| Visible growth: levels, XP, stars, collections | "Finished" text next to a session |
| Variety: different kinds of challenge | One shape repeated: learn, try, story, check |
| Moments: animation, sound, celebration | One Cloudy bob and a result banner |
| A reason: story, mission, character | A good core idea (catch the AI's mistake), told as text |

The core loop is a real differentiator. The packaging is a document.

## 2. What the research says (and what we will not copy)

- **Structure.** Gamified coding sites use XP that unlocks levels, quests and collectables
  ([Boot.dev wiki](https://blog.boot.dev/wiki/the-game)). Reviewers praise it, but some learners find
  XP and quests distracting ([Coddy review](https://coddy.tech/vs/boot-dev)).
- **Levels that build on each other.** In terminal wargames, a level needs the earlier commands, which
  helps people remember ([freeCodeCamp on Bandit](https://www.freecodecamp.org/news/improve-you-cybersecurity-command-line-skills-bandit-overthewire-game-walkthrough/)).
- **What to avoid.** Badges, leaderboards, competitions and points are the elements most often reported as
  causing harm, and users can fixate on the game layer instead of learning
  ([Duolingo misuse study](https://arxiv.org/abs/2203.16175)). "Goal drift" and guilt about leaving are
  named exit dark patterns in children's learning apps
  ([deceptive.design](https://deceptive.design/articles/the-evil-bird-and-the-right-to-disconnect-children-s-vulnerability-to-exit-dark-patterns-in-gamified-educational-apps)).

Design rule that follows: **every reward measures learning (a mistake caught, an idea mastered), never
time spent or days in a row.** No leaderboards: there are no accounts, and comparison is the most often
harmful element.

RunNimbus builds its own world and mechanics. It does not recreate any existing game's look, characters or
levels.

## 3. The game design (proposal)

**The world: Nimbus Station.** A station in the clouds that runs on terminals. Each track is a district of
the station, and each session is a stop on a path through it. You join as a new crew member. Cloudy is the
station's guide. The practice AI is the station's helpful but unreliable assistant, and catching its
mistakes keeps the station running. This turns the core loop into the story.

**Progress you can see (all saved in the browser):**
- **Map home.** The home page becomes the station map: districts, a path of session stops, locked and
  unlocked stops, and Cloudy standing on your next stop. The session list stays underneath for keyboard and
  screen-reader users.
- **Stars per session (0 to 3).** Earned by accuracy on the challenge, never by speed. You can replay for
  more stars.
- **Crew rank.** XP comes only from learning actions: a right risk, a correct fix, a mastered concept.
  Ranks use terminal words (for example Prompt Cadet, Path Finder, Permission Keeper, Root Warden).
- **The Mistake Field Guide.** A collection of every mistake type you have caught, such as "the stray space
  in rm", "chmod 777" and "secret in shell history". Each card shows the mistake, why it is risky and the fix.
  It is unique to RunNimbus because it is the product's core idea made collectable, and it doubles as
  revision.
- **No streaks, hearts or timers by default.** An optional "speed run" replay mode can come later.

**Variety: new kinds of challenge, all scripted and static:**
1. Spot the risk (today's challenge).
2. Put the commands in order (drag or tap to arrange).
3. Fill the blank in a command.
4. Terminal quest: reach a goal in the practice terminal ("make `hello.sh` runnable by you only").
5. Read the output: given a terminal output or log, say what went wrong.
6. District boss: an incident at the end of a district with several linked practice-AI suggestions.

**Moments:** Cloudy reacts to answers (happy, thinking, celebrating), stars animate in, a stop lights up
on the map, and optional sound stays off by default. All motion respects "reduce motion".

**Look:** a drawn sky-station map in the existing sky-and-ink colours, Cloudy larger and more present, and
optionally one free, self-hosted display font (an SIL Open Font License font served from our own domain, so
there is no third-party request and the CSP needs no change).

## 4. How big does the site get? (measured, then projected)

Measured on today's build (2026-12-25, 4 written sessions):

| Item | Size |
|---|---|
| One session page (HTML) | about 32 KB |
| Course content per session (source) | about 5.3 KB |
| Shared JavaScript, every visitor downloads it | 485 KB compressed (2.0 MB raw) |
| Where the course content ships | inside the shared JavaScript, so every page carries every session |
| Whole site | 2.8 MB, 53 files; export takes about 6 seconds |

Projection if nothing changes:

| Scale | Pages | Site size | Files | Extra shared JS for every visitor |
|---|---|---|---|---|
| Today (13 listed, 4 written) | 13 | 2.8 MB | 53 | about 20 KB raw |
| 100 sessions | 100 | about 6 MB | about 150 | about 0.5 MB raw (about 150 KB compressed) |
| 1,000 sessions (100 categories × 10) | 1,000 + 100 category pages | about 40 MB | about 1,150 | about 5 MB raw (about 1.5 MB compressed) |

Hosting limits ([Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/)):
20,000 files per version on the free plan, 25 MiB per file. Even 1,000 sessions use about 6% of the file
limit. Hosting is not the problem. Static asset requests are free
([Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)).

**The real problems at scale:**
1. **Download size.** With content in the shared bundle, at 1,000 sessions every visitor downloads
   about 1.5 MB compressed of lessons they are not reading. Fix: each session's content loads with its own
   page only. On SDK 58, async routes are on by default for web, and static export links the right chunks
   into each page ([Expo async routes](https://docs.expo.dev/router/web/async-routes/)). The content must
   leave the shared registry: a small catalog (titles, order, districts) for the map, and the session text
   loaded per session.
2. **The shared JavaScript is already heavy (485 KB compressed).** A large part is the Reanimated animation
   library, used only for Cloudy's bob. Replacing it with plain CSS or React Native's built-in animation is a
   cheap first win.
3. **Writing is the real limit, not hosting.** A good session (idea, practice outputs recorded on a real
   machine, a believable mistake, a story, validation) takes an estimated 3 to 6 hours to write and review.
   1,000 sessions would be about 3,000 to 6,000 hours. At 100 sessions, the plan is to grow sessions in
   districts, reuse the Mistake Field Guide and concept library, and add authoring templates and checks.
4. **The home page cannot list 1,000 sessions.** The map shows districts; each district gets its own page
   (`/track/<n>/`); the search for a command or mistake is a static index built at export.

## 5. Phases

| Phase | What | Why first | Size |
|---|---|---|---|
| 0. Foundations for scale ✅ done 2026-12-25 (shared JS 485 → 346 KB gzipped; lessons per page; budgets in the build; openspec/changes/scale-foundations) | Split content out of the shared bundle (catalog plus per-session content); drop Reanimated for Cloudy; set a performance budget in CI (for example shared JS under 250 KB compressed, session page under 50 KB) | Cheap now, painful after 100 sessions | Small |
| 1a. Thin game slice | Station map with the 4 real sessions, one session fully reworked (stars, Cloudy reactions, a Mistake Field Guide card); then a student test with 3 to 5 students | Tests whether the game layer works before most of the effort goes in | Small to medium |
| 1b. Game layer v1 | The rest of phase 1: stars and ranks on every session, the full Field Guide, celebration moments; progress code carries the new fields. Shaped by what the 1a test shows | Biggest jump in feel, no new content needed | Medium |
| 2. New challenge types | Order, fill the blank, terminal quest, read the output | Variety; sessions stop feeling the same | Medium |
| 3. Finish Track 1 | Sessions 5 to 13 using the new types, plus the first district boss | A complete first district to test with students | Large (writing) |
| 4. Scale the writing | District pages, authoring templates, a content checklist in the validator, static search | Needed before about 30 sessions | Medium |

Student tests (docs/student-test.md) run after phase 1a and again after phase 3. The decision rule there
decides whether the game layer stays, changes or goes.

## 6. Owner decisions (2026-12-25)

1. World theme: **Nimbus Station**.
2. Look: **drawn map and world**.
3. Font: **one free, self-hosted display font** (picked and downloaded only after the owner approves the
   specific font file and its licence).
4. Order: **phase 0 (scale foundations), then a thin phase 1a slice and a student test, then the rest of
   the game layer** (updated by the owner the same day).
5. Still open: the session target for now (proposed: about 100 before planning for 1,000).
