# TO-28 report / ENGINEERING (INTEL lane) / Spike: read a word while it is written

Program PATH, phase FLOW (A-3) | Seat ENGINEERING (opus) | worktree `/home/claude/wt/TO-28`, branch `wt/TO-28`, from `6dfe6df`

## STATUS

DONE WITH CONCERNS. Two commits on `wt/TO-28` (`1261a05`, `9c8798b`), head `9c8798b`. Not pushed. No agents dispatched. Findings memo: `program-file/reports/TO-28-findings.md`.

- Q1: no. Edge on Windows 11 exposes no usable handwriting recognizer to a file:// page, and nothing for Arabic.
- Q2: on synthetic ink the existing scorer names the written word against its lesson 100% of the time at light and medium, 80.6% at heavy. **Kill criterion met on time** (one word against its whole lesson: median 1,505 ms, line 250 ms). As the order says, the recognizer may only name a written word above a high margin and never accepts an answer. Recommended for TO-31: lesson scope, prefilter shortlist of 3 (110 ms median, 164 ms max), name only at score 95 or more and margin 10 or more (medium: 88.2% named, all right; 2.1% of out-of-scope inks wrongly named).
- Q3: boundary rules and values prototyped and unit tested (19 tests, including the five sequences).
- Q4: both interfaces written out in full.

Concerns: (1) all Q2 and Q3 evidence is synthetic ink from the font's own skeleton, so accuracy is an upper bound and the naming rule's floor of 95 will rarely be reached by real handwriting; (2) the kill criterion fired; (3) the whole command runs longer than the order's 15 minutes (17.6 min in the final run; 24 and 31 min earlier while two other seats' browser runs shared the 2 CPUs), though each level's measurement stays under it (4 to 8 min); (4) Q1 is from documentation and a Chromium check on Linux, not from Edge on the Surface.

## FILES

Committed on `wt/TO-28` (all new, under `tests/spike/`; nothing in `src/`, content, UI, the scorer, its thresholds, `tests/e2e/` or `dist/` changed):

- `spike.config.ts`: Playwright projects platform, models, measure (six shards on two workers), timing, report; opt-in tune (`SPIKE_TUNE=1`).
- `page.ts`: in-page helpers on `window.__qalam`: synthetic ink at three distortion levels (skeleton drawn at 489 px or more and scaled to the pad, ruling R-72), word models (skeleton at 208 px or more, R-72), scoring with the real `scoreWriting`, font part gaps.
- `course-words.ts`: every written course word, per lesson and module, and the next-word target sets, from `MODULES`.
- `data.ts`, `analyze.ts`: storage and every statistic in the memo.
- `models.spike.ts`, `measure.spike.ts`, `timing.spike.ts`, `report.spike.ts`, `platform.spike.ts`, `tune.spike.ts`.
- `proto/boundary.ts`, `proto/boundary.test.ts` (19 tests): the word-boundary prototype.
- `proto/recognize.ts`, `proto/recognize.test.ts` (8 tests): the recognizer prototype.
- `vitest.spike.config.ts`: runs the prototype tests (`npx vitest run -c tests/spike/vitest.spike.config.ts`).

Written to the main checkout (not committed): `program-file/reports/TO-28-findings.md`, this report, and `program-file/reports/TO-28-data/` (`results.md`, `results.json`, `timing.json`, `platform.json`, `tune.json`).

## EVIDENCE

- Harness command: `CHROME_PATH=/usr/bin/google-chrome npx playwright test -c tests/spike/spike.config.ts` from the worktree. Final end-to-end run of the committed harness: 10 of 10 passed in 17.6 min (2026-12-11 00:07 UTC); its report step was then run once more (`--project=report --no-deps`) because the recommended-rule table was added to `report.spike.ts` while the run was in flight, and that is the code now committed in `9c8798b`. An earlier run's report step failed once because a separate command of mine using the main Playwright config cleared `test-results/` while it ran; re-run green.
- Determinism: three full runs (the first before R-72) produced identical accuracy, margin, confusion, false-accept and prefilter tables.
- `npm run typecheck`, `npm run lint`, `npm run format:check`: pass on the worktree. Prototype unit tests: 27 passed.
- The app made no network request during measurement (each measure shard asserts every request is `file:` or `data:`). The Chromium build itself tried to reach accounts.google.com and android.clients.google.com in the background; the proxy refused them.
- Key numbers (medium, 144 inks): right word passes its own check 100%; lesson top-1 100% [97-100]; course top-1 through a 12-word shortlist 93.1%; look-alike false accepts 3.2% of lesson pairs, 56.3% of inks pass some other lesson word, 24.6% of the 12 nearest course words pass; next-word target sets 15.6% of pairs pass each other, never outranking the right word at medium. Heavy: 75.0% of right words pass, lesson top-1 80.6%. Full tables in the memo.
- Timing (2 CPUs, load average 3 to 4 from other seats): one `scoreWriting` call 35.6 ms median; one word against its lesson 1,505 ms median; prefilter plus 3 calls 110 ms median, 164 ms max.

## SOURCES

Graded in the memo, Q1 table (A official, B secondary; no C needed): Chromium `runtime_enabled_features.json5` (HandwritingRecognition: ChromeOS stable, default experimental); blink-dev Intent to Ship (ChromeOS only); developer.chrome.com handwriting recognition article (HTTPS only, English only on ChromeOS); WICG Draft CG Report; Microsoft Edge blog 2024-04-23 (Windows Ink in text fields, `edge://settings/content/HandwritingToText`); Microsoft Windows handwriting tips page and Windows Insider blog (language lists without Arabic); Microsoft support Ink to Text Pen (no Arabic, no timing); MSEdgeExplainers handwriting `touch-action` keyword; Edge origin trial "HTML+IDL handwriting attribute"; Windows Report 2023-09-25 (B).

Q3: Biadsy, El-Sana, Habash (Columbia, 2006), delayed strokes and word parts; Abdelaziz, Abdou, Al-Barhamtoshy (arXiv 1410.4688, 2015), delayed strokes; Chenu, Pellegrino, Jisa, Fayol (Frontiers in Psychology 5:182, 2014), pause distributions and thresholds; Pascual, Soler, Salas (Frontiers in Psychology 13:1052264, 2023), summarising Prunty et al. (2014) and Kandel et al. (2008); AlKhateeb, Jiang, Ren, Ipson (2009), gap-based word segmentation; Microsoft support (OneNote Ink to Text, no timing published). Font measurements from this run.

## LIMITS

- Synthetic ink is the font's skeleton, distorted: the right word scores 95 to 100. Accuracy and margins are upper bounds; the naming rule will name far less often on real ink (fails toward silence); prefilter recall and boundary thresholds are unverified on real handwriting. The cold run should capture a little of Cal's ink on the Surface (kept on the device) and re-run the rule search and the pause and gap values.
- Sampled: 144 inks per level (3 per lesson); module and course scopes through a 12-word shortlist plus 6 random words. The full cross product is 101,408 calls per level for lessons alone.
- Timings are from a shared 2-CPU Linux host, not the Surface.
- The boundary's size rule protects a pause before a word's last part in only half the course's multi-part words (measured); the part grace and the pause cover the rest, which is a reasoned design, not a measured one.
- Q1 for Edge itself rests on documentation; the one-minute console check in the memo would confirm it on the Surface.

## NOT DONE

- No change to the scorer, its thresholds, `scorer.spec.ts`, content, UI files or `dist/` (by order).
- No test on Edge or on the Surface; no real handwriting.
- `scopeFor` and `wordModel.ts` for TO-31 are specified, not prototyped (the harness's `course-words.ts` and `page.ts` `model()` do the same work).
- Not pushed; no PR; nothing merged.
