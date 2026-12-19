VERDICT: PASS WITH FINDINGS | TO-27 round 1 and FINAL round 2 (F-1, F-2 re-check; F-3 to F-9 disposition) | head e01774b (feat/full-course; TO-27 head 18ced1d merged onto 646cc99) | confidence: high

Scope: TO-27 acceptance 1 to 5 and the PM's acceptance 6 and 7 (R-66; ledger line "TO-27 | PM | AMEND"); FINAL F-1 and F-2 re-checked on the head; F-3 to F-9 checked against R-66 and R-67 only. Every check ran in a clean `git archive` export of e01774b at /tmp/final2 (node_modules symlinked to /home/claude/qalam/node_modules, nothing installed) or in scratch copies of the same commit under /tmp/ivv2. No deliverable was edited, nothing was committed or pushed, no agent was dispatched. e01774b differs from 18ced1d only under program-file/ (`git diff --stat 18ced1d e01774b`), so its src, tests and dist are TO-27's.

Why PASS WITH FINDINGS: all seven TO-27 criteria are MET, FINAL F-1 and F-2 are closed on the head (local `npm run check` exit 0 on a quiet host, the three named tests 10 of 10, CI run 47833545991 green in all three jobs with 169 of 169 browser tests and no flaky retries), and F-3 to F-9 are each disposed of by ruling. Two MINOR findings remain, both documentation.

## TO-27 acceptance

| AC | Result | Evidence |
|----|--------|----------|
| 1 Cause of the 221 px named with measurements in both browsers | MET | Report AC 1 names it: the prompt wraps to a third line in DejaVu Sans (+24 px), the Why slip is about 2 px taller, less the 7 px the pad had spare. Reproduced: fix removed (src/styles.css and src/exercises/WritingExercise.tsx as at 646cc99, rebuilt), CI font emulation (host fontconfig without /etc/fonts/conf.d/56-prefer-inter.conf, so Segoe UI, system-ui and sans-serif resolve to DejaVu Sans, `fc-match`): retry.spec.ts:358 fails "Expected >= 240, Received 221", W2 221 at 390x844 and 114 at 360x780, in Chrome 153 (/usr/bin/google-chrome) and in Chromium 157 headless shell r1243. Same build with host fonts (Inter): 240 at 390x844, W2 139 at 360x780. On the fixed build the prompt overflows two lines in DejaVu Sans and not in Inter (clamped content, scratch measure below), which matches the third-line cause. |
| 2 F-7 passes in both browsers at 390x844, three runs each; 360x780 unchanged or better | MET | retry.spec.ts unchanged by TO-27 (no diff 646cc99..e01774b): `[390, 844, true]` at :309, `toBeGreaterThanOrEqual(240)` at :358. Runs at the head: Chrome 153 CI fonts `--repeat-each=3` 6 passed; Chromium 157 CI fonts `--repeat-each=3` 6 passed; Chrome 153 host fonts `--repeat-each=10` 20 passed; CI (Chrome for Testing 159, r1255, stock Ubuntu fonts) passed. Measured at 390x844: W1/W2/S 240/240/240 with body scroll 82/0/82 (Inter) and 83/0/83 (DejaVu). At 360x780 (non-strict, R-61): 240/240/240, scroll 175/77/175 (Inter) and 200/102/200 (DejaVu); before the fix W2 was 139 (Inter) and 114 (DejaVu), W1 and S 240 with scroll 199 and 224. Better, as the order allows. Independent scratch measure (/tmp/ivv2/copy/tests/e2e/ivvf7.spec.ts, its own pad, body and bar boxes, 8 runs: 2 browsers x 2 font sets x 2 sizes) gives the same figures. |
| 3 dragdrop.spec.ts:91 passes 10 of 10 | MET | `await settle(page)` at dragdrop.spec.ts:108. Head `--repeat-each=10`: 10 passed. Fix removed (the 646cc99 spec on the same build): 4 passed, 6 failed at :109 (built "تاب◌" 4 times, "ثتاب" 2 times). |
| 4 Both N-2 assertions fail with their fix removed and pass with it | MET | N-2a, mutant with both `stopConfetti.current()` calls removed from CompleteScreen.tsx: head celebrate.spec fails at :325 (received 1, expected 0); a copy without :325 fails at :284 in the overlay walk (received 1); the 646cc99 spec passes on the same mutant (the defect TO-21 r2 recorded). The new precondition at :322 fails (received 0) on a mutant with no complete-screen confetti. N-2b, mutant with `.xp-float` at `bottom: 100%`: head F-10 fails at xp.spec.ts:286 (lowest top -16.11). The new span check at :285 fails (400 < 600) on a mutant that removes the float after 300 ms. All pass on the head (full suite, below). See O-1 on the 646cc99 F-10 result. |
| 5 All checks green; dist reproducible; screenshots of W1, W2, S at 390x844 in both browsers | MET | `npm run check` in the export exit 0 (tsc, eslint, prettier, vitest 29 files 284 tests, build, playwright 169 passed in 18.9 min). dist sha256 913eefb8c841f207aa18c6adb9b78306904dbc65220b94dbc520b36e51220531 for the check's build and two more `vite build --outDir` runs, equal to `git show e01774b:dist/index.html`; fingerprint 114a733 in the page. CI "Committed build matches the source" passed. Screenshots: reports/img/TO-27/ holds after-{W1,W2,S}-390 for chrome153 and chromium157 in Inter and DejaVu (12), two before shots and one 360 shot; six opened and they match the report (pad bottom above the bar; in DejaVu the prompt ends "before..."). Own shots in /tmp/ivv2/img/ (21) agree. No change to content, scorer, thresholds or dependencies: under src/ only styles.css, exercises/WritingExercise.tsx and course/course.test.ts change, and package.json and package-lock.json do not (`git diff --stat 646cc99 18ced1d`). Sink grep over src/: exit 1 (no match). Added lines: 0 em or en dashes. |
| 6 xp.spec.ts:148 reliable (R-66, FINAL F-1) | MET | `await open.ready` at xp.spec.ts:169 before `startTime` is read. Head `xp.spec.ts:148 --repeat-each=10` (all three sizes): 30 passed. Fix removed (646cc99 spec, 390x844 only, same build) `--repeat-each=10`: 8 passed, 2 failed at :197 (opacity 0). |
| 7 The three AC-3 and AC-4 unit tests (R-66, FINAL F-2) | MET | course.test.ts:71-89; see F-2 below. |

Departures accepted by R-67, checked:

- Departure 1 is as described. The clamp (styles.css:5735-5740) sits inside `@media (max-width: 760px)` (:5633-5745) and applies only under `.is-result`. At 390x844 in DejaVu Sans the prompt shows two lines ending in an ellipsis in W1, W2 and S; after Try again and on the next word it is unclamped (`-webkit-line-clamp: none`, full text). At 761x900 and 1368x912, DejaVu Sans, no clamp and no scroll. The text stays in the DOM. One precision: in W2 and S there is no Try again, so the full text returns on Continue (the next word); see N-2.
- Departure 2 is as described in the report: WritingExercise.tsx:416 scrolls `.pad` into view (`block: 'nearest'`) in W2 as in W1 and S. At 390x844 it does not scroll in Inter or DejaVu (W2 scroll 0); at 360x780 it scrolls 77 (Inter) and 102 (DejaVu) and the head goes out of view, as W1 and S already do (R-61). R-67 calls this "scrolls the answer into view"; in W2 no answer is shown, the pad holds the learner's own marks; see N-2.

## FINAL F-1 and F-2 re-check

| Finding | Result | Evidence |
|---------|--------|----------|
| F-1 [MAJOR] AC-1 not met on a quiet host or in CI | CLOSED | (a) xp.spec.ts:169 `await open.ready`: 30 of 30 at the head, 2 of 10 fail without it. (b) retry.spec 390x844 stays strict; the layout is fixed instead (AC 1, 2). (c) dragdrop settle: 10 of 10, 6 of 10 fail without it. (d) `CHROME_PATH=/usr/bin/google-chrome npm run check` exit 0 on a quiet host (load 1.66 at start, 1.79 at end; started only after a stray TO-27 seat run in /home/claude/wt/TO-27 finished, see LIMITS). CI on e01774b green (next section). Ledger: the CI line is in the working tree, uncommitted ("2026-12-07 14:07 | BUILD-4 | CI | PASS | e01774b ..."); the quiet-host `npm run check` line R-66 asks for is not written yet, the PM's step after this record. |
| F-2 [MAJOR] unit tests missing for the 18-word floor, the 6-line dialogue floor, and 10 lessons in map order | CLOSED | course.test.ts:72 (every MODULE_AK1, AK2, AK3 lesson `words.length >= 18`), :76 (every AK2, AK3 lesson `dialogue.length >= 6`), :80 (AK2 and AK3 `toHaveLength(10)` and numbers `[1..10]` in order), as F-2's fix text. They pass (3 passed). Recomputed data: ak1 13 lessons, 19 to 24 words; ak2 10 lessons, 22 to 28 words, 11 to 12 dialogue lines; ak3 10 lessons, 22 to 27 words, 12 lines; numbers 1 to 10 in order. Broken copies in /tmp/ivv2/copy (module export wrapped, then restored and `cmp` identical): ak1-c13 words to 17, fails :72 "ak1-c13: expected 17 to be greater than or equal to 18"; ak3-l6 words to 17, fails :72; ak2-l7 dialogue to 5, fails :76 "ak2-l7: expected 5 ..."; ak2-l7 dialogue to 6, passes (boundary); ak3 loses lesson 10, fails :80 "length of 10 but got 9"; ak2 lessons 2 and 3 swapped, fails :80 "[1, 3, 2, ...]"; ak2 gains an 11th lesson, fails :80 "got 11". Each break fails only its own test. |

## CI on e01774b

Run 47833545991 (workflow CI, event pull_request, PR #14), checkout af38ada "Merge e01774b into b2bc183"; b2bc183 is origin/main and an ancestor of e01774b, so the tested tree is e01774b's.

| Job | Check-run | Conclusion | Notes |
|-----|-----------|------------|-------|
| Lint, types, unit tests, build | 146678394453 | success | 13:42:50 to 13:44:00 UTC; includes "Committed build matches the source" and the sink grep |
| Installer tests | 146678395017 | success | 13:42:50 to 13:43:31 UTC |
| Browser tests | 146679145410 | success | 13:44:02 to 14:05:36 UTC; Chrome for Testing 159.0.8154.6 (playwright chromium v1255); "169 passed (20.7m)", no failed, no flaky. Annotations: Node.js 20 deprecation warning, slow-file warning for course-writing.spec.ts (11.1 min), run summary notice. No failure annotations. |

storage.spec.ts:68 (R-67) passed in CI and in the local check; under R-67 it stays a TO-25 item.

## F-3 to F-9 disposition

| Finding | Disposed by | Check |
|---------|-------------|-------|
| F-3 [MAJOR] no pre-release or tag | R-66: AC-11 and D8 amended, PM override of a NOT MET, flagged at the top of the Brief | BRIEF.md section 1 item 1 carries it. Disposed by ruling (an override, not a fix). |
| F-4 [MINOR] read-me 760 px limit | R-66: read-me corrected and re-sent | /home/claude/out/v0.2.0-test.4/README-test-build-4.md:45 now names 760 px and a half-screen snap. Re-send in chat not verifiable here. |
| F-5 [MINOR] four installer minors | R-66: join TO-25 | Disposed by ruling; TO-25 not issued. |
| F-6 [MINOR] read-me first run | R-66: read-me corrected and re-sent | README-test-build-4.md:25 now says badges appear at once without a celebration and finished parts count toward XP. |
| F-7 [MINOR] TO-16, TO-26 closed without IV&V or ruling | R-66: accepted as closed | BRIEF.md section 1 item 16; the TO-26 CLOSED and FINAL DISPATCHED ledger lines are now committed (LEDGER.md at e01774b). |
| F-8 [MINOR] stale context facts | R-66: PM refreshes context/06-status.md and the bundle once CI is green | CI is now green; the refresh is still to do. |
| F-9 [MINOR] documentation minors | R-66: join TO-25 | Disposed by ruling. |

## FINDINGS

- [MINOR] N-1. TO-27.md is still v1 with acceptance 1 to 5. Acceptance 6 and 7 exist only as the ledger line "2026-12-07 12:50 | TO-27 | PM | AMEND | adds xp.spec:168 and AC-3/4 unit tests" and in the seat report. The Task Order does not carry the criteria it was judged on.
  - Fix: issue TO-27 v2 with "6. xp.spec.ts:148 passes 10 of 10 with the drawer animation's ready promise awaited (R-66, FINAL F-1)" and "7. course.test.ts asserts at least 18 words per Part One to Three lesson, at least 6 dialogue lines per Part Two and Three lesson, and 10 lessons numbered 1 to 10 in Parts Two and Three, each shown to fail on a broken copy (R-66, FINAL F-2)".
- [MINOR] N-2. R-67's wording of the two departures is loose in two places, and the Brief will quote it to Cal. "Full text returns on Try again": true for W1 only; W2 and S have no Try again, so the prompt is clamped until Continue moves to the next word (measured: `-webkit-line-clamp: 2` in W2 and S, `none` on the next word). "W2 also scrolls the answer into view": the code scrolls the pad (WritingExercise.tsx:416), and in W2 the pad holds the learner's marks, not the answer.
  - Fix: amend R-67 or word the Brief as: "In a window 760 px wide or less, while a result shows, a prompt longer than two lines ends in an ellipsis; the full text is back on Try again or on the next word. After a second wrong try, the pad is scrolled into view, as after the first try and after Show answer."

Count: CRITICAL 0, MAJOR 0, MINOR 2.

Observations (no action required):

- O-1. The 646cc99 F-10 check was timing dependent, not unable to fail. On the `bottom: 100%` mutant it failed in this run at its single read (top -1.60), while the report says it passed in the seat's run. The new check reads every frame of the rise and fails the same mutant by -16.11 every time, so AC 4 stands.
- O-2. F-10 now runs at 1368x912 instead of the 1440x960 default (xp.spec.ts:246). The order did not ask for this; R-64 N-3 lets 1368 stand in for 1440. Detection does not depend on it: the new sampling run at 1440x960 also fails the mutant (-16.11). The drawer-left-of-counter check now runs at 1368 only.
- O-3. Either half of the F-7 fix keeps the 390x844 case green in DejaVu Sans. Clamp alone: W2 240, scroll 0 (360x780 W2 138). Scroll alone: W2 240 with a 19 px scroll at 390x844, and 240 at 360x780 (scroll 126). The ellipsis (Departure 1) buys an unscrolled head at 390x844. If Cal does not want the ellipsis, the scroll alone keeps the test green on the faces measured here.
- O-4. A full e2e run of the TO-27 worktree (seat log /tmp/to27-logs/full-e2e-chrome-2.log, started 13:40 UTC) was running when this audit began, so the host was not quiet. It finished at about 14:00 UTC with 169 passed; the seat's report was since edited (uncommitted) to cite it under AC 5. `npm run check` and every repeat count above ran after it ended.

## CHECKS RUN (exit codes in brackets)

```
git rev-parse e01774b 18ced1d 646cc99; git log; git diff --stat 18ced1d e01774b (program-file only)   [0]
git archive e01774b | tar -x -C /tmp/final2; ln -s /home/claude/qalam/node_modules                    [0]
gh api .../commits/e01774b.../check-runs (polled 13:43 to 14:12 UTC)                                [0]
fc config without 56-prefer-inter.conf (/tmp/ivv2/fc-ci); fc-match Segoe UI, sans-serif, system-ui -> DejaVu Sans  [0]
vitest course.test.ts -t "Al-Kitaab Parts One to Three": baseline 3 passed                            [0]
  breaks B1 ak1-c13 w17, B2 ak3-l6 w17, B3 ak2-l7 d5, B4 ak3 9 lessons, B5 ak2 2<->3, B6 ak2 11 lessons  [1 each]; B3b d6 [0]; restore cmp x3 [0]
vite build of 8 mutant copies (layout-none, -noclamp, -noscroll, confetti, confetti-late, confetti-none, float, float-short)  [0 each]
scratch ivvf7.spec.ts, head, chrome/hs x host/ci x 390x844/360x780 (8 runs) and chrome ci 761x900, 1368x912  [0 each]
retry.spec.ts:312 on layout-none: chrome ci [1] (W2 221, :358), chrome host [0], hs ci [1] (W2 221; 360 W2 114)
retry.spec.ts:312 on layout-noclamp: ci [0] (W2 240, scroll 19), host [0]; layout-noscroll: ci [0], host [0]
celebrate "every overlay kind" on m-confetti: head spec [1] :325; walk-only copy [1] :284; 646cc99 spec [0]
celebrate on confetti-late (3000 ms) [0]; on confetti-none [1] :322 (received 0)
xp F-10 on m-float: head [1] :286 (-16.11); 646cc99 spec [1] :263 (-1.60); head at 1440x960 [1] (-16.11)
xp F-10 on m-float-short: head [1] :285 (400 < 600)
CHROME_PATH=/usr/bin/google-chrome npm run check (/tmp/final2, quiet host)   [0]: tsc 0, eslint 0, prettier "All matched files use Prettier code style!",
    vitest 29 files 284 passed, vite build 0, playwright 169 passed (18.9m), 14:01:04 to 14:20:43 UTC
playwright xp.spec.ts:148 --repeat-each=10 --workers=1          [0] 30 passed (3.6m)
playwright dragdrop.spec.ts:91 --repeat-each=10 --workers=1     [0] 10 passed (28.9s)
playwright retry.spec.ts:312 --repeat-each=10 --workers=1       [0] 20 passed (3.1m); every run 390x844 W1/W2/S 240/240/240 (82/0/82), 360x780 240/240/240 (175/77/175)
playwright retry.spec.ts:312 --repeat-each=3, CI fonts, Chrome 153            [0] 6 passed
playwright retry.spec.ts:312 --repeat-each=3, CI fonts, Chromium 157 hs       [0] 6 passed
646cc99 xp.spec "at 390x844, crossing the goal" --repeat-each=10 on head dist   [1] 8 passed, 2 failed (:197 opacity 0)
646cc99 dragdrop.spec:91 --repeat-each=10 on head dist                           [1] 4 passed, 6 failed (:109)
vite build --outDir /tmp/ivv2/build1, build2; sha256 x3 = 913eefb8... = git show e01774b:dist/index.html   [0]
grep sink pattern src/                                          [1] (no match)
git diff 646cc99..18ced1d added lines: U+2014, U+2013           0
gh api .../actions/jobs/146679145410/logs                       [0]: af38ada merge of e01774b into b2bc183; CfT 159 r1255; 169 passed (20.7m)
gh api .../check-runs/146679145410/annotations                  [0]: 2 warnings (Node 20, slow file), 1 notice (169 passed)
git merge-base --is-ancestor origin/main e01774b                [0]
```

Logs: /tmp/ivv2/logs/ (npm-run-check.log, rep-*.log, rep3-*.log, old-*.log, mut-*.log, f7-measure-*.log, ci-browser-146679145410.log). Screenshots: /tmp/ivv2/img/. Scratch copies are outside the repo.

## LIMITS

- Chrome 153 and Chromium 157 on Linux stand in for Edge on the Surface; Segoe UI is not on this host. Inter and DejaVu Sans were measured; the seat's seven-face matrix was not re-run.
- The CI font set is emulated by removing one fontconfig alias. It reproduces the CI figure (221) exactly, and CI itself (r1255, stock fonts) passed the head, which is the stronger evidence.
- Pen input is CDP pen events. Repeat counts are 10 per test locally and one CI run; flake rates below about 1 in 10 would not show.
- The re-send of the corrected read-me (F-4, F-6) happens in chat and was not observable from this session.
