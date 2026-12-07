# TO-18 report: Write about it, Today, Practice scopes

Seat 02 ENGINEERING. Program PATH. Task Order TO-18 v1.
Worktree `/home/claude/wt/TO-18`, branch `wt/TO-18`, one commit on top of d20027d: 500fab1 (feat, dist rebuilt). Nothing pushed, no PR, no agents dispatched. `src/course/words.ts` and `src/course/words.test.ts` untouched.

## STATUS

DONE. All six acceptance criteria are met and tested. tsc, eslint, prettier, and vitest (149 tests, 17 files) are green. Two builds are byte-identical (sha256 68b6194874f5b90e...), equal to the committed dist. E2e: compose, today, freewrite, path, and words specs all pass; course.spec passes except the pen test "a full sentence is written one word at a time", which times out at its fixed 90 s cap under load 9 to 10 on 2 cores (R-22), and passes with the same body given a longer cap (see LIMITS).

## WHAT WAS BUILT

**a) Write about it** (`src/course/compose.ts`, `src/screens/Compose.tsx`)
- New part id `compose`, label "Write about it", last in PARTS after `together`. Generated when MODULES are assembled, for conversation modules only (38 lessons); letters units get none. It is in partsOf, routes (`course/<lesson>/compose`), path nodes (new "page" icon), progress, and the lesson page.
- One `compose` exercise per lesson: `prompt` is "Write 3 or 4 sentences in Arabic: " plus the lesson goal, dropping only clauses about hearing or noticing (hear, recognize, notice, read, compare form, reviewing). Grammar clauses such as "use كان and أصبح" stay, so the writing task drills the lesson's grammar (council-2 A3).
- 3 or 4 cues from the lesson's own full sentences (write items of 2+ words in written, drag, listen, together). All together items already written in an earlier lesson are excluded, so cues are the lesson's own. Ranking prefers statements about yourself and longer sentences. Sentences that contain one another, or differ only by a note like "(a woman speaking)", count as one cue. A goal that says "ask" gets a question cue. Cue wording: a one-sentence first-person statement becomes "Say you live in Chicago." (I, my, me turned to you, your), a question becomes `Ask “Where are you from?” (to a man)`, and anything else is quoted, as in `Say “This city is beautiful.”`. I read every generated task for all 38 lessons.
- The screen reuses Free write's ruled page. I moved the pad background, pen tools, the Claude check hook, and the review panel into `src/screens/writingPage.tsx`. FreeWrite now uses them, with its DOM unchanged, and freewrite.spec passes.
- With a key, Check with Claude sends the existing request shape, with the task as "What I meant to write". The review shows on the page as in Free write, except the "Practice these" button, which would leave the page.
- Without a key, Done. Either way, the lesson's sentence for each cue is shown vowelled, with a speaker button, and the learner marks each one "I wrote this" or "Not yet". Finish turns on when every cue is marked and records `recordPart(lesson, 'compose', marked, cues)`.
- The summary offers Back to lesson, Write again, and Next lesson. The lesson page shows "Wrote N of M sentences".
- `isGraded` is false for compose, so it is never recorded to review, never in the review index, and never counted as graded. The Runner never plays it (`case 'compose': return null`).

**b) Today** (`src/course/today.ts`, route `today`, card on top of both home tabs)
- Order: up to 5 due Review items, then pen items (recall and dictation, alternating) from studied lessons, then 2 New words checks from the current unit. With no progress, the current unit is used.
- "Current unit" means the lesson of the most recently finished part, or the next lesson once that one is complete. The path's course-order next node would send a Part Two learner back to Alif Baa (R-04: Cal studies out of order).
- Total is 12. If too few pen items remain, trailing non-pen Review items step aside first, then the checks, until pen is at least half.
- Seeded by the local date: the same session all day, a new one the next day. Answers go to review like any round. Exit returns to the tab it started from.
- The card reads like "12 items, 8 with the pen: 2 to review, 8 to write from what you have studied, and 2 new words."

**c) Practice scope** (`src/course/drills.ts`, `src/screens/Home.tsx`)
- Scopes are now `all`, `studied`, a module id, or a lesson id.
- "What I have studied" covers lessons with any finished part. It appears once there is progress and is then the default for plain `#/practice`. Explicit choices route to `practice/<scope>`, including `practice/all`.
- Picking a module, or a lesson in it, shows a lesson picker (a select labelled with the module's unit label, for example "Chapter 3: My father's family").
- drillPool and drillSet take optional progress. Drill exit returns to `practice/<scope>`.

**d) Home**
- The brand is an h1 (accessible name "Qalam", Arabic aria-hidden).
- Below 760 px the header wraps. Sideways scroll at 390 px was 29 px on d20027d and is 0 now, with the Today card, scope chips, and picker showing.

**e) README and CHANGELOG**
- README:
  - Removed "Part Two is not written yet".
  - Added Today, Start, the lesson page route (tap a unit title for its conversation), Write about it, and Practice scopes.
  - Says test builds arrive by message, not from Releases (Get it and Update).
  - Updated the layout list.
- CHANGELOG Unreleased: three Added lines and two Changed lines.

## FILES

- New: `src/course/compose.ts`, `src/course/today.ts`, `src/screens/Compose.tsx`, `src/screens/writingPage.tsx`, `src/course/compose.test.ts`, `src/course/today.test.ts`, `tests/e2e/compose.spec.ts`, `tests/e2e/today.spec.ts`.
- Changed:
  - `src/course/types.ts` (ComposePartId, PARTS entry; `parts` typed with a `compose${string}` pattern so lesson files need not list it)
  - `src/exercises/types.ts` (ComposeExercise)
  - `src/exercises/run.ts`, `src/exercises/Runner.tsx`, `src/course/review.ts`, `src/course/index.ts` (assembly), `src/course/drills.ts`
  - `src/App.tsx`, `src/screens/Home.tsx`, `FreeWrite.tsx`, `LessonOverview.tsx`, `CoursePath.tsx`, `path.ts`
  - `src/styles.css`
  - Tests: `course.test.ts` (authored-part loops, nextAfter with compose), `drills.test.ts` (scopes), `path.test.ts` (compose node), `tests/e2e/course.spec.ts` (two tests now expect the compose part)
  - `README.md`, `CHANGELOG.md`, `dist/index.html`

## ACCEPTANCE

1. Every conversation lesson ends with a compose node, and letters units have none: path.test.ts "ends every conversation lesson with a Write about it node". Also compose.test.ts, and path.spec "every unit has one node per part" walks every node, compose included.
2. Compose works with a mocked key and without a key: compose.spec.ts has 3 tests.
   - No key: Done, model sentences, marks, Finish, progress {best 2, total 4}, review empty, lesson row, path node done.
   - Next lesson and Write again.
   - Mocked key: request shape matches Free write's (headers, model, json_schema, PNG image, the "Image size" line, "What I meant to write" with the task), the review shows, there is no Practice these button, marks, Finish, progress recorded, review empty.
3. Today:
   - Unit test "is at least half pen items" runs 5 progress states × 9 tap counts × 4 pen counts of due Review items. It also checks size ≤ 12, order, counts, no duplicates, determinism by day, and studied-only sources.
   - E2e (today.spec): the card on both tabs, 12 items starting with the 2 due Review items, then a pen item, exit back to the starting tab. A new learner runs a session to the end.
4. "What I have studied" is the default with progress (today.spec e2e), with drill counts matching drillPool and the drill route `drill/copy/studied`. The lesson picker narrows to m1-l3, and its drill draws only from that lesson. With no progress, "Whole course" is the default.
5. Home has one h1 named "Qalam" on both tabs, and no sideways scroll at 390 px on `''`, `practice`, and `practice/ak1` (today.spec).
6. Checks below; README and CHANGELOG updated.

## EVIDENCE (on 500fab1's tree)

- `npx tsc --noEmit` exit 0; `npx eslint .` exit 0; `npx prettier --check .` "All matched files use Prettier code style!".
- `npx vitest run`: "Test Files 17 passed (17) / Tests 149 passed (149)".
- `npm run build` twice: sha256 68b6194874f5b90e... both times; `git status` clean after commit.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test` compose, today, freewrite, path: "19 passed (2.3m)", load average 7.8.
- course and words specs: 20 passed, 1 failed, load average 10.1. The failure is "a full sentence is written one word at a time", target closed at the 90 s describe cap.
  - The same test body, copied with a 400 s cap: "1 passed (1.5m)".
  - The base build d20027d passed it in 1.3 min under the same load.
  - Per-word pen writing measured 29.2 s (this build) against 30.4 s (base), with page fps 61.5 against 61. So this is not a regression (R-22).
- course-writing.spec was not run: this order adds no `write` items. Compose items are a separate kind, and Today reuses existing items through `asMode`.

## LIMITS AND CONCERNS

1. **Path nodes once TO-17 merges.** TO-17 already brings lessons of 25 to 30 words to 9 nodes (5 New words parts plus 4). Adding compose makes 10 for those conversation lessons. Today's row holds 9 slots of 88 px at 1440: the sheet content is about 818 px and 10 nodes need 880.
   - Integration must choose one: 80 px slots from 922 px up, a wider `.home` (about 1010 px), or wrapping.
   - It must then raise the "at most 9" checks in path.test.ts, words.test.ts, and path.spec ("9 nodes on one line at 1440").
   - On this branch alone the maximum is 9 and every check passes.
2. **Merge overlap with TO-17.** Both branches edit `src/course/course.test.ts`. Keep my nextAfter lines, which have compose after together. Also, PARTS now includes `compose`, which is undefined at runtime on letters lessons even though it is typed as an array. Any TO-17 code that loops over PARTS must use `?? []`, as `sentencesOf` in words.ts already does.
3. **Continue still points at the first part in course order.** The path's Continue card picks the first unfinished part in course order (R-27, unchanged), while Today uses the lesson worked in last. A learner working in Part Two sees Continue point at Alif Baa. Not changed here; worth aligning later.
4. Write about it prompts in Parts Two and Three are long, because they keep the goal's grammar clauses on purpose. With a key, the learner still self-marks after Claude's review, so every compose record means the same thing (sentences written out of cues).
5. The README line "Practice the mechanics: sample sets on the home screen" is stale from before this order. I left it, as it is outside the order's README items.
6. Full `npm run check` was not run as one command; its parts were run separately as listed.

## PM correction (IV&V F-1, R-45)

The question-cue rule above is corrected: when the goal asks you to ask something, a question from the lesson is among the cues only if the lesson writes one. ak2-l1 writes no question, so its four cues are statements. README carries the corrected rule (TO-22).
