VERDICT: PASS WITH FINDINGS | TO-30D | round 2 | confidence: high

Scope: re-check of round 1 findings F-1 to F-14 (`verification/TO-30D-ivv.md`) against spec v1.1 (`baseline/MER-02-flow-design.md`), the regenerated mockups (14 pages, new state 07-retry), flow.css, the seat report's "Fix round 1" table (a claim), and R-71 and R-72. Also re-checked: anything the fixes touched. Scripts and evidence are in `verification/TO-30D-ivv-r2/`.

| AC | Result | Evidence |
|----|--------|----------|
| 1  | MET | Every section 3 bullet is still decided with values. F-1's settle rule is now specified (5.2) in terms TO-30 can build: a timestamp compare at pen-down, the held mark set at `onStrokeEnd`, `setAlpha`. The round 1 edge gaps are closed (see the F table). New edge: N-1 (MINOR). |
| 2  | MET | 14 PNGs present (7 states x 2 sizes), and IV&V opened and looked at all 14. All 14 HTML pages reopened in the system Chrome at their sizes. Each matches its PNG pixel for pixel: 0 differing pixels. Each has 0 console messages, 0 errors, 0 requests, no sideways scroll, both fonts loaded and no write-body overflow. Boxes equal spec 10, including the new 07 rows (bar 818 at 1368, 712 at 390). |
| 3  | MET | No U+2014 or U+2013 in the spec, flow.css, the 15 HTML files or the report. Copy is unchanged apart from moved strings. 5.3 is extended with the settle row. tries.ts existing functions are unchanged. `endSentence` is guarded. R-72 rules F-12. |
| 4  | MET | Section 13 now lists 9 items (item 9 is `FLOW_SETTLE`). |

ROUND 1 FINDINGS

| F | Result | Evidence |
|---|--------|----------|
| F-1 MAJOR | CLOSED | Rule (5.2 and 0): after a W1 that came from the next word's pen-down, a pen-down is Try again only once the pen has been up for `FLOW_SETTLE` (600 ms). The clock starts when W1 appears and restarts at every pen-up. An earlier stroke is drawn, held at 35 percent and never checked, and the bar stays in W1. Buttons act at once. A W1 from a pause or from Check word keeps today's immediate pen-down. Buildable: InkPad already lets a pen through in W1 (`unlockPen`, InkPad.tsx:217). The decision is a timestamp compare in `onStrokeStart`. The held mark is `setAlpha` at the new `onStrokeEnd`. `penDown()` = `active.current !== null` exists today. Closes the hole: the stroke that lands 100 to 400 ms after W1 can no longer start the retry, so the retry is spent only after a rest or by the button. The e2e (14, "Settle") covers it: a second stroke at 200 ms, W1 still shown, both held strokes drawn, then Try again after the settle; plus button and pause cases. Constant in FL1, section 13 item 9, and R-72. Mockup 03 shows two held strokes. One gap: N-1. |
| F-2 | CLOSED | The lift is decided at the set and runs 380 to 620 ms. The time is stated the same in 0, 2.5 and 3.2 (the 3.2 row at 380 and the row at 620). The nuqta never marks a slot that fails `needsLift` (2.4); mockup 04 has no nuqta mid-lift. Unchecked ink does not hold the lift and is not moved. Off-pad points are kept (2.3); this matches `toPoint`, InkPad.tsx:192, which does not clamp. Narrow-room e2e added. |
| F-3 | CLOSED | One formula, `printRight = min(inkRight, marginX - 8, prevPrintLeft - 0.3F)` (3.1). "Closes up" is deleted. `data-print-right` is present in the mockups (1083 and 816 at 1368; 307 and 158 at 390). In 01 at 1368, the box right edge of `right:55` = 1144 - 55 = 1089 = 1083 + 6 padding. The AF-2 test reads it. `printRight` is in FL1. |
| F-4 | CLOSED | backup.ts in FL7, with both `raw.X === undefined` lines (7.3). The test sets non-defaults first. |
| F-5 | CLOSED | `.checkbar .retry-note { margin: 0 }`. In 07-retry the banner's computed margins are 0 and it sits 14 px after Skip. The banner keeps today's markup (`p.retry-note.retry-now`, role status, tabindex -1). Other `.retry-note` users (Runner.tsx:195, KeepRunner.tsx:279) are outside the bar. At 760 px and under, `:has(.retry-note)` gives Skip and the pill one row and Check word the next (07-390). State R is described (5.4) and mocked (07). FL12 covers the `focus` prop. |
| F-6 | CLOSED | Reserve = the tallest of every accepted answer, each with all its words (7.2). Mockup 06's script measures both ["نعم","أنا","طالب"] and ["نعم"] and takes the max. |
| F-7 | CLOSED | `h = evenCeil((above + ascent + descent + 0.12 + below) F)` in 2.1 and FL1. It gives 250 and 136 (recomputed: 2.40F gives 249.6 and 134.4, rounded up to even). The unit test checks that h follows `flowAir`. |
| F-8 | CLOSED | Recorded as a phone-width limit (6.1, 10). The F-7 replacement runs on a Listen and write item with no Hint (10, 14). "148 px at 1368" checks out: 675 - 527. |
| F-9 | CLOSED | Mock ink now comes from 208 px skeletons. The 390 word 2 ink has its alif in 01, 02 and 03 (`TO-30D-ivv-r2/p03-390-pad.png`). Section 14 tells the e2e to do the same; R-72 rules it. IV&V re-measured the seat's figures with `skel.mjs` on dist: body points kept against the 208 px skeleton are آدم 57 percent at 104 and 37 at 56, درست 76 and 51, اسمي 106 and 84. These match spec 14. |
| F-10 | CLOSED | (a) 2.6.5. (b) 2.7, typed words placed with `right:`; mockups confirm. (c) FL11 `offersDone` in sentence.ts. (d) `penDown(): boolean`. (e) `BarAction.className`; the mockup renders `btn btn-secondary flow-done`. (f) The idle primary is always in `.checkbar-actions.is-idle` (01 and 07 DOM confirm). (g) `.has-flow .aword.is-skipped.is-new` gives a computed delay of 0 s against 0.38 s for a set word, and none under reduced motion. |
| F-11 | CLOSED | `if (s.words.length < 2) return s;` plus a unit case: `startSentence()` stays not done and `sentenceFirst` stays false. |
| F-12 | CLOSED by R-72 | R-72 accepts the consequence (no Done in W1). The spec text still says "not ruled" (N-2). |
| F-13 | CLOSED | `npx vite-node program-file/baseline/flow/tools/count.ts` gives all 2761, multi 885, distinct text 599, (text, mode, audio) 861, by length 217/250/180/97/85/25/7. All equal spec 2.5. |
| F-14 | CLOSED | flow.css fallbacks are 250px and 136px. |

FINDINGS

- [MINOR] N-1. A held stroke during the settle time must not clear the W1 marks (5.2, 14). Today's `onStrokeStart` clears the overlay on every pen-down (WritingExercise.tsx:620, `pad.current?.clearOverlay()`), which holds the green model and the red marks. 5.2 says the bar stays in W1 "with the same slip, focus and live text". It does not say the pad keeps its marks, and the Settle e2e does not assert it. A build that extends today's handler would wipe the model on the learner's next stroke and still pass. Mockup 03 shows the intent: marks kept, with two held strokes.
  Fix: in 5.2 add "the green model, the red marks and the red verdict line stay; the overlay is not cleared". In the Settle e2e, assert that the overlay canvas still has the model's pixels after the second stroke. Also add one stroke that starts more than `FLOW_SETTLE` after W1 appeared but less than `FLOW_SETTLE` after the previous pen-up, asserting that it is held; this tests the clock restart.

- [MINOR] N-2. Stale or inconsistent text after the fixes:
  (a) 5.3's last row says "(not ruled)" and open point 2 says "For a ruling", but R-72 now rules F-12; cite R-72.
  (b) 2.6.4 gives the tallest measured W1 bar top at 1368 as 698, while 10 uses 675 from today-04. A pixel scan confirms 675 in today-04 and 698 in mockup 03. Use 675; the pad bottom of 491 still clears it.
  (c) 2.2 says the pad "never changes size during an item", but 2.7 changes `F` and the pad height (250 to 136) when the width crosses 760; add "except a viewport change (2.7)".
  (d) The comment in mockup 06's script still says "the longest accepted answer's word".
  Fix: as stated in each item.

OBSERVATIONS (no action required for this gate)

- O-1. A W1 from a pause has no settle time because "the pen was already up and resting". That holds while `P` is at least `FLOW_SETTLE`. If TO-28's Short `P` comes in under 600 ms, a learner adding dots just after a premature pause check would land a pen-down that is Try again, and the dots would become the retry's first stroke. That is the same word, so the harm is smaller than F-1. Defining the settle for every automatic W1 as "the pen has been up `FLOW_SETTLE` since its last pen-up" would cost nothing when `P` is at least `FLOW_SETTLE`. This is for TO-30's tuning under R-72.
- O-2. What is left of F-1: a learner who keeps writing through W1 (every stroke held at 35 percent) and then rests 600 ms before the next word starts the retry with that word's first stroke and loses the held strokes. By then he has had the red bar, the voice and faint ink, so this is a cold-run check, not a spec defect.
- O-3. For TO-28 (13.6, "a stroke right of the unchecked ink belongs to it"): after a lift that leaves unchecked ink in the narrow room, the margin is far right of that ink. The ownership rule should be bounded by distance. The spec already holds the nuqta back until that ink is set.

CHECKS RUN

1. Read DECISIONS R-71 and R-72, the report's "Fix round 1" table, spec v1.1 in full, flow.css in full, and the bar markup and reserve script of mockups 01, 06 and 07. Code re-read for the fixes: WritingExercise.tsx:609 to 630 (onStrokeStart, unlockPen), InkPad.tsx:192 to 250 (toPoint, onPointerDown order, `active`), XpPop.tsx:98 to 108, debug.ts:41 to 81 (`minLen = max(40, 0.32 fontSize)`, the 144 = 12 squared jump, return `{ layout, parts }`), styles.css:5109 to 5121 and the `.retry-note` users.
2. `node verification/TO-30D-ivv-r2/open.mjs`: 14 pages, all clean. Pixel diff against the delivered PNGs: 0 on all 14. Boxes: 01, 02, 03, 04, 06 and 07 at 1368 have pad 241 to 491; 03-1368 bar 698; 05-1368 pad 277 to 527; 390 pages pad 331 to 467 (05: 319 to 455; 06: 283 to 419); 03-390 tools hidden, bar 542; 07-390 bar 712.
3. `node verification/TO-30D-ivv-r2/replay.mjs`: sweep 380 ms, caret and clip as in round 1; lift `flow-feed` 240 ms to -28 px and opacity 0; wait line `flow-wait`. Reduced motion (OS and class): 0 animations, snapshot and caret hidden.
4. `node verification/TO-30D-ivv-r2/css.mjs`: filled-in slot `set-word` with 0 s delay against 0.38 s for a set word, and none under reduced motion. Banner margin 0, 14 px after Skip.
5. `node verification/TO-30D-ivv-r2/skel.mjs` on dist/index.html: skeleton parts and kept body points at 208, 104 and 56 for 8 course words; they agree with spec 14 and R-72.
6. `npx vite-node program-file/baseline/flow/tools/count.ts`: equal to spec 2.5.
7. All 14 PNGs viewed; 03-390 pad enlarged (alif present; the second held stroke runs off the left edge, as 15 says). Pixel scan of the bar top at x 40: today-04-1368 is 675 and mockup 03-1368 is 698.
8. Sweeps: no em or en dashes. No placeholders (the only grep hit is the class name `is-todo`). `git diff --stat HEAD -- dist src tests` is empty. dist/index.html SHA-256 is 913eefb8...0531, unchanged.

LIMITS

- The settle rule, held strokes and timers are specified behaviour that cannot be run until TO-30 builds them. Buildability was judged against the current InkPad and WritingExercise code. `FLOW_SETTLE`, `P` and the gap depend on TO-28, whose findings were not read in this round.
- The mockups ran in the system Chrome only: no Edge, no real pen, no screen reader.
- R-72 rules F-12 and the F-9 ink note; IV&V checked the spec against those rulings and does not re-open them.
