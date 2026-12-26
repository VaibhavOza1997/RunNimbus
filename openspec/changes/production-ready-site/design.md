# Design

## Context

Expo SDK 58 static web export (`expo-router`, react-native-web), styles via `StyleSheet` and
`src/ui/theme.ts`. Strict CSP: `script-src 'self'` plus one hash; inline styles allowed (D16). No new
packages (Rule 1, CLAUDE.md). Owner decisions on 2026-12-25: one home page with URLs kept; light "sky and
ink" look. Copy and positioning were drafted with the copywriting, product-marketing and obviously-awesome
skills; the positioning is a hypothesis until the student test (docs/student-test.md) runs.

## Goals / Non-Goals

Goals: a first-time visitor understands what RunNimbus is, who it is for and how it differs from asking an
AI in the first screen; every screen shares one accessible look; shared links show a title and description.

Non-goals: new content or sessions; analytics; new fonts or packages; dark mode (rejected below);
Android styling; a separate marketing site; deploying (owner's step).

## Visual system

| Token | Hex | Use | Contrast |
|---|---|---|---|
| paper | #F8F7F4 | page background | – |
| surface | #FFFFFF | panels, list rows | – |
| ink | #15233F | body text, headings | 14.6:1 on paper |
| inkMuted | #4B5567 | secondary text | 7.0:1 on paper |
| line | #E1DDD5 | borders, dividers | non-text |
| sky | #1C66C6 | the one brand colour: links, primary button, focus ring | 5.2:1 on paper, 4.8:1 on skySoft; white on sky 5.6:1 |
| skySoft | #E4EEFA | Cloudy's backdrop, "next up" row, step numbers | non-text background |
| terminalBg | #17212F | code blocks, practice terminal | – |
| terminalText | #A8DDAE | terminal output and code | 10.5:1 on terminalBg |
| aiBg / aiBorder / aiLabel | #1E1B33 / #9C8FE0 / #FFD580 | practice AI panel (dark, dashed: unlike Cloudy) | label 12.0:1, text #E8E6F5 13.6:1 |
| success / warning / error | #1D7A4C / #A85A06 / #B3261E | result text and borders on light | ≥ 4.7:1 on paper and surface |

Ratios are computed in task 1.2 with a script and must pass before merge.

Type: one family, the system UI stack, with the system monospace for commands. Scale (px): 40 / 28 / 22 /
18 / 17 body / 15 / 13, weights 400 / 600 / 800, line height 1.5 for body. The headline carries the
personality: 800 weight, tight leading, slightly negative tracking. No uppercase labels, no single-word
accents, no arrows glued to link text.

Layout: left-aligned, content column capped at 1040 px (hero) and 720 px (reading). Hero is two columns
that wrap to one below about 760 px using flex-wrap, so it needs no JavaScript measurement (static export
renders without a window).

```
┌ RunNimbus ☁            Sessions  Privacy ┐   header (every page)
│ [Continue bar: Welcome back. Next up: …] │   returning learners only
│ A free terminal course for beginners     │
│ Learn the terminal.        ┌───────────┐ │   hero: text left,
│ Then check the AI.         │Practice AI│ │   live suggestion panel right
│ One sentence…              │ 1 ls -la  │ │   (wraps under on phones)
│ [Start session 1]          │ Safe? Risk│ │
│ Free. No sign-up. …   ☁    └───────────┘ │
│ How a session works  1 Learn 2 Try it …  │   a real sequence, so numbered
│ Why not just ask an AI?  [comparison]    │
│ Track 1: …  4 of 13 ready  [list]        │
│ Questions  (4 short answers)             │
└ Privacy · Source code · Report a problem ┘   footer
```

Principle: spend the boldness in one place, the hero's live practice-AI panel, which is the product's core
loop shown with session 3's real `chmod 777` suggestion (D28). Everything else stays quiet: borders instead of shadows, radius by
level (panel 14, button 10, chip 6), no gradients, no entrance animations.

Plan review against generic defaults (frontend-design): cream page with terracotta accent avoided (cool
sky accent, near-neutral paper); near-black with neon green removed (that is today's look); identical card
grid avoided (only the session list uses rows, and it is a real list); no eyebrows above every heading (one
category line above the H1 only, sentence case).

## Decisions

Numbered after the foundations change, whose decision log already uses D1 to D24.

**D25. Light "sky and ink" visual system (owner decision 2026-12-25).**
- Rejected by author: refined dark (navy + amber). Closer to today's look; less distinct from generated dark pages.
- Rejected by author: follow device light/dark. About twice the design and testing for a prototype.

**D26. One home page at `/`, URLs kept (owner decision 2026-12-25).** The hero and argument sit above the
existing session list; returning learners get a Continue bar first. Unwritten sessions show their working
titles marked "Still being written", so the page shows what Track 1 will cover without claiming it exists.
- Rejected by author: separate landing page with the list moved to `/track/1`. Breaks links already shared and changes the done/share pages.

**D27. Page metadata as React 19 `<title>` and `<meta>` elements.** React 19 moves them into the document head,
both in the static export and in the browser, so no inline script is added and the CSP is unchanged.
`postexport.mjs` fails the build if any page has no title, or if `/` or `/start/track-1/` lacks a
description and Open Graph tags.
- Rejected after testing: `expo-router/head`. Its tags did not reach the exported HTML in this setup (no
  `<title>` in any page of `dist/`); found by the new postexport check.

**D28. The hero example is session 3's flawed `chmod 777` suggestion, shown read-only** through
`AiSuggestionPanel` with its "May contain mistakes" label and no copy action (ai-suggestion-review spec).
The visitor taps the line they would not run, or presses "Show the answer"; either reveals the risky line,
the risk and the safer command. Nothing is scored on the home page. The text is read from the session content, so it cannot drift from the course.
- Rejected after review: session 1's `ls -la`. It is a correct suggestion, so it showed no mistake.
- Rejected by author: answering on the home page. Challenge scoring stays in the session player.

## Review resolution

Three fresh-context reviews (comprehension, zoom-out, design critic) of the plan and first build led to:
the session 3 example (D28); a plain paragraph instead of a comparison table, with every statement about AI
assistants and safety checks checkable in the repo; Cloudy introduced before the name is used; one H1 per
page; header and footer inside the scroll view; separate text tokens for dark blocks (`onDark`,
`onDarkMuted`, `focusOnDark`) after light text tokens were found on dark panels; part names read from the
session player so the home page cannot drift; a contrast test over every real token pair.

## Risks / Trade-offs

- Copy is a hypothesis → if testers say they mostly learn from videos, the "Why not just ask an AI?" section
  is rewritten (docs/student-test.md decision rule).
- Changing the theme touches every screen → screen tests and a browser pass on every route (task 4).
- System fonts look different per device → the scale and weights carry the identity, not the face.
- react-native-web `Head` must render at export time → verified in dist before merge; resolved by D27.

## Migration Plan

Visual-only plus new home sections; no stored-data change, so saved progress keeps working. Deploy is the
owner's step after merge.

## Open Questions

None blocking. The positioning will be revisited after the first testers.
