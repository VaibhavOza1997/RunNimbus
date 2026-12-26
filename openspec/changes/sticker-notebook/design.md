# Design: Sticker Notebook

## D36. Home is the app, not a landing page
The first visit shows a welcome (Cloudy, one sentence, Start session 1); a returning learner lands on the
station. The static HTML renders the welcome, so search engines and first-timers get a meaningful page; a
returning learner switches to the station after hydration.
- Rejected: keeping the landing page above the station. Its sections answered the mentor's scoping questions,
  which are for the team, not for learners.

## D37. Sticker visual language on the existing tokens
Ink outlines (`Colors.ink`), hard offset shadows (`Sticker.*`), a graph-paper background, a yellow highlight
sticker and a peach second sticker colour join the sky-and-ink tokens. The practice AI panel stays dark and
dashed so it never looks like Cloudy. New colour pairs are in the contrast test.

## D38. Bottom tab bar on every width
Station, Field Guide and You sit in a tab bar fixed to the bottom of the window, like an app, at every width
(centred, max 720 px). Sessions hide it (focus frame with a back button) so nothing competes with the
challenge.
- Rejected: a top nav on desktop and a tab bar on phones. React Native Web has no media queries, and a width
  measured after load would make the static HTML and the first paint disagree.

## D39. Two self-hosted fonts, Latin subsets
Rubik (variable, weights 400 to 800, 35 KB) for all text and JetBrains Mono 800 (21 KB) for the wordmark and
commands, both SIL Open Font License 1.1, served from the site (no third-party font host, CSP unchanged).
The owner approved the files on 2026-12-26. JetBrains Mono is served in ExtraBold only, so it is used
only for heavy titles (wordmark, mistake names); code keeps the system monospace at normal weight.

## D40. Ask before leaving a started session
Once the learner has answered anything, the back button opens a prompt (Keep playing / Leave session),
because a run is saved only when it finishes. Before the first action it leaves at once. In the focus
frame the wordmark is not a link, so the guarded back button is the only exit in the header.
- Rejected: the browser's confirm dialog. It blocks the page and cannot be styled or tested.

## Risks
- A returning learner sees the welcome for a moment before the station. Measured in the browser pass.
- The look may tilt young; the student test decides.
