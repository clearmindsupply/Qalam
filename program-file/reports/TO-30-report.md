# TO-30 report: flow writing for sentences

Seat ENGINEERING | Program PATH, phase FLOW (A-3) | Class HARDEN | 2026-12-12
Worktree `/home/claude/wt/TO-30`, branch `wt/TO-30` from `wt/FLOW` at `0ec53a1`. Not pushed.

## STATUS

DONE. Flow writing for sentence items is built to MER-02-flow v1.1 with the TO-28 fix round 2 boundary (R-75, R-76) and R-77's F-13 change. All checks green; flow.spec and retry.spec green three runs each.

Fix round 1 (IV&V F-1 and F-2, ruling R-87): DONE, at the end of this report. Short words are now checked by the pause and by the next word at 0.75x, 1x and 1.3x. The cost, after looks longer than the promised wait, is measured there.

Fix round 2 (rulings R-90 and R-91): DONE, at the end. A pass ends a word only at the next-word split. A small short word that passes and is rested on cues Check word instead of a silent wait. The slow-writer residual is pinned. Head `594df2d`.

## FILES

Commits on `wt/TO-30` (Conventional Commits, with the trailer lines):
- `3f5065f` feat(flow): sentences written on one line that types itself (milestone 1)
- `fe57e37` feat(flow): settings rows, F-7 per R-71, the line kept in place, changelog (milestone 2)
- `9f85e13` feat(flow): word boundary under R-75 to R-77, settle on event times, legacy specs check by hand (milestone 3)
- `65f9b0a` fix(flow): a lift always plays whole, timed from the commit that starts it
- `402427b` chore(flow): note why the line effect leaves dropTyped out of its dependencies

New files:
- `src/writing/boundary.ts`, `src/writing/boundary.test.ts`: the word-boundary module lifted whole from `wt/TO-28` at `58f71f7` (fix round 2, R-75, R-76), with one change ruled by R-77 (F-13): the next-word gap is measured from the edge of the far stroke's box nearest the unchecked ink. The 35 lifted tests plus 8: F-13 (a last letter drawn from its far end), F-11 (a next word under 0.25F merges), the policy values, the three pauses, and the rules at F 104 and F 56.
- `src/writing/flowLine.ts`, `flowLine.test.ts`: `FlowLine`, `flowLine`, `flowHeight`, `guideLayout`, `slotLayout`, `inPadSlot`, `needsLift`, `printRight`, `nextRight`, `padLine`; `FLOW_ROOM` 1.3, `FLOW_SETTLE` 600, `FLOW_F`, sweep 380, lift 240, fade 160.
- `src/exercises/FlowLayer.tsx`: typed words (print canvas, sweep ink and caret, the thin red line under a word right on its retry), the wait and verdict line, the nuqta, ink fading out. No state of its own.
- `src/writing/sentence.test.ts`, `src/core/settings.test.ts`.
- `tests/e2e/flow.spec.ts`: 30 tests, most run at both 1368x912 and 390x844 (61 runs).

Changed files:
- `src/exercises/WritingExercise.tsx`: the sentence branch is the flow line (spec sections 2 to 8). Single letters and single words keep their pad and Check exactly as before (TO-28 Q3 answer 7).
- `src/ink/InkPad.tsx`: `onStrokeStart({x, y, t, erase})`, `onStrokeEnd(stroke, {t})`, `onEraseEnd`, `onHover`, `underlay`, `style`; handles `takeStrokes`, `setAlpha`, `penDown`. `src/ink/render.ts`: `drawStroke` alpha, `padInkStyle`. Nothing else about the pad's drawing or input changed.
- `src/exercises/tries.ts`: `endSentence` only. `src/writing/sentence.ts`: `offersDone`.
- `src/exercises/ui.tsx`: `BarAction.className`, `idleActions`, `.checkbar-actions.is-idle`, idle Enter (Check when it can, else the first idle action).
- `src/core/settings.ts` (`autoCheck` true, `checkPause` normal), `src/core/backup.ts` (the two `raw ... === undefined` lines), `src/screens/Settings.tsx` (the two Grading rows).
- `src/audio/speech.ts`: `sayChoice` returns whether it spoke.
- `src/script/types.ts`, `src/script/arabic.ts`: `ScriptConfig.flowAir` { above 0.5, below 0.44 }. `src/writing/layout.ts`: `MARGIN` exported, `textBox`.
- `src/styles.css`: `program-file/baseline/flow/flow.css` appended verbatim, then four TO-30 rules (`.flow-fade` and its keyframes, `.answer { position: relative }`, `.answer-line.answer-measure`).
- Tests: `tries.test.ts`, `backup.test.ts`, `speech.test.ts`; `tests/e2e/helpers.ts` (`flowGeom`, `lineInk` from 208 px skeletons scaled to the line, `writePadPaths`, `writeLineWord`, `checkWordsByHand`; `inkPixels` now reads only the pad's own four layers); `retry.spec.ts` (F-7 per R-71 (1); a single-word F-7 at 240 px); `course.spec.ts` (Done after بخير, PM note); `celebrate.spec.ts`, `words.spec.ts`, `xp.spec.ts` (`checkWordsByHand` in the tests that write sentences and press Check word).
- `CHANGELOG.md` under Unreleased; `dist/index.html` rebuilt.

Not touched (empty `git diff 0ec53a1..HEAD`): `src/writing/scorer.ts`, `tests/e2e/scorer.spec.ts`, `src/course/`, TO-31's files (`recognize.ts`, `wordModel.ts`, `explain.ts`, `ExplainSlip.tsx`, `debug.ts`), `package.json`, `package-lock.json`. No new dependency.

## EVIDENCE

All on the head `402427b`, system Chrome (`CHROME_PATH=/usr/bin/google-chrome`), this 2-CPU host shared with other seats.

| Check | Command | Result |
|---|---|---|
| Types | `npm run typecheck` | exit 0 |
| Lint | `npm run lint` | exit 0, 0 warnings |
| Format | `npm run format:check` | exit 0 |
| Unit | `npm test` | exit 0, 34 files, 373 tests |
| Build | `npm run build` | exit 0; `git status` clean after the rebuild (committed dist reproduces), SHA-256 `52a5646e5aedd5003471c0cfe6a07d56cdce7572450bd2bd7a046916fdba79ea` |
| Browser, all specs | `npx playwright test --workers=2` | exit 0, 231 passed (23.0 min) |
| flow.spec x3 | `npx playwright test --workers=2 tests/e2e/flow.spec.ts` | 61 passed, 61 passed, 61 passed (exit 0 each) |
| retry.spec x3 | `npx playwright test --workers=2 tests/e2e/retry.spec.ts` | 11 passed x3 (exit 0 each) |

`npm run check` runs the same six steps; the browser step was run with `--workers=2` because the default (half the CPUs, 1 worker here) takes over an hour on this shared host. Earlier full runs under heavier load (another seat's IV&V running Playwright at the same time) failed only on frame-count and timeout specs that do not touch flow (`celebrate.spec:166`, `xp.spec:74`, `xp.spec:148`, `freewrite.spec:81`, `speech.spec:54`); each passed in the final run and alone.

How the acceptance criteria are met:
1. AF-1. flow.spec "AF-1, AF-2" (both sizes): a dictation written word by word, every word set by the pause, no Check press. "AF-1: a stroke started past the gap" sets the word at that stroke's pen-up, with the pen down before the pause could run out. Check word: "AF-5 ... setting off", and the legacy specs that now use `checkWordsByHand`.
2. AF-2. Print right edge equals `printRight` (3.1) within 2 px; the canvas's rightmost inked column within 3 px of it; the print's top and bottom rows equal the font's own at the line's baseline within 2 px; no dry ink of the word; the answer slot set; the vowelled form spoken; no `.flow-ink-out` after 500 ms; the whole sentence spoken at the end. Line full at 1368 (the 7-word sentence lifts first after جامعة, word 4, as in mockup 04; `.is-leaving` 330 to 520 ms after the set; nuqta only at the margin slot; pad box unchanged), the narrow room (F-2), the width change. Screenshots below.
3. AF-3 and R-72. "AF-3, RT-14" (both sizes): miss in place, W1, retry by pen right (`.flow-cue.is-fixed`, `.aword.is-fixed`), day XP unchanged, "2 of 3 words right on the first try.", items +1, review misses 1, back with "Another try at one you missed.". "AF-3: a retry missed gives W2, Show answer gives S, and Continue fills the word in red with no sweep". "AF-1, AF-2" asserts the XP the result line names is what the day gains, items +1, no review miss: the same rule as build 4 (Runner's `onAnswer` is unchanged, called once at the decision).
4. AF-4 and FLOW_SETTLE. Never while the pen is down (a 3.6 s hold); a dot alone never shows the wait line or fires; body then dots after a pause under P is one check and passes. TO-28 IV&V F-1 a (letter by letter), b and d (أفهم with نعم possible), d (hamza last), c (wide gap), Probes M, H2 and B3, F-13 and F-11, F-2 e. Settle and N-1: a miss found as the next word starts shows at that stroke's pen-up with the stroke held at 35 percent; a second stroke 200 ms later is held too and the green model and red marks stay; after resting 600 ms the next pen-down is Try again. The same on Check word pressed while the pen is down. Boxes of the pad, head and answer line sampled every frame while the pen is down: unchanged.
5. AF-5. Unit: defaults, cleaning, backup with the keys and without them (this device's values kept). e2e: the two rows under Grading, persistence over a reload, the progress file both ways, Restore defaults; the three pauses timed (wait line from 0.4 of the wait, set at P); the setting off.
6. AF-6 (UI half). Hint opens and closes, label and `aria-expanded` follow; Done by Enter with no ink, first-try right with XP, focus on Continue; writing on finishes the longer answer by itself. Three of the 13 early-end items: m1-l2 نعم, m1-l5 نعم, m1-l1 بخير (plus course.spec's بخير then شكرا).
7. Single letters and words: their code path is today's; every spec for them passes; a single long word keeps 240 px at 390x844 in W1, W2 and S.
8. The checks above; dist rebuilt and reproducible; CHANGELOG entry.

## Screenshots compared with the mockups

Captured at 1368x912 and 390x844 with the app's own e2e pen (kept out of the repo): 01 writing word 2 with the wait line, 02 ink to print, 03 W1 from a next-word miss with held strokes, 04 line full, 05 Hint shown, 06 Done offered, 07 state R, plus the done result and Settings. They match the mockups' layout: pad 241 to 491 at 1368 and 136 px tall at 390, the answer line's reserve, the nuqta at the slot, the red verdict line, the green model and red marks, held strokes faint, the banner on the idle bar beside Skip (on its own row at 390), the note and Done beside a disabled Check word, the hint pill under the prompt. Differences: the captures of 02 and 04 landed just after the sweep and the lift (the e2e times both); mock ink is the font's skeleton, as in the mockups.

## Departures from the spec, with reasons

1. Next-word timing (R-75, TO-28 fix round 2). A word is finished by the next word at the pen-up of that word's first far stroke, not at its pen-down, and only when that stroke does not raise the best shape score by 8 or more; the gap is 0.25F from the stroke's box edge (R-77, F-13). So spec 2.6 item 2 and 5.2 apply at that pen-up: the miss shows then, the stroke is held, and the settle starts. Nothing a check does can land under a pen except one path kept as a guard: Check word (another pointer, or Enter) pressed while a stroke is in progress, which defers the miss or the finished sentence to that pen-up as 2.6 says.
2. Settle trigger. The settle applies to a miss found by the next-word rule and to any check that fires with a stroke in progress; spec 5.2's "a W1 from a pause or from Check word has no settle" holds for those made with the pen at rest. Pen times are the pointer events' own timestamps, so a busy page cannot stretch a rest into a Try again.
3. Print placement uses the print's ink box (`actualBoundingBox`), not its advance width, for `printRight` and the print's left edge, so the typed word's visible right edge sits where section 14's 3 px test looks for it. `needsLift` keeps `textWidth` (the advance), as 2.5 says.
4. Answer-line reserve (7.2): every accepted answer is measured in every state it can show (each count of words set, the rest as blanks in recall), with the 3 px current-slot border, rather than only with all its words showing. A superset; the line never changes height.
5. A filled-in word's ink and marks fade in a full-pad `.flow-fade` canvas (160 ms, none under reduced motion). flow.css has no rule for it, so four rules were added after it.
6. R-71 (1) at 390x844: on the re-queued item with a two-row answer line the tallest W1 slip reached 45 px over the line. Instead of the line moving, the slip scrolls inside the bar when it would cover the line. Not in the spec; it is what keeps "the whole line visible and its top unchanged".
7. The wait line runs to the boundary's `until`, from 0.4 of the whole wait (TO-28 Q4); with the grace it fills over P + 0.75P.
8. Sweep and lift timers start in the commit that shows the typed word, and each lift lasts 240 ms from the commit that starts it, so the CSS and the timers share a start under load.
9. Spec 7.1 versus the order's "with the setting off, sentences work as in build 4 plus Hint and Done": with the setting off only Check word checks, and the line still types words in place and never clears (7.1). Read as the spec.
10. Legacy specs that write sentences with `writeOnPad` (strokes in the font's scan order, at the whole pad's size) and press Check word now turn automatic checks off (`checkWordsByHand`): with the 0.25F gap, scan-ordered parts can finish a word before the click. Flow's automatic checks are covered by flow.spec.
11. retry.spec gains a single-word F-7 at 240 px (no single-word F-7 test existed); the sentence F-7 is per R-71 (1).
12. Test hooks: `data-tries` on the item, `data-print-left` and `data-print-right` on typed words, the line's geometry on `.flow-layer`.
13. Flow geometry is laid out for a right-margin script written right to left (the only one Qalam has): `firstRight`, `printRight` and `nextRight` are right edges. `ScriptConfig` carries the air; a left-margin script would need its x values mirrored.

## LIMITS

- R-77 F-11: a correct word followed by the next word less than 0.25F away (measured from the edge of the next word's first stroke nearest the ink) is not split: both are checked at the pause as the first word, which misses and spends its first try. flow.spec "R-77 F-11" shows it at both sizes (0.15F). The cold run should measure how often Cal's spacing does this.
- R-77 F-12, `FLOW_SETTLE` 600 ms, its retry cost: after a W1 found as the next word starts (or with the pen down), any stroke within 600 ms of the last pen-up is held faint and never checked, so a learner who means to retry at once must rest 600 ms or press Try again; and a stroke of the next word that lands after 600 ms of rest is taken as Try again: it clears the missed word and the held strokes and becomes the retry's first stroke. TO-28 Q3 (9) gives P + 0.75P as the longest within-word gap the rules assume. The cold run should check it.
- TO-28 residuals, as stated there (R-76): letter by letter with joins of 0.09F counts whole, so a 1.5 s look before the last part is cut on Normal (Probe B3, pinned in flow.spec as the stated residual; Long keeps it); a last part far from the word can be cut; a wrong word followed at once can take the next word's first stroke.
- Narrow words (corrected in fix round 1; the round 1 text understated it, IV&V F-1): before R-87 the floor was 0.6 of the narrowest target's print advance. لا written at print size was never checked by the pause or the next word, and ما, لم, أنا and لقد were not checked at 0.75x. Writing on then gave a false miss, or the wrong word was set. Fixed under R-87; the measured cost is under "Fix round 1" below.
- Pen-up cost: at a far stroke's pen-up the boundary scores the ink with the stroke against every live target (the ink without it is scored in idle time after the previous pen-up), then the check, the slip and the render follow. W1 appeared 157 to 242 ms after that pen-up on this host. Not measured on the Surface.
- Synthetic ink only (208 px skeletons scaled to the line): every boundary and scorer number is an upper bound against real handwriting. No Edge, no Surface, no screen reader run.
- Phone widths stay a stated limit (R-61): a long slip scrolls inside the bar; at 390 the line holds one or two words and lifts often.
- Timing-heavy specs on this shared 2-CPU host can time out or miss frame counts under load; the final full run was green.

## NOT DONE

- Wiring TO-31's recognizer ("You wrote X") into the miss path: the PM's integration step, per the order.
- No push, no PR, no agents, per the order.

## Fix round 1 (IV&V round 1: F-1 MAJOR, F-2; ruling R-87)

STATUS: DONE. Both parts of R-87 are built and measured. F-2 has its three e2e tests. F-3 and F-4 are unchanged, as R-87 rules. Concern: the slow-writer re-run shows R-87 cuts some short words that the old floor held. This happens only when the look is longer than the wait the rules promise. Details under "Cost" below.

Commits on top of `402427b`:
- `a1aba6c` fix(flow): size floor from the target's centreline, and a pass is always judged (R-87)
- `36f7443` test(flow): R-87 short-word cases and IV&V F-2, flow writing in Keep writing, Today and a drill

### What changed

1. R-87 (1), the floor from the centreline.
   - `flowLine.ts` has a new function, `bodyCentreline(info, markPx)`. It takes the model as `getRefInfo` renders it at F, thins its body with the scorer's own Zhang-Suen (`raster.thin`), and returns the x extent of the skeleton. Dots and dot-sized marks (under 0.3F, the boundary's own mark rule) are left out.
   - `TargetShape.widthEm` (print advance) became `centreEm`. `expectationFor` takes `minWidthEm` from it, so the floor is 0.6 x the narrowest live target's centreline x F.
   - Floors over each item's live targets, F 104 / F 56, against the old floor for the word alone:

     | Word | New floor | Old floor |
     |---|---|---|
     | لا | 0.219F / 0.193F | 0.311F |
     | ما | 0.306F / 0.300F | 0.425F |
     | لم | 0.340F / 0.343F | 0.444F |
     | أنا | 0.329F / 0.332F | 0.460F |
     | لقد | 0.554F / 0.557F | 0.644F |
     | في | 0.560F / 0.568F | 0.664F |
2. R-87 (2), a pass is always judged.
   - `WordExpectation.passes(count)` answers whether the first `count` unchecked strokes pass a live target with the item's scorer. `judgeable` is `bigEnough || passes === true`. `bigEnough` is the old size test with the new floor.
   - The pause finishes ink that passes, after P plus the grace of the most demanding target as before. The R-75 next-word split may end it whatever its width.
   - In `WritingExercise`, the ink before a far stroke is scored at once, as its score already was. The whole ink is scored in idle time after every pen-up, now under the floor too.
   - `passes` is null until those scores are in, and the boundary treats null as no pass. When the idle scoring finishes on the same ink with the pen up, the boundary is asked again. A pass then starts the pause from the pen-up, with the wait line as for any wait.
3. A test hook: `data-floor` on `.flow-layer`, the current floor in pad px.

### Measured: short words at 0.75x, 1x and 1.3x

Probe `/tmp/to30s/probe/short.probe.ts`, kept out of the repo. It ran the old build (`dist` at `402427b`) and this head, both at both sizes on the default Normal pause.
- Words: لا, ما, لم, أنا, لقد and في. The first five are the narrowest course words by skeleton width, and the ones nearest the old floor.
- Each word was written by itself (the pause case), and again followed at once by the item's next word 0.39F to its left (the next-word case).
- Ink is the 208 px skeleton scaled to the line (R-72), and the next word is written in a hand's order.

| Build | Right | Not checked by the pause | False W1 at the next word |
|---|---|---|---|
| Old | 49 of 72 | 12 | 11 |
| New | 72 of 72 | 0 | 0 |

- Old build failures: لا at 0.75x and 1x, and ما, لم, أنا and لقد at 0.75x, at both sizes. The W1 was "Check the dots" each time. In one more run (ما at 0.75x and 390) the old build did set ما right, 336 ms after the next word's first stroke.
- New build, pause case: every word set 1206 to 1234 ms after its pen-up.
- New build, next-word case: set 57 to 175 ms after the pen-up of the next word's first stroke. The next word was then set right too. Where the item had two words, it finished correct on the first try.
- Rule (1) judged every run except four. لا and لقد at 0.75x are under the floor at both sizes, and only their pass judged them.
- The skeleton ink of لا is 0.245F wide, narrower than the model's centreline (0.365F). The e2e skeleton (`skeletonStrokes`) drops pieces shorter than 0.32 of its font size. لقد's ink loses a piece of the ق the same way.

### Measured: body-then-dots, B3 and slow-writer probes re-run

Probe `/tmp/to30s/probe/slow.probe.ts`: 88 runs per build, both sizes, Normal unless noted.
- Each run writes the strokes before a look, looks away for 1.5 s or 2.5 s, then writes the rest.
- The TO-28 IV&V cases: F-1 a (السلام letter by letter, look before م), F-1 b and d (أفهم with نعم possible, look before the dot), F-1 d (أنا, look before the hamza), body then dots (من), and B3 on Normal and on Long.
- New cases: لا and ما in two strokes, and لم and لقد stroke by stroke, each with a look before the last stroke.

Results:
- At the probes' own size (1.05x), every case gives the same outcome on both builds, with times within 15 ms: 24 runs. The same holds at 0.75x for أفهم and من.
- Wherever the look stays within the wait the rules promise, nothing is cut on either build. That wait is P, or P + 0.75P while marks or parts are pending.
- This follows from the code: R-87 changes which ink may be judged, never when.
- 40 of the 88 runs differ between the builds. 8 are fixes, where the old build never checked the finished word at all: أنا at 0.75x with a 1.5 s look, لقد at 0.75x, and ما at 0.75x with a 1.5 s look.

### Cost: new early checks after a long look

The other 32 differing runs are new cuts, all after a look longer than that wait, on ink the old floor held back:

| Case | Runs | Old build |
|---|---|---|
| لا in two strokes, look 1.5 s or 2.5 s | 12 | Never checked at 0.75x and 1x; held at 1.3x |
| ما in two strokes at 1x and 1.3x | 8 | Held |
| ما at 0.75x, 2.5 s look | 2 | Held |
| لم at 0.75x | 4 | Held |
| لقد at 1.3x, 2.5 s look before د | 2 | Held |
| السلام at 0.75x, 2.5 s look | 2 | Held |
| أنا at 0.75x, 2.5 s look | 2 | Held |

- In 30 of the 32, the part checked passes as the whole word. The first stroke of لا, م of ما, ل of لم, السلام without م, and أنا without its hamza each pass. So the word is set, and the rest of it is left on the line as unchecked ink before the next word.
- In 2 runs, لقد at 1.3x without its د, the check is a W1.
- So R-87's premise that "a pass is never premature" does not hold for these short words with this scorer and pass score. A part of the word can pass.
- This is the class of the stated B3 residual. The Long pause covers looks up to 2 s (3.5 s with the grace). flow.spec pins it: "R-87 (stated limit): لا in two strokes with a 1.5 s look before the second" (cut on Normal, kept on Long).
- Not measured: what the left-over stroke then does to the next word's check.

### Tests added

- Unit: 373 to 382.
  - `boundary.test.ts` grows from 43 to 50 tests, with seven R-87 tests:
    - the floor from the centreline, with لا at 1x, 0.75x and 0.5x;
    - a pass judges ink whatever its width, and a fail or a null leaves the floor to decide;
    - the pause finishes small ink that passes, after P and the grace;
    - a null pass, then a known one;
    - IV&V P2 and P3, which now split at once (before R-87 the same ink merged);
    - ink that fails stays unjudged (أنا in parts);
    - when only the whole word passes, six lifted sequences (body then dots, F-1 b, B3 on Normal and on Long, F-1 c, Probe M) finish exactly as without a pass test.
  - The 35 lifted tests changed only the field name `widthEm` to `centreEm`, with the same values.
  - `flowLine.test.ts` grows from 14 to 16 tests, for `bodyCentreline`.
- flow.spec: from 30 test definitions and 61 runs to 36 and 82.
  - "R-87, IV&V F-1" runs for each of the six words at both sizes. Each run covers 0.75x, 1x and 1.3x, by the pause and by the next word's first stroke. It checks the word and the next one set right, with no miss. It asserts which runs are under the floor, so the pass is shown to do the judging there.
    - لا runs on m1-l3's copy "لا أفهم", which is IV&V P2. A two-word item must finish correct, with "Every word right on the first try."
    - ما runs on "ما اسمك", which is IV&V B2.
  - "R-87, IV&V P3": m1-l5 "Answer no: this is a book." with لا هذا كتاب written at once. Each word is set right, and the item ends correct on the first try.
  - "R-87 (stated limit)", on Normal and on Long.
  - Three F-2 tests at 1368x912, with nothing stored but progress, so the settings are the defaults:
    - Keep writing: a sentence item is written with no Check press. The day's XP, the session counter and the result line carry it before Continue, and Continue adds nothing.
    - Today: the first sentence of the date-seeded set (from `todaySet`), written from memory. It earns the XP that its result line names.
    - A Copy drill (`drill/copy/m1-l4`), the same way.
- The body-then-dots, B3, H2, F-1 a to d, F-13 and F-11 tests are unchanged and pass.

### Departures in this round

14. The centreline is the skeleton of the model's body, which R-87 allows ("its rendered body's skeleton or ink box less one stroke width"). The scorer's thinning gives it directly, while the scorer has no stroke width to subtract for the other option. It is wider than the e2e skeleton ink, as noted above.
15. `passes` returns null until it is known. The caller computes it in idle time and asks again, so the pen-up never waits on the scorer for ink under the floor. R-87 does not say how the pass is computed.
16. Test inputs that differ from IV&V's probes:
    - The second word is written in a hand's order. `lineInk` orders strokes by right edge, which writes the hamza of أ before its alif. A dot-sized stroke never starts a next word (TO-28 F-2 f), so with IV&V's order, لا then أفهم written at once takes the hamza into لا and gives W1.
    - In P3, the alif of هذا is written 0.12F from ذ. The skeleton drops ذ's tail, which leaves the alif 0.40F away, where print has 0.09F. With IV&V's exact P3 ink, لا is now set right at هذا's first stroke. The alif then starts a word by R-75, and هذا is checked without it: W1 "Check the dots". That is the TO-28 F-1 c residual, from the synthetic ink.
    - Both are added to LIMITS below.
17. `data-floor` test hook.

### Limits added in this round

- R-87 cost: the new early checks after a long look, under "Cost" above.
- Order of strokes: a next word begun with a dot-sized stroke, such as a hamza written before its alif, gives that stroke to the word before. This is TO-28 F-2 f by design. The cold run should see whether Cal writes أ hamza first.
- Pen-up cost: every pen-up now scores the unchecked ink against every live target in idle time, under the floor too. At a far stroke's pen-up, the ink before it is scored at once if idle time has not reached it. Not measured on the Surface.

### Checks (head `36f7443`, system Chrome, this shared 2-CPU host)

| Check | Command | Result |
|---|---|---|
| Types, lint, format | `npm run typecheck`, `npm run lint`, `npm run format:check` | exit 0 each, 0 warnings |
| Unit | `npm test` | 34 files, 382 passed |
| Build | `npm run build` | exit 0; `git status` clean after the rebuild; SHA-256 `ecb8ed9f8e1b090971e1465953004b93167c6734928071d59d768b2756ff14d5` |
| Browser, all specs | `npx playwright test --workers=2` | 252 passed (20.7 min), exit 0 |
| flow.spec x3 | `npx playwright test --workers=2 tests/e2e/flow.spec.ts` | 82 passed x3 (8.3, 8.0 and 7.7 min), exit 0 each |
| retry.spec x3 | `npx playwright test --workers=2 tests/e2e/retry.spec.ts` | 11 passed x3, exit 0 each |
| Probes | `short.probe.ts` and `slow.probe.ts`, old and new builds | 72 + 88 runs per build, all completed; results above |

Untouched again: `scorer.ts`, `scorer.spec.ts`, `src/course/`, TO-31's files, and the package files. No new dependency.

## Fix round 2 (rulings R-90 and R-91)

STATUS: DONE. R-90 is built as ruled, plus R-91's Check word cue.
- The first build of R-90 stopped for a ruling: four correct short-word runs were unchecked at the pause. That record is kept below.
- R-91 decided it. Those words now cue Check word instead of being a silent dead end, and the rest of the round is done. See "R-91: the Check word cue" at the end.

Commits on top of `36f7443`:
- `06a46e8` fix(flow): a pass ends a word only at the next-word split (R-90)
- `0641bc9` feat(flow): cue Check word when the pen rests on a small word that passes (R-91)
- `594df2d` perf(flow): keep idle scoring off the sweep and the lift

### R-90 as first built (the stop)

#### What changed

- `boundary.ts`: `judgeable` is the size rule again, with the R-87 part (1) centreline floor. A new function, `splittable`, is `judgeable` or a pass, and only the next-word split uses it. The pause never asks the pass test.
- `WritingExercise.tsx`: `passesFor` is scored at once when the split asks. Idle scoring after each pen-up stays, now only to have the split's score and pass ready. The re-ask after idle scoring is removed.
- Unit tests (as at `06a46e8`; R-91 then rewrote two of them for the cue, see below): `boundary.test.ts` still has 50 tests, with the seven R-87 tests rewritten for R-90:
  - a pass makes ink splittable, never judgeable;
  - the pause never asks the pass test, and ink under the floor waits however long;
  - لا in two strokes with a long look is not cut when its first stroke is under the floor;
  - IV&V P2 and P3 still split at once;
  - a word in parts that fails stays whole;
  - the six slow-writer sequences finish the same with a pass test that passes everything.
- Whole suite: 382 unit tests pass, and lint and format are clean.
- CHANGELOG: the flow entry now says only "Short words such as لا and ما are checked the same way."

#### Short words: 72 runs per build

The same probe as fix round 1: لا, ما, لم, أنا, لقد and في at 0.75x, 1x and 1.3x, at both sizes, by the pause and by the next word.

| Build | Right |
|---|---|
| Old (`402427b`) | 49 of 72 |
| Fix round 1 (R-87) | 72 of 72 |
| R-90 (`06a46e8`) | 68 of 72 |

- Under R-90, all 36 next-word runs are right, set 51 to 116 ms after the next word's first pen-up. These include IV&V P2, لا then أفهم.
- 32 of 36 pause runs are right, set 1207 to 1219 ms after the pen-up.

Correct short words left unchecked at the pause under R-90. These are the cases for the ruling:

| Size | Word | Scale | Ink width | Floor | Old build | Fix round 1 | R-90 |
|---|---|---|---|---|---|---|---|
| 1368x912 | لا | 0.75x | 0.184F | 0.219F | not checked | set at 1207 ms | not checked |
| 390x844 | لا | 0.75x | 0.184F | 0.193F | not checked | set at 1206 ms | not checked |
| 1368x912 | لقد | 0.75x | 0.538F | 0.554F | not checked | set at 1225 ms | not checked |
| 390x844 | لقد | 0.75x | 0.534F | 0.557F | not checked | set at 1209 ms | not checked |

- In each case, no wait line shows, Check word stays enabled, and nothing is checked after a 4.6 s rest.
- The slow-writer probe shows the same: لا (in two strokes) and لقد (stroke by stroke) at 0.75x are never checked at all. That is 8 more runs on the same two words at the same scale.
- Writing on still works. The next word's first stroke ends these words, and they are set right.
- For the ruling, one fact matters. Both words are under the floor because the synthetic ink is narrower than the model's own centreline. `skeletonStrokes` drops skeleton pieces shorter than 0.32 of its font size.
  - لا: the e2e ink is 0.245F wide at 1x, where the model's centreline is 0.365F. So 0.75x ink is 0.50 of the centreline, against the 0.6 share.
  - لقد: the ink is 0.722F wide at 1x, where the centreline is 0.923F, and it loses a piece of the ق. So 0.75x ink is 0.59 of the centreline.
  - A hand that draws the whole shape at 0.75x covers 0.75 of the centreline, over the floor. These two are the narrowest skeleton inks in the course.
  - Whether real ink of لا at three quarters of print size is this narrow cannot be measured here.

#### Slow-writer probes: 88 runs per build

Results:
- R-90 matches fix round 1 in 72 of the 88 runs and the old build in 62.
- At the probes' own 1.05x, all 24 runs still match the old build.
- Nothing is cut within the promised wait (P, or P + 0.75P while marks or parts are pending).

Against the old build, 26 runs differ:
- 6 are fixes, where the old build never checked the finished word: أنا at 0.75x with a 1.5 s look (2), and ما at 0.75x (4).
- 20 are new cuts after a look longer than the promised wait. Each comes from the R-87 part (1) floor, because the part already written is over the new floor:

  | Case | Runs |
  |---|---|
  | لا in two strokes at 1x and 1.3x | 8 |
  | ما in two strokes at 1.3x | 4 |
  | لم at 0.75x | 4 |
  | أنا at 0.75x, 2.5 s look before the hamza | 2 |
  | لقد at 1.3x, 2.5 s look before د | 2 |

  - In 18 of the 20, the part checked passes as the word and is set, and the rest is left as stray ink.
  - In 2 (لقد), the check is a W1.
  - Fix round 1 had 32 such cuts. R-90 removes the 12 that came from a pass under the floor.
  - The first stroke of لا at 1x is 0.221F wide at 1368 against a floor of 0.219F, and 0.212F at 390 against 0.193F.

Against fix round 1, 16 runs differ, all now held back:
- السلام at 0.75x with a 2.5 s look (2)
- لا at 0.75x (4), never checked
- لقد at 0.75x (4), never checked
- ما at 0.75x with a 2.5 s look (2)
- ما at 1x (4)

#### flow.spec on this build

The R-87 group: 14 of 18 runs passed. The 4 that failed are "R-87, IV&V F-1: لا" and "لقد" at both sizes. Each fails at its first step: the pause at 0.75x never sets the word, which is the list above. P3, the stated-limit pair and the other short words pass. flow.spec is left as fix round 1 wrote it until the ruling.

### R-91: the Check word cue

Commit `0641bc9` feat(flow): cue Check word when the pen rests on a small word that passes (R-91).

#### What changed

- `boundary.ts`: a new result, `{ kind: 'cue' }`, for ink under the floor.
  - While the pen rests, the boundary waits the same time a check would take: P, or P + 0.75P while marks or parts are pending, held by a hovering pen. It returns a timer for that rest, with no wait line.
  - Then it asks the pass test once. A pass gives `cue`. A fail waits on with no timer, as before.
  - Ink over the floor never asks the pass test at the pause.
  - The next-word split is unchanged.
- `WritingExercise.tsx`: on `cue`, nothing is judged. The idle bar's Check word gets `is-cued`, and the bar's live region says "Tap Check word to check this word."
  - Anything that asks the boundary again removes the cue: more ink, a pen-down, Undo, Eraser, Clear, Show me, or a check.
  - The cue needs "Check words as I write" on, like every automatic step.
- `ui.tsx`: `CheckBar` takes `checkClass` for the idle Check button, and `idleLive`, a polite live region kept mounted in the idle bar.
- `styles.css`, `.btn.is-cued`: a 3 px saffron ring on Check word that stays while the cue does, and three pulses out from it (900 ms each, ease-out, as the house's other short motions).
  - Under reduced motion, from the OS or from Settings, the global rules drop the pulse and the still ring stays.
- Unit tests: two R-90 tests now cover the cue. `boundary.test.ts` still has 50 tests, and the whole suite 382.
  - The first: a pass never finishes a word at the pause, the pass test is not asked before the rest is over, and after the rest it cues. This holds with P and with P + 0.75P. A fail waits with no timer, and ink over the floor never asks.
  - The second: لا in two strokes with its first stroke under the floor cues, and the whole word is set by the pause after the second stroke.
- CHANGELOG: "A short word written much smaller than the line is not checked by itself; Check word pulses instead, so you can check it or go on to the next word."

- `594df2d`: idle scoring now waits while a typed word sweeps into print or the line lifts.
  - Since fix round 1, every pen-up's ink is scored in idle time, under the floor too.
  - In the first of three flow.spec runs at `0641bc9`, the narrow-room test saw the lift start 592 ms after the set. Its bound is 560 ms; the sweep is 380 ms.
  - A word started during the sweep had its partial ink scored in the middle of the sweep, which held the page past the timer.
  - The next-word split still scores at once if idle time has not reached it. Behaviour is unchanged; only the timing of an optimization moved.

#### Screenshots

In `program-file/reports/TO-30-shots/`. Each shows لا at 0.75x on m1-l3's "لا أفهم", 1.3 s after the pen-up:

| File | Size | Motion |
|---|---|---|
| `cue-1368.png` | 1368x912 | Full: the pulse caught 250 ms into a ring |
| `cue-390.png` | 390x844 | Full |
| `cue-1368-reduced.png` | 1368x912 | Reduced: the still ring |
| `cue-390-reduced.png` | 390x844 | Reduced |

In every capture:
- The ink of لا is on the line, with no wait line, no print and no slip.
- Check word carries the saffron ring and is the only thing that changed.
- The answer line still marks لا as the current word.

The probe that took them measured the following at both sizes:
- The cue came 1321 to 1335 ms after the pen-up (P plus the probe's polling).
- The live text was exact.
- The pulse animation ran with full motion, and there was none under reduced motion.
- Check word then set لا right with no try spent ("0 answering" on word 2), and the cue and its live text cleared.

#### Measured under R-91: 72 short-word runs and 88 slow-writer runs

Side by side with the earlier builds:

| Build | Short words set by themselves | Slow-writer runs same as the old build |
|---|---|---|
| Old (`402427b`) | 49 of 72 | 88 of 88 |
| Fix round 1 (R-87) | 72 of 72 | 48 of 88 |
| R-90 (`06a46e8`) | 68 of 72 | 62 of 88 |
| R-91 (`0641bc9`) | 68 of 72 | 62 of 88 |

Short words:
- R-91 differs from R-90 only by the cue. Every set, miss and time is the same in all 160 runs.
- The four short-word runs R-90 left silent (لا and لقد at 0.75x, both sizes, by the pause) now show the cue at the pause. Check word sets them right (flow.spec).
- All 36 next-word runs set the word right, 40 to 150 ms after the next word's first stroke.
- The 32 other pause runs were set 1206 to 1222 ms after the pen-up.

The slow-writer cuts are the same 20 of 88 as R-90 (listed in "R-90 as first built" above). They are pinned as the stated residual.

The cue also shows during a long look on part of a word, in 12 of the 88 slow-writer runs:
- the first stroke of لا at 0.75x (4);
- the first stroke of ما at 0.75x with a 2.5 s look, and at 1x (6);
- السلام at 0.75x without its م, with a 2.5 s look (2).

In each of these, the part already written is under the floor and passes as the word. Nothing is checked, and the next stroke takes the cue away. But a learner who taps Check word then would have the part checked, and it passes as the word. This is the concern below.

#### flow.spec for fix round 2

- The short-word test now covers six words at both sizes: "R-87, R-90, R-91, IV&V F-1: <word> at 0.75x, 1x and 1.3x ...". Each run covers three scales, by the pause and by the next word.
  - For لا and لقد at 0.75x by the pause, it asserts:
    - the ink is under the floor;
    - the cue comes P to P + 0.75P after the pen-up, with no set, no wait line and no try spent;
    - the live text is exact and the pulse is running;
    - Check word sets the word right, and the live text clears.
  - The other runs set by the pause or the next word, as before.
  - IV&V's "لا أفهم" (P2) is the لا item. A two-word item must end correct on the first try.
- "R-87, IV&V P3" (m1-l5 لا هذا كتاب written at once) is kept.
- "R-91: with reduced motion the cue is a still ring on Check word, with no pulse": no animations, the outline solid, the live text. One more stroke removes the cue.
- "R-90 (stated residual): a look longer than the promised wait checks the part already written, on Normal". These are the 10 slow-writer cuts per size, 20 runs in all, as measured:
  - لا in two strokes at 1x and 1.3x, with 1.5 s and 2.5 s looks;
  - ما at 1.3x, with both looks;
  - لم at 0.75x, with both looks;
  - أنا at 0.75x, 2.5 s look before the hamza;
  - لقد at 1.3x, 2.5 s look before د.

  It asserts each part is set as the word before the rest is written, with the rest left as unchecked ink. For لقد it asserts a W1.
- "R-90 (stated residual): the Long pause keeps the same words whole". Each case is run with the longest look that Long covers: لا, ما and لم with a 1.5 s look, and أنا and لقد with a 2.5 s look. Nothing is checked during the look, the word is set whole, and nothing is left. This replaces fix round 1's "R-87 (stated limit)" pair.
- flow.spec totals: 38 test definitions, 84 runs.

#### Limits for this round

- Stated residual (R-90): the 20 cuts above, after looks longer than the promised wait. The Long pause covers a look up to 2 s, and up to 3.5 s while marks or parts are pending. Longer looks are cut on Long too.
- The cue can appear on part of a word during a long look: 12 of 88 slow-writer runs. If the learner taps Check word then, the part is checked, and in these runs it passes as the word. If the learner writes on, the cue goes. A real hand that draws the whole shape is wider than the skeleton ink, so this should be rarer. The cold run should watch for it.
- Accepted under R-90 as cold-run limits: the P3 skeleton artifact (ذ's dropped tail), a hamza written before its alif, and the idle scoring cost on the Surface.

#### Checks (head `594df2d`, system Chrome, this shared 2-CPU host)

The same suite at `0641bc9` gave 254 of 254 and a reproducible build. Its first flow.spec run failed the narrow-room lift timing (592 ms against 560), which `594df2d` fixed; every check was then re-run on `594df2d`.


| Check | Command | Result |
|---|---|---|
| Types, lint, format | `npm run typecheck`, `npm run lint`, `npm run format:check` | exit 0 each, 0 warnings |
| Unit | `npm test` | 34 files, 382 passed |
| Build | `npm run build` | exit 0; dist unchanged by the rebuild (`git diff --quiet -- dist`); SHA-256 `bed0e66ea13c837dd6810ed928df98641548471b64db1e06b62dfe3d64029407` |
| Browser, all specs | `npx playwright test --workers=2` | 254 passed (19.5 min), exit 0 |
| flow.spec x3 | `npx playwright test --workers=2 tests/e2e/flow.spec.ts` | 84 passed x3 (8.9, 9.2 and 9.1 min), exit 0 each |
| retry.spec x3 | `npx playwright test --workers=2 tests/e2e/retry.spec.ts` | 11 passed x3, exit 0 each |
| Probes | `short.probe.ts` and `slow.probe.ts` on `0641bc9`, then again on `594df2d` | 160 runs each time, all completed. At `594df2d` every set, miss and cue is the same as at `0641bc9`: 68 of 72 short words set by themselves and 4 cued; slow-writer 62 of 88 as the old build, with 12 cued during a look |

Untouched again: `scorer.ts`, `scorer.spec.ts`, `src/course/`, TO-31's files, and the package files. No new dependency.
