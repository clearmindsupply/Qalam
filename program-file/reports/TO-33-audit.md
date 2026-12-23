# TO-33 / QA / Code-quality audit                                        v1

Program PATH, phase TIDY (Charter amendment A-4). Read-only audit of worktree /home/claude/wt/TO-33, branch wt/TO-33 at 0ec53a1 (wt/FLOW's latest integrated code). Run 2026-12-12 on a two-core host shared with two builders; no browser tests were run, as the order requires. Raw outputs: /home/claude/qalam/program-file/reports/TO-33-data/ (file names below).

## 01 / Summary

The codebase is in good order. The project's own gates are all clean: `tsc` strict (0 errors), `eslint .` (0 problems), `prettier --check .` (clean), unit tests 299 of 299 passing in 30 files, and the committed dist/index.html is byte-for-byte reproducible from source (SHA-256 b1441fa6...ab96e, rebuilt in a scratch copy). Production code has no `any`, no `@ts-ignore`, `@ts-expect-error` or `@ts-nocheck`, no TODO or FIXME, no feature flags, no unused dependencies, no missing React keys, no buttons without a type, and every event listener and timer added in a component is removed or bounded. Production dependencies have no advisories.

Findings: 0 CRITICAL, 1 MAJOR, 14 MINOR defects, plus 10 probe-only items kept apart in section 05.

- The one MAJOR is the dev toolchain: `npm audit` reports 5 advisories (2 critical, 1 high, 2 moderate) in vitest 3.2.7, vite 5.4.21 and their dependencies. None ships in dist/index.html. They need an upgrade (vitest 4.1.12, vite 6.4.6 or 7.3.x) or a ruling. See Q-01.
- The largest MINOR items are duplication: the retry flow copied into five exercise components (Q-02), and the localStorage store pattern copied into four modules (Q-03). Two constants in Celebrate.tsx copy values that live elsewhere and could drift (Q-04).
- Recommended stricter settings cost little: `noImplicitReturns` (0 errors) and an 11-rule ESLint subset (50 hits, 21 of them autofixable; lint time 8 s to 20 s). The full strict presets (1,217 messages) and `noUncheckedIndexedAccess` (541 errors) are not worth adopting now. See section 06.

## 02 / Tools run

All commands run from /home/claude/wt/TO-33 unless the row says "scratch copy". The scratch copy is `git archive HEAD | tar -x -C /tmp/to33-copy` at the same commit, with `npm ci --ignore-scripts` and then `npm install --no-save --ignore-scripts @vitest/coverage-v8@3.2.7 rollup-plugin-visualizer`. Stricter lint plugins live in a scratch folder: `cd /tmp/to33-lint && npm install --legacy-peer-deps eslint@10.15.0 typescript-eslint@8.73.0 eslint-plugin-react-hooks@7.1.1 eslint-plugin-jsx-a11y@6.10.2 eslint-plugin-react@7.37.5 @eslint/js@10.0.1 globals@17.14.0 typescript@5.9.3` (jsx-a11y and react declare eslint up to ^9; they ran without error on eslint 10). Nothing was added to package.json, the lockfile, or the shared node_modules. Each probe config is copied into TO-33-data.

| # | Check | Command | Result | Raw output |
|---|-------|---------|--------|------------|
| 1 | tsc, project settings (strict, noUnusedLocals, noUnusedParameters, noFallthroughCasesInSwitch already on) | `npx tsc --noEmit -p tsconfig.json` (TypeScript 5.9.3) | 0 errors | 01-tsc-baseline.txt |
| 2 | tsc probes, one flag at a time | `npx tsc --noEmit -p tsconfig.json --<flag> true --pretty false` | noUnusedLocals 0, noUnusedParameters 0, noImplicitReturns 0, noFallthroughCasesInSwitch 0, noUncheckedIndexedAccess 541 (323 production, 218 test), exactOptionalPropertyTypes 56 (38 production, 18 test) | 02-tsc-probe-<flag>.txt |
| 3 | eslint, project config | `npx eslint .` and `-f json` (eslint 10.15.0) | 0 problems | 03-eslint-project.txt, .json |
| 4 | eslint probe: typescript-eslint strictTypeChecked and stylisticTypeChecked, react-hooks recommended (with the React Compiler rules), jsx-a11y recommended, eslint-plugin-react recommended | `/tmp/to33-lint/node_modules/.bin/eslint -c /tmp/to33-lint/strict.config.js -f json -o .../04-eslint-strict-probe.json src tests vite.config.ts vitest.config.ts playwright.config.ts` | 1,217 messages, 0 fatal (table in section 05) | 04-eslint-strict.config.js, 04-eslint-strict-probe.json, 04-eslint-strict-summary.txt |
| 5 | complexity and size probe | `... eslint -c /tmp/to33-lint/complexity.config.js -f json src tests` (complexity max 0 reports every function; max-lines 300, max-lines-per-function 80, max-depth 4, max-params 4) | 2,966 functions scored; production: 57 over complexity 10, 16 over 20, 7 over 30 | 05-eslint-complexity.config.js, .json, 05-complexity-summary.txt |
| 6 | unused files, exports, dependencies | `npx -y knip@6.55.0 --no-progress` (default), then with `-c /tmp/to33-knip/knip.json` (ignores program-file/), then `--production` | No unused dependencies, devDependencies or source files. 53 unused exports and 9 unused exported types (all used inside their own file). Default run's 140 unused files are all program-file/ scratch scripts. | 06-knip.txt, 06-knip-scoped.txt, 06-knip-production.txt, 06-knip.config.json, 06-knip-export-usage.txt |
| 7 | duplication | `npx -y jscpd@4 src tests --min-tokens 50 --reporters consoleFull,json --output /tmp/to33-jscpd` (jscpd 4.3.0) | 41 clones, 428 duplicated lines, 1.21% of lines (TS 0.66%, TSX 1.80%) | 07-jscpd.txt, 07-jscpd-report.json, 07-jscpd-summary.txt |
| 8 | `any`, `as`, `!`, ts-ignore, eslint-disable, with locations | `node program-file/reports/TO-33-data/08-escape-hatches.mjs /home/claude/wt/TO-33` (TypeScript compiler API) | Production: any 0, as 73 (plus 17 `as const`, 5 `as unknown`), non-null 50, ts-ignore/expect-error/nocheck 0, eslint-disable 4. Test: any 2, as 85, non-null 258, eslint-disable 2. | 08-escape-hatches.mjs, 08-escape-hatches.txt |
| 9 | npm audit, production and all | `npm audit --omit=dev`; `npm audit` (npm 10.9.9) | production 0; all 5 (2 critical, 1 high, 2 moderate), all in devDependencies | 09-npm-audit-prod.txt/.json, 09-npm-audit-all.txt/.json |
| 10 | npm outdated, production and all | `npm outdated --omit=dev --long`; `npm outdated --long` | production 3 (1 patch, 2 major); dev 14 (section 07) | 10-npm-outdated-prod.txt, 10-npm-outdated-all.txt |
| 11 | unit tests | `npx vitest run` (vitest 3.2.7) | 30 files, 299 tests passed | 11-vitest.txt |
| 12 | unit coverage (scratch copy) | `npx vitest run --coverage.enabled --coverage.provider=v8 --coverage.include=src/** --coverage.reporter=text --coverage.reporter=json-summary --coverage.reportsDirectory=/tmp/to33-cov` with @vitest/coverage-v8 3.2.7 (installed cleanly) | lines 62.87%, functions 64.6%, branches 89.83%; 22.3% outside src/course | 12-coverage.txt, 12-coverage-summary.json, 12-coverage-by-file.txt |
| 13 | bundle (scratch copy) | `npx vite build --outDir /tmp/to33-plain --emptyOutDir`; `npx vite build -c vite.stats.config.ts` (rollup-plugin-visualizer 7.3.0, raw-data and list); `node 13-html-composition.mjs dist/index.html` | 1,006,781 bytes, gzip 395,072; identical SHA-256 to the committed file | 13-bundle-build.txt, 13-vite.stats.config.ts, 13-bundle-stats.json, 13-bundle-stats-list.txt, 13-bundle-js-breakdown.txt, 13-html-composition.mjs, 13-html-composition.txt |
| 14 | console calls, TODO/FIXME/XXX/HACK, debugger, feature flags | greps listed in the file | 2 console calls in src, both deliberate; 1 leftover console.log in a test; no TODO; no flags | 14-console-todo-flags.txt |
| 15 | listeners and timers per file | greps for add/removeEventListener, setTimeout/clearTimeout, setInterval, requestAnimationFrame | every add has a remove; the uncleared timeouts are focus moves, a URL revoke, and a token-guarded delay | 15-react-listeners-timers.txt |
| 16 | accessibility greps | labels on inputs, img alt, onClick on non-buttons, canvas labels, live regions, positive tabIndex, outline removal | no defect found (section 08) | 16-a11y-manual.txt |
| 17 | extra React rules | `... eslint -c /tmp/to33-lint/buttons.config.js --no-inline-config src` (copy: 17-eslint-react-extra.config.js) (button-has-type, no-array-index-key, jsx-no-useless-fragment, no-unstable-nested-components, jsx-no-constructed-context-values) | 0 buttons without type; 13 index keys; 2 useless fragments; 1 nested-component false positive | 17-eslint-react-extra.txt |
| 18 | eager course build time (scratch copy) | `npx vitest run src/zz-startup.test.ts` (file written only in the scratch copy) | 225 to 241 ms per evaluation of src/course under vitest on the loaded host | 18-startup-probe.test.ts, 18-startup-probe.txt |
| 19 | format | `npx prettier --check .` | clean | 19-prettier.txt |
| 20 | cost of the recommended lint subset | `... eslint -c /tmp/to33-lint/adopt.config.js -f json src tests vite.config.ts vitest.config.ts playwright.config.ts` | 50 hits, 21 autofixable | 20-eslint-adopt.config.js, 20-eslint-adopt.json, 20-eslint-adopt-summary.txt |
| 21 | lint time | `npx eslint .` vs the adopt config | 8 s vs 20 s (load 5 to 9 on 2 cores) | 21-lint-timing.txt |

Not run: the Playwright suite (forbidden by the order), so browser-test coverage is not measured. React issues were checked statically only.

## 03 / Findings table (defects)

Ranked by severity, then by value of the fix. "When": now (files TO-30 and TO-31 do not own) or after FLOW (touches a file they own, or needs FLOW's shared node_modules left alone). Risk is the risk that the fix changes behaviour. Test is what would catch a regression.

| ID | Sev | Finding | Where | Found by | Risk | Test | When |
|----|-----|---------|-------|----------|------|------|------|
| Q-01 | MAJOR | Dev toolchain advisories: 2 critical, 1 high, 2 moderate | package.json devDependencies vite ^5.4.0, vitest ^3.2.7; package-lock.json | npm audit | Medium | full `npm run check` | after FLOW (ruling first) |
| Q-02 | MINOR | Retry flow copied into five exercise components | ChooseExercise.tsx, WordBank.tsx, LetterBuilder.tsx, MatchPairs.tsx, WritingExercise.tsx | jscpd, grep | Low | retry.spec.ts, xp.spec.ts (e2e); tries.test.ts | after FLOW |
| Q-03 | MINOR | localStorage store pattern copied into four modules | progress.ts, review.ts, stats.ts, badges.ts | jscpd, grep | Low to medium | progress/review/stats/badges unit tests; storage.spec.ts | now |
| Q-04 | MINOR | Constants copied instead of imported, can drift | Celebrate.tsx:326, :338 | reading | None | celebrate.spec.ts; no unit test | now |
| Q-05 | MINOR | Very large, very complex components and functions | WritingExercise.tsx:130 (76), scorer.ts:432 (42), ChooseExercise.tsx:20 (41), App.tsx:64 (36), WordBank.tsx:29 (35) | complexity probe, reading | Low to medium | e2e writing, retry, course, dragdrop, scorer | split (below) |
| Q-06 | MINOR | Two promise rejections not handled | Settings.tsx:49-53, main.tsx:11-18 | no-misused-promises, no-floating-promises | Failure path only | none for these paths | Settings after FLOW; main.tsx now |
| Q-07 | MINOR | 53 exports and 9 exported types used only in their own file | knip list | knip | None | tsc | now (45 + 7); after FLOW (8 + 2) |
| Q-08 | MINOR | 21 unnecessary type assertions; `as never` used to index progress | 21 sites; badges.ts:105, :128, :135 | no-unnecessary-type-assertion, reading | None | tsc, unit tests | now; WritingExercise.tsx:186, :251 after FLOW |
| Q-09 | MINOR | One rule written twice in words.ts | words.ts:109-122 and :272-292 | reading | Low | words.test.ts, course.test.ts | now |
| Q-10 | MINOR | UI and helper duplication across writing screens | Compose.tsx / FreeWrite.tsx; PenLab.tsx / writingPage.tsx / WritingExercise.tsx; geom.ts / ink/types.ts | jscpd | Low | freewrite, compose, writing specs | mixed |
| Q-11 | MINOR | Leftover console.log in a test; duplicate import | tests/e2e/retry.spec.ts:356; src/debug.ts:2 and :5 | grep, no-duplicate-imports | None | none needed | after FLOW |
| Q-12 | MINOR | An exhaustive-deps disable with no reason | StatsBar.tsx:184 | grep | None | n/a | now |
| Q-13 | MINOR | Scorer builds its dot classifier twice per score | scorer.ts:340 and :472; redundant check at :482 | reading | Low | scorer.spec.ts, course-writing.spec.ts | now |
| Q-14 | MINOR | alkitaab1.ts is one 1,960-line file; other books are split | src/course/alkitaab1.ts | size probe, reading | None | course.test.ts, listening.test.ts | now |
| Q-15 | MINOR | Pure helpers with almost no unit coverage | ink/render.ts 2.9%, writing/layout.ts 11.7%, audio/tts.ts 12.7%, exercises/later.ts 11.1%, core/fonts.ts 0% | coverage | None (tests only) | browser tests only today | now |

## 04 / Findings in detail

### Q-01 [MAJOR] Dev toolchain advisories

Evidence: `npm audit` (09-npm-audit-all.txt): tinypool <=2.1.1 critical, GHSA-5gmw-xhrv-c9v3 and GHSA-85c8-ppgw-ccpr (prototype pollution gadget to RCE), via vitest 3.2.7 (tinypool 1.1.1 installed); @vitest/mocker <=4.1.11 moderate, GHSA-82fw-gwwq-j7x9 and GHSA-qxg6-89mg-rqv8; vite <=6.4.3 high via launch-editor GHSA-587h-7wmj-h5pm (Windows existsSync bypass) plus seven moderate or low advisories; esbuild <=0.24.2 moderate, GHSA-67mh-4wv8-2f99 (dev server answers any website), via vite 5.4.21 (esbuild 0.21.5). `npm audit --omit=dev`: 0.

Why MAJOR and not CRITICAL: npm grades two of them critical, but nothing here reaches the learner. dist/index.html contains none of these packages (rollup stats, 13-bundle-js-breakdown.txt). Exposure is the developer machine: the dev server while `npm run dev` runs, and the test runner, where the tinypool gadget needs a prototype pollution first. IV&V may grade it higher; AT-1 needs it fixed or ruled on either way.

Fix: move vitest to 4.1.12 (the current V4 line; depends on @vitest/mocker 4.1.12 and no longer on tinypool) and vite to 6.4.6 (esbuild ^0.25) or 7.3.x. They move together: vitest 4 needs vite ^6, ^7 or ^8. @vitejs/plugin-react 4.7.0 and vite-plugin-singlefile 2.3.4 (peer vite ^5.4.21 to ^8) both accept vite 6 and 7. `npm audit fix --force` proposes vite 8.4.2 and vitest 5.1.2, a larger jump than needed.

Risk: medium. A new vite and esbuild can change the bytes of dist/index.html (minifier output), so rebuild and confirm behaviour with the full `npm run check`. vitest 4 changes some defaults; the 30 unit files may need small edits. Ruling needed: this is a major-version toolchain change. When: after FLOW. Every worktree links the same node_modules (/home/claude/qalam/node_modules), so upgrading now would change the toolchain under TO-30 and TO-31's running tests.

### Q-02 [MINOR] Retry flow copied into five exercise components

Evidence: the same three blocks appear in each graded exercise.
- Phase flags: ChooseExercise.tsx:49-54, WordBank.tsx:51-55, LetterBuilder.tsx:51-55, WritingExercise.tsx:193-195 (`w1 = phase === 'wrong' && canRetry(tries)`, then `shown`, then `w2`).
- First answer: `const r = onAnswer?.(ok) ?? null; setReward(r); if (ok && r && r.xp > 0 && r.pop !== false) setPop(...)` at ChooseExercise.tsx:98-102, WordBank.tsx:137-141, LetterBuilder.tsx:104-108, MatchPairs.tsx:67-69, WritingExercise.tsx:291-293.
- Bar actions (Continue / Try again, Show answer / Continue, Continue): ChooseExercise.tsx:121-131, WordBank.tsx:170-180, LetterBuilder.tsx:135-145, WritingExercise.tsx:501-511; and the live text at ChooseExercise.tsx:300 and WritingExercise.tsx:526.
- jscpd: ChooseExercise.tsx:118-132 = WordBank.tsx:167-182 (163 tokens); LetterBuilder.tsx:132-147 = WordBank.tsx:167-182 (168); ChooseExercise.tsx:295-306 = LetterBuilder.tsx:231-242 (112); LetterBuilder.tsx:102-109 = WordBank.tsx:135-142 (107); ChooseExercise.tsx:96-103 = WordBank.tsx:135-142 (101).

Fix: in exercises/tries.ts add pure `retryFlags(t: Tries)` returning `{ idle, w1, w2, shown }`, `retryActions(flags, { finish, tryAgain, show, onWrongContinue? })` returning `BarAction[]`, and `retryLiveText(head, rows, flags)`; add a small `useFirstAnswer(onAnswer)` hook returning `{ reward, pop, setPop, decide(ok, at?) }`. Each component then calls these with its own callbacks. WritingExercise keeps its Skip word variant through the optional argument. Unit-test the three pure functions in tries.test.ts.

Risk: low, if every label, kind and order stays as now. Test: retry.spec.ts and xp.spec.ts (e2e), tries.test.ts. When: after FLOW (TO-30 owns tries.ts and WritingExercise.tsx).

### Q-03 [MINOR] localStorage store pattern copied into four modules

Evidence: progress.ts, review.ts, stats.ts and badges.ts each write with try/catch, dispatch a custom event on save and on reset (8 `dispatchEvent(new Event(EVENT))` calls), and define a `useX()` hook that reloads on that event and on `storage` (badges.ts:508, progress.ts:93, review.ts:198, stats.ts:336). jscpd: badges.ts:511-519 = progress.ts:97-105; review.ts:205-213 = stats.ts:343-351.

Fix: one `createStore<T>({ key, event, load })` in core/stored.ts that returns `{ save(v), reset(), useStore() }`; each module keeps its own key, event name, clean function and public API, and delegates to it. Leave settings.ts and backup.ts until after FLOW.

Risk: low to medium. Storage keys and event names must stay byte-identical (backups and the cross-tab `storage` listener depend on them). Test: progress.test.ts, review.test.ts, stats.test.ts, badges.test.ts, backup.test.ts; storage.spec.ts (e2e). When: now.

### Q-04 [MINOR] Constants copied instead of imported in Celebrate.tsx

Evidence: Celebrate.tsx:326 `const STREAK_TIERS = [3, 7, 30, 100, 365]` repeats the streak badge's tiers at badges.ts:340. Celebrate.tsx:338 tests `(stats.days[d]?.xp ?? 0) >= 10`, repeating `STREAK_MIN_XP = 10` (stats.ts:22), which stats.ts uses through `counted()` at :128. If either rule changes, the week strip or the confetti would disagree with the streak itself. Smaller copies in the same file: `CHECK_PATH` (:454) is the same path written inline at :361; `plural` (:255) also exists in badges.ts:187 (with number grouping).

Fix: export `STREAK_TIERS` from badges.ts and use it for the badge and the overlay (or read `findBadge('streak')!.tiers`); export `counted` (or use `STREAK_MIN_XP`) from stats.ts in `weekOf`; use `CHECK_PATH` at :361. Add a unit test that the overlay's tiers equal the badge's.

Risk: none (same values). Test: celebrate.spec.ts (e2e); no unit test pins the equality today. When: now.

### Q-05 [MINOR] Very large, very complex components and functions

Evidence (05-complexity-summary.txt): WritingExercise (complexity 76, 480 lines), scoreWriting (42), ChooseExercise (41, 261 lines), App's Screen (36, 117 lines), WordBank (35, 241 lines); InkPad 290 lines, KeepRunner 222, LetterBuilder 201. Section 09 has the reading notes.

Fix, each without behaviour change:
- WritingExercise.tsx: move the sentence-state derivation (:175-197, live candidates, targets, current word) into a pure `sentenceState(candidates, setWords)` in a .ts file, and the bottom-bar builder (:438-537) into a pure `barFor(...)`. Both become unit-testable. After FLOW.
- scorer.ts: extract `lookAlike(...)` (:448-468) and `strokeHints(...)` (:471-486) from scoreWriting. Now. scorer.spec.ts must stay green with thresholds unchanged.
- App.tsx: a pure `parseRoute(route): Route` (a discriminated union for today, review, drill, course part, lesson, keep, run, achievements, free, pen, settings, practice, home) tested in App.test.ts, then a switch in Screen. Also gives `findDrill` a type guard so `id as DrillId` (:75) goes. Now.
- ChooseExercise.tsx and WordBank.tsx: shrink through Q-02, then move WordBank's insertionIndex (:66-81) to dnd/. After FLOW for the Q-02 part.

Risk: low for App and scorer, medium for WritingExercise (the core pen flow). Test: writing.spec.ts, retry.spec.ts, course.spec.ts, dragdrop.spec.ts, scorer.spec.ts (e2e).

### Q-06 [MINOR] Two promise rejections not handled

Evidence: the probe flagged 7 promise-returning handlers (no-misused-promises) and 1 floating promise. Reading each: Compose.tsx:177, :249, FreeWrite.tsx:79, :138 (useClaudeCheck.check catches everything after its first lines), LessonOverview.tsx:108 (speakAsync never rejects, tts.ts:73-87) and Settings.tsx:238 (try/catch) are safe. Two are not:
- Settings.tsx:49-53: `onFile` awaits `f.text()` outside any try. A file that cannot be read rejects; the learner sees nothing and the console gets an unhandled rejection.
- main.tsx:11-18: `loadFonts().finally(async () => { const { App } = await import('./App'); createRoot(...).render(...) })`. If the import or the first render throws, the page stays blank (the ErrorBoundary is inside App) and the rejection is unhandled.

Fix: wrap `f.text()` in try/catch and show `{ ok: false, text: 'That file could not be read.' }`; add a `.catch()` in main.tsx that writes a plain message into #root. Mark the safe handlers `onClick={() => void check()}` so the rule can be turned on (section 06).

Risk: both fixes change only failure paths, but they add learner-visible text, so they need a CHANGELOG line and a ruling on whether A-4's "no behaviour change" covers them. Test: none for these paths; add a unit test for onFile's error path, or an e2e with a file whose read fails. When: Settings.tsx after FLOW (TO-30); main.tsx now.

### Q-07 [MINOR] Unneeded exports

Evidence: knip (06-knip-scoped.txt) lists 53 exported values and 9 exported types that no other file imports, tests included. Every one is used inside its own file (06-knip-export-usage.txt), so none is dead code. Examples: pickVoice (audio/tts.ts:23), SAMPLE_SETS (content/sample.ts:121), LOOKS_ORDER, unitsComplete, composeDone, moduleDone, saveBadges (course/badges.ts), weekOf, weekName, WeekStrip, STREAK_MILESTONES (screens/Celebrate.tsx), setFont, measureScript, textWidth (writing/layout.ts). `--production` adds 90 exports used only by tests; those are fine.

Fix: drop the `export` keyword. In FLOW-owned files (backup.ts BACKUP_FORMAT; settings.ts DAILY_GOALS, Motion; tries.ts RETRY_LIMIT, Phase; explain.ts letterName, dotsShort, dotsSentence; tests/e2e/helpers.ts FAKE_KEY, skeleton) do it after FLOW. Risk: none. Test: tsc. When: now for 45 values and 7 types.

### Q-08 [MINOR] Unnecessary assertions and `as never` indexing

Evidence: 21 no-unnecessary-type-assertion hits, all autofixable (20-eslint-adopt-summary.txt): audit.ts:157, badges.ts:415, :420, stats.ts:205, :218, words.ts:40, CompleteScreen.tsx:161, KeepRunner.tsx:231, StatsBar.tsx:109, :245, WritingExercise.tsx:186, :251, and 9 in tests. badges.ts:105, :128, :135 index `Progress` with `p as never` because part ids arrive as plain strings.

Fix: `eslint --fix --rule '@typescript-eslint/no-unnecessary-type-assertion: error'`; add `partResult(p: Progress, lessonId: string, part: string)` to progress.ts that narrows with `isPart`, and use it in badges.ts. Risk: none (types only). Test: tsc and unit tests. When: now, except WritingExercise.tsx after FLOW.

### Q-09 [MINOR] One rule written twice in words.ts

Evidence: `checkable` (words.ts:109-122) decides whether three wrong options exist "by the rules `distractors` applies" by repeating those rules (skeleton and meaning uniqueness) instead of calling them; `distractors` (:272-292) applies them again, in a different order. The two can disagree, and `distractors` then throws at course build time.

Fix: one `pickDistinct(key, candidates, n)` used by both (checkable asks for 3 from the pool; distractors walks its tiers in shuffled order). Risk: low; the course is built at import, so course.test.ts and words.test.ts (99.5% line coverage) catch any change. When: now.

### Q-10 [MINOR] UI and helper duplication across writing screens

Evidence (jscpd): Compose.tsx:233-249 = FreeWrite.tsx:124-138 (161 tokens), Compose.tsx:108-120 = FreeWrite.tsx:17-27; PenLab.tsx:125-136 = writingPage.tsx:180-194; WritingExercise.tsx:633-652 = writingPage.tsx:180-206 (pen tools row); WritingExercise.tsx:44-54 (`withArabic`) = writingPage.tsx:430-440; core/geom.ts:14-19 (`union`) = ink/types.ts:36-41; PenLab.tsx:82-87 and FreeWrite.tsx:107-112 = Settings.tsx:269-274.

Fix: one pen tools row (writingPage.tsx already has PageTools) used by PenLab and, after FLOW, WritingExercise; one `withArabic` in exercises/ui.tsx; ink/types.ts uses geom.union; Compose and FreeWrite share a `useFreePage` hook for their common state. Risk: low. Test: freewrite.spec.ts, compose.spec.ts, writing.spec.ts. When: Compose, FreeWrite, PenLab, geom and ink/types now; WritingExercise and Settings parts after FLOW.

### Q-11 [MINOR] Leftover log and duplicate import

Evidence: tests/e2e/retry.spec.ts:356 `console.log(\`visible pad at ${w}x${h}\`, ...)`; src/debug.ts imports from './writing/layout' at :2 and :5 (no-duplicate-imports). Fix: remove the log; merge the imports. Risk: none. When: after FLOW (TO-30 and TO-31 own these files).

### Q-12 [MINOR] An exhaustive-deps disable with no reason

Evidence: four disables in production (XpPop.tsx:70, ui.tsx:230, StatsBar.tsx:167, :184). Three carry a comment saying why; StatsBar.tsx:184 (`[open?.at, open?.from, open?.to]`) does not. Fix: add the reason ("re-run only for a new grant; `open` itself changes on closing"). Risk: none. When: now.

### Q-13 [MINOR] Scorer builds its dot classifier twice per score

Evidence: scoreWriting calls checkDots (scorer.ts:444), which builds `dotClassifier(ref, T, strokes)` (:340); scoreWriting then builds the same classifier again for stroke hints (:472). `onOwnInk` inside it compares every sampled point with every segment of the other strokes. Separately, `mains.length` at :482 is always true inside `if (mains.length)` (:474).

Fix: build the classifier once in scoreWriting and pass it into checkDots (an optional parameter keeps debug.ts and other callers working); drop the redundant check. Risk: low; the same function on the same inputs. The speed gain is not measured here. Test: scorer.spec.ts and course-writing.spec.ts (e2e), thresholds unchanged. When: now.

### Q-14 [MINOR] alkitaab1.ts is one 1,960-line file

Evidence: Parts Two and Three are split into a and b files of 933 to 994 lines behind 15-line index files (alkitaab2.ts, alkitaab3.ts); Part One is one file of 1,960 lines (max-lines probe: 1,914 code lines). Each content file also defines its own `line()` helper. Fix: split into alkitaab1a.ts and alkitaab1b.ts with an alkitaab1.ts index in the same shape as alkitaab2.ts; leave `line()` per file (its speaker union differs per book). Risk: none (data moves, order kept). Test: course.test.ts, listening.test.ts, words.test.ts; the dist fingerprint changes, so rebuild. When: now.

### Q-15 [MINOR] Pure helpers with almost no unit coverage

Evidence (12-coverage-by-file.txt): exercises/later.ts 11.1% (the timer hook every exercise's delayed speech uses), writing/layout.ts 11.7%, audio/tts.ts 12.7%, ink/render.ts 2.9%, core/fonts.ts 0%, screens/confetti.ts 10.9%. CONTRIBUTING.md puts canvas and pen work in Playwright, and the browser specs exercise these paths, so this is not a missing test on core behaviour. But later.ts and the arithmetic in layout.ts and tts.ts voice choice are pure enough for fast unit tests. Fix: unit tests with fake timers for useLater (cancel on unmount), voice choice in tts.ts with a stubbed speechSynthesis, and layout math with a stubbed measureText. Risk: none. When: now.

## 05 / Probe-only findings (settings the project does not use)

These come from stricter settings. They are not defects under the project's configuration. Counts are messages.

| ID | Probe | Count | Reading | Recommendation |
|----|-------|-------|---------|----------------|
| P-01 | tsc noUncheckedIndexedAccess | 541 (323 production in 48 files, 218 test) | Concentrated in pixel loops and lookups: tests/e2e/path.spec.ts 51, ink/render.ts 46, writing/raster.ts 36, writing/scorer.ts 26, course/words.test.ts 24, words.ts 19. Codes TS18048 197, TS2345 142, TS2532 120, TS2322 67. | Do not adopt now. The pixel code would fill with `!`. Revisit per folder later. |
| P-02 | tsc exactOptionalPropertyTypes | 56 (38 production, 18 test) | Mostly `undefined` passed to optional props and fields (TS2375 34, TS2379 10). Top: course.test.ts 8, WritingExercise.tsx 7, drills.ts 6, listening.test.ts 6. | Optional; adopt after FLOW if wanted (9 of the production hits are in FLOW files). |
| P-03 | tsc noImplicitReturns | 0 | Already satisfied. | Adopt now. |
| P-04 | typescript-eslint strictTypeChecked + stylisticTypeChecked | 1,217 in total (04-eslint-strict-summary.txt) | Largest: no-non-null-assertion 308 (258 in tests), restrict-template-expressions 279 (numbers in template strings; strict sets allowNumber false), no-confusing-void-expression 213 (style), no-unnecessary-condition 104 (mostly false positives: `Record<string, T>` lookups look always-present without P-01), no-unsafe-* 160 (all but 2 in tests, from `page.evaluate` and JSON). | Do not adopt the presets. Adopt the subset in section 06. |
| P-05 | react-hooks 7 React Compiler rules | refs 21, set-state-in-effect 7, purity 3, preserve-manual-memoization 1 | The project turns these off on purpose (eslint.config.js comment: the ink pad keeps per-stroke state in refs). The purity hits (Runner.tsx:107, :185; Compose.tsx:29) are `Date.now()` in event handlers or `useRef` initialisers, not render output. | Keep off. |
| P-06 | jsx-a11y recommended | 6 | All deliberate: ChooseExercise.tsx:220 radiogroup container (its radios take focus with a roving tabindex, the APG pattern); Achievements.tsx:351 backdrop click (Escape is handled at :343-349); CoursePath.tsx:387 `<ol role="toolbar">` (roving toolbar; it trades list semantics for the toolbar role); ErrorBoundary.tsx:37 autoFocus on the crash screen's only button. | No change needed. Optionally move CoursePath's toolbar role to a wrapping div to keep the list. |
| P-07 | eslint-plugin-react recommended and extras | jsx-key 0, button-has-type 0, no-unescaped-entities 4, no-array-index-key 13, jsx-no-useless-fragment 2, no-unstable-nested-components 1 | Index keys are on static lists that never reorder (tier pips, decorative rings, text runs, sentence words by position); the nested-component hit (Celebrate.tsx:409) is a `.map` callback, a false positive. | No change needed. |
| P-08 | Escape hatches (08-escape-hatches.txt) | production: as 73, non-null 50; test: as 85, non-null 258 | Production casts are DOM narrowing (`as HTMLElement \| null`), CSS custom properties (`as CSSProperties`), and stored JSON after validation (`as number` after `isInt`). The non-null assertions follow an existence check in the same expression or block (for example WritingExercise.tsx:186, :251, :351). | No action beyond Q-08. |
| P-09 | no-base-to-string | 8, all ai/audit.ts:160-174 | `String(x ?? '')` on fields of Claude's reply. The request uses a JSON schema (audit.ts:230), so non-strings are not expected; an object would print as "[object Object]". | Optional hardening: `isStr(x) ? x : ''`. |
| P-10 | no-misused-spread on strings | 16 | `[...text]` splits by code point, so a vowel mark counts as a character. Checked: writing targets are unvowelled and readable() strips harakat first (words.ts:103), so scorer.ts:437 `single` and the letter checks behave as intended. | Note only. |

Complexity and size (05-complexity-summary.txt), production code: 57 functions over complexity 10, 16 over 20, 7 over 30; 28 functions over 80 lines (40 with tests); 19 files over 300 code lines (8 are content data; 24 with tests); 11 nesting-depth hits (7 in writing/raster.ts pixel loops, acceptable; 26 with tests); 9 functions with more than 4 parameters. No complexity cap is recommended for CI; Q-05 handles the top five.

## 06 / Recommendation on stricter settings

Adopt now, in a TIDY fix order (cost measured on this tree):
- tsconfig: `"noImplicitReturns": true`. Cost 0.
- ESLint, added to eslint.config.js for all TypeScript files with `parserOptions.projectService: true` (20-eslint-adopt.config.js): `@typescript-eslint/no-floating-promises` (1 hit), `no-misused-promises` with `checksVoidReturn.attributes` (7), `no-unnecessary-type-assertion` (21, all autofix), `prefer-optional-chain` (9), `no-base-to-string` (8), `switch-exhaustiveness-check` (0), `restrict-template-expressions` with allowNumber and allowBoolean (1), `no-explicit-any` (0), `eqeqeq` (0), `no-duplicate-imports` (2), `no-console` allowing warn and error (1). Total 50 hits, 21 autofixable, 9 of them in FLOW files. Lint time rises from 8 s to 20 s on this host (21-lint-timing.txt).

Adopt after FLOW, optional: `exactOptionalPropertyTypes` (56 errors).

Do not adopt: `noUncheckedIndexedAccess` (541), the strictTypeChecked and stylisticTypeChecked presets as a whole (1,217), the React Compiler rules (off by design), jsx-a11y recommended in CI (6 hits, all deliberate; it would need 6 disables), complexity or max-lines caps.

## 07 / Dependencies

Production (`npm outdated --omit=dev`): @fontsource/noto-naskh-arabic 5.3.0, wanted 5.3.1 (patch); react and react-dom 18.3.1, latest 19.3.1 (major, out of TIDY scope). Do not bump the Naskh font in TIDY: the scorer renders the bundled font to build its reference shapes, so new font bytes can move scores, and the change must go through scorer.spec.ts on purpose.

Dev, within range (patch or minor): @playwright/test 1.65.1 to 1.66.0, @types/node 22.20.5 to 22.20.8, @types/react 18.3.31 to 18.3.32, eslint 10.15.0 to 10.17.0, globals 17.14.0 to 17.15.0, prettier 3.10.1 to 3.10.2, typescript-eslint 8.73.0 to 8.75.0. Safe to take in one chore PR after FLOW (prettier patch may reformat; check).

Dev, major: vite 5 to 8, vitest 3 to 5 (see Q-01 for the minimum that clears the advisories), @vitejs/plugin-react 4 to 6, jsdom 26 to 31, typescript 5.9 to 7.0, @types/node 22 to 26, @types/react(-dom) 18 to 19. Only the Q-01 pair is recommended now.

Unused or missing dependencies (knip): none. `overrides.cross-spawn` in package.json is still referenced by the tree.

## 08 / Bundle, coverage, React and accessibility checks

Bundle (13-*.txt): dist/index.html is 1,006,781 bytes, 395,072 gzipped; one inline script of 930,132 bytes (92.4%) and one style block of 75,990 (7.5%). Four base64 woff2 fonts take 185,280 bytes (18.4%). In the rendered JavaScript before minification, src/course is 42.2% (its content data files alkitaab*, vocab*, module1, alifbaa, letters and the examples JSON are 36.8%), src/screens 12.4%, Noto Naskh 11.6%, react-dom 11.1%, src/exercises 9.1%, Nunito 3.6%. Largest modules: react-dom 134 KB, alkitaab1.ts 101 KB, Naskh 700 71 KB, Naskh 400 70 KB, alkitaab3b.ts 53 KB. The size is content and fonts, as the single-file design intends. No finding. src/debug.ts (2.6 KB) ships on purpose: it installs window.__qalam for the browser tests. The whole course is assembled at import (course/index.ts:38); that took 225 to 241 ms per evaluation under vitest on this loaded host (18-startup-probe.txt), not worth changing without a profile on the Surface.

Coverage (12-*.txt), unit tests only: lines 62.87%, functions 64.6%, branches 89.83%. src/course (9,642 of 18,341 lines) is 99.5%, so everything else is 22.3%: src/ai 81.4%, src/core 85.8%, src/script 100%, src/content 100%, src/writing 20.8%, src/exercises 15.3%, src/screens 8.8%, src/dnd 3.8%, src/ink 2.3%. Low numbers for components, canvas and drag code are by design (CONTRIBUTING.md: those are browser-tested in 17 Playwright specs, not measured here). Q-15 lists the pure helpers that could still be unit-tested.

React: no missing keys (react/jsx-key 0). Effect dependencies: project lint clean; 4 deliberate disables (Q-12). Listeners: every addEventListener in src has a matching removeEventListener in the same effect cleanup (15-react-listeners-timers.txt). Timers: every setInterval is cleared; the setTimeouts not cleared are a 0 ms focus move guarded by optional chaining (ChooseExercise.tsx:114, WordBank.tsx:152, LetterBuilder.tsx:118), a 10 s URL.revokeObjectURL (Settings.tsx:44), and a delay inside LessonOverview's playAll, whose run token (LessonOverview.tsx:22-35, :51-62) stops any state update after Stop or unmount. Speech after a check goes through useLater (exercises/later.ts), which drops pending timers on unmount. Claude checks abort on unmount (writingPage.tsx:120). No state-update-after-unmount defect found.

Accessibility (16-a11y-manual.txt, P-06): every input, select and range sits in a `<label>` or has aria-label; the hidden file input has aria-label="Progress file"; there are no `<img>` elements; the only click handler on a non-button is the dialog backdrop (Escape also closes); the ink pad's four canvases sit in a div with role="img" and an aria-label; 13 live regions; no positive tabIndex; the three `outline: none` rules apply to headings and a status line that take focus from script with tabIndex -1, not to controls; 40 `lang="ar"` marks on Arabic text. No defect found.

Console calls in src: ErrorBoundary.tsx:24 (console.error, deliberate) and core/fonts.ts:37 (console.warn when a bundled font fails, deliberate). TODO, FIXME, XXX, HACK, debugger: none. Feature flags: none; `__APP_VERSION__` and `__APP_SOURCE__` are build constants, both used.

## 09 / Hot-spot reading

The five largest files are all course content: alkitaab1.ts (1,960 lines), alkitaab3b.ts (994), alkitaab3a.ts (971), alkitaab2b.ts (946), alkitaab2a.ts (933). Read for structure: each is data written in the builder language of course/build.ts (`S`, `copy`, `trace`, `recall`, `dictate`, `respond`, `match`, `toArabic`, `toEnglish`, `buildWord`, `joinArticle`), with a header comment naming the book's topics and grammar and stating the content is original. Consistent and typed; no logic to fault. Only Q-14 (Part One not split). Because these hold no logic, the five largest logic files were read in full as well:

- exercises/WritingExercise.tsx (674 lines; TO-30): one component holds single-item and sentence flows, the bar for four states, keyboard undo, demo playback and pad tools. Correct as read; invariants are implicit (`attempt!` at :251 relies on `sState` implying an attempt; `c.wordKeys[k]!` at :186 sits behind its own check; the `!` at :351 follows `completes()`). Fixes: Q-02, Q-05, Q-10.
- course/badges.ts (520): a clear table of badge definitions and pure state functions; tiers never go down; first-run backfill is silent. Issues: `as never` indexing (Q-08), the store pattern (Q-03), and module caches (`wordsMap`) that are fine because content is static.
- screens/Celebrate.tsx (517): a small external store (`playing`, `useSyncExternalStore`) drives one overlay at a time; focus, Tab and Escape are handled at the document level; inert is set on the app. Issues: Q-04 (copied constants, copied check path, second `plural`). Reads storage during render (loadStats, loadProgress, ctxNow), acceptable for a short-lived overlay.
- writing/scorer.ts (509): well commented; script-specific behaviour comes from ScriptConfig as CLAUDE.md requires; bounded caches (refCache cleared past 200 entries). Issues: Q-13 (classifier built twice; redundant check) and Q-05 (scoreWriting 42). The method-shorthand `isDot` destructured at :340 and :472 is flagged by unbound-method but does not use `this`; safe.
- course/words.ts (473): deterministic (seeded mulberry32 from FNV-1a), pure, well tested (99.5%). Issue: Q-09. `distractorTiers` uses array `includes` inside filters over all of VOCAB; part of the 225 ms course build, not worth changing without a profile.

The five most complex functions:
- WritingExercise (76), WritingExercise.tsx:130. See above and Q-05.
- scoreWriting (42), scorer.ts:432. Three concerns in one function: shape score and dots, look-alike siblings (:448-468), stroke direction and order hints (:471-486). Extract the last two (Q-05).
- ChooseExercise (41), ChooseExercise.tsx:20. Keyboard handling is thorough (arrows, 1 to 4, Enter, Space, a global number-key listener that stands aside for inputs). Complexity comes from the shared retry flow (Q-02) and the per-option class and label ternaries (:223-255), which could become a small `optionState()` helper.
- Screen (36), App.tsx:64. A hand-written router as an if-chain over the hash, with a ref written during render (`homeTab.current`, :69) to remember the home tab. Works; a pure `parseRoute` would make it testable (Q-05).
- WordBank (35), WordBank.tsx:29. Drag, tap, FLIP animation and the retry flow in one component; `byId.get(id)!` (:85, :131, :201, :204) relies on ids made from `all`. Shrinks with Q-02; insertionIndex could move to dnd/.

## 10 / Limits

- The Playwright suite was not run, by order, so browser coverage and React runtime warnings were not observed; React findings are static.
- Coverage and bundle statistics come from a scratch copy at the same commit with a separate `npm ci`; the build there reproduced the committed dist byte for byte, which supports that the copy matches.
- jsx-a11y 6.10.2 and eslint-plugin-react 7.37.5 declare eslint up to ^9; they ran on eslint 10.15.0 without errors, but a rule could misbehave silently.
- Advisory data is npm's as of today; IV&V should re-run `npm audit`.
- The startup timing is under vitest's module runner on a loaded two-core host, not in Edge on the Surface.
- program-file/CHARTER.md amendment A-4 was read from /home/claude/qalam (uncommitted there); the worktree's copy ends at A-3.
