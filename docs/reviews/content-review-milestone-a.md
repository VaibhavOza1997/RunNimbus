# Content review: Track 1 sessions 1–4 (task 9.4)

Reviewed 2026-12-25 against `guide-character` and `learning-content`. This checklist goes into the pull request description.

## Cloudy's lines (`onCorrect`, `onWrong`, `onAccept`): 11 lines read

- [x] Every line names what the student did or what to look at (none is only "Good job").
- [x] Wrong-answer lines point at the next thing to look at, often as a question, without blame or guilt.
- [x] No line mentions streaks, lost progress, time away or "letting Cloudy down".
- [x] No line recommends an unsafe command or contains a deliberate mistake (Cloudy lines have no mistake field; type-checked).

## AI suggestions: 6 challenges

- [x] Each risky suggestion has exactly one deliberate mistake, from the shared library: `m-rm-stray-space`, `m-chmod-777`, `m-sudo-own-files`, `m-secret-in-history`.
- [x] Two suggestions are correct (`ch-s01-list-all`, `ch-s04-echo-home`), so "flag everything" does not work.
- [x] Each suggestion starts with a `#` comment saying what was asked, so the student knows the goal.
- [x] The example token is visibly fake (`wx-EXAMPLE-not-a-real-token`).
- [x] Every wrong risk choice is clearly wrong once the concept is understood, with no trick wording.

## Copyable commands: teach blocks and corrected versions

- [x] None uses `sudo`, `--privileged`, a root user, `curl | sh`, or a literal secret (validator rule `unsafe-copyable` passes).
- [x] The deleting commands (`rm notes/done.txt`, `rm -r notes`, `rm -r ~/projects/old-builds`) only act on the folders the session itself creates or names, and the teaching text says deletion has no undo.
- [x] `read -rs` is explained, including that it shows nothing while typing (fixed during this review).

## Technical accuracy (checked against `src/content/tracks/track-1/recorded-output.md`)

- [x] `rm` on a folder fails with "Is a directory"; `rm -r` removes it.
- [x] A space in `rm -rf ~/projects /old-builds` makes two arguments.
- [x] `chmod u+x` changes `-rw-r--r--` to `-rwxr--r--`; `chmod 777` gives `-rwxrwxrwx`.
- [x] `export`, `echo $NAME`, `unset` and `history` outputs match the recording.
- [x] Practice terminal outputs are copied from the recording, with the edits listed there.

## Teaching order and wording

- [x] Each session runs teach → try it → what can go wrong → suggestion (enforced by the session player).
- [x] Every tested concept is taught first in the same or an earlier session (validator rule `teach-before-test`).
- [x] Stories use made-up first names and everyday situations (school server, shared screen).

## Still to check before the tester preview

- [ ] TalkBack pass on the Android emulator (tasks 7.2, 7.4).
- [ ] A reader outside the project reads all four sessions for clarity.
