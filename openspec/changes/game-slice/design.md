# Design: Game slice

## D31. Stars measure accuracy, computed outside the flow
`src/core/session/score.ts` watches the flow's events (state before, event, state after) and keeps a tally:
wrong answers (near misses on typed answers do not count), whether "show me" was used, and the mistakes
finished. 3 stars = no wrong answers and no help; 2 = one or two wrong answers; 1 = finished.

- Rejected: storing the tally inside `FlowState`. It would mix scoring into the lesson state machine that the
  existing 8.x tests pin down; a separate pure function is testable on its own and removable.
- Rejected: time-based scores. The product rule is that rewards measure learning only.
- Applies to every written session at once instead of reworking one session by hand (the plan said "one
  session fully reworked"): the rule is generic, so per-session work would only have added cost.

## D32. A mistake counts as caught when its challenge is finished, help or not
The Field Guide is revision, not a trophy shelf; locking a card because "show me" was used would hide the
explanation from the student who needed it most. Stars already reflect the help.

## D33. Progress schema 2: `stars` and `caught`
Both fields are optional on read: schema 1 records load with `{}` and `[]`. Malformed entries (stars
outside 1 to 3, IDs that are not short strings) are dropped one by one instead of failing the record.
Entries for sessions or mistakes this version does not know are kept, so an older app never erases what a
newer one saved. Still
no names, timestamps or identifiers. Newer-schema records keep their version, as before.

## D34. Catalog carries mistake titles; the Field Guide page may read the mistake library
`MISTAKES` in `src/content/catalog.ts` maps each mistake to its title and session (tested against the
library), so the completion screen shows card names without loading lesson files. Only
`src/app/field-guide/**` may import `@/content/mistakes` (about 2 KB of explanations); the lint rule still
blocks the registry and session files there.

## D35. The station map is a pointer shortcut
The SVG map is hidden from screen readers and skipped by keyboard; the existing text list of sessions stays
the accessible route, so nothing is announced twice and nothing depends on the drawing.

## Risks
- The look may still read as "a website with a map". The student test decides; phase 1b adds art and font.
- Stars could push students to avoid "show me". The note on 1 star invites a replay instead of judging.
