# TO-31 report / ENGINEERING / Recognizer and "You wrote X"

Program PATH, phase FLOW (A-3) | Seat ENGINEERING (opus) | worktree `/home/claude/wt/TO-31`, branch `wt/TO-31`, from `0ec53a1`

## STATUS

DONE WITH CONCERNS. Five commits on `wt/TO-31` (`f4d9a7d`, `313c223`, `4063ac7`, `82d6b80`, `112baac`), head `112baac`, tree clean. Not pushed. No agents dispatched.

Built to the revised Q4 (TO-28 fix round 1, IV&V F-6) that the PM sent mid-run: `recognize()` is async and cancellable, awaits `deps.yieldNow()` before every scorer call, takes an optional abort signal and resolves to `null` when cancelled; `DEFAULT_SHORTLIST` (size 3) and `normaliseOutline` are pinned exports. The first build used a step generator and a separate scheduler; `112baac` replaced that with the revised interface.

A miss can now name the course word actually written, offline, only when the recognizer is confident (lesson scope, 3 scorer calls, score 95 or more, margin 10 or more), and the missed target is never named or even scored. Not wired into `WritingExercise.tsx` (TO-30's file); the PM wires it (see WIRING).

`npm run check`: typecheck, lint, format, 346 unit tests and the build green; e2e 176 passed, 2 failed, neither from this order (EVIDENCE).

Concerns:
1. Departure: candidates are scored with the script's look-alike letter check off (`rankingScript` in `recognizeRun.ts`). With the check, one run over a letter of the ب or ج group took 400 to 670 ms; without it, every one of the 33 written letters of Alif Baa got the same naming, at a CPU median of 91 ms and max 118 ms (282 ms max with the check). Every look-alike group differs in its dots, which the dot check already caps at 59. Acceptance scoring is untouched. If this is refused, letter runs miss the 250 ms line.
2. Timing is asserted on main-thread CPU time (CDP `ThreadTime`), because other seats' browser runs kept this 2-CPU host at a load average of 3.5 to 15. Wall time is reported beside it: median 136 to 222 ms, max 247 to 468 ms depending on load.
3. Ink of a word outside the scope can still be named as a word inside it (TO-28: 2.1% at medium). Seen here once in 16, in the case that matters most in real use: ink of the missed target itself (حبيب, squeezed to the edge of medium), with the target excluded, was named جيب. Excluding the target removes its strongest rival. Unknown on Cal's ink; the cold run should watch for it.
4. Two existing e2e tests failed in the full run: `course.spec.ts:160` (listen and answer, بخير شكرا) fails the same way on the base `0ec53a1` with its own committed dist, so it predates TO-31 (it looks like TO-29's shorter answers ending the item after بخير, which R-74 ties to TO-30's Done); `freewrite.spec.ts:81` timed out at 30 s at load average 15 and passed alone (27.7 s). Neither touches a TO-31 file.
5. All evidence is synthetic ink from the font's skeleton: real handwriting will be named far less often (fails toward silence).

## FILES

New:
- `src/writing/recognize.ts`: Q4's types; `RECOGNIZE` (lesson, 3, 0.12, 0.06, 95, 10) and `DEFAULT_SHORTLIST`; `normaliseOutline`, `inkShape`, `prefilterCost`, `rankScope`, `rankKey`, `nameWord`; async `recognize(strokes, scope, exclude, deps, policy = RECOGNIZE, signal?)`; `courseIndex` (word-to-lessons index, built once per `MODULES` array) and `scopeFor(targets, modules)`. Pure: no DOM, canvas, clock or timers.
- `src/writing/wordModel.ts`: `buildWordModel(text, layout, script)` (skeleton drawn at `max(layout.fontSize, 208)` px on a canvas just big enough, R-72; dots from `getRefInfo` at the word's own layout), `wordModels` and `wordModel` with a cache keyed by script and text, `cachedModel`, `clearWordModels`, `layoutOf`, and `buildModelsIdle(texts, layout, script, slice?)`: one word per `requestIdleCallback` slice (setTimeout 0 where there is none), nearest first, skipping built words, cancellable, resolves to the number built.
- `src/writing/recognizeRun.ts`: `missDeps(input)` (the real scorer at each word's slot layout with the item's mode and pass score, the model cache, `yieldNow` = setTimeout 0), `rankingScript`, `nextTask`, and `recognizeMiss(input, env?)`: returns `{ result, cancel }` at once, runs `recognize` with an `AbortController`, resolves to the `Recognition` plus timings, or `null` when cancelled or failed.
- Unit tests: `src/writing/recognize.test.ts` (25), `src/writing/recognizeRun.test.ts` (8), `src/writing/wordModel.test.ts` (7, with a stand-in 2D context since jsdom has no canvas).
- `tests/e2e/recognize.spec.ts` (9 tests): synthetic medium ink, helper inside the spec.

Changed:
- `src/exercises/explain.ts`: the write `Given` gains `wrote?: string | null`; label `You wrote`; one row (mark `yours`, between Answer and Why) when a word is named: its vowelled form with a speaker button, transliteration and meaning from the item's own say and keys, else VOCAB; a letter shows its name ("ت (tāʾ).") and is spoken by name; no row for nothing, null, or the missed target.
- `src/exercises/explain.test.ts`: 7 tests in "You wrote (AF-9)", including a `renderToStaticMarkup` render of `ExplainSlip` that finds the row and its speaker button ("Hear kitāb").
- `src/exercises/ExplainSlip.tsx`: doc comment only; it already renders any row and its speaker button.
- `src/debug.ts`: on `window.__qalam`: `RECOGNIZE`, `scopeFor` (bound to `MODULES`), `inkShape`, `rankScope`, `recognize`, `buildWordModel`, `wordModels`, `cachedModel`, `clearWordModels`, `buildModelsIdle`, `recognizeMiss`, `missDeps`, `explain`, `explainText`, `bitsText`.
- `dist/index.html`: rebuilt, SHA-256 `fda8eb92f9dfebd7898b12d66d9e45f590ad6477b8c3a9ec44b3fac538fc4843`.

Untouched: the scorer and its thresholds, `tests/e2e/scorer.spec.ts`, course content, `WritingExercise.tsx`, `InkPad.tsx`, `tries.ts`, settings, styles, `tests/e2e/helpers.ts`, `CHANGELOG.md`. No new dependency.

## EVIDENCE

Commands from `/home/claude/wt/TO-31`.

- `CHROME_PATH=/usr/bin/google-chrome npm run check` (2026-12-12, output in `/tmp/to31/check3.log`): exit 1. Typecheck, lint, format check: pass. Unit: 33 files, 346 tests passed. Build: pass. E2E: 176 passed, 2 failed (41.9 min, load average 6 to 15 from another worktree's check on the same 2 CPUs).
  - `course.spec.ts:160` "listen and answer accepts any of the listed answers": times out waiting for Check word after بخير. Same failure on the base: `git worktree add --detach /tmp/to31-base 0ec53a1` with its committed dist, `npx playwright test tests/e2e/course.spec.ts:160`: 1 failed, identical error. Also failed alone on `112baac`.
  - `freewrite.spec.ts:81`: 30 s test timeout under load; `npx playwright test tests/e2e/freewrite.spec.ts --workers=1` right after: 3 passed (exit 0), that test 27.7 s.
- An earlier full run on `4063ac7` (before the async change, `/tmp/to31/check2.log`) had the same unit and build results and reached 118 e2e tests with only `course.spec.ts:160` failing before the server went down.
- `npx playwright test tests/e2e/recognize.spec.ts --workers=1`: 9 passed (exit 0) on `112baac` alone, and again inside the full check; earlier versions of the spec passed on `4063ac7` three times.
- Dist: `npm run build` twice gives the same SHA-256; after the full check's own build, `git status` is clean, so the committed dist matches the source.
- Unit: `npx vitest run src/writing src/exercises/explain.test.ts`: 4 + 1 files, 45 + 20 tests passed.

E2E results (from the full check's run, synthetic ink at TO-28's medium level, skeletons at 208 px or more, scored at the Surface pad's 1100 x 480 layout, mode recall, pass 60):
- Sample: one write item from every 6th lesson (8 items across all five modules), three words of each item's lesson scope written in place of its first word, each a miss against every first-word target (highest miss score 59). Named 17 of 24 (70.8%), every naming the word written; the other 7 had a best score of 94 or less, or a margin under 10. Fixed examples named exactly: حب, جدا, مبروك, طويلة, المشاركة.
- Out of scope (the same 24 inks, their word removed from the lesson scope): 0 of 24 named.
- Exclude (ink of each item's first word, two seeds, 16 inks): the excluded target was never named and never shortlisted; without the exclusion 11 of 16 inks were named as themselves. 1 of 16 named another word (حبيب as جيب, concern 3).
- Time per run, lesson scope 14 to 135 words, models built in idle time beforehand, load average 9.6: CPU median 140, p90 172, max 181 ms (every run under 250, asserted); wall median 166, p90 205, max 247 ms; longest single step (wall) max 123 ms; steps = scorer calls + 1. Earlier runs: CPU max 173 to 194 ms; wall max 329 to 468 ms at load 3.5 to 8.4.
- Letters (all 33 written in Alif Baa, numerals included, their own lesson scope): the same naming with and without the look-alike check for all 33; 24 named, all right; CPU per run median 91, max 118 ms (with the check: median 106, max 282 ms).
- Runner: with the real scorer, each scorer call ran in its own macrotask and a concurrent setTimeout probe ran between them; cancelled after the first call (via `cancel()`, and via `recognize` with an `AbortController`), no second call was made and the result was `null`; the result's keys are only the naming, shortlist, call count and timings; `localStorage` was byte-identical before and after the 48 sample runs.
- Cold run (no models built): 94-word scope, 93 models built during the run one per macrotask, 97 steps, wall 5.1 s, longest step 85 ms.
- Explain row in the built app: "You wrote: جِدًّا (jiddan), “very”." and "You wrote: ح (ḥāʾ)." when named; no row for an unnamed ink or when the missed target is passed; no em dash or exclamation mark.
- No network: every request the page made was `file:`, `data:` or `blob:` (asserted). Chrome's own background services tried accounts.google.com, android.clients.google.com and redirector.gvt1.com; the proxy refused them.
- Word models (exploratory run over all 1,174 course words): every word got a non-empty outline; build time median 31, p90 44, max 121 ms per word. Idle build of the sample's lesson scopes: 14 words in 0.7 s to 92 models in 4.6 s.
- Scope sizes (exploratory, all 2,761 write items in the course): lesson scope median 58, p90 129, max 342 words; teaching lessons per item median 1, p90 4, max 12.

## WIRING FOR THE PM

In `WritingExercise.tsx`, with `texts = [ex.text, ...(ex.answers ?? []).map((a) => a.text)]`:
1. When the item opens and its layout is known: `const b = buildModelsIdle(scopeFor(texts, MODULES).lesson, layoutFor, script)`; `b.cancel()` on unmount. Without it the first miss builds the models itself, one per macrotask, and the row comes seconds later.
2. After a miss is shown: `run = recognizeMiss({ strokes, targets: texts, exclude: targets.map((t) => t.text), layout: layoutFor, mode: ex.mode, passScore: pass })`. `layoutFor` is the pad's `LineLayout` (each word laid out on its w and h, as `check()` does) or `(t) => slotLayout(line, right, t, script)` in flow writing. `exclude` must be every target the ink was just scored against, not only the best. Or call `recognize(strokes, scopeFor(texts, MODULES), exclude, missDeps(input), RECOGNIZE, controller.signal)` directly.
3. Pen down, Try again, Skip word, Show answer, or leaving the item: `run.cancel()` (or `controller.abort()`).
4. `run.result.then((r) => r?.word && setWrote(r.word))`; pass `wrote` in the write `Given` to `explain()` and clear it with the attempt. The live region picks the row up through `explainText`.
5. CHANGELOG under Unreleased when it is wired: a learner sees nothing before then.

## LIMITS

- Synthetic ink only: the right word scores 95 to 100 against the font, which a hand will rarely reach, so coverage on real ink will be far lower than 70.8%. The floor and margin are policy constants to re-tune on Cal's ink at the cold run.
- Wrong namings of ink outside the scope are possible (concern 3), including the learner's own miss of the target when a word nested in it is in scope.
- Timings are from a shared 2-CPU Linux host under heavy load, in Chromium, not Edge on the Surface. Wall time depends on load; CPU time is what is asserted.
- `rankingScript` was checked on all letters of Alif Baa at medium ink and reasoned from the dot check; it changes ranking only, never acceptance.
- The model cache is keyed by script and text, as Q4 says, so a word's dot count comes from the first layout it was built at; at another layout it only shifts the prefilter's small dot penalty.
- `scopeFor` "teaches" means the lessons whose words list has the word, else the first lesson that writes it; a sentence spanning several lessons gets all of them (up to 342 words), which costs idle model time, not scorer calls.
- Trace items are not special-cased: ink that follows the ghost scores low against other words at their own layouts, so the recognizer says nothing.

## NOT DONE

- Not wired into `WritingExercise.tsx` (TO-30's file, by order), so no CHANGELOG entry and no e2e through the pad; the e2e drives the recognizer and `explain` through `window.__qalam` in the built app.
- `course.spec.ts:160` not fixed: it fails on the base and is outside TO-31's files.
- No Edge, no Surface, no real handwriting.
- Not pushed; no PR; no agents dispatched.
