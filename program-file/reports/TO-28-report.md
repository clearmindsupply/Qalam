# TO-28 report / ENGINEERING (INTEL lane) / Spike: read a word while it is written

Program PATH, phase FLOW (A-3) | Seat ENGINEERING (opus) | worktree `/home/claude/wt/TO-28`, branch `wt/TO-28`, from `6dfe6df`

## STATUS

DONE WITH CONCERNS. Four commits on `wt/TO-28` (`1261a05`, `9c8798b`, `f64a6ea` for fix round 1 and `58f71f7` for fix round 2), head `58f71f7`. Not pushed. No agents dispatched. Findings memo: `program-file/reports/TO-28-findings.md`.

- Q1: no. Edge on Windows 11 exposes no usable handwriting recognizer to a file:// page, and nothing for Arabic.
- Q2: on synthetic ink the existing scorer names the written word against its lesson 100% of the time at light and medium, 80.6% at heavy. **Kill criterion met on time** (one word against its whole lesson: median 1,505 ms, line 250 ms). As the order says, the recognizer may only name a written word above a high margin and never accepts an answer. Recommended for TO-31: lesson scope, prefilter shortlist of 3 (110 ms median, 164 ms max), name only at score 95 or more and margin 10 or more (medium: 88.2% named, all right; 2.1% of out-of-scope inks wrongly named).
- Q3: boundary rules and values prototyped and unit tested (35 tests after fix round 2, including the five sequences, every IV&V failure case and the round 2 probes); the next-word rule is ruling R-75's score comparison, measured in `split.spike.ts`.
- Q4: both interfaces written out in full.

Concerns: (1) all Q2 and Q3 evidence is synthetic ink from the font's own skeleton, so accuracy is an upper bound and the naming rule's floor of 95 will rarely be reached by real handwriting; (2) the kill criterion fired; (3) the whole command runs longer than the order's 15 minutes (17.6 min in the final run; 24 and 31 min earlier while two other seats' browser runs shared the 2 CPUs), though each level's measurement stays under it (4 to 8 min); (4) Q1 is from documentation and a Chromium check on Linux, not from Edge on the Surface.

## FILES

Committed on `wt/TO-28` (all new, under `tests/spike/`; nothing in `src/`, content, UI, the scorer, its thresholds, `tests/e2e/` or `dist/` changed):

- `spike.config.ts`: Playwright projects platform, models, measure (six shards on two workers), timing, report; opt-in tune (`SPIKE_TUNE=1`).
- `page.ts`: in-page helpers on `window.__qalam`: synthetic ink at three distortion levels (skeleton drawn at 489 px or more and scaled to the pad, ruling R-72), word models (skeleton at 208 px or more, R-72), scoring with the real `scoreWriting`, font part gaps.
- `course-words.ts`: every written course word, per lesson and module, and the next-word target sets, from `MODULES`.
- `data.ts`, `analyze.ts`: storage and every statistic in the memo.
- `models.spike.ts`, `measure.spike.ts`, `timing.spike.ts`, `report.spike.ts`, `platform.spike.ts`, `tune.spike.ts`.
- `proto/boundary.ts`, `proto/boundary.test.ts` (35 tests): the word-boundary prototype.
- `prefix.spike.ts` (fix round 1): words cut before their last part, scored and counted.
- `split.spike.ts`, `pens.ts` (fix round 2): R-75 split or join at three gaps, and the next-word set recount.
- `proto/recognize.ts`, `proto/recognize.test.ts` (10 tests): the recognizer prototype.
- `vitest.spike.config.ts`: runs the prototype tests (`npx vitest run -c tests/spike/vitest.spike.config.ts`).

Written to the main checkout (not committed): `program-file/reports/TO-28-findings.md`, this report, and `program-file/reports/TO-28-data/` (`results.md`, `results.json`, `timing.json`, `platform.json`, `tune.json`, and from the fix rounds `prefix-medium.json`, `prefix-heavy.json`, `split-medium.json`, `split-heavy.json`, `sets.json`).

## EVIDENCE

- Harness command: `CHROME_PATH=/usr/bin/google-chrome npx playwright test -c tests/spike/spike.config.ts` from the worktree. Final end-to-end run of the committed harness: 10 of 10 passed in 17.6 min (2026-12-11 00:07 UTC); its report step was then run once more (`--project=report --no-deps`) because the recommended-rule table was added to `report.spike.ts` while the run was in flight, and that is the code now committed in `9c8798b`. An earlier run's report step failed once because a separate command of mine using the main Playwright config cleared `test-results/` while it ran; re-run green.
- Determinism: three full runs (the first before R-72) produced identical accuracy, margin, confusion, false-accept and prefilter tables.
- `npm run typecheck`, `npm run lint`, `npm run format:check`: pass on the worktree. Prototype unit tests: 27 passed at `9c8798b`, 41 after fix round 1.
- The app made no network request during measurement (each measure shard asserts every request is `file:` or `data:`). The Chromium build itself tried to reach accounts.google.com and android.clients.google.com in the background; the proxy refused them.
- Key numbers (medium, 144 inks): right word passes its own check 100%; lesson top-1 100% [97-100]; course top-1 through a 12-word shortlist 93.1%; look-alike false accepts 3.2% of lesson pairs, 56.3% of inks pass some other lesson word, 24.6% of the 12 nearest course words pass; next-word target sets 15.6% of pairs pass each other, never outranking the right word at medium. Heavy: 75.0% of right words pass, lesson top-1 80.6%. Full tables in the memo.
- Timing (2 CPUs, load average 3 to 4 from other seats): one `scoreWriting` call 35.6 ms median; one word against its lesson 1,505 ms median; prefilter plus 3 calls 110 ms median, 164 ms max.

## SOURCES

Graded in the memo, Q1 table (A official, B secondary; no C needed): Chromium `runtime_enabled_features.json5` (HandwritingRecognition: ChromeOS stable, default experimental); blink-dev Intent to Ship (ChromeOS only); developer.chrome.com handwriting recognition article (HTTPS only, English only on ChromeOS); WICG Draft CG Report; Microsoft Edge blog 2024-04-23 (Windows Ink in text fields, `edge://settings/content/HandwritingToText`); Microsoft Windows handwriting tips page and Windows Insider blog (language lists without Arabic); Microsoft support Ink to Text Pen (no Arabic, no timing); MSEdgeExplainers handwriting `touch-action` keyword; Edge origin trial "HTML+IDL handwriting attribute"; Windows Report 2023-09-25 (B).

Q3: Biadsy, El-Sana, Habash (Columbia, 2006), delayed strokes and word parts; Abdelaziz, Abdou, Al-Barhamtoshy (arXiv 1410.4688, 2014), delayed strokes; Chenu, Pellegrino, Jisa, Fayol (Frontiers in Psychology 5:182, 2014), pause distributions and thresholds; Pascual, Soler, Salas (Frontiers in Psychology 13:1052264, 2023), summarising Prunty et al. (2014) and Kandel et al. (2008); AlKhateeb, Jiang, Ren, Ipson (2009), gap-based word segmentation; Microsoft support (OneNote Ink to Text, no timing published). Font measurements from this run.

## LIMITS

- Synthetic ink is the font's skeleton, distorted: the right word scores 95 to 100. Accuracy and margins are upper bounds; the naming rule will name far less often on real ink (fails toward silence); prefilter recall and boundary thresholds are unverified on real handwriting. The cold run should capture a little of Cal's ink on the Surface (kept on the device) and re-run the rule search and the pause and gap values.
- Sampled: 144 inks per level (3 per lesson); module and course scopes through a 12-word shortlist plus 6 random words. The full cross product is 101,408 calls per level for lessons alone.
- Timings are from a shared 2-CPU Linux host, not the Surface.
- The boundary's residuals after fix round 2 are measured on synthetic ink only: a last part written 0.3F to 1.0F apart is cut 17% to 43% of the time, a wrong word followed at once by the next word takes its first stroke 9% to 16% of the time, and on the pause path ink missing a part that counts whole gets only `P` (10 of 101 cut words counted whole at medium). Their rates on a real hand are unknown.
- Q1 for Edge itself rests on documentation; the one-minute console check in the memo would confirm it on the Surface.

## NOT DONE

- No change to the scorer, its thresholds, `scorer.spec.ts`, content, UI files or `dist/` (by order).
- No test on Edge or on the Surface; no real handwriting.
- `scopeFor` and `wordModel.ts` for TO-31 are specified, not prototyped (the harness's `course-words.ts` and `page.ts` `model()` do the same work).
- Not pushed; no PR; nothing merged.

## Fix round 1

IV&V round 1 (`verification/TO-28-ivv.md`) failed the spike on one MAJOR (F-1) and six MINOR findings. Commit `f64a6ea` on `wt/TO-28`; the memo's Q3 and Q4 are rewritten, Q1 and Q2 corrected. Nothing outside `tests/spike/` changed. The measure steps were not re-run (their records are unchanged); the new `prefix` step and the report were.

**F-1 (MAJOR), boundary cuts a slow writer's word early.** Fixed in `proto/boundary.ts`; each case is a unit test.
- (a) Parts were counted as body strokes. Now the ink's body strokes are grouped along the line (joined within 0.08F): سلا written letter by letter is one part, and a 1.5 s look before م no longer cuts it. Cost: parts closer than 0.08F count as one, so a compact word counts short and waits `P + 0.75P` (0.9 s more on Normal); 10.9% of whole synthetic words at medium, 53.5% at heavy.
- (b) The expectation took the fewest dots and parts of any target. Now marks and parts come from the most any target has (the size floor still from the narrowest). أفهم with نعم possible is no longer cut before its ف dot. Cost: the shorter alternative (ما when نعم is possible) waits `P + 0.75P`.
- (c) A part gap over 0.5F ended the word at once. Took the PM's suggestion and measured it first: a word cut before its last part passes its own word 20.8% of the time at medium (`prefix.spike.ts`), so the pass test alone would still cut. The split now needs the pass and the ink counting every mark and part of the most demanding target; cut ink counts short 90.1% of the time at medium (99.0% at heavy), leaving 3 of 101 synthetic cuts (1 at heavy) that could still split at a wide part gap. Cost: a first word that fails or counts short merges with a next word started without the pause.
- (d) The scorer's `dotCount` leaves hamza out while the ink counted a hamza stroke as a mark. `expectationFor` now counts dot-sized model pieces (hamza) as marks with the same 0.3F rule as the ink, and `parts` is required.
- Not cut in any IV&V case; the memo says plainly where the residual risk is (Q3, Limits).

**F-2, unstated merges and the band.** (e) Words spaced like print (0.39F) now split at the pause at 0.25F when the first passes and is whole (cost: checked at the pause, not at once); still merged when the first fails or counts short. (f) A dot-sized stroke never starts the next word. The band's stated reason was wrong (on MER-02-flow's pad it covers all but the bottom strip); corrected in Q3. The unsourced "learners' gaps are wider than print" is dropped; learner gaps are listed for the cold run.

**F-3, naming-rule precision.** Q2 now gives in-scope precision and out-of-scope false naming apart, states the one-to-one weighting and the base-rate formula (82% right if 1 miss in 10 is another lesson word; 95% needs 31%), the split-half spread (the search on one half picks 92 and 2, 89.9% on the other half; 95 and 10 gives 94.8% to 98.4%; reproduced in `results.md`), and a recalibration sample (150 or more out-of-scope inks, held-out half).

**F-4, `FLOW_SETTLE`.** Answered as Q3 item (9): under the new rules a next-word check is always a pass and a pause split comes with the pen at rest, so 5.2's settle path is never reached from the boundary; if kept as a guard, `P + 0.75P`.

**F-5, next-word sets.** The bottom line and Q2 no longer say the right word always scored higher at light: الفطور and فطور tied at 97, the harness broke the tie on shape, and the app keeps the first target on a tie.

**F-6, recognizer interface.** `recognize` is async: `deps.yieldNow()` before every scorer call, an optional abort signal (resolves to null), `policy` defaulting to `RECOGNIZE`. `RECOGNIZE` is in the prototype, `DEFAULT_SHORTLIST.size` is 3 (was 8), and `normaliseOutline` and `DEFAULT_SHORTLIST` are pinned exports. Two new tests (yields, cancel) and one pinning the values.

**F-7, citations.** URLs and the access date for every Q1 and Q3 source; Abdelaziz et al. dated 2014 (arXiv 1410.4688); the Windows tips quote corrected to "use your digital pen to write into any text field you can type into".

**Interface changes for TO-30 and TO-31.** Listed in full at the end of the memo's Q4. For TO-30: `WordExpectation` fields `minDots` and `minParts` become `marks` and `parts` (most, not fewest; `parts` required) plus optional `passes`; new `TargetShape`, `expectationFor`, `inkCounts`, `SPLIT_GAP_EM`; policy gains `splitGapEm` and `partJoinEm`; `wordBoundary`'s signature is unchanged, but a next-word finish now comes at the far stroke's pen up and needs `passes`, and a pause finish may split. For TO-31: `recognize` async with `yieldNow` and a signal.

**Checks.** `npx tsc --noEmit`, `npx eslint .`, `npx prettier --check .`: pass. `npx vitest run -c tests/spike/vitest.spike.config.ts`: 41 passed. `--project=prefix`: 2 passed (8.3 min); `--project=report --no-deps`: passed. Copies of `results.md`, `results.json`, `prefix-medium.json` and `prefix-heavy.json` in `TO-28-data/`.

**Concerns.** The residual early-cut risk is not zero (3 of 101 synthetic cuts at medium, with a wide part gap). The costs (slower checks for compact hands and shorter alternatives, merges after a failing or short first word) could be common on a real hand; only the cold run can say. TO-30 must change its `expectFor` (it computes `minDots` and `minParts` from `dotCount` and `main.length`) and supply the pass test.

## Fix round 2

IV&V round 2 (`verification/TO-28-ivv-r2.md`) failed fix round 1 on one MAJOR (F-8) and two MINOR findings. Ruling R-75 replaced the split gate. Commit `58f71f7` on `wt/TO-28`, everything under `tests/spike/`; the memo's bottom line, Q2 (two sentences), Q3, Q4 and Limits are updated. The measure steps were not re-run (records unchanged); the new `split` step and the report were.

**F-8 (MAJOR), correct words marked wrong.** The "passes and counts whole" gate is gone. Under R-75, at the pen up of a stroke S that is not a mark and starts past the gap to the left of the unchecked ink A, the injected `score` gives the best score of A and of A+S over every live target; S joins only if A+S beats A by the join margin, otherwise A is finished at once (pass or miss) and S starts the next word. Marks and parts only lengthen the pause grace; the pause no longer splits. The score compared is the shape score (100 x F^0.75 from the scorer's precision and recall): the scorer's own score is capped while a part's dots are still to come, and with it a cut word joined its last part only 34% to 58% of the time.

**Measurement** (`split.spike.ts`, synthetic ink, medium and heavy, the next stroke at 0.3F, 0.6F and 1.0F; full tables in `results.md` and the memo's Q3):
- (1) A whole word, then the next word's first stroke at once: split 100% at medium at every gap and any margin of 3 or more, including the 12 words that count short (heavy: 58, all split from margin 3) and the 45 shorter alternatives in next-word sets. Heavy: 99.3%. Probe M (ما with {ما, نعم}): A+S scores 14 to 26 points below A at medium, so it splits at once.
- (2) A word cut before its last part, with that part placed past the gap: joins 83.2%, 70.3% and 57.4% at 0.3F, 0.6F and 1.0F (margin 8, medium; heavy 81.2%, 72.3%, 60.4%).
- (3) A wrong word, then the next word at once: splits 86.8%, 87.5% and 91.0% (heavy 84.0%, 85.4%, 88.2%).
- At margin 3, the ruling's start, (2) joins more (100%, 84.2%, 68.3%) but (3) splits only 65% to 70%: a third of wrong words would take the next word's first stroke. **Margin 8** puts the two errors about even at 0.3F (16.8% and 13.2%). **Gap 0.25F**, so a next word started at the flow line's print gap (0.3F) is weighed at once; a smaller gap also helps (2), since a last part placed nearer its word fits it better.

**Residuals, stated in the memo:** (2)'s cuts (17% to 43% by gap) and (3)'s joins (9% to 16%); whole words followed at once 100% split at medium, 99.3% at heavy.

**What R-75 restores.** Charter AF-1 and AF-3 hold again for every word that is not split by the residuals; R-73 N-1, MER-02-flow 2.3, 2.6 item 2, 5.2 and section 14's settle and next-word-miss tests stand as written, since a next-word finish can be a miss again (shown at S's pen up, S held). `FLOW_SETTLE` 600 ms stands (memo Q3 answer 9). Round 1's change item 6 is withdrawn.

**F-9.** The dash rule (a flat mark counts as two dots) now applies to the model's dot-sized pieces in `expectationFor`, so the madda of آسف counts two marks on both sides. Probe H2 (آسف, flat madda, a 1.5 s look before the ف dot) is a test and is kept, flat or hooked. Probe B3 (سلا letter by letter with 0.09 em joins) is a test that documents the pause-path residual: cut on Normal before م, kept on Long. The memo's Limits state it with the 10 of 101 figure and the part join as the dial.

**F-10.** Heavy next-word sets: the other target scored higher in 2 of 128 pairs, with one more tie (القهوة and قهوة, 91 each); corrected in the bottom line and Q2. The recalibration sentence now points to the 150-ink out-of-scope sample. The compact-hand share is now given per sampled word (12 of 144 at medium, 58 at heavy) instead of per "whole word". Next-word sets recounted with `expectationFor`: marks differ in 50 of 64, parts in 45, one or the other in 61 (`sets.json`). This report's LIMITS line and FILES list are corrected.

**Interface changes for TO-30** (memo Q4, "Fix round 2: every interface change"): `WordExpectation.passes` becomes `score(count): number`, and `expectationFor`'s third argument changes with it. `BoundaryPolicy` loses `splitGapEm` and gains `joinMargin` (8). `gapEm` is 0.25. `SPLIT_GAP_EM` is replaced by `GAP_EM` and `JOIN_MARGIN`. `wordBoundary`'s signature is unchanged: a next-word finish may now be a miss, and a pause finish always takes every stroke. Flat model marks count two. The wait line runs to `until`. Nothing changes for TO-31.

**Checks.** `npx tsc --noEmit`, `npx eslint .`, `npx prettier --check .`: pass. `npx vitest run -c tests/spike/vitest.spike.config.ts`: 45 passed (35 boundary, 10 recognizer). `--project=split`: 2 passed (12.5 min, host load 8 to 12 from other seats), plus the set recount test; `--project=report --no-deps`: passed.

**Concerns.** Both residuals of the R-75 rule are measured on synthetic ink only, and they pull against each other through the margin; Cal's ink decides how often a wide gap inside a word or a wrong word followed at once occurs. The shape score is a choice within R-75 ("the item's scorer"): TO-30 must compute it from the scorer's precision and recall, not use the score field. The pause path still cuts a word missing a part that counts whole after `P`. This was the last fix round under the cap.
