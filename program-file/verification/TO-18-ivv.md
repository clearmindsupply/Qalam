VERDICT: PASS WITH FINDINGS | TO-18 | round 1 | confidence: high

Scope: TO-18 v1 (ENGINEERING, connected writing per unit, Today session, Practice scope). Deliverable: worktree /home/claude/wt/TO-18, branch wt/TO-18, one commit 500fab1 on feat/full-course d20027d (29 files, 2204+, 447-). Seat report: reports/TO-18-report.md, read as a claim. IV&V did not modify the worktree: builds went to /tmp/to18-b1 and /tmp/to18-b2, every Playwright run used `--output=/tmp/...`, all harness scripts ran from /home/claude/scratch/IVV-TO18, and `git status --porcelain` is empty after the run. Base for comparisons: /home/claude/wt/REVIEW, detached at d20027d, clean.

Summary: all six acceptance criteria are met. Write about it closes all 38 conversation lessons and no letters unit, works with a mocked key and without one, and never touches review. Today held at least half pen items in 600 random states. "What I have studied" is the default once there is progress. Home has one h1 and 0 px of sideways scroll at 390 (base: 29 px, no h1). The build is reproducible and equals the committed dist. Three MINOR findings: one README sentence overstates the question-cue rule, a few generated cues read awkwardly, and the compose part is typed as always present. One timing test in course.spec times out in full-file runs on this loaded host; it passes alone at parity with base (R-22).

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | src/screens/path.test.ts:50-62 "ends every conversation lesson with a Write about it node, and no letters unit" passes (`npx vitest run`, exit 0, 149 of 149). IV&V dump (scratch dump.ts): 38 of 38 conversation lessons (m1 5, ak1 13, ak2 10, ak3 10) end with part `compose`; 0 of 10 letters units have one. path.spec "every unit has one node per part" passes. Built page: node `Part Two, Lesson 3, Write about it, done` with the page icon (img/TO-18/w1440-12-path-ak2.png). |
| 2 | MET | tests/e2e/compose.spec.ts: 3 passed, exit 0. Without a key: Done, models, marks, progress {best 2, total 4}, review null, lesson row, path node done (:40-98). With a mocked key: page.route on api.anthropic.com (:133-170), fake key `sk-ant-test`, request shape checked (Bearer header, model, json_schema, PNG, "Image size", "What I meant to write: My answer to this task. ...") and Practice these absent (:172-216). IV&V walk without a key at 1440 and 390: Done, compare, marks, Finish; stored {best 2, total 4}; no review entry from compose; no console or page errors. |
| 3 | MET | src/course/today.test.ts:41-57 (5 progress states x 9 x 4) passes. IV&V sweep (scratch today-sweep.ts), 600 random progress and review states over 4 days: 0 failures; minimum pen share 0.50; size at most 12 (12 in 521 runs); at most 5 Review; no item twice; Review, then writing, then checks; writing only from studied lessons; same session within a day. today.spec.ts:37-81: 2 passed, including a new learner run to "Today complete". Walk: card "12 items, 10 with the pen: 10 to write from what you have studied, and 2 new words." |
| 4 | MET | today.spec.ts:83-124 passes. src/course/drills.ts:90 `defaultScope`. Walk at 1440 and 390: with progress the checked chip is "What I have studied"; with none it is "Whole course" and the studied chip is absent. Lesson picker labelled "Chapter" in Part One, 14 options, routes to practice/ak1-c3. |
| 5 | MET | today.spec.ts:126-140 passes. IV&V measured `scrollWidth - clientWidth` at 390x844: 0 on course, practice, practice/ak1, practice/ak1-c3, today, the compose page, and compose after Done. Base d20027d at 390: 29 px and 0 h1 on course, practice, practice/ak1. TO-18: 1 h1 on Home (accessible name "Qalam", Arabic aria-hidden, src/screens/Home.tsx:33) on both tabs at 390 and 1440. |
| 6 | MET (R-22 for one timing test) | tsc, eslint, prettier exit 0. vitest 17 files, 149 tests. Two builds byte-identical and equal to the committed dist (sha256 68b6194874f5b90e54c00ed8827b4071b78ee5041c9d862ad215652c22fd983d). E2e green: compose 3, today 4, path 9, words 6, freewrite 3, dragdrop + speech + writing + scorer 35. course.spec: 14 of 15 in full-file runs; "a full sentence is written one word at a time" timed out at its 90 s cap twice, passed alone 4 of 4 (TO-18 58.9 s and 63.8 s, base 59.5 s and 59.4 s). README: "Part Two is not written yet" removed; Today, Start, lesson page route, Write about it, scopes, and test builds by message at README.md:17, 57-61, 75, 79-84. CHANGELOG.md:29-31 and 35-36 under [Unreleased]. |

Execution items and constraints

| Item | Result | Evidence |
|------|--------|----------|
| a) Compose built from the lesson | MET | src/course/compose.ts:56 prompt = "Write 3 or 4 sentences in Arabic: " + goal; :27 drops only receptive clauses. Only 4 lessons lose clauses: ak2-l4 (hear case endings), ak3-l5 (recognize verb forms), ak3-l6 (notice nouns, compare form VII), ak3-l10 (reviewing). Every lesson has 4 cues. All 152 cues trace to the lesson's own write items with identical ar, say and en (compose.test.ts:43-63, and the IV&V dump). |
| a) Pad and Claude check reused | MET | Free write's page split into src/screens/writingPage.tsx. Diff against the old FreeWrite.tsx shows code moved, not changed: same background, check, error and review panels. freewrite.spec passes 3 of 3. |
| a) Arabic and vowelling | MET | No new Arabic is written. Cues and models are the lessons' existing sentences, each with a `say` field (0 of 152 without), spoken through `sayNow(c.ar, c.say)` (Compose.tsx:134). course.test "every Arabic item can be spoken from a vowelled form, ... Write about it included" passes. Junction vowelling in the existing content: see O-1. |
| a) Nothing copied from Al-Kitaab or Alif Baa | MET | Compose writes no new text. Prompts come from the authored goals, cues from authored sentences, and the template words are generic. No barred character names in any cue (0 hits on the R-17 Tier A list). Sampled across modules: m1-l4, ak1-c3, ak2-l3, ak3-l6. |
| a) Not graded, not to review | MET | run.ts `isGraded` excludes compose; review.ts records nothing for it (compose.test.ts:87-94). |
| b) Today | MET | src/course/today.ts; route at App.tsx:57; card on both tabs (Home.tsx:75). Seeded by `dayKey` (today.ts:113). |
| c) Scopes | MET | drills.ts:82-104; Home.tsx:147-189; existing scopes kept (drills.test.ts "keeps the whole course and module scopes"). |
| d) Home h1 and 390 px | MET | See AC 5. |
| e) README and CHANGELOG | MET, with F-1 | See AC 6. |
| f) Tests and runs | MET | Unit and e2e tests exist as ordered; all runs listed below. |
| No content wording changes | MET | No alkitaab*, alifbaa, module1 or vocab* file in the diff. |
| No new dependencies | MET | package.json and package-lock.json unchanged. |
| src/course/words.ts untouched | MET | Not in the diff. |
| Commit message and trailers | MET | `feat:` subject; Co-Authored-By and Claude-Session lines present. Branch has no upstream; nothing pushed. |
| Plain sentence-case copy, no em dashes | MET | 0 em or en dashes in added lines outside dist (the only hits are test assertions that forbid them). 0 exclamation marks in added UI strings. 0 italics in the new CSS. New UI strings are sentence case. |
| Placeholders | MET | 0 hits for TODO, TBD, XXX, FIXME, lorem, "[insert" in added lines outside dist. |
| Fabrication | MET | tsc resolves every import. No new packages. Report numbers recomputed: 38 lessons, 149 tests in 17 files, sha256, 19 passed (3+4+3+9), 29 px to 0 px, 3 Added and 2 Changed CHANGELOG lines, the card text. One overstated claim: see F-1. |
| Scope | MET | No unrequested features. Write again, Next lesson, the Practice exit route `practice/<scope>`, and the "Compare with the lesson instead" fallback on a Claude error serve the ordered flows. |

FINDINGS
- F-1 [MINOR] README.md:82 says "A goal that asks you to ask something gets a question among the cues." This is false for ak2-l1. Its prompt says "ask about the rent", but none of its 4 cues is a question, because the lesson has no question among its writing items. compose.ts:158-162 finds none and keeps the statements. The seat report states the same rule with no exception. compose.test.ts:75-81 tests the six lessons that do get a question cue (m1-l1, m1-l2, m1-l4, m1-l5, ak1-c6, ak2-l3) and leaves ak2-l1 out without saying why. Fix: change the README sentence to "When the goal asks you to ask something, a question from the lesson is among the cues, if the lesson writes one." Add a comment to compose.test.ts:75 naming ak2-l1 as the lesson with no question to draw on. Correct the report. A question writing item for ak2-l1 would be content work for a content order, not this seat.
- F-2 [MINOR] A few cues read awkwardly after the mechanical rewording (compose.ts:64-97). Evidence is the IV&V dump of all 38 tasks.
  (1) ak3-l4: "Say you said that the museum is old."
  (2) ak3-l3: "Say your grandmother used to tell us a story every night." The rewording handles I, my, me, mine and myself, but leaves "us" in the first person.
  (3) m1-l5: three of four cues are about a book, and one is "Say “No, this is a book.”", which makes no sense without the question it answers (لا هذا كتاب next to نعم هذا كتاب).
  Fix: in cueOf, quote the sentence instead of rewording it when the body starts with "I said", "I told" or "I asked", or contains we, us or our. In composeOf, add to `clash` that two sentences differing only by a leading نعم or لا are one cue. Regenerate and reread m1-l5, ak3-l3 and ak3-l4. Note, not for this seat: m1-l1's cue "Say “Hello. I'm fine, thank God.”" models وعليكم السلام, which is the reply. That comes from the lesson's own gloss "Hello.", which a content order would fix.
- F-3 [MINOR] src/course/types.ts:50 types `parts` as `Record<\`compose${string}\`, Exercise[]>`, so `lesson.parts.compose` type-checks as always present. Letters lessons have no such array at runtime. A loop over PARTS that indexes `lesson.parts[p.id]` without `?? []` compiles and then throws on a letters lesson. Every current call site guards (words.ts:167, compose.ts:116, Compose.tsx:24, LessonOverview's `?? []`), and the seat disclosed the risk in its report (concern 2). But TO-17 is changing code that loops over PARTS, and that merge is next. Fix: type the compose entry as `Partial<Record<ComposePartId, Exercise[]>>`, so the compiler enforces the guard. Add `?? []` or `!` at any call site that then fails to compile.

OBSERVATIONS (outside this order, not counted in the verdict)
- O-1 Some vowelled sentences in existing content have wrong vowels where two words meet, and Write about it now shows them large as "how the lesson says each one". Nine cues in 8 lessons put a sukun before the definite article: m1-l4 مِنْ القاهِرَة, ak2-l1 مِنْ الجامِعَة, ak2-l6 مِنْ اليَوْم, ak2-l7 مِنْ الكِتاب, ak3-l3 حَكَتْ الحِكايَة, ak3-l4 عَنْ الوَقْف, ak3-l6 تَغَيَّرَتْ اللُّغَة, ak3-l7 عَنْ السِّياسَة, ak3-l8 مِنْ الفَرَنْسِيَّة. Full vowelling wants مِنَ ال، عَنِ ال، and -تِ ال. These come from the word-by-word `say` forms that already exist and already show on New words example cards (IntroCard.tsx:69). TO-18 was barred from content changes. The PM should route this to a content or builder polish order.
- O-2 A brand-new learner's Today is 5 items, all pen work, with no New words checks. Unit 1 (ab-u1) has 5 writing items and no New words part (R-30). The card says "5 items, 5 with the pen: 5 to write from this unit.", so it does not overstate. "About 12" holds once the learner has more to draw from.
- O-3 course.spec "a full sentence is written one word at a time" runs close to its 90 s limit on this host with both builds. Base took 84 s in a full-file run. TO-18 timed out twice in full-file runs at load 3 to 9 and passed alone at the same speed as base (see AC 6). This is not a regression. The PM may raise that limit.
- O-4 README.md:161 "Below the course on the home screen, sample sets try each exercise type on its own." is stale and contradicts the CHANGELOG. The text predates this order and the seat flagged it; it belongs in the next docs pass.
- O-5 README.md:17 now says test builds are not on the Releases page, as the order and LEDGER 02:05 have it. Charter D8 and AC-11 still expect a GitHub pre-release. If one is published later, this line changes.
- O-6 With TO-17 merged, the longest rows reach 10 nodes. R-39 assigns that to TO-22. On this branch the maximum is 9, and path.test "at most 9" passes.

CHECKS RUN (in /home/claude/wt/TO-18 unless noted)
- `git log --oneline feat/full-course..HEAD` -> 500fab1 only; `git diff --stat feat/full-course...HEAD` -> 29 files; `git branch -vv` -> no upstream. Exit 0.
- `npx tsc --noEmit` -> exit 0. `npx eslint .` -> exit 0. `npx prettier --check .` -> "All matched files use Prettier code style!", exit 0.
- `npx vitest run` -> "Test Files 17 passed (17) / Tests 149 passed (149)", exit 0.
- `npx vite build --outDir /tmp/to18-b1` and `/tmp/to18-b2` -> exit 0 both. sha256 of b1, b2, dist/index.html and `git show HEAD:dist/index.html` -> 68b6194874f5b90e54c00ed8827b4071b78ee5041c9d862ad215652c22fd983d for all four.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test <spec> --workers=1 --output=/tmp/...`:
  - compose.spec -> 3 passed (30.9 s), exit 0, load 2.8
  - today.spec -> 4 passed (20.2 s), exit 0, load 5.4
  - path.spec -> 9 passed (1.9 m), exit 0, load 4.7
  - words.spec + freewrite.spec -> 9 passed (1.5 m), exit 0, load 7.4
  - dragdrop + speech + writing + scorer -> 35 passed (1.5 m), exit 0
  - course.spec, full file -> 14 passed, 1 failed (sentence test, 90 s timeout), exit 1, at load 7 to 9 and again at load 3 to 5
  - base course.spec in /home/claude/wt/REVIEW, full file -> 15 passed, exit 0, sentence test 1.4 m
  - sentence test alone, `-g`: TO-18 1.3 m pass and base 1.3 m pass; then alternating with `--timeout=180000 --reporter=json`: TO-18 58.9 s and 63.8 s, base 59.5 s and 59.4 s, all pass
- course-writing.spec not run. IV&V computed its item set (scratch items.ts, the spec's own loop) on base and on TO-18: 1529 items each, identical hash d075ffefd0e85762. TO-18 adds no scored writing items.
- `npx vite-node` scratch scripts in /home/claude/scratch/IVV-TO18, all exit 0:
  - dump.ts: 38 tasks, 4 cues each, 0 without `say`, 0 letters lessons with compose. Full text in compose-dump.txt; all 38 read.
  - today-sweep.ts: 600 states, 0 failures, minimum pen share 0.50.
  - ask.ts: ak2-l1 has no question cue and no question writing item.
  - dropped.ts: only 4 lessons lose a clause, all receptive.
- `node walk.cjs` (headless Chrome, file:// dist, 1440x960 and 390x844) -> exit 0. Fresh and seeded Home, Practice studied, ak1 and ak1-c3 picker, Today start and 14 steps, compose without a key to Finish, lesson row. Overflow 0 everywhere, Home h1 = 1, no console or page errors. Screenshots in verification/img/TO-18/ (12 files).
- `node base.cjs` -> base 29 px overflow and 0 h1; TO-18 0 px and 1 h1, at 390 on 3 routes.
- `node path.cjs` -> compose node aria-label "Part Two, Lesson 3, Write about it, done".
- Sweeps: `git diff feat/full-course...HEAD -U0 -- . ':!dist'`, grepped for placeholders, em and en dashes, exclamation marks and italics. Results above.

LIMITS
- Chrome on Linux only. Not tested: Edge on the Surface, real pen pressure, and palm rejection; strokes were mouse and CDP pen events.
- No Arabic voice. Speech was faked or absent, so "Hear sentence" was checked as a call to sayNow with the `say` text (compose.spec), not as audio.
- Claude was never called. With-key behavior is verified only against the mocked response, so real review quality on a multi-sentence page is unverified.
- The host was shared and loaded (load 3 to 9 on 2 cores). Timing results are R-22 grade, not quiet-machine grade.
- `npm run check` was not run as one command. Its parts were run separately, as above.
