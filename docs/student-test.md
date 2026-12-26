# RunNimbus student test

Used for the tester preview of sessions 1–4 (task 10.6) and again for the full test of all 13 sessions.
It checks the main success measure for the prototype: do newcomers finish, and does the
"check the AI suggestion" loop teach them something?

## For the person running the test

- **Who:** 2 or 3 people for the preview, and 5 to 10 for the full test. Each should know the basics of
  one programming language and have used the terminal little or not at all. Testers must be 13 or older.
  If a tester is under 18, ask a parent or guardian before the test.
- **Order matters.** Ask Part A first, before the tester sees RunNimbus or the note below, so their answers
  are about their own experience and not about our idea. Then send the preview link and the note. Ask Part B
  after the sessions.
- **Find testers through people you know** (a teacher, a classmate, a coding club organiser). No cold
  messages to strangers, no sign-up form, no mailing list, and nothing is offered or paid in return.
- **What to send:** the preview link and the note below. Nothing else is needed: no sign-up, no install.
- **Collect no personal details.** Don't write down names, emails, ages, schools or anything that
  identifies someone. Label answers "Tester A", "Tester B", and so on. Don't record screens or voices.
- **Don't help during the sessions.** Where a tester gets stuck is the finding. Note it; don't fix it.
- **Afterwards:** summarise the answers in `docs/student-test-results-a.md` (preview) or
  `docs/student-test-results.md` (full test), still without names.

## Note for testers

> Thanks for trying RunNimbus. It's a free, short course about using the terminal. Each session takes a
> few minutes: it explains one idea, lets you try it, and then shows you a suggestion from a practice AI
> that might contain a mistake. Your job is to decide whether it's safe.
>
> Please do sessions 1 to 4 on your own, in one sitting or over a few days, on a phone or computer. There
> is no sign-up, and your progress stays on your device. Nothing you type is sent anywhere.
>
> Afterwards, answer the questions below. There are no wrong answers: if something was confusing, that is
> the most useful thing you can tell us. Please don't include your name or any personal details.

## Part A: before the sessions (ask first, in a chat or message)

These are about what the tester already does, not about RunNimbus. Don't mention RunNimbus, AI checking
or Cloudy until Part A is done. Ask about real past events; if an answer is "I usually…" or "I would…",
ask for the last time it actually happened.

1. **When did you last have to type something into a terminal?** What were you trying to do? (If never:
   what did you do the last time instructions told you to "run this command"?)
2. **Where did the command come from?** A tutorial, a video, a README, an AI assistant, a friend, something
   else?
3. **Did you know what every part of it did before you ran it?** If not, what did you do: run it anyway,
   look it up, ask someone, give up?
4. **Has a command ever gone wrong for you, or nearly?** What happened, and how did you fix it?
5. **What have you already used to learn the terminal or Docker, if anything?** Which one did you stop
   using, and why?

## Part B: after sessions 1 to 4

1. **Did you finish all four sessions?** If not, where did you stop, and what was on the screen?
2. **Roughly how long did each session take?** (Under 5 minutes / 5–10 / 10–20 / more than 20.)
3. **Which part was most confusing?** Name the session and what you were trying to do.
4. **Was there a time you didn't know what to do next?** What did you see on the screen?
5. **When the practice AI's suggestion had a mistake, could you tell why it was risky?** Pick one example
   and explain it in your own words.
6. **Did you ever accept a suggestion and then find out it was risky?** What did the explanation say, and
   did it change what you thought?
7. **Think of the command from Part A (question 1).** Would anything in these sessions have helped with it?
   Which part, or why not?
8. **Point to one message from Cloudy, the guide, that helped or got in the way.** What did it say?
9. **Is there someone you'd send this to?** If yes, you're welcome to send them the link now (only if you
   want to). Either answer is useful; a "no, because…" tells us the most.
10. **Anything else?** Bugs, things that looked broken on your device, or what you'd want to learn next.

## Deciding what it means (fixed before any test)

- **The problem is real for this group** if at least half the testers describe, in Part A, a real recent
  time they ran or nearly ran a command they didn't understand. Fewer than that: the "check the AI" angle
  is weak for them; lead the home page with "get comfortable in the terminal" instead.
- **The loop teaches** if at least half can explain one risk in their own words (Part B, question 5).
- **With only 2 or 3 testers, a poor result means "ask more people", not "drop the idea".**
- Part A, question 5 and question 2 give the real alternatives (video, docs, AI, friends). Update the
  positioning to match what testers actually used, not what we expected.

## What we look for in the answers

| Question | Tells us | Change it would lead to |
|---|---|---|
| A1–A4 | Whether newcomers really run commands they don't understand, and where those come from | Home page headline and the "Why not just ask an AI?" section |
| A5 | What they use today and why they stopped | Positioning against the real alternative |
| B1, B2 | Completion and session length (target: Track 1 in 1–2 weeks of short sessions) | Trim or merge long sessions |
| B3, B4 | Confusing screens or wording | Rewrite that step, prompt or hint |
| B5, B6, B7 | Whether the "spot the risk" loop teaches, and whether it fits their real problem | Change mistakes, risk choices or explanations |
| B8 | Whether the guide character adds value | Change Cloudy's lines or role |
| B9 | Whether they pass it on (a real action, not a promise) | Input for the share page and launch |
| B10 | Bugs and device problems | Bug fixes before the full test |
