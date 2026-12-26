# Proposal: Game slice (phase 1a)

## Why
The owner's view after launch: the site works but feels plain next to game-style learning sites. Phase 1a of
`docs/plans/game-and-scale.md` builds a thin game layer on the 4 written sessions, so a student test can show
whether it helps before most of the effort goes in.

## What changes
- **Nimbus Station map** on the home page: Track 1 is the Terminal Deck, sessions are stops on a drawn path,
  Cloudy waits at the next stop. Pointer shortcut only; the text list stays the accessible path.
- **Stars per session** (1 to 3), from accuracy only: wrong answers and "show me". No timers, streaks or
  leaderboards. Replays never lower stars.
- **Mistake Field Guide** at `/field-guide/`: one card per mistake the practice AI makes. A card opens when
  you catch that mistake in a session, and works as revision.
- **Completion screen** shows the stars and any new Field Guide cards.
- **Progress schema 2** adds `stars` and `caught`. Schema 1 records load unchanged; the progress code carries
  the new fields because it uses the same validator.

## Not in this change
Ranks, celebration animation, the display font, more districts, reworked lesson text. They wait for the
student test (phase 1b).
