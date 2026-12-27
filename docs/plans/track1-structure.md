# Track 1 draft structure: questions, answers and teaching

Merged from three research reports (a review of s01–s04, learning design, and rival products including Google's Kubernetes comic), 2026-12-26.

**Status: accepted by the owner on 2026-12-26, all six recommendations in §9 (metaphor B, 13 sessions with processes in s06, about 8–12 scored stages, percentage star formula, weather.py thread from s04, build order: §7 fixes and engine #1–#4 first).** The star formula switches on once sessions reach about 8 scored stages; with today's 2–5 stages it would be harsher than the current rule. Two citations carried over from 02 are **unverified**: Shute 2008 (feedback) and teachtogether.tech (Greg Wilson).

## 1. Principles

1. **One picture that grows.** Each session adds one piece to the same mental model, and no piece is ever thrown away later.
2. **Teach before you test.** Nothing appears in a question, option or copyable line until a Learn screen has explained it. Today, numeric `chmod`, `./`, `&&` and `env | grep` break this rule.
3. **Ask first, then tell, then practise with less help.** Start with a short low-stakes prediction, then a worked example, then tasks where the help fades (copy, then fill a blank, then goal only).
4. **Wrong options are real beginner mistakes.** Each one comes with its own feedback. The right answer must never be guessable from its position or length.
5. **Judgement, not suspicion.** About 30% of Practice AI suggestions are correct, and some correct ones look scary. Learners say *why* a suggestion is safe or risky. Evaluation without a "why" raised homework scores but not exam scores (arXiv 2607.27586).
6. **Earlier ideas come back.** Every session has review items from earlier sessions, and anything missed returns once at the end.
7. **Stars measure accuracy only.** Every choice the learner gets wrong counts the same. There are no streaks, timers, XP or leagues.
8. **Short screens, quick hands-on.** No screen goes over 60 words, and the first interaction comes within 2 screens.

## 2. The mental model the track builds

> A **command** starts a **program**, which runs as a **process**. It runs **as a user**, **in a folder**, with **settings** (environment), and it may **listen on a port**. A **container** is that same process given its own private files, network and users. An **image** is the packed recipe it starts from: image is to container as **class is to object** in the language you already know.

It is built in this order: location → paths → arguments → users/permissions → environment → pipes/errors → **processes** → ports → container = isolated process → image vs container → container lifecycle → ports through the container wall → config/secrets → Dockerfile → non-root → capstone.

The misconception to drop explicitly: **"a container is a small VM you log into."** s07 opens with "a container is a process", never with "like a VM".

## 3. The 13-session map

**Main disagreement settled: keep 13 slots and put processes into s06; do not add a 14th session.** Reason: the plan is built on 13, and a server is the first long-running process learners meet, so processes pair with ports. 01's other gaps land in s02 (`cat`), s03–s04 (`./`, PATH) and s05 (pipes, exit codes). `nano` is real-run only, because the s11 Dockerfile is assembled in-app.

Practice AI phases: **A** = obvious (one line, mistake in plain sight); **B** = hidden (3–5 lines, the comment claims it is safe, scary-but-correct items appear); **C** = subtle (two plausible flaws, pick the most serious, plus a verify step). The weather.py thread runs from s04 to s13.

| # | Title | New concepts | Reviewed | Misconception targeted | AI items (correct/flawed, phase) | Story thread |
|---|---|---|---|---|---|---|
| 1 | Your first commands | prompt; program + flags + arguments; **spaces separate arguments**; `pwd`/`ls`/`cd`/`cd ..`; hidden files; no output can mean success | — | "My files vanished" (wrong folder) | 1/1 A (flawed: `ls` before sharing a folder misses a hidden settings file) | Maya |
| 2 | Files and folders | `/` root; absolute vs relative paths; `~`, `..`; `mkdir`/`touch`/`cp`/`mv`/`cat`; `rm`, `-r`, `-f`; `>` overwrites | s01 location, spaces | "A path is a path"; "`rm -rf` asks first" | 1/2 A (correct: `rm -r ~/projects/old-builds`) | Dev; make `~/projects/weather` |
| 3 | Users, root and permissions | `whoami`/`id`; reading one `ls -l` line piece by piece (including `d`); `u g o a` + `r w x`; `chmod u+x`; **`./` means "here"**; `sudo`; least privilege | s02 paths, `ls -l` | "`sudo`/`777` fixes errors"; "`777` only lets others run it" | 1/2 A (correct: `chmod u+x deploy.sh`) | Priya |
| 4 | Settings and history | env vars, `$NAME`, `export`/`unset`; children inherit, the parent doesn't; `PATH`; history file; `read -rs`; link to `os.environ`/`process.env`; `&&` (one line) | s03 users, `./` | "`export` is permanent"; "quoting a token hides it" | 1/2 A | Leo; **weather.py** needs an API token |
| 5 | Pipes, errors and installing safely | `\|`, `grep`; exit codes, reading `No such file` and `Permission denied`; package managers; `curl … \| sh` risk | s02 `>`, s04 env | "An error message is noise"; "piping a script from the web is fine if the site looks real" | 1/2 B (correct: a real `sudo apt install`; plus one `broken` item showing an error) | install weather.py's library safely |
| 6 | Processes, localhost and ports | process, `ps`, Ctrl‑C, `kill`; a server = a process listening on a port; `localhost`; "address already in use"; 127.0.0.1 vs 0.0.0.0 | s03 users (whose process?), s05 errors | "localhost = the internet"; "closing the window stops nothing / stops everything" | 1/2 B | run weather.py on port 8000 |
| 7 | Images and containers | container = isolated process; image vs container (class vs object); "works on my machine" | s06 process, s04 env | **container = small VM** | 0/2 B | "works for me, not for Leo" |
| 8 | Run, stop and tags | `docker run/ps/stop/rm`; **files disappear with the container**; tags; `:latest` is not a version | s06 `ps`/`kill`, s02 `rm` | "`:latest` = newest and stable"; "container files last forever" | 1/2 B | run a Python image |
| 9 | Publishing ports | container localhost is not your localhost; `-p host:container`; bind to `127.0.0.1` | s06 ports and binding | "localhost inside = my laptop" | 1/2 B | reach weather.py in its container |
| 10 | Config and secrets | `-e`, `--env-file`; never bake secrets in; `docker inspect` shows env | s04 history/tokens | "env vars are secret"; "a secret in the image is hidden" | 0/3 C | pass the token safely |
| 11 | Writing a Dockerfile | `FROM` (pinned), `COPY`, `RUN`, `CMD`; build context; `.dockerignore`; image layers | s05 supply chain, s10 secrets | "a Dockerfile builds a container"; "`COPY . .` is harmless" | 1/2 C | Dockerfile for weather.py |
| 12 | Running as non-root | `USER`; root in a container still matters; file ownership | s03 (main review), s09 | "root in a container is harmless" | 1/2 C | harden weather.py's image |
| 13 | Capstone: ship weather.py | **no new concepts** | everything, mixed | all of the above | 2/4 C (multi-line, mixed categories) + real-run steps | ship it; Maya, Dev, Priya and Leo return |

Total: 12 correct, 28 flawed (30%), spread unevenly so there is no pattern. From s05, every session has at least one `broken` item with a real error. **As written (D47):** 12 correct, 29 flawed; s10 has 0/4 and s11 1/3 so each keeps a recorded `broken` item.

## 4. Session template (about 12 minutes)

| Part | What happens | Interactions | Text budget |
|---|---|---|---|
| 1. Hook | A problem scene (and up to 3 panels if the owner picks a metaphor, §9.1), then one **predict** question. Unscored. | 1 | ≤40 words |
| 2. Learn | 3–4 screens, one idea each, each ending in a one-tap check. Unscored. The first time a pattern appears, show a worked example. | 3–4 | ≤60 words + ≤4 code lines per screen |
| 3. Try it | 3–4 **goals** with fading help (copy, then fill a blank, then goal only). One predict-the-output before a command. Unscored. | 3–4 | ≤25 words per goal |
| 4. What can go wrong | A peer story (vary its shape), then "what one step would have prevented it?" Unscored. | 1 | ≤90 words |
| 5. Check the suggestion | 2–4 Practice AI items, each with 1–4 stages. **Scored.** | 2–4 | suggestion ≤5 lines (≤8 in s11–s13); options ≤15 words |
| 6. Review | 2 items from earlier sessions (one from the previous session, one from 3+ back), in a new context. **Scored.** | 2 | ≤40 words |
| 7. Replay | Each scored stage missed in this run comes back once. Unscored. | 0–3 | — |
| 8. Wrap | 3-line recap, Field Guide card, concept map update. | 0 | ≤40 words |

Reading level about US grade 7: sentences ≤20 words, new terms ("token", "group", "script") defined on first use.

## 5. Question-type catalogue

Engine column: ✅ exists in `src/core/content/types.ts` today; ◐ partly; ❌ needs new schema.

| Type | Purpose | Stage | How wrong options are written | Feedback | Engine |
|---|---|---|---|---|---|
| **Predict (hook)** | Make the learner curious; bring their wrong picture into view | Hook | Their likely wrong guesses ("the files were deleted") | No right or wrong verdict; the Learn part answers it | ❌ |
| **One-tap check (MCQ)** | Check recognition right after teaching | Learn, Review | Real misconceptions; 3 options of similar length; order shuffled | Feedback specific to the option picked, then retry | ❌ standalone (only as `riskChoices`) |
| **Predict the output** | Build the mental model by tracing (`cd x; cd ..; pwd` → ?) | Try it, Review | Results of a specific wrong model (e.g. treating a relative path as absolute) | Show the recorded output and name the misconception | ❌ |
| **Order the steps** (Parsons, tap to order) | Plan a sequence without having to type | Learn/Try it, s05+ and s11 Dockerfile | One step that doesn't belong (`sudo`, `:latest`) | Show the first misplaced step and why | ❌ |
| **Fill the blank** | A step from copying towards recall | Try it | Matched against accepted answers; near misses get hints | Near-miss hint, as today | ◐ (`TypedFix` pattern, only inside challenges) |
| **Goal task** | Use commands for a reason; practise navigation and file operations | Try it | — | Done when the goal is met; a nudge after 2 off-track commands | ❌ (terminal only matches patterns, no goals) |
| **Judge the suggestion** | Accept or flag | Check | — | Cloudy line | ✅ |
| **Why is it safe?** | Make accepting a reasoned choice | Check (correct items) | Plausible fears ("`-r` deletes everything") | Per option | ❌ (correct challenges end at judge) |
| **Name the risk** | The core learning step: say *why* | Check (flawed items) | The beginner's actual wrong model, written from the mistake's `explanation` | Per option | ✅ (`riskChoices`; per-option feedback ❌) |
| **Tap the faulty line + pick the fix** | Find the bug in context | Check | Fixes that are close but still risky (`chmod a+x` vs `u+x`) | Per option | ✅ `TapFix` |
| **Type the fix** | Produce the answer, not just recognise it | Check | — | Near-miss hints | ✅ `TypedFix` |
| **Read the error** (`broken`) | Understand what `Permission denied` or `No such file` tells you | Check, s05+ | Wrong causes that beginners assume | Per option | ◐ (`broken` kind exists; error output is not shown as a separate step) |
| **Most serious flaw** | Prioritise between plausible problems | Check, phase C | Second flaw is real but lower risk | Explain the ranking | ❌ |
| **Verify** | Transfer to real tools ("which command would show you?") | Check, phase C | Commands that change things or don't reveal the problem | Show the recorded output | ❌ |

Checklist on every suggestion and in the Field Guide: **What does it change? As whom? Who can reach it? Can I undo it?**

## 6. Scoring and stars

- **Scored:** every stage of Check the suggestion, and the Review items. **Unscored:** Hook, Learn checks, Try it, the story question and Replay, so learners can explore without fear.
- **A wrong flag costs the same as a wrong accept.** Both count as one wrong answer. The current code already does this: a judge-stage miss counts in `score.ts`. Keep it, because calibration needs both kinds of mistake to matter.
- **New star formula** for about 8–12 scored stages (2–5 today): first-try accuracy, **3★ ≥ 90%, 2★ ≥ 70%, 1★ finished.** Today 3+ wrong gives 1★ (`score.ts` `starsFor`), harsh with 10 stages.
- **"Show me"** (still offered after 2 misses, as today) costs only that stage, counting it as wrong. It no longer caps the whole run at 1★.
- **Replay:** missed stages return once before Wrap. Replays never change stars; they mark the concept as practised. Replaying a whole session keeps the best score.
- Using the "nudge" rung of the stuck ladder (§8) is free. Only "show me" counts.

## 7. Fixes to s01–s04 that need no engine change (in order)

1. **Stop the right answer always coming first and being the longest.** Reorder by hand, and make options similar in length: s02 l.67–74; s03 l.59–73 and l.94–100; s04 l.84–100. This is a stopgap until engine change #1.
2. **Replace distractors nobody believes** with real misconceptions: s02 l.73–74 → "`rm -rf` stops to ask before deleting a folder"; s03 l.64–65 → "`777` only lets others *run* it, not change it"; s03 l.99–100 → "`sudo` is fine because it's my own home folder"; s04 l.87–88 → "`export` saves the token permanently".
3. **Teach what is tested.** In s03, add a line on `u g o a` and say "`777` means everyone may read, change and run". Change the tap options l.71–73 to symbolic forms only (`u+x`, `a+w`, `o+w`). In s04, add one sentence on `&&` (used in the right option l.94), or remove it. Remove `env | grep APP_MODE` from the s04 script (l.123) until s05.
4. **Make taught lines work in the practice terminal where a script can do it.** Add patterns for `./hello.sh` (s03), `read -rs WEATHER_TOKEN` and `export WEATHER_TOKEN` (s04), and add a `start` to s04. Check first that `src/core/terminal/terminal.ts` (l.53–71) matches scripted patterns before known programs; if not, this is engine change #3.
5. **Add one item to s01 and change the mix of the others.** s01 gets a flawed item: `ls` before sharing a folder misses the hidden settings file (category `secrets`), fixed with `ls -a`. Add scary-but-correct items to s02 (`rm -r ~/projects/old-builds`) and s03 (`chmod u+x deploy.sh`). Add a relative-vs-absolute path item to s02.
6. **Relabel** `ch-s02-stray-space` from `works-but-risky` to `broken` (s02 l.57). Change "The real token" to "Your token" (s04 l.84).
7. **Split s03's Learn part:** walk through one `ls -l` line piece by piece, including the `d`, and define "group" and "script". Explain `./`.
8. **s01 Learn:** add "spaces separate arguments" (the s02 story depends on it) and "no output can mean it worked". **s04 Learn:** add a bridge to `os.environ`/`process.env`, a definition of "token", and a note that child programs see exported values.
9. **Add `cat`** to s02 Learn (it is already canned in practice at l.97) and `/` as the top of the filesystem.

## 8. Engine changes, ranked by learning value ÷ effort

1. **Shuffle options** at render time, with the seed fixed per attempt. *Tiny effort; without it, scores mean nothing.*
2. **`Choice.feedback?`** for feedback per option. *Small.*
3. **Practice terminal fixes:** handle `./script`, a `read` builtin, a `chmod` that changes state (so `x` appears), and "Permission denied" before `chmod`. *Small to medium.* **Done (D44):** `./script`, a `chmod` that changes state, `ls -l` built from it, and "Permission denied" before `chmod`. `read` now waits for input, with variables, `history` and `&&` (D45).
4. **"Why is it safe?" step** for `correct` challenges, reusing `riskChoices`. *Small.*
5. **A nudge rung** before "show me" (`CloudyLines.nudge?`). *Small.*
6. **End-of-session replay** of missed stages (flow state only, no storage). *Small to medium.*
7. **Standalone question blocks** `mcq` and `predict` in Hook, Learn and Review, plus **cross-session review references**. *Medium; this unlocks principles 3 and 6.*
8. **Try-it goals** checked against terminal state (cwd, files). *Medium.*
9. **New star formula** (percentage, per-stage show-me). *Small, but it changes tests and the meaning of saved progress.*
10. **Order-the-steps** (tap to order, accessible without dragging). *Medium.*
11. **Phase C steps:** most serious flaw, verify, broken vs risky. *Medium.*
12. **Concept map** built from `conceptIds`. *Medium (UI).*
13. **`story` panel block** plus art, only if §9.1 picks B or C. *Medium, plus drawing time.*

## 9. Open decisions for the owner

1. **Metaphor and comic-style panels**
   - A. No metaphor: Cloudy narrates plainly, and peer stories carry the stakes.
   - B. **(Recommended)** One metaphor, used only where things get abstract (s07–s13): image = sealed recipe kit, container = one kit being cooked, plus a "where the picture breaks" line, and class vs object for those who code. The shell sessions are concrete enough on screen already. Low cost.
   - C. The full food-truck world from 03 in all 13 sessions, with ≤3-panel cold opens and risk gremlins. Strongest identity; needs the `story` block, about 39 drawings, and care to stay accurate.
2. **Session count**
   - **Keep 13 and put processes into s06 (Recommended)**: it matches the plan and processes pair naturally with ports.
   - Go to 14 with a dedicated processes session, as 01 proposed.
   - Keep 13 by merging s11 and s12 to free a slot.
3. **Scored stages per session**
   - **About 8–12, as in §4 (Recommended).**
   - 15 or more (more practice, much more writing).
   - Keep today's 2–5.
4. **Star formula**
   - **Percentage first-try, with show-me costing only its stage (Recommended).**
   - Keep the current count-based rule.
   - Stars for the Check part only, with Review shown separately.
5. **The weather.py thread**
   - **One app from s04 to s13 (Recommended)**: it gives every session a purpose.
   - Each session stands alone.
   - Thread only from s07 onward.
6. **Order of the build**
   - **Fix content (§7) and engine #1–#4 first, then write s05–s13 to this template (Recommended).**
   - Write all remaining sessions first, then upgrade.
   - Build engine #1–#8 before any more content.
