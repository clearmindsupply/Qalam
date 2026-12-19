# TO-36 / QA / Code-quality fixes, part 1: report                     v1

Seat: QA. Worktree /home/claude/wt/TO-36, branch wt/TO-36, from wt/FLOW at e31bc34. 14 commits, HEAD 889861d. Nothing pushed, no agents, no package changes. Raw evidence: /home/claude/qalam/program-file/reports/TO-36-data/.

## STATUS

DONE. Every "now" finding is fixed or explained (table below), with the commit for each. Q-03, Q-13 and Q-14 are proven behaviour-identical by tests: stored bytes, scores on 2,836 scorer cases, and course data with every item key and drill pool. Line coverage of the five Q-15 files rose from between 0 and 12.7 percent to 100 percent. Gates: typecheck, lint with the adopted subset, format, unit tests (37 files, 374 tests) and build are green, and dist is rebuilt and reproducible. Browser suite, full run (`npm run check`, 169 tests, one worker): 168 passed and 1 failed. The failure, course.spec.ts:160 "listen and answer accepts any of the listed answers, word by word", fails the same way at base e31bc34 (run in a scratch copy of the base), so it predates this order: the item now accepts بخير alone and ends before the second word. course.spec.ts is TO-30's file, and TO-30's branch changes that behaviour (its CHANGELOG: a short answer no longer ends the item at once). Every spec named in the order passed.

## 01 / Findings and commits

| Finding | Commit | What was done |
|---|---|---|
| Q-03 store pattern | f036aa2 (tests first), 1ea80ba | `createStore({ key, event, load, refreshMs })` in core/stored.ts returns `write`, `save`, `reset`, `useStore`. progress, review, stats and badges delegate to it and keep their keys, event names, loads, checks and public APIs. Review and stats keep their 60 s re-read through `refreshMs` (V-3); stats' and badges' silent first-run write goes through `write`. |
| Q-04 copied constants | 824e1cc | `STREAK_TIERS` exported from badges.ts and used by the streak badge and the overlay; `counted` exported from stats.ts and used by `weekOf`; `CHECK_PATH` used in the week strip. Unit test pins that the overlay and the badge agree. |
| Q-06 main.tsx | b0a6c05 | A `.catch` writes "Qalam could not start. Your progress is saved. Close this page and open it again." into #root when the app cannot load; a guard outside App's own error boundary shows the same message if a render error gets past it. CHANGELOG line under Fixed. Tests fail on the old main.tsx and pass now. |
| Q-07 "now" exports | 2a92b22 | 37 values and 5 types lose `export`. Kept on purpose: `setFont`, `measureScript`, `textWidth`, `LineMetrics` (TO-30 and TO-31 branches now import them), `pickVoice`, `ROUND_FONT`, `LATIN_RANGE` (Q-15 tests), `weekOf`, `STREAK_MIN_XP` (Q-04 test). `CheckState` is in ui.tsx, which TO-30 edits: part 2. |
| Q-08 assertions and `as never` | 93e1121 | The 18 unnecessary-assertion hits outside FLOW files are gone (16 removed, 2 replaced by return types, see 06). badges.ts:105, :128, :135 go through `partResult` (progress.ts) and `lessonPart` (course/index.ts); writingPage.tsx:288 goes because `AuditOutcome.model` is now `ClaudeModel` (V-4). |
| Q-09 rule written twice | 959f9e7 | `checkable` and `distractors` both pick through `pickDistinct`; `distractors` feeds it tiers shuffled lazily from the seed, so the seed is drawn as before. |
| Q-12 disable without reason | 8d33429 | The StatsBar count-up disable stays (the deps are deliberately narrower) and now says why. |
| Q-13 classifier built twice | 28dc7bd | Per V-3: `splitDots` classifies once; `checkDots` takes the split (look-alike siblings still compute their own); the hints read it as a Set; the always-true `mains.length` is gone. |
| Q-14 alkitaab1.ts | 0bbe7fe | alkitaab1a.ts (chapters 1 to 5, 763 lines) and alkitaab1b.ts (6 to 13, 1,210) behind a 14-line alkitaab1.ts, the same split as vocab-ak1a.ts and vocab-ak1b.ts. `likeEgyptianFood`, written in chapters 4 and 6, is exported from 1a so both halves share the object. |
| Q-15 unit tests | b335e71 | New: ink/render.test.ts, writing/layout.test.ts, audio/tts.test.ts, exercises/later.test.ts, core/fonts.test.ts (31 tests). |
| V-5 audit JSON | 28272cd | auditWriting checks the parsed reply with `isObj` and throws the existing parse ClaudeError otherwise. Tests mock the Messages API. |
| ESLint subset (V-2) | 98e6c65 | Adopted, see 02. |
| Q-01 interim (V-1) | 889861d | CONTRIBUTING.md, "Do not run the dev server on Windows yet": GHSA-587h-7wmj-h5pm through vite 5.4's open-in-editor endpoint, dev server only on Linux or macOS until the R-81 upgrade, target vitest 4.1.12 with vite 7.3.7 or later. |

## 02 / ESLint subset

eslint.config.js now adds, for the files tsconfig.json includes (`src/**`, `tests/**`, root `*.config.ts`, with `projectService`): `no-floating-promises`, `no-misused-promises` (attributes), `no-unnecessary-type-assertion`, `prefer-optional-chain`, `switch-exhaustiveness-check`, `restrict-template-expressions` (numbers and booleans allowed); for every file `no-duplicate-imports` and `eqeqeq`; and `no-console` (warn and error allowed) in src and tests. `no-explicit-any` was already on through `tseslint.configs.recommended`. Hits outside FLOW files were fixed without behaviour change: optional chains where the compared value is never undefined (progress.ts, useDragEngine.ts x3, XpPop.tsx, listening.test.ts), `void` on the Check with Claude and Play conversation promises (Compose.tsx, FreeWrite.tsx, LessonOverview.tsx; `check` ignored its arguments), `String()` in one test message, the duplicate import in course.test.ts, and the main.tsx `.catch`.

One override block lists files the FLOW seats are editing, to be removed in part 2: WritingExercise.tsx, InkPad.tsx, Settings.tsx, debug.ts, explain.test.ts, retry.spec.ts, and TO-31's new recognize.test.ts, wordModel.test.ts and recognize.spec.ts (found by linting TO-31's tree with this config: 3 assertion hits and 12 console calls).

Not adopted: `no-base-to-string`. Its 8 hits (ai/audit.ts:160 to :174, `String(x ?? '')` on reply fields) clear only by changing what a non-string field shows ("1" today; an existing test pins that), which is a behaviour change. Needs a ruling if wanted.

## 03 / EVIDENCE

Commands run from /home/claude/wt/TO-36 unless stated.

| Check | Command | Exit / result |
|---|---|---|
| Store bytes before the refactor | `npx vitest run src/course/stores.test.ts` at f036aa2 (old code) | 0; 32 passed |
| Store bytes after | same at 1ea80ba and HEAD | 0; 32 passed, test file unchanged by the refactor except `void` in two `act` calls (98e6c65, lint) |
| main.tsx tests fail without the fix | old main.tsx swapped in, `npx vitest run src/main.test.ts` | 2 of 3 failed; with the fix 3 of 3 passed |
| V-5 tests fail without the fix | `npx vitest run src/ai/audit.test.ts` before 28272cd | 4 failed (null, [], "باب", 7); after: 12 passed |
| Course data (Q-09, Q-14, all) | TO-36-data/course-fingerprint.test.ts copied to src/zz-fingerprint.test.ts, `FP_OUT=... npx vitest run src/zz-fingerprint.test.ts`, then removed; base run in a scratch copy of e31bc34 | identical output files at base, before Q-09, after Q-09 and after Q-14: SHA-256 dd14dc11...b7e3; modules e141b3e5...4e6e, item keys c6f5ca22...9867, drills 23000fc4...; 5 modules, 5,228 items, 7,603 drill keys (course-fingerprints.txt). The modules JSON marks undefined values, so it is a deep-equal check. |
| Scores (Q-13) | TO-36-data/scorer-diff.spec.ts copied to tests/e2e, `SCORER_DIST=<dist> SCORER_OUT=<file> CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/zz-scorer-diff.spec.ts --workers=1`, run on the base dist (e31bc34), the dist before Q-13 and after; then removed | 0 for each (19 tests); the three outputs are byte-identical, SHA-256 7bd64176...3d7c. 2,836 cases with the whole ScoreResult each: scorer.spec.ts's 20 cases, 28 letters x 3 modes x 6 variants (plain, wobble, reversed, dots dropped, scaled and moved, dots first), every letter written as every other letter, every course word copied and every third written from memory with no dots. They include 64 "body first" hints, 21 direction hints, 185 look-alike calls and 946 dot failures, so every line Q-13 touched is exercised (q13-scorer-diff-summary.txt). |
| scorer.spec.ts and course-writing.spec.ts | in the full suite below | scorer 19 of 19, course-writing 50 of 50 passed, thresholds and spec unchanged |
| Q-15 coverage before | scratch copy of e31bc34 with `npm ci` and @vitest/coverage-v8 3.2.7, `npx vitest run --coverage.enabled --coverage.provider=v8 --coverage.include=<5 files> --coverage.reporter=text` | lines: render.ts 2.85, layout.ts 11.68, tts.ts 12.65, later.ts 11.11, fonts.ts 0 (q15-coverage-before.txt) |
| Q-15 coverage after | same command in a `git archive HEAD` copy | lines 100 for all five; branches tts.ts 97.22, render.ts 93.1, others 100 (q15-coverage-after.txt) |
| New tests against FLOW's versions | the five Q-15 test files and stores.test.ts copied into a `git archive wt/TO-30` copy, `npx vitest run <files>` | 0; 63 passed (render.ts and layout.ts as TO-30 changed them) |
| Exports | `npx -y knip@6.55.0 --no-progress -c <TO-33's 06-knip.config.json>` | 8 unused exports and 3 types left (audit: 53 and 9), all in FLOW files or ui.tsx (knip-after.txt) |
| typecheck | `npm run typecheck` (first step of `CHROME_PATH=/usr/bin/google-chrome npm run check`) | 0 |
| lint | `npm run lint` | 0, with the adopted subset |
| format | `npm run format:check` | 0, "All matched files use Prettier code style!" |
| unit | `npm test` | 0; 37 files, 374 tests (base: 30 files, 299) |
| build | `npm run build` | 0; dist/index.html unchanged by it (SHA-256 51555ff0...aa6d, `git status` clean) |
| browser | same `npm run check`, one worker, 29.4 min (32 min in all); log npm-run-check.log | `npm run check` exit 1 from one test: 168 passed, 1 failed (course.spec.ts:160, fails identically at e31bc34: `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course.spec.ts -g "listen and answer accepts any" --workers=1` in the base copy, timeout at Check word). Passed per spec: scorer 19, course-writing 50, celebrate 9, storage 6, gamify 6, xp 11, words 6, today 4, speech 7, freewrite 3, compose 3, course 14, retry 10, dragdrop 7, path 9, writing 4 |
| dist reproducible | `git archive HEAD` to /tmp/to36-repro, `npx vite build --outDir /tmp/to36-repro-out`, `cmp` with dist/index.html | identical, SHA-256 51555ff0baab5392832f95cfcd0eefea6ff7db4aa83dbb53bfa0994c9912aa6d (931.54 kB, gzip 395.44 kB; base 1,006,781 bytes, b1441fa6...) |
| Only allowed files | `git diff --name-status e31bc34..HEAD`; `git diff e31bc34..HEAD -- package.json package-lock.json .github` | 59 files, none off limits; dependency and .github diff empty |
| Merge readiness | `git merge-tree --write-tree HEAD wt/TO-30` (and TO-31, TO-37); each merged tree archived, then `tsc --noEmit`, `eslint .`, `vitest run` | conflicts only in dist/index.html (rebuild); CHANGELOG.md and eslint.config.js auto-merge. tsc 0, eslint 0 for all three; unit tests 448, 421 and 433 passed |
| Lint time | `time npx eslint .` | 15.5 s with the subset on the loaded host (load 5 to 8); the audit measured 8 s before |

Every source commit rebuilt dist/index.html with `npx vite build` after `tsc`; test-only and comment-only changes move dist only by the source fingerprint (vite.config.ts hashes all of src/, tests included).

## 04 / FILES

Changed (59): CHANGELOG.md, CONTRIBUTING.md, dist/index.html, eslint.config.js; src/main.tsx; src/ai/audit.ts; src/content/sample.ts; src/core/fonts.ts, motion.ts, stored.ts; src/course/alkitaab1.ts, badges.ts, build.ts, celebrations.ts, compose.ts, index.ts, keep.ts, letters.ts, progress.ts, review.ts, stats.ts, today.ts, vocab-ak1a.ts (header path), words.ts; src/dnd/useDragEngine.ts; src/exercises/CompleteScreen.tsx, KeepRunner.tsx, XpPop.tsx, run.ts, types.ts; src/screens/Achievements.tsx, Celebrate.tsx, Compose.tsx, FreeWrite.tsx, LessonOverview.tsx, StatsBar.tsx, confetti.ts, path.ts, writingPage.tsx; src/writing/scorer.ts; tests changed: src/ai/audit.test.ts, src/course/badges.test.ts, course.test.ts, drills.test.ts, listening.test.ts, progress.test.ts, src/screens/milestone.test.ts, path.test.ts, tests/e2e/course-writing.spec.ts, today.spec.ts.

Added: src/course/alkitaab1a.ts, alkitaab1b.ts; tests src/course/stores.test.ts, src/main.test.ts, src/audio/tts.test.ts, src/core/fonts.test.ts, src/exercises/later.test.ts, src/ink/render.test.ts, src/writing/layout.test.ts.

Evidence (not in the worktree): program-file/reports/TO-36-data/ npm-run-check.log, course-fingerprint.test.ts, course-fingerprints.txt, scorer-diff.spec.ts, q13-scorer-diff-summary.txt, q15-coverage-before.txt, q15-coverage-after.txt, knip-after.txt.

## 05 / Part 2 (after FLOW merges)

- Q-02 retry flow. Refinement: TO-30 adds `className` to `BarAction` and `idleActions` to CheckBar (flow writing's Done), so `retryActions` must pass `className` through and WritingExercise's flow variant needs a slot besides Skip word.
- Q-05 splits, including the scorer (`lookAlike`, `strokeHints`) and App.tsx `parseRoute` parts the audit marked now; the TO deferred all of Q-05. scoreWriting now reads `split` once, which makes `strokeHints(strokes, split, script)` a clean extraction.
- Q-06 Settings.tsx onFile.
- Q-07 left by knip: BACKUP_FORMAT, DAILY_GOALS, letterName, dotsShort, dotsSentence, RETRY_LIMIT, FAKE_KEY, skeleton; types Motion, Phase, CheckState.
- Q-08 left: WritingExercise.tsx:186, :251.
- Q-10 duplication; Q-11 retry.spec.ts:356 console.log and debug.ts duplicate import.
- Remove eslint.config.js's part 2 override block after fixing its hits: WritingExercise.tsx (assertions :186, :251, optional chain :482), InkPad.tsx (:257, :286), Settings.tsx (misused promises :88, :238), debug.ts (duplicate import), explain.test.ts:48, retry.spec.ts:356, recognize.test.ts:366, wordModel.test.ts:14, recognize.spec.ts (:202 and 12 console calls). Positions are as of today's branches.
- Q-01 toolchain upgrade per R-81, then delete the CONTRIBUTING note.
- Docs outside this order: README.md:86 to 90 (TO-37's file) tells the owner he can install Node on the Surface and run `npm run dev`; it should point to the CONTRIBUTING note until the upgrade. program-file/CONTENT-STANDARD.md:7 and CHARTER.md:13 name alkitaab1.ts as the content style model; its chapters now live in alkitaab1a.ts (1 to 5) and alkitaab1b.ts (6 to 13).
- Optional, not ordered: `noImplicitReturns` (0 errors, audit P-03); one shared `plural` for Celebrate.tsx and Achievements.tsx (identical copies; badges.ts's groups thousands, so it differs).

## 06 / Refinements to the audit found while fixing

- Q-08: 2 of the audit's 21 "unnecessary" assertions are needed. The rule's autofix breaks tsc at audit.ts:157 (the issue literal widens `severity` to string) and words.ts:40 (the template literal loses its `words-${number}` type). Both now get return types instead of assertions.
- Q-08: `partResult` and `lessonPart` read a part id held as a plain string exactly as stored, without the `isPart` narrowing the audit proposed, which would read part ids from a newer copy as missing. All current callers pass valid ids, so either is equal today; the chosen form is equal for every input.
- Q-07: four layout.ts exports the audit lists as unused are now imported by TO-30 and TO-31 code; dropping them would break the merge.
- V-2: the part 2 override also needs TO-31's new test files.
- Q-14: split at chapter 5 to 6, not into equal halves, to match vocab-ak1a.ts and vocab-ak1b.ts as Parts Two and Three match theirs.

## 07 / LIMITS

- Host shared and loaded (load 5 to 9 on 2 cores); the browser suite ran with one worker. Timings are not Surface timings; Q-13's speed gain is not measured.
- Coverage ran in scratch copies with @vitest/coverage-v8 3.2.7 installed there, not in the shared node_modules.
- The Q-13 proof uses synthetic strokes from the font's skeleton in system Chrome, the same generator scorer.spec.ts uses, not real handwriting.
- Q-15 tests stub the canvas, speechSynthesis and FontFace; they test the arithmetic and the calls, not pixels or real voices.
- The main.tsx guard is unit-tested with a mocked App; the built app cannot be made to fail at start without a broken build.
- Trial merges ran typecheck, lint and unit tests, not browser tests.
- The four course stores are pinned through their public APIs; settings.ts and backup.ts keep their own storage code (FLOW files).

## 08 / NOT DONE

The one failing browser test (course.spec.ts:160) is not fixed: it predates this order and sits in TO-30's file.

By order: Q-02, Q-05, Q-10, Q-11, the Settings.tsx half of Q-06, and the FLOW-file parts of Q-07 and Q-08 (section 05). Not adopted: `no-base-to-string` (behaviour change, needs a ruling). Not in this order: `noImplicitReturns`, README and program-file doc pointers.
