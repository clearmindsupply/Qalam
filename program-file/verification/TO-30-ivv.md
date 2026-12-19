VERDICT: FAIL | TO-30 | round 1 | confidence: high

Deliverable: branch `wt/TO-30` in `/home/claude/wt/TO-30`, head `402427b` (5 commits on base `0ec53a1`, 33 files, +4415 -197). Seat report `reports/TO-30-report.md` (a claim). Spec MER-02-flow v1.1 with `baseline/flow/` mockups; Charter A-3 (AF-1 to AF-6, AF-10); rulings R-51, R-52, R-55, R-61, R-69 to R-77; TO-28 findings Q3 and Q4 after fix round 2. IV&V changed nothing in the worktree: `git status --porcelain` empty and head `402427b` before and after; two rebuilds left `dist/index.html` byte-identical. IV&V's probes and logs are under `/tmp/ivv30/` (`probe/*.probe.ts`, run from the worktree with their own Playwright config); screenshots are in `verification/TO-30-ivv/`.

Summary. The build is careful and close to the spec. The boundary module is the TO-28 prototype lifted whole with the R-77 box-edge change. The pen-down, settle and N-1 rules hold in code and in the browser, and the scoring path is build 4's. Every unit test and every browser test IV&V ran is green: flow.spec 61 of 61 twice, retry.spec 11 of 11 twice, and course, writing and scorer specs green. The 16 screenshots match the mockups. One defect blocks: the seat's concern 3, probed as the order asked, is a real failure. A correctly written لا is never checked by the pause or by the next word, at print size or 15 percent larger, and nothing on screen tells the learner. A learner who goes on writing then gets both words checked as word 1. That gives a false miss ("Check the dots ... Word 1 is لا"): the first try is spent, the XP is 0, and the item goes to review. In m1-l5 the same thing sets the wrong word. It affects 53 lesson items, 37 of them Listen and answer.

| AC | Result | Evidence |
|----|--------|----------|
| 1 AF-1 | NOT MET | Met for words over the size floor: flow.spec "AF-1, AF-2" sets a whole dictation with no Check press at both sizes; "AF-1: a stroke started past the gap" sets the word at that stroke's pen-up (under 400 ms, pen down before the pause could end); "AF-5 ... setting off" has Check word set the word. Not met for لا, as F-1 shows: probe P1, at both sizes and at 0.85x, 1.0x, 1.05x and 1.15x print size, gives no wait line and no check after a 4.6 s rest, with Check word left enabled. It is checked only at 1.3x. Applies to 53 items. |
| 2 AF-2 | MET | WritingExercise.tsx:722-794 (`commitFlowWord`: takeStrokes, `printRight` 3.1, sweep, answer slot, lift decided at the set) and :799-823 (sweep and lift timers from the commit). flow.spec asserts: print right edge within 2 px of `printRight`; the canvas's rightmost inked column within 3 px; the print's rows on the font's own rows at the baseline; no dry ink left; the answer slot set; the vowelled form spoken; no `.flow-ink-out` after 500 ms. Line full lifts after جامعة (word 4) at 1368 and after درست (word 1) at 390, as mockup 04 does (IV&V screenshots 04). Screenshots 01, 02, 04 and 07 at both sizes match the mockups (table below). |
| 3 AF-3, R-72 | NOT MET | The W1, W2 and S states, one retry with no XP, and the single decision per item are met. Code: WritingExercise.tsx:866-892 (`flowMiss`), :1004-1021 (`tryAgain`), :1024-1062 (`show`, `skipWord`), :700-716 (`decideSentence` calls `onAnswer(sentenceFirst)` once). tries.ts changed only by `endSentence`. Runner.tsx, run.ts, KeepRunner.tsx, review.ts, stats.ts and rewards.ts are unchanged (`git diff --stat` empty). flow.spec "AF-3, RT-14" and "W2, Show answer, S" passed twice. "XP and review results equal to build 4 for the same answers" fails for لا items (F-1). On m1-l3 "لا أفهم" written correctly with no Check press, the pause checks both words as لا and gives W1 (probe P2). Build 4 passes the same answer with Check, while flow gives 0 XP and a review miss. |
| 4 AF-4, FLOW_SETTLE | MET | No check while the pen is down. `evaluate` (WritingExercise.tsx:640-669) passes the stroke in progress with `up: null`, and `wordBoundary` then returns `writing` (boundary.ts:251, 260). A check that fires with a stroke in progress (Check word or Enter) is deferred to that stroke's pen-up through `atPenUp` (:890, :954-958). Dots after the body: `expectationFor` gets its marks and parts from the live targets every time (:655), and the grace is `0.75P` (boundary.ts:266-268). Settle: `settleFrom` is set at the W1 pen-up and again at each held pen-up (:888, :948-952). A pen-down under 600 ms is held and returns before `clearOverlay` (:926-933), so R-73 N-1 holds. flow.spec "AF-4" (a 3.6 s hold), F-1 a, b, c, d, F-13, Probes M, H2 and B3, "FLOW_SETTLE and R-73 N-1" (overlay pixels above 0, held strokes at alpha 60 to 110) and "Check word pressed while the pen is down" all passed twice. IV&V screenshot 03: two held strokes faint, green model and red marks kept. |
| 5 AF-5 | MET | settings.ts (`autoCheck` true, `checkPause` normal, with validators); backup.ts:144-145 (the two `raw ... === undefined` lines, verbatim to spec 7.3); Settings.tsx rows (copy verbatim to spec 12). Unit: settings.test.ts has 4 tests and backup.test.ts 2 new, all passing. e2e: flow.spec "the two settings ..." (persist, progress file both ways, Restore defaults), the three pause timings, and the setting off. IV&V screenshots 08 and 08b at both sizes. |
| 6 AF-6 UI | MET | Hint: WritingExercise.tsx:1340-1366, `ex.hint` in “ ”, `aria-expanded`, `aria-controls`; the item is remounted per appearance (Runner.tsx:194 and KeepRunner.tsx:278 keys), so the hint starts closed. Done: `offersDone` (sentence.ts), `endSentence` (tries.ts, verbatim to spec 6.2), and `done()` (:1065-1075) drops unchecked ink and calls `decideSentence` once. e2e on three of the 13 early-end items in the TO-29 audit, "Answers that are the start of another": m1-l2 نعم, m1-l5 نعم and m1-l1 بخير, plus course.spec بخير then شكرا. IV&V screenshots 05, 06 and 06b. The لا forms of m1-l2 and m1-l5 are hit by F-1. |
| 7 Singles unchanged | MET | The single path's `check`, `tryAgain`, `onStrokeStart` and bar match build 4 in effect (diffed against `0ec53a1`). InkPad changes do not touch the drawing or input of other pads (alpha defaults to 1; the extra `onStrokeStart` argument is ignored by FreeWrite and Compose). retry.spec single-word F-7 at 390x844: W1 240, W2 326, S 240. writing.spec 4 of 4, scorer.spec 19 of 19. |
| 8 AF-10 | MET | tsc, eslint and prettier all exit 0. vitest: 34 files, 373 passed. `npm run build` twice gives SHA-256 `52a5646e...ba79ea` both times, equal to the committed file and the report. flow.spec 61 passed in each of two runs; retry.spec 11 passed in each of two runs. CHANGELOG has 7 entries under `[Unreleased]`. scorer.ts and scorer.spec.ts are untouched (`git diff` empty). |

FINDINGS

- [MAJOR] F-1. Short words: لا is never checked automatically, and writing on turns a correct answer into a miss or a wrong word (the seat's concern 3).
  - Cause. `judgeable` (boundary.ts:216-222) compares the width of the ink's point box, which is the pen's centreline, with 0.6 times the narrowest live target's print advance width. That advance is `widthEm = textWidth / F` (WritingExercise.tsx:524; boundary.ts:182). Centreline ink is narrower than the advance by about a stroke width plus the side bearings.
  - Measured (probe A, skeleton ink at 208 px scaled to F, over all 885 multi-word lesson items and 4,342 word positions):
    - لا: print-shaped ink is 0.245F wide against a floor of 0.311F (0.6 x 0.518), a ratio of 0.79. It is the only word below the floor at print size.
    - Near the floor at print size: بلد 1.07, لقد 1.12, ما 1.20.
    - The floor fails لا in 71 word positions across 53 items (37 listen, 18 together, 12 written, 4 words-2), in every case where لا is a possible next word, early-end items included.
  - What the learner sees (probe P1, screenshots `P1-la-rest-1368.png` and `-390.png`): لا written at 0.85x, 1.0x, 1.05x and 1.15x print size gets no wait line and no check after 4.6 s. Check word stays enabled, and nothing says to press it. At 1.3x it is set.
  - Writing on. The next word's first stroke cannot finish لا, because the next-word rule needs the ink before it to be judgeable (boundary.ts:254). At the pause both words are checked as word 1.
    - m1-l3 copy "لا أفهم", written correctly after a 4.6 s rest on لا: W1 "Check the dots. Word 1 is لا ... This word has 0 dots. You wrote 4." The first try is spent, at both sizes and at every scale under 1.3x (`P2-la-then-afham-miss-1368.png`, `-390.png`).
    - m1-l5 "Answer no: this is a book." (لا is a full answer there): لا then هذا sets "هذا" as word 1, made from لا and هذا's first part. The alif and dot of هذا are left as unchecked ink with no wait line (`P3-la-hadha-set-as-hadha-1368.png`).
    - ما at 0.75x, the 25-percent-narrow hand TO-28 Q3 says stays above the floor, is not checked either, and ما then اسمك gives W1 "Word 1 is ما" (probe B2).
  - This breaks AF-1, and the AF-3 condition TO-28 round 2 item 5 states: "a correct word is never marked wrong because the next word followed". The report's LIMITS line ("never judged automatically in a probe run ... Real ink may be wider") understates the case and does not state the consequence of writing on.
  - Fix (needs a ruling, since the floor is a TO-28 Q3 value accepted under R-76): compare like with like. For example, carry each target's centreline width at F in `TargetShape` (the model skeleton's point width) and take the floor from that. Or make sure in some other way that each target's own print-sized centreline ink is judgeable, and that ink below the floor followed by a far body stroke is not merged into the next word. Add e2e at both sizes for:
    - لا at 1.0x on m1-l3 "لا أفهم", set by the pause and by the next word;
    - ما at 0.75x;
    - m1-l5 "لا هذا كتاب" written whole, finishing right.

    Then correct the report's LIMITS.
- [MINOR] F-2. A3.3 puts Today, drills and Keep writing in scope, but no e2e drives flow writing with its default settings outside the lesson Runner. The one Keep writing sentence test (xp.spec F-10) now turns automatic checks off (`checkWordsByHand`). The component and `decideSentence` are shared, so the risk is low. Fix: add one flow.spec case in Keep writing with default settings: write with `writeLineWord` and assert that the XP is added before Continue, as F-10 does.
- [MINOR] F-3. Departure 6 is behaviour the spec does not have: at phone widths, the W1 slip scrolls inside the bar when it would cover the line. It serves R-71 (1), since the re-queued item with a two-row answer line reached 45 px over the line, and it never triggers at 1368. Fix: the PM accepts it in a ruling under R-61, or the spec records it.
- [MINOR] F-4. The order says that with "Check words as I write" off, sentences "work as in build 4 plus Hint and Done". Spec 7.1 says the line still types words in place and never clears. The build follows the spec (departure 9), which the order's "exactly as the spec says" supports. Fix: the PM records which text governs.

Screenshots (IV&V's own, system Chrome, synthetic pen from 208 px skeletons; `verification/TO-30-ivv/`), compared with `baseline/flow/*.png`:

| State | 1368x912 | 390x844 |
|---|---|---|
| 01 writing word 2 | Matches: مرحبا typed in ink-2 and in the answer line; اسمي in fresh ink; the saffron wait line under it, part filled; the current slot saffron; Check word live. Pad 241 to 491. | Matches: pad 136 px, under a two-row answer line. |
| 02 ink to print (frozen at 190 of 380 ms) | Matches: print right of the saffron caret, ink left of it, Check word and Clear disabled. During the sweep the answer slot for اسمي is empty, and the saffron current mark has already moved to word 3. Spec 3.2 (slot set at 0 with a 380 ms `set-word` delay) says the same; mockup 02 draws the mark still on word 2. Cosmetic. | Matches. |
| 03 W1, next-word miss | Matches mockup 03: red verdict line, green model and red marks, the stroke that fired and one started inside the settle both at 35 percent, tools disabled, the same slip, score 59, bar top about 698. | Matches: held strokes run past the left edge; "Retries earn no XP." on the actions row. |
| 07 R | Matches: word 1 typed; missed ink and held strokes gone; nuqta at word 2's slot; banner beside Skip; Check word disabled until ink. | Matches: Skip and banner on one row, Check word below. |
| 04 line full (frozen at 160 of 240 ms) | Matches: the four words rising and fading after جامعة; no nuqta. After the lift (04b) the line is empty with the nuqta at the margin. | Matches: lift after word 1. |
| 05 Hint | Matches: "One answer: “Yes, I'm a student.”" pill under the prompt; Hide hint; nuqta at the margin; pad moved down 36 px. | Matches. |
| 06 Done offered | Matches: نعم typed; two blanks; the note; Done (secondary) beside a disabled Check word. 06b: Done gives "Every word right on the first try.", "Answer: نعم". | Matches: note on its own row, Done and Check word below. |
| Settings | Grading: "Check words as I write" with its note, then "Pause before checking" Short, Normal, Long and its note, after the pass score; wording verbatim to spec 7.3. | Same. |

Checks the order asked for, by name:
- No automatic check while the pen is down: holds (AC 4).
- Dots added after the body are not cut off: holds (AC 4).
- FLOW_SETTLE and R-73 N-1: hold (AC 4).
- R-75 split by score comparison:
  - The margin and gap are pinned (boundary.ts:128-129, 255).
  - The gap is measured from the far stroke's box edge nearest the ink (:229, :253, R-77 F-13).
  - The shape score is `100 x F^0.75` from the scorer's precision and recall at each target's slot (WritingExercise.tsx:558-566).
  - The diff against the prototype at `58f71f7` is only the geom import and the R-77 line.
  - Test count: the 35 lifted tests are unchanged, plus 8.
- XP and review equal to build 4: they are, apart from F-1, for the reasons in AC 3.
- Done per `endSentence`: yes.
- Hint shows `ex.hint`: yes.
- Speech per spec 8:
  - A set word: `sayChoice`, with `sfx('good')` only when it is not spoken or is the last word (:839-840).
  - A miss: `sfx('bad')` and `sayNow` of the expected word at pen-up (:875-876).
  - A filled-in word: `sayNow` unless it was already shown (:1046).
  - The sentence: `sayChoice` at 1100 ms (:857).
  - Done: `sayChoice` at once (:1073).
- Settings stored and carried by backup: yes (AC 5).
- Singles keep their Check: yes (AC 7).
- Concern 3: F-1.

Departures in the report: 1 (R-75 timing), 2 (settle also for a check fired mid-stroke, a superset), 3 (print placed by its ink box; `needsLift` keeps the advance), 4 (reserve over every state, a superset), 5 (`.flow-fade` rules added after flow.css, which is verbatim), 7 (wait line to `until`, per Q4), 8 (timers from the commit), 10 (legacy specs check by hand; flow.spec covers the automatic path), 11 (extra single-word F-7), 12 (test hooks) and 13 (right-to-left geometry; ScriptConfig carries the air) are reasoned and consistent with the rulings. 6 is F-3, and 9 is F-4.

Files outside the order's list: `src/writing/layout.ts` (`textBox`, `MARGIN` exported, for departure 3); `src/audio/speech.test.ts` (FL8); `flowLine.test.ts` and `sentence.test.ts` (both named in spec 14); and `tests/e2e/course.spec.ts`, `celebrate.spec.ts`, `words.spec.ts` and `xp.spec.ts` (`checkWordsByHand`, plus a Done assertion in course.spec under R-74 and R-83). All are listed in the report, small, and justified. TO-31's files, `src/course/`, `package.json` and the lockfile are untouched, and there is no new dependency.

Copy and standards: every new user-facing string matches spec section 12, in sentence case, with no exclamation marks. There are no em or en dashes in any added line. No TODO, TBD, XXX or lorem. Commit messages are Conventional Commits with both trailer lines. Writing-system data (`flowAir`) is in ScriptConfig.

Scope sweep: spec 11 FL1 to FL12 are all present; FL12 (XpPop) is unchanged as specified. Extras: `penDown()` is implemented but unused (the spec asks for it), test hooks (`data-tries`, `data-print-*`, the line geometry on `.flow-layer`), and F-3. Missing: nothing in the order beyond F-1 and F-2. Wiring the recognizer is the PM's step.

CHECKS RUN (all in `/home/claude/wt/TO-30` at `402427b`; system Chrome)
- `npx tsc --noEmit`: exit 0. `npx eslint .`: exit 0. `npx prettier --check .`: "All matched files use Prettier code style!", exit 0.
- `npx vitest run`: 34 files, 373 passed, exit 0.
- `npm run build` twice: SHA-256 `52a5646e5aedd5003471c0cfe6a07d56cdce7572450bd2bd7a046916fdba79ea` both times, `git status` clean.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test --workers=2 tests/e2e/flow.spec.ts`: 61 passed (5.1 min), exit 0.
- Same for retry, course, writing and scorer specs together: 49 passed (11, 15, 4, 19), exit 0. The F-7 logs: writing line 136 of 136 visible, top 378 in idle, W1, W2 and S at 390x844 and 360x780; single word W1 240, W2 326, S 240.
- Second run of flow.spec and retry.spec together: 72 passed (7.4 min), exit 0. No timing failure in any run.
- celebrate, xp and words specs (edited by the seat), `--workers=2`: 25 passed, 1 failed. The failure was `xp.spec.ts:148` at 1440x960, a frame count: 9 frames before the burst against "greater than 10". The seat did not change that test (its xp.spec edit is F-10 only, 4 lines), and the report names it as a load failure. Re-run alone with `--workers=1 tests/e2e/xp.spec.ts:148`: 3 passed. Not a defect.
- `git diff 0ec53a1..HEAD --stat` on scorer.ts, scorer.spec.ts, src/course, package files, TO-31's files and XpPop.tsx: empty.
- Prototype diff: `git show 58f71f7:tests/spike/proto/boundary.ts` against `src/writing/boundary.ts` shows only the geom import, the doc comment and the `beyond` box edge (R-77).
- Probe A (`/tmp/ivv30/probe/a-widths.probe.ts`, items from `scripts/items.ts` via vite-node): font metrics and skeleton widths for every word in 885 multi-word items. Results in `/tmp/ivv30/a-widths.json`.
- Probe B and B2 (`b-short.probe.ts`, `b2-short.probe.ts`): لا and ما at several scales on the flow line, with the Normal pause, at both sizes. Log in `/tmp/ivv30/b-short.log`.
- Probe C (`c-shots.probe.ts`): the screenshots. The sweep and lift were frozen by pausing their animations and holding only that timer's delay.

LIMITS
- Synthetic skeleton ink only. No real pen, no Edge, no Surface, no screen reader. Real hands may write لا wider, but it needs 1.27x print size to clear the floor.
- Equality with build 4 was checked from the code (the scoring and review modules are unchanged) and from the seat's e2e. Build 4 was not run side by side.
- The seat's "three runs each" claim was checked with two runs each. IV&V did not run the whole browser suite: it ran the five specs the order names plus the three legacy specs the seat edited.
- The pen-hover hold is unit-tested only; there is no in-app hover e2e. Pen-up cost on the Surface was not measured (the report gives 157 to 242 ms on this host).
- How often learners write لا at print size cannot be measured here. The 53 items are where it can happen.
