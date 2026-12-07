# TO-27 report / ENGINEERING / Make CI green on test build 4

Program PATH | Seat ENGINEERING (opus) | worktree /home/claude/wt/TO-27, branch wt/TO-27, from 646cc99

## STATUS

DONE WITH CONCERNS. Three commits on wt/TO-27, head 18ced1d. Not pushed. No agents dispatched.

- c3aadf1 `fix(write): keep a sentence word's pad in view in W1, W2 and S at any body font (TO-27, F-7)`: src/styles.css, src/exercises/WritingExercise.tsx, CHANGELOG.md, dist (sha256 b3f160f9..., fingerprint 4d26a7c).
- cfac6a1 `test(e2e): settle before the retry drag, sample confetti and the XP float, await the drawer animation (TO-27)`: tests only, dist unchanged.
- 18ced1d `test(course): 18 words per Al-Kitaab lesson, 6 dialogue lines in Parts Two and Three, 10 lessons each (R-66, FINAL F-2)`: src/course/course.test.ts, dist (sha256 913eefb8..., fingerprint 114a733).

Each commit's dist equals a fresh build of that commit's own tree (checked from `git archive` of each). The F-7 fix holds 240 px of visible pad in W1, W2 and S at 390x844 in both browsers and seven body faces; 360x780 is better (W2 139 to 240). retry.spec stays strict at 390x844 with the 240 threshold unchanged. The concerns are under LIMITS: one pre-existing flaky test outside this order (storage.spec.ts:68), the bundled Chromium r1255 that CI uses could not be installed, and two layout departures for the PM to accept.

## FILES

- src/styles.css: at 760 px and under, `.is-result .write-head .ex-sub` keeps a fixed two lines (`-webkit-line-clamp: 2`) while a result shows.
- src/exercises/WritingExercise.tsx:413-418: the effect that scrolls the pad into view now runs in W2 as well as W1 and S (`w1 || w2 || sState`).
- CHANGELOG.md: one Fixed line.
- dist/index.html: rebuilt in c3aadf1 and 18ced1d.
- tests/e2e/dragdrop.spec.ts:108: `await settle(page)` before the pen drag after Try again.
- tests/e2e/celebrate.spec.ts: new `mostConfetti(page, ms)` (counts `canvas.confetti` in the page every 50 ms, no retry); the overlay walk samples through its 1.3 s hold and asserts 0 for plain overlays (:284); the second flush first confirms confetti is falling, then asserts 0 in every sample for 1.5 s after the press (:325).
- tests/e2e/xp.spec.ts: goal crossing (:148) awaits `open.ready` before reading `startTime` (:169); F-10 runs at 1368x912 and samples the float's top every frame for 800 ms from its first frame, asserting the samples span at least 600 ms and the lowest top is at least 0 (:286).
- src/course/course.test.ts: describe "Al-Kitaab Parts One to Three" with the three tests R-66 names.
- Evidence: reports/img/TO-27/ (15 screenshots), reports/img/TO-27/data/ (diagnostic spec, config, scripts, font configs script, 44 JSON measurement files), reports/img/TO-27/logs/ (20 run logs).

## EVIDENCE

**Environment.** Playwright 1.65.1 wants Chromium r1255. `npx playwright install chromium` failed: the proxy refused cdn.playwright.dev (403); nothing was installed. The shared cache already held Playwright's bundled headless shell r1243 (Chromium 157.0.8103.78), so "bundled Chromium" below is that binary, run through its wrapper as CHROME_PATH. System Chrome is 153.0.8010.12. CI fonts: this host has /etc/fonts/conf.d/56-prefer-inter.conf, which maps Segoe UI, system-ui and sans-serif to Inter; a stock Ubuntu runner has no such file, so they resolve to DejaVu Sans. The emulation is the host's fontconfig without that file (FONTCONFIG_FILE, data/make-fc.sh). It reproduces CI's number exactly (221). The face that renders each line was read with CDP `CSS.getPlatformFontsForNode`.

**AC 1. Cause of the 221 px.** Item: ak3-l9 All together, "لا فرق بين المواطنين أمام القانون", word 4, re-queued. Boxes at 390x844 in W2 (left, top, right, bottom), identical in Chrome 153 and Chromium 157:

| | Host fonts (Inter) | CI fonts (DejaVu Sans) |
|---|---|---|
| Prompt `.ex-sub` (298 px wide beside Hear it) | 16,136,314,184: 2 lines, 48 px | 16,136,314,208: 3 lines, 72 px |
| Answer line box | 196 to 299 | 220 to 323 |
| Pad | 311 to 551 | 335 to 575 |
| Bar (Why slip body) | top 558, 286.3 tall (122.5) | top 556, 288.0 tall (124.3) |
| Visible pad | 551 - 311 = 240 | 556 - 335 = 221 |

The 19 px: the prompt wraps to a third line in DejaVu Sans (+24 px, pushing the pad down), the Why slip's line boxes are 1.8 px taller so the bar rises 2 px, less the 7 px the pad had spare above the bar on the host. The banner and the re-queue note are not involved (one line each in both faces; the banner is hidden while a result shows). W1 and S held 240 only by scrolling the body 107 px instead of 82. At 360x780 the Why slip also gains a line in DejaVu Sans (122.5 to 147.5), and W2 was 139 (Inter) and 114 (DejaVu). Data: data/before/, data/after/; screenshots before-W2-390-chrome153-inter.png and before-W2-390-chromium157-dejavu.png (the pad's lower edge under the bar).

**Fix.** Two parts, because both the head and the slip depend on the body font. (1) A fixed line count: at 760 px and under, while a result shows, the prompt keeps two lines, so the head is 82.5 px in any face. (2) W2 keeps the pad in view as W1 and S already do (`scrollIntoView({ block: 'nearest' })`, a no-op when the pad is already in view), so a slip that grows in a wider face scrolls the head, not the pad, out of view. No threshold, content, scorer or test leniency changed.

**AC 2. F-7 in both browsers, three runs each, and 360x780.** All strict at 390x844 (threshold 240).

| Run | Result | 390x844 W1/W2/S (body scroll) | 360x780 W1/W2/S (scroll) |
|---|---|---|---|
| Chrome 153, host fonts, F-7 x3 | 6 passed | 240/240/240 (82/0/82) | 240/240/240 (175/77/175) |
| Chrome 153, CI fonts, F-7 x3 | 6 passed | 240/240/240 (83/0/83) | 240/240/240 (200/102/200) |
| Chromium 157, host fonts, F-7 x3 | 6 passed | 240/240/240 (82/0/82) | as Chrome |
| Chromium 157, CI fonts, whole retry.spec x3 | 30 passed | 240/240/240 (83/0/83) | 240/240/240 (200/102/200) |

360x780 before and after: W2 139 to 240 (Inter), 114 to 240 (DejaVu); W1 and S stay 240 with less scroll (199 to 175, 224 to 200). Better, as the order allows.

Body-face matrix (Chrome 153, diagnostic spec, the same item; W1/W2/S visible pad, W2 scroll after):

| Face | 390 before | 390 after | 360 before | 360 after |
|---|---|---|---|---|
| Inter | 240/240/240 | 240/240/240 (0) | 240/139/240 | 240/240/240 (77) |
| DejaVu Sans | 240/221/240 | 240/240/240 (0) | 240/114/240 | 240/240/240 (102) |
| Liberation Sans | 240/242/240 | 240/242/240 (0) | 240/139/240 | 240/240/240 (77) |
| FreeSans | 240/241/240 | 240/241/240 (0) | 240/161/240 | 240/240/240 (79) |
| Fira Sans | 240/241/240 | 240/241/240 (0) | 240/137/240 | 240/240/240 (79) |
| Carlito | 240/241/240 | 240/241/240 (0) | 240/161/240 | 240/240/240 (79) |
| DejaVu Sans Mono (stress) | 240/198/240 | 240/240/240 (18) | 234/98/234 | 234/240/234 (125) |

The monospace row shows why part (2) is needed: its Why slip takes 6 lines at 390, and only the scroll keeps W2 at 240. At 360x780 in that face W1 and S are 234 before and after: the body itself is under 240 px there (R-61 limit, unchanged). Screenshots after-{W1,W2,S}-390-{chrome153,chromium157}-{inter,dejavu}.png (12) and after-W2-360-chrome153-inter.png.

**AC 3. dragdrop.spec.ts:91.** With the settle wait, Chrome 153: `--repeat-each=10` 10 passed. Chromium 157 with CI fonts, whole dragdrop.spec x3: 21 passed. Same test at 646cc99 on this host: 8 passed, 2 failed (built "تاب◌" instead of "كتاب").

**AC 4. N-2 assertions fail with their fix removed.** Mutation copies from `git archive` of the head tree, rebuilt with `npx vite build`, run with Chrome 153.

- N-2a, mutant: both `stopConfetti.current()` calls in CompleteScreen.tsx removed. New test: failed at celebrate.spec.ts:325 (after the press: received 1, expected 0). A copy of the new test without that line: failed at :284 in the overlay walk ("5 day streak", received 1), so each of the two checks fails on its own. The 646cc99 test on the same mutant: passed (the defect the record found). That walk-only copy on the head build: passed.
- N-2b, mutant: `.xp-float` back to `bottom: 100%`. New F-10: failed at xp.spec.ts:286 (lowest top -16.19, expected >= 0). The 646cc99 test on the same mutant: passed.
- Both pass on the head (full suite below).

**AC 5. Checks.** At the head tree: `npx tsc --noEmit` exit 0; `npx eslint .` exit 0; `npx prettier --check .` "All matched files use Prettier code style!"; `npx vitest run` 29 files, 284 tests passed (281 plus 3). `npm run build` then `npx vite build --outDir` twice more: all three sha256 913eefb8c841f207aa18c6adb9b78306904dbc65220b94dbc520b36e51220531, equal to the committed dist (979,094 bytes). CI's sink grep over src/: no match (exit 1). Added lines: no em or en dashes. Full e2e, every spec (169 tests in 16 files), Chrome 153, one worker, on the head 18ced1d: 169 passed, exit 0 (20.2 min, logs/full-e2e-chrome-2.log). An earlier full run on the same tree, before the commits were split: 168 passed, 1 failed, storage.spec.ts:68 (18.5 min); see LIMITS.

**AC 6. xp.spec.ts:148 at 390x844 (R-66, FINAL F-1).** With `await open.ready`: `--repeat-each=10` 10 passed. At 646cc99 on this host: 9 passed, 1 failed.

**AC 7. Unit tests (R-66, FINAL F-2).** In a `git archive` copy, each test broken and restored (`vitest run -t`):

| Break | Result | After restore |
|---|---|---|
| ak1-c7 words cut to 17 | "18 words" test fails: "ak1-c7: expected 17 to be greater than or equal to 18" | passes |
| ak3-l4 dialogue cut to 5 | "6 dialogue lines" test fails: "ak3-l4: expected 5 ..." | passes |
| ak2 loses its 10th lesson | "10 lessons" test fails: "ak2: expected [ …(9) ] to have a length of 10 but got 9" | passes |
| ak3 lessons 5 and 6 swapped | "10 lessons" test fails: "expected [ 1, 2, 3, 4, 6, 5, ... ] to deeply equal [ 1, ..., 10 ]" | passes |

The copy's alkitaab1.ts, alkitaab2.ts and alkitaab3.ts were compared with `cmp` against the worktree after restoring: same. The FINAL record says tests are outside the fingerprint; they are not (vite.config.ts hashes every file under src/, tests included), so 18ced1d rebuilds dist and the fingerprint moves from 4d26a7c to 114a733.

## LIMITS

- storage.spec.ts:68 "the key is kept in memory only" is flaky on this host, outside this order: 2 of 10 at the head, 1 of 10 and 1 of 12 at 646cc99, so not from this change. In the failing runs the app page has no `qalam.claude.v1` while the red team probe page holds its planted `{"remember":true}` and saw no storage events: the two file:// pages did not share localStorage in that run, so the app never cleaned the planted value. The app's own behaviour (the key in no storage) held in every run. Not fixed; CI has not shown it so far.
- Bundled Chromium r1255 (what CI installs) could not be downloaded here (proxy 403 on cdn.playwright.dev). Chromium 157 (r1243) plus the font emulation stands in; it reproduces CI's 221 exactly. Only a CI run proves r1255, and this seat does not push.
- Departure 1: at 760 px and under, while a result shows, a prompt longer than two lines ends in an ellipsis. With DejaVu Sans the F-7 prompt reads "...citizens before…" (after-W2-390-*-dejavu.png). The full text stays in the DOM and shows again on Try again. With Inter at 390 nothing is cut in this item.
- Departure 2: addendum 3.9 names W1 and S for keeping the answer in view; W2 now does too. At 390x844 none of the five common faces scrolls in W2; it scrolls at 360x780 (77 to 102 px) and with the monospace face at 390 (18 px), and then the top of the head is cut, as W1 and S already are (R-61).
- Segoe UI and Edge are not on this host; the matrix of seven faces stands in for "whatever the body font's metrics". Pen input is CDP pen events.
- The mutation runs and the first full run used the tree before the commits were split for per-commit dists (64672fa); the head tree is byte-identical to it (`git diff --stat 64672fa 18ced1d` empty).

## NOT DONE

- No push and no CI run: R-66's green CI run on the head and the ledger lines are for the PM.
- `npm run check` as one command was not run: without CHROME_PATH its e2e step needs Chromium r1255, which is not installed. Its parts were run as listed under AC 5.
- storage.spec.ts:68 not investigated past the diagnosis above.
