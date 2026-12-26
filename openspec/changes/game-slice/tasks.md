# Tasks: Game slice

## 1. Data
- [x] 1.1 Mistake titles in the library; `MISTAKES` in the catalog with a drift test (D34)
- [x] 1.2 Progress schema 2: `stars`, `caught`, `recordSession`; migration and bad-entry tests (D33)
- [x] 1.3 `score.ts`: tally and stars, tested on session 3's real challenge (D31, D32)

## 2. Screens
- [x] 2.1 Session player reports stars and caught mistakes; completion screen shows them (test plays session 3)
- [x] 2.2 Station map on the home page (D35); reserves the phone layout's height before measuring
- [x] 2.3 Mistake Field Guide page and header link (D34); build fails if `sourceNote` reaches shared scripts

## 3. Check
- [x] 3.1 Type-check, lint, tests, build, audit-gate; browser pass at 360 and 1280 wide
- [x] 3.2 Fresh-context code review: nothing serious. Fixed: keep stars and cards for IDs a newer version may know (only malformed entries dropped); lint regex covers `content/`, `index.ts` and `.ts` spellings; caught card links only to written sessions; fixture formatting. Left: the last session's stars are not shown because the track-complete page replaces the completion screen (product choice for 1b).
- [x] 3.3 Architecture README rows D31 to D35; plan marked
- [ ] 3.4 Owner: run the student test (docs/student-test.md) with 3 to 5 students
