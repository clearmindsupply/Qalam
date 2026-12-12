# TO-28 findings: reading a word while it is written

Program PATH, phase FLOW (A-3) | Seat ENGINEERING with the INTEL lane (opus) | Class SPIKE | 2026-12-10
Worktree `/home/claude/wt/TO-28`, branch `wt/TO-28`, commits `1261a05` and `9c8798b` on `6dfe6df`. Not pushed. Measured against the committed `dist/index.html` (SHA-256 913eefb8..., the build of `6dfe6df`).

## Bottom line

1. **Platform recognition: no.** Edge on Windows 11 gives a page no handwriting recognizer it can use, and nothing for Arabic. The WICG API is on by default only on ChromeOS (English only) and is meant for HTTPS pages; Edge's pen-to-text in text fields is Windows Ink, has no Arabic, and gives the page no strokes or candidates. Build nothing on either.
2. **Closed-vocabulary recognition works on synthetic ink, but the full lesson is too slow, so the kill criterion fires on time.** Against its own lesson the existing scorer ranks the written word first for 100% of light and medium inks (144 each) and 80.6% of heavy. Scoring one word against its whole lesson takes a median of 1,505 ms on this host (kill line: 250 ms). **As the order requires: the recognizer may only name a written word above a high margin, and it never accepts an answer.** Acceptance stays with the per-target scorer, as the Charter already says (A3.6).
3. **What TO-31 should build:** lesson scope only; a shape prefilter that keeps 3 words (median 110 ms, at most 164 ms here with 3 scorer calls); name a word only when its score is at least 95 and it beats the runner-up by at least 10. At medium that names 88.2% of inks, every naming right, and wrongly names 2.1% of inks whose word is not in scope (97.7% right overall). On real handwriting it will name far less often, because synthetic ink fits the font almost perfectly (median 98). It fails toward saying nothing.
4. **The per-target scorer is lenient between words.** Ink of one lesson word passes (60 or more) as another lesson word in 3.2% of pairs at medium; 56.3% of inks pass at least one other word in their lesson; the prefilter's 12 nearest course look-alikes pass 24.6% of the time. In the course's own next-word target sets, 15.6% of alternative pairs pass each other (mostly article and prefix pairs such as الفطور and فطور), but the right word always scored higher at light and medium.
5. **Word boundary:** pause `P` = 700, 1200 (default), 2000 ms; next word when a stroke starts more than 0.5F left of the unchecked ink on the line; never judge ink under 0.6 of the narrowest possible word or with no stroke of 0.25F; a grace of 0.75P while dots or word parts are missing; pen hover over the ink holds the timer. Prototyped, 19 unit tests green on the five sequences and the guards.
6. **Interfaces** for `src/writing/boundary.ts` (TO-30) and `src/writing/recognize.ts` (TO-31) are pinned in full in Q4; both are pure, and the prototypes implement them.

Synthetic ink is not handwriting. It comes from the font's own skeleton, so the right word scores 95 to 100 and every accuracy number here is an upper bound. The thresholds are reasoned starting values to be checked on Cal's own ink at the cold run.

## Kill criteria

| Criterion | Measured | Result |
|---|---|---|
| Top-1 at lesson scope, medium distortion, under 85% | 100.0% (144 inks, Wilson 95% interval 97 to 100) | pass |
| One word against the whole lesson over 250 ms on this host | median 1,505 ms, p90 2,967 ms (24 words, lessons of 41.5 words on average) | **KILL** |

Consequence, as TO-28 section 6 item 6 states: **the recognizer may only name a written word above a high margin and never accepts an answer.** The pruned path (prefilter, then 3 scorer calls) takes a median of 110 ms and at most 164 ms on this host, under the line, and is what TO-31 should build; it still only names, never accepts.

## Q1. Platform recognition: no

**Answer.** No. Edge on Windows 11 gives a page no handwriting recognizer it can use for Arabic, from file:// or anywhere else. Do not build on either platform path.

1. **WICG Handwriting Recognition API (`navigator.createHandwritingRecognizer`, `navigator.queryHandwritingRecognizer`).** Chromium turns it on by default only on ChromeOS; on every other platform it is an experimental feature behind a flag. We found no Microsoft source that says Edge turns it on. The one shipped implementation (ChromeOS) recognizes English only. Chrome's own docs say it is for HTTPS pages only. So a file:// page in Edge on Windows does not get the API by default, and if a user turned on the experimental flag there is no evidence of a Windows backend, let alone an Arabic one.
2. **Edge's pen handwriting in text fields.** This is Windows Ink "write in any text field": the operating system turns pen writing in an `<input>`, `<textarea>` or contenteditable element (and the address bar) into typed text. Edge has a switch for it at `edge://settings/content/HandwritingToText`. A page cannot read the strokes or the candidate words, cannot pick the language (Windows uses the input language), and can only opt out (a proposed `touch-action: handwriting` keyword, and an Edge-only origin trial attribute that expired in June 2025). Microsoft's published language list for the feature has no Arabic. It would also bypass Qalam's own pad, so there would be no ink to score, no dots to check and no feedback overlay. Not usable for Qalam.

**Measured here (Chromium, not Edge).** `tests/spike/platform.spike.ts` opens `dist/index.html` from file:// in this host's Chromium (`/usr/bin/google-chrome`, a wrapper for Playwright's Chromium build 1243, `--version` 153.0.8010.12, Linux 6.18; the browser reports a Windows user-agent string, which is a property of this build, not of the host). The page is a secure context (`isSecureContext: true`). With default flags `createHandwritingRecognizer` and `queryHandwritingRecognizer` are absent. With `--enable-experimental-web-platform-features` both exist, and `queryHandwritingRecognizer({ languages: ['ar'] })` and `({ languages: ['en'] })` both resolve to `null`: the API surface is there, but no recognizer stands behind it on this platform. That is evidence about Chromium. It is not a test of Edge on the Surface.

**One minute on the Surface would settle it for Edge.** Open Qalam in Edge, press F12, and in the console run `'createHandwritingRecognizer' in navigator` and then `await navigator.queryHandwritingRecognizer?.({ languages: ['ar'] })`. Expected: `false`, then `undefined`. Nothing in this memo depends on running it.

**Sources (A official, B reputable secondary, C forum).**

| Grade | Source | What it says |
|---|---|---|
| A | Chromium source, `third_party/blink/renderer/platform/runtime_enabled_features.json5` (main, read 2026-12-10) | `HandwritingRecognition` status: ChromeOS `stable`, default `experimental`. |
| A | blink-dev, "Intent to Ship: Handwriting Recognition API" (ship at M99) | "This intent is for shipping on Chrome OS." "We'll send separate I2S and security/privacy reviews for shipping on other platforms." Names Windows Ink only as an example backend. No later intent for Windows was found. |
| A | developer.chrome.com, "Recognize your users' handwriting" (updated 2024-10-30) | Available from Chromium 99; "only available for websites delivered via HTTPS, and may only be called from the top-level browsing context"; the ChromeOS implementation recognizes one language at a time and "only supports English (`en`)" plus a gesture model. |
| A | WICG, Handwriting Recognition API, Draft Community Group Report | Methods are `[SecureContext]`; which recognizers and languages exist is "at the discretion of the user agent"; a query that cannot be met resolves to `null`. |
| A | Microsoft Edge blog, "Improving text editing on the web" (2024-04-23) | Windows Ink lets you "write with a digital pen directly into an input field on Windows touch devices": textarea, input, contenteditable, address bar; switch at `edge://settings/content/HandwritingToText`. No language list, no page API. |
| A | Microsoft, Windows tips, "Windows handwriting" | "Write into any text field you can type into"; languages: English (US, UK, Australia, Canada, India), Spanish (Spain, Mexico), Japanese, Korean, French (France, Canada), German, Portuguese (Brazil), Italian, Chinese Simplified. "Language restrictions apply." No Arabic. |
| A | Windows Insider blog, "Releasing Windows 11 Builds 22621.3078 and 22631.3078 to the Release Preview Channel" | Inking in "some edit boxes" expanded to the same language list. No Arabic. |
| A | Microsoft support, "Explore the Ink to Text Pen" (Office) | Converts "as you write" in Word, Excel, PowerPoint, OneNote; languages English, Spanish, Japanese, French, German, Portuguese (Brazil), Italian, Simplified Chinese, Korean; "Language is determined based upon the Windows input language." No Arabic. No timing given. |
| A | MSEdgeExplainers, Handwriting `touch-action` keyword explainer | The operating system recognizes and inserts the text; pages can only allow or disallow handwriting per element. |
| A | Microsoft Edge origin trials, "HTML+IDL handwriting attribute" (Edge only) | Per-document and per-element allow or disallow; trial expired 2025-06-14. |
| B | Windows Report, "Windows 11 expands language support for Ink Anywhere" (2023-09-25) | Same expansion list; Arabic not listed. |
| measured | `tests/spike/platform.spike.ts`, this host | As above: absent by default; with the experimental flag, `null` for `ar` and `en`. |

No forum (C) source was needed. No source says Edge exposes the WICG API on Windows, and none lists Arabic for Windows pen-to-text.


## Q2. Closed-vocabulary recognition with the existing scorer

### Method

**Words and scopes.** Every distinct written word in the course: each lesson's `words` (VOCAB keys, written form, split into words) and every word of every write item's `text` and `answers`, plus VOCAB keys no lesson lists: 1,183 words (letters included, since Alif Baa write items write them). Scopes: (a) lesson, the lesson's own words, 11 to 77 (mean 41.5); (b) module, which is the unit level here since one lesson is one unit or chapter: 47 (First conversations) to 489 (Part Three); (c) course, all 1,183. Collected by `tests/spike/course-words.ts` from `MODULES`, the same assembled course the app uses.

**Synthetic ink.** `tests/spike/page.ts` `synth()`, in the built app through `window.__qalam`. The word's skeleton is taken with `skeletonStrokes` from a large drawing (the size rule of `tests/e2e/course-writing.spec.ts`: letters of 260 px or more with every dot the pad's model has; every drawing in this run was 489 px or larger), distorted, then scaled onto the pad's own layout for that word (1100 x 480, the Surface pad in landscape) and resampled every 2 px, as the pad keeps a pen stroke from coalesced pointer events. Body strokes first, then dots, right to left. Ruling R-72: skeletons are never taken at small sizes; the synthetic ink is drawn large and scaled down, and the prefilter's word models are taken at the pad's size but never under 208 px (213 px or more in this run: the two longest words, which the pad would set at 186 and 206 px, are drawn on a larger canvas).

| Parameter | light | medium | heavy |
|---|---|---|---|
| Width stretch (aspect), uniform within | ±5% | ±15% | ±25% |
| Slant (shear) | ±0.04 | ±0.12 | ±0.20 |
| Rotation | ±1° | ±3° | ±6° |
| Wobble: warp amplitude, model px at a 1700 px drawing | 3 | 6 | 10 |
| Wobble: jitter, same units | 2 | 3 | 5 |
| Baseline drift along the word | 0.02 em | 0.05 em | 0.10 em |
| Each dot moved, x and y | ±0.05 em | ±0.12 em | ±0.20 em |
| Dots written as | taps | short strokes (0.06 em) | short strokes; two neighbouring dots as one dash half the time |

Medium's wobble is exactly `course-writing.spec`'s (warp 6, jitter 3), the level every course word already passes in CI; its other distortions are a careful learner's. One seeded random stream per word, the same seed at every level, so the levels differ only in strength.

**Sample.** The full cross product is far beyond the budget: 101,408 scorer calls per level for every word against its own lesson (about 66 minutes at 39 ms a call), 578,890 for modules, 1,399,489 for the course. So: 3 words per lesson, chosen with a seeded shuffle, 144 inks per level, the same words at every level. Each ink is scored by the app's own `scoreWriting` (mode `recall`, pass score 60) against its whole lesson (5,976 calls per level). For module and course scope a shape prefilter (below) ranks every word of the scope, the 12 best are scored, and 6 random course words beyond them are scored as a check on what the prefilter leaves out. "Shortlist" accuracy is what a pruned recognizer would get; "upper bound" counts every word of the scope that was scored, so it is the unpruned accuracy at best. Also scored: the course's 64 real next-word target sets (positions where two accepted answers differ), each of their 95 words against the other members.

**Ranking.** By score, ties broken by the scorer's raw shape agreement (harmonic mean of precision and recall), because the scorer caps every attempt with wrong dots at 59. A tie counts against the right word.

**Prefilter.** `tests/spike/proto/recognize.ts` `rankScope`: the ink's body (strokes that are not dot-like) is resampled to 96 points in its own box and compared with each word's model outline by mean nearest-point distance both ways (x stretched to the model's proportions), plus 0.12 per unit of log aspect difference and 0.06 per dot outside the ink's dot range. Weights from a small search on the same inks (`tests/spike/tune.spike.ts`, optional): aspect 0.12 and dots 0.06 gave the best course recall at medium (93.1% at 12) of nine settings.

### Results

Numbers from `test-results/spike/results.md` of the final end-to-end run of the committed harness (2026-12-11 00:07 UTC; copy in `program-file/reports/TO-28-data/`). Scoring is deterministic: three full runs (the first before the R-72 change, with two word models taken under 208 px) gave identical accuracy, margin, confusion, false-accept and prefilter tables; only the timings differed.

**Accuracy** (144 inks per level; Wilson 95% interval in brackets).

| Level | Right word passes its own check | Lesson top-1 | Lesson top-3 | Module top-1, shortlist 12 | Module upper bound | Course top-1, shortlist 12 | Course top-3, shortlist 12 | Course upper bound |
|---|---|---|---|---|---|---|---|---|
| light | 100% | 100% [97-100] | 100% | 97.9% [94-99] | 100% | 95.1% [90-98] | 95.1% | 100% |
| medium | 100% | 100% [97-100] | 100% | 95.8% [91-98] | 100% | 93.1% [88-96] | 93.1% | 100% |
| heavy | 75.0% | 80.6% [73-86] | 94.4% | 63.9% [56-71] | 70.8% | 46.5% [39-55] | 56.3% | 62.5% |

At light and medium, every error at module and course scope is a prefilter miss: whenever the right word was scored, it won. Of 6 random course words scored beyond each medium shortlist, none ever scored at least the right word (0 of 144 inks), so the upper bounds are close to the unpruned accuracy. At heavy, 36 of 144 right words fail their own dot check (score capped at 59) and a look-alike with acceptable dots wins.

**Margin**, right word's score minus the best wrong word's, in score points.

| Level | Scope | p5 | p25 | median | below 0 | 0 to 9 | 10 or more |
|---|---|---|---|---|---|---|---|
| light | lesson | 5 | 12 | 26 | 0% | 18.8% | 81.3% |
| light | course shortlist | 3 | 5 | 8 | 0% | 55.6% | 44.4% |
| medium | lesson | 4 | 11 | 26 | 0% | 20.8% | 79.2% |
| medium | module shortlist | 2 | 8 | 13 | 0% | 34.0% | 66.0% |
| medium | course shortlist | 2 | 5 | 11 | 0% | 49.3% | 50.7% |
| heavy | lesson | -28 | 0 | 9 | 14.6% | 35.4% | 50.0% |
| heavy | course shortlist | -28 | 0 | 3 | 20.8% | 50.7% | 28.5% |

At medium the right word scores 95 at p5 and 98 at the median; the best wrong lesson word scores 72 at the median, 93 at p95 and 97 at most. The margins are thin because wrong words score high, not because the right word scores low.

**Worst confusions** (right word's score vs the look-alike's; at light and medium the right word still won every time):
- medium, lesson: القاهرة / القادمة (99 vs 97); غدا / هذا (95 vs 93); الكتاب / كتاب (95 vs 91); الشاي / شاي (98 vs 94); لكل / كل (92 vs 88); ص / س (99 vs 95); البحر / الجو (99 vs 95); العربية / الهوية (99 vs 95); تختلف / تتغير (95 vs 91); أخي / في (99 vs 94).
- medium, course: بعيدا / جيدا (96 vs 96); الطلاب / الطالب (97 vs 97); لكل / آكل (92 vs 92); كاتب / كتب (99 vs 98); السلامة / العامة (97 vs 95); درس / سعر (95 vs 93); بطلة / بطة (97 vs 95); قصيرة / خبيرة (95 vs 93).
- heavy, lesson (right word failed its dots): قصيرة read as قصير (59 vs 94); كاتب as قد (59 vs 91); يونيو as بخير (59 vs 90); المشاركة as للقيم (59 vs 90); ثوب as ث (59 vs 88); أفهم as نعم (59 vs 86).
The pattern: the article ال and the prefixes و and ل (one word inside another), long words with one letter different, and short words whose shapes nest. Ties at the score are broken on raw shape agreement, which is how بعيدا beat جيدا at 96 each.

**Look-alike false accepts of the per-target scorer as it is** (ink of word X scored as word Y, Y not X, pass score 60).

| Level | Y drawn from | Pairs | Pairs passing | Inks passing at least one Y | Inks where a passing Y outscores X |
|---|---|---|---|---|---|
| light | X's lesson, all words | 5,832 | 3.1% | 55.6% | 0% |
| light | 12 nearest course words | 1,591 | 26.6% | 75.7% | 0% |
| light | 6 random course words | 864 | 3.5% | 18.1% | 0% |
| medium | X's lesson, all words | 5,832 | 3.2% | 56.3% | 0% |
| medium | 12 nearest course words | 1,594 | 24.6% | 70.8% | 0% |
| medium | 6 random course words | 864 | 2.9% | 16.0% | 0% |
| heavy | X's lesson, all words | 5,832 | 3.8% | 61.1% | 15.3% |
| heavy | 12 nearest course words | 1,643 | 23.9% | 64.6% | 22.2% |
| heavy | 6 random course words | 864 | 3.0% | 15.3% | 2.8% |

The course's own next-word target sets (64 positions where accepted answers differ, 95 words, 128 ordered pairs):

| Level | Right word passes | Other target passes | Other target outscores the right one | Examples (right / other) |
|---|---|---|---|---|
| light | 100% | 17 (13.3%) | 1 | الفطور / فطور (97 / 97); نعم / أفهم (99 / 87); التاريخ / تاريخ (98 / 94); هي / أمي (100 / 85) |
| medium | 100% | 20 (15.6%) | 0 | الفطور / فطور (96 / 92); أنا / من (99 / 60); نعم / أفهم (98 / 87); نعم / أنا (98 / 70) |
| heavy | 80.0% | 17 (13.3%) | 3 | نعم / هذا (90 / 80); أفهم / نعم (59 / 86) |

What this means for acceptance: when a sentence position has two targets, today's rule (the passing target with the higher score wins) picked the right one at light and medium; at heavy, 3 of 128 pairs went to the other target, and the learner's line then follows the other answer. When there is one target, a different lesson word written in its place passes about 3% of the time, and a close look-alike about a quarter of the time. That is the scorer leniency the Charter lists (section 9); TO-29 should keep next-word variants to natural forms, as A3.6 says, and TO-30 should keep "highest passing score wins".

**Prefilter recall** (the right word within the first k of the shape prefilter):

| Level | Scope | k=1 | k=3 | k=5 | k=8 | k=12 |
|---|---|---|---|---|---|---|
| light | lesson | 97.2% | 97.9% | 98.6% | 100% | 100% |
| light | course | 86.1% | 93.8% | 95.1% | 95.1% | 95.1% |
| medium | lesson | 93.1% | 97.2% | 98.6% | 99.3% | 100% |
| medium | module | 84.7% | 91.0% | 93.8% | 95.8% | 95.8% |
| medium | course | 80.6% | 86.8% | 88.9% | 91.7% | 93.1% |
| heavy | lesson | 67.4% | 81.9% | 88.9% | 91.7% | 92.4% |
| heavy | course | 36.1% | 45.8% | 50.0% | 52.8% | 59.0% |

Pruned lesson scope (prefilter keeps k, the scorer picks): top-1 at k=3 is 97.9% light, 97.2% medium, 78.5% heavy; at k=5, 98.6%, 98.6%, 81.9%. Course scope is not worth its cost: recall at 12 is 93.1% at medium and 59.0% at heavy, and the course pool names wrong words more often (below).

**Timing on this host** (2 CPUs, shared with other seats' browser runs; one-minute load average 3.8 before the timing step and 3.3 after; the Surface is likely faster per core, not measured).

| Measure | median | p90 | max |
|---|---|---|---|
| One `scoreWriting` call, alone (981 calls) | 35.6 ms | 48.2 ms | 105.9 ms |
| One call with two measuring workers (27,840 calls) | 46.3 ms | 95.0 ms | |
| One word against its whole lesson (24 words) | 1,505 ms | 2,967 ms | 3,116 ms |
| Prefilter over the lesson, then 3 scorer calls | 110 ms | | 164 ms |
| Prefilter over the lesson, then 5 scorer calls | 176 ms | | 255 ms |
| Prefilter over the lesson, then 8 scorer calls | 284 ms | | 346 ms |
| Prefilter over the lesson (Node, same V8 engine) | 2.3 ms | | 14.8 ms |
| Prefilter over all 1,183 words (Node) | 50.5 ms | | 85.3 ms |
| Building one word model in the page | 27.6 ms | 54.0 ms | |

Pruning, measured: by lesson scope first (the order's "lesson scope first"), then by the shape prefilter, which carries length (aspect), dot count and the outline (ascenders included) in one cost. With 3 kept, the right word survives 97.2% of the time at medium and the whole step fits the 250 ms line; with 5 kept, the maximum touches it.

**Confidence rule** (medium; precision counts both inks whose word is in scope and the same inks with their word removed from the scope, which is what a misspelled or half-remembered word looks like to the recognizer).

The search (score floor 60 to 99, margin 0 to 40, steps of 1, the most coverage at 95% or better in both lesson pools) found: score 95 or more and a margin of 2 or more. Coverage 96.5% (whole lesson) and 94.4% (shortlist 3); combined precision 97.2% and 97.8%. With a lower floor, the margin must reach 36 to hold 95% (coverage 42.4%): a wrong word that is the only good fit can win by a lot, so the floor is what protects against words not in scope.

**Recommended rule: score at least 95 and margin at least 10**, because the kill criterion fired and asks for a high margin (all pools and levels in `results.md`):

| Level | Pool | Named | Right | Coverage | Out of scope, wrongly named | Right, in and out of scope together |
|---|---|---|---|---|---|---|
| light | lesson, shortlist 3 | 123 | 122 | 85.4% | 5 of 144 | 95.3% |
| medium | lesson, whole | 110 | 110 | 76.4% | 4 of 144 | 96.5% |
| medium | lesson, shortlist 3 | 127 | 127 | 88.2% | 3 of 144 (2.1%) | 97.7% |
| heavy | lesson, shortlist 3 | 29 | 29 | 20.1% | 0 of 144 | 100% |

(The shortlist covers more than the whole lesson because the runner-up comes from 3 words, not 40: fewer near rivals.) The course pool with the search's rule names 6.9% of out-of-scope inks wrongly at medium (92.1% overall), another reason to stay in the lesson.

What synthetic ink does to this: the right word's score here (median 98) is far above what a hand will reach against the font. On real ink a floor of 95 will rarely be met, so coverage will drop well below these numbers and the recognizer will mostly say nothing; it fails safe. The floor and margin are policy constants so the cold run can lower them on Cal's ink, by re-running this rule search on a small set of his written words.

## Q3. Word boundary

**Prototype.** `tests/spike/proto/boundary.ts`, `wordBoundary(strokes, now, line, policy, expect?, hover?)`, pure. Unit tests: `tests/spike/proto/boundary.test.ts`, 19 tests, green (`npx vitest run -c tests/spike/vitest.spike.config.ts`). The caller calls it at every pen down, every pen up, at the time it last asked for (`until`), and on pen hover samples; it answers `empty`, `writing`, `wait` (with the reason and when to call again, or no timer), or `finish` with how many of the unchecked strokes form the word.

**Rules.**
1. Next word, at once. The first stroke that starts more than `gap` beyond the leading edge of the unchecked ink (to its left in Arabic), inside the line's band, ends the word made of the strokes before it, provided those can be a whole word (rule 3). Decided at that stroke's pen down; MER-02-flow 2.6 already shows the result at its pen up, so nothing moves under the pen.
2. Pause. With the pen up, the word ends `P` after the last pen up. Any pen down cancels; the timer restarts at the next pen up (MER-02-flow section 13 item 4: yes). While the ink has fewer dot marks, or fewer body strokes than word parts, than every possible next word has, the wait is `P` plus a grace of `0.75P`. A pen hovering within `0.5F` of the unchecked ink holds the timer while it stays, up to one extra `P`.
3. Too small to judge. Never judged automatically (no wait line, no timer; Check word still works): ink whose longest stroke is under `0.25F`, or whose width is under 0.6 of the narrowest possible next word printed at `F`.
4. A stroke that starts right of, over, or less than `gap` left of the unchecked ink belongs to it (section 13 item 6: yes). That is how a writer goes back for dots and hamza.

`F` is the flow line's font size in pad px (MER-02-flow 2.1: 104 at 1368 px, 56 at 390 px). Every geometric threshold is in `F`, so it holds at both widths.

**Values and reasons.**

| Parameter | Value | Reason |
|---|---|---|
| `P` Short | 700 ms | For a fluent writer: over four times adult inter-letter intervals (90 to 155 ms, Kandel et al. 2008, via Pascual et al. 2023) and above the 451 ms middle pause cluster Chenu et al. (2014) found in one writer's text. The next-word rule finishes words for a writer who keeps going, so `P` only has to outlast within-word pauses. |
| `P` Normal (default) | 1200 ms | A learner copying a new script pauses between letters far longer than a fluent adult; Prunty et al. (2014, via Pascual et al.) put between-letter pauses at 250 ms to 2 s in children. 1.2 s is well above Chenu's median pause (147 ms) and middle cluster, and under the 1.6 s cluster that likely holds word-level planning. A check that comes too early costs the learner a try (R-69); one that comes late costs a second, so the default leans long. |
| `P` Long | 2000 ms | The top of the 250 ms to 2 s between-letter band: for a slow writer who stops to look at the model. |
| Dot and part grace | `0.75P` while dot marks < the fewest dots any possible word has, or body strokes < its fewest parts | Dots and hamza are written after the body: "Typically, delayed strokes are written immediately after completing the word-part body" (Biadsy, El-Sana and Habash 2006); writers "use some delayed strokes by moving backward to add some diacritics" (Abdelaziz, Abdou and Al-Barhamtoshy 2015). The grace covers a learner who looks before dotting; it never applies to a word whose dots are all there. The part half exists because the size rule below protects a look before a word's last part only half the time (next row). |
| Hover hold | within `0.5F` of the ink, up to `+P`; a sample older than 150 ms does not count | A Surface Pen in range sends pointer moves with no button (MER-02-flow section 13 item 5). A pen held over the word is about to add something. Capped so a resting hand cannot hold the check forever. |
| `gap` | `0.5F` | The font's own word parts sit at most 0.147 em left of the ink before them (p99 0.136 em, 15% overlap; measured on all 1,183 course words, `results.md` Q3), and its word space is 0.25 em. 0.5F is 3.4 times the widest part gap and twice the word space. A learner's handwriting gaps are wider than print on both counts, which is why it is not tighter. |
| Band | start y within `[ascender - 0.5F, descender + 0.5F]` | The flow line has 0.5F of air above the ascender (MER-02-flow 2.1); a stroke far off the line (a stray tap, a mark in the margin) is not a next word. |
| Smallest judgeable ink | longest stroke `>= 0.25F`, and width `>= 0.6 x` the narrowest possible next word printed at `F` | A dot is about 0.1 em and a hamza about 0.2 em, so no mark alone passes 0.25F. Course words are 0.92 em wide at p5 and 1.90 em at the median; a whole word written 25% narrow (the heavy level here) is 0.75 of print, still above 0.6. Measured on the 921 multi-part course words: when only the last part is still to come, the word is 0.60 written at the median, and under 0.6 for 50.1% of them. So this rule stops a pause before the last part in half the words; the part grace and the pause cover the rest. A higher share would refuse narrow writers' whole words, and then the next-word rule could not end them either. |
| Dot mark | box `< 0.3F` and path `< 0.6F` | Naskh dots and hamza fall under it; letter bodies do not. |

**Tested sequences** (all with `F` = 200 px, right to left):

| Sequence | Result |
|---|---|
| Body then dots: بيت body, then five dots 0.6 to 1.5 s later | One finish, after the last dot plus `P` (count 6). A learner who looks 1.8 s before the first dot still gets all six strokes (dot grace). Without the expectation the same learner is cut after the body, which is why TO-30 must pass it. |
| Word in parts at non-joining letters: د, ا, ر with pen lifts | One finish after the pause, count 3; the first part alone is never judged, even after 60 s on Short. |
| Slow writer: كتاب with 1 s looks between strokes and dots | Even on Short, the word stays open until every stroke is in (too small, then dots pending). سلام with a 1.5 s look before م: Long keeps it whole; Normal cuts after سلا (count 1) when the parts are not known, and keeps it whole when the expectation says two parts; a 2.3 s look still ends it after سلا. That is the case the Long setting is for. |
| Fast writer: strokes 80 to 100 ms apart | Finishes `P` after the last stroke with all five; if the next word starts 0.7F to the left 70 ms later, finishes at that pen down. |
| Next word started at once | Finishes at the next pen down 0.6F left, even with dots still missing (they are missing; the check says so). A stroke 2.5F above the line, or only 0.3F left, does not finish. |
| Guards | Never finishes while the pen is down on the current word; a lone dot is never judged; asks to be called back at the right time; hover holds and releases; left to right works. |

**OneNote.** Microsoft documents Ink to Text as converting "as you write" and gives no pause, gap or size value; Windows Ink in text fields gives none either. There is no published number to copy, so the values above rest on the handwriting studies and the font.

**Answers to MER-02-flow section 13.** (1) `P`: 700, 1200, 2000 ms. (2) Next word: start more than 0.5F left of the unchecked ink, within `[ascender - 0.5F, descender + 0.5F]`. (3) Smallest ink: longest stroke 0.25F and 0.6 of the narrowest next target's print width at `F`. (4) The timer restarts at every pen up; a grace of 0.75P while dot marks or body strokes are short of every target's dots or parts. (5) Hover within 0.5F of the ink holds the timer, up to one extra `P`. (6) Yes, a stroke started right of or over the unchecked ink belongs to it. (7) No automatic check for single words yet: with no next word, the pause is the only trigger, and a learner who stops mid-word for longer than `P` after writing 60% of it loses a try; keep Check for single words and letters until real pause data from Cal's pen exists. (8) `FLOW_ROOM` cannot be tuned from synthetic ink; leave 1.3.

## Q4. Interfaces for TO-30 and TO-31

Both modules are pure: no DOM, no canvas, no clock, no scorer inside. What needs the browser is passed in. The prototypes in `tests/spike/proto/` implement these signatures (except `scopeFor` and `wordModel.ts`, which are described, not prototyped; the harness's `course-words.ts` and `page.ts` `model()` do the same work) and are unit tested; TO-30 and TO-31 may lift them, moving them to `src/writing/` and using `src/core/geom.ts` `Box`.

### TO-30: `src/writing/boundary.ts`

```ts
import type { Box } from '../core/geom';

/** One pen stroke as the pad sees it. Times are PointerEvent.timeStamp (the same clock as performance.now()). */
export interface PenStroke {
  down: number;
  /** null while the pen is still down */
  up: number | null;
  /** where the pen went down, pad px */
  start: { x: number; y: number };
  /** box of the stroke so far, pad px */
  box: Box;
  /** path length so far, pad px */
  length: number;
}

/** The flow line, from MER-02-flow's FlowLine: F and the guide y values, pad px. */
export interface PadLine {
  em: number; // F
  ascender: number;
  baseline: number;
  descender: number;
  dir: 'rtl' | 'ltr'; // ScriptConfig.flow
}

/** What the next word can be: from the targets still possible (WritingExercise `targets`). */
export interface WordExpectation {
  /** narrowest target, printed at F, in ems: min over targets of textWidth(t, script, F) / F */
  minWidthEm: number;
  /** fewest dot marks any target has: min over targets of getRefInfo(t, slotLayout(...), script).dotCount */
  minDots: number;
  /** fewest body parts any target has: min over targets of getRefInfo(...).main.length */
  minParts?: number;
}

/** The pen's last hover sample over the pad (pointermove, pointerType 'pen', no button). */
export interface Hover {
  x: number;
  y: number;
  t: number;
}

export interface BoundaryPolicy {
  pauseMs: number; // P
  dotGraceMs: number; // 0.75 P, while dots or parts are missing
  gapEm: number; // 0.5
  minWidthShare: number; // 0.6
  minBodyEm: number; // 0.25
  bandEm: number; // 0.5
  dotEm: number; // 0.3
  hoverEm: number; // 0.5
  holdMaxMs: number; // P
}

export type PauseSetting = 'short' | 'normal' | 'long';
export const PAUSE_MS: Record<PauseSetting, number> = { short: 700, normal: 1200, long: 2000 };
export function boundaryPolicy(pause?: PauseSetting): BoundaryPolicy;

export type Boundary =
  | { kind: 'empty' }
  | { kind: 'writing' }
  /** pen up, not finished; call again at `until` (null: no timer, only more ink or Check word) */
  | { kind: 'wait'; reason: 'pause' | 'dots' | 'parts' | 'small'; until: number | null }
  /** the first `count` unchecked strokes are a finished word */
  | { kind: 'finish'; reason: 'pause' | 'next-word'; count: number };

export function wordBoundary(
  strokes: readonly PenStroke[], // the unchecked strokes, in order
  now: number,
  line: PadLine,
  policy: BoundaryPolicy,
  expect?: WordExpectation, // always pass it in sentences: without it, dots and parts are not protected
  hover?: Hover | null,
): Boundary;

/** Helpers TO-30 also uses: the wait line shows only when judgeable() is true (AF-4). */
export function judgeable(strokes: readonly PenStroke[], line: PadLine, policy: BoundaryPolicy, expect?: WordExpectation): boolean;
export function isDotMark(s: PenStroke, line: PadLine, policy: BoundaryPolicy): boolean;
```

Data each needs: the unchecked strokes as `PenStroke` (InkPad's new `onStrokeStart({x, y, t})` and `onStrokeEnd(stroke)` from MER-02-flow FL2, plus a hover callback); the `FlowLine`; the settings pause; the targets' print widths, dot counts and part counts. Returns: what to do now and when to ask again. The wait line (MER-02-flow section 4) shows at `0.4P` only when the answer is `wait` with reason `pause`, `dots` or `parts`.

### TO-31: `src/writing/recognize.ts`

```ts
import type { CourseModule } from '../course/types';
import type { Stroke } from '../ink/types';

/** One course word as the recognizer knows it. Built from the font once per word and cached. */
export interface WordModel {
  text: string;
  /** dots the scorer expects: getRefInfo(text, layout, script).dotCount */
  dots: number;
  /** body box width over height */
  aspect: number;
  /** about 96 body skeleton points, normalised to the body box, packed x0 y0 x1 y1 ... */
  outline: Float32Array;
}

/** The same description of the learner's ink. */
export interface InkShape {
  aspect: number;
  outline: Float32Array;
  /** fewest and most dots the dot-like strokes can stand for (a dash may be two) */
  dots: [number, number];
}

/** Candidate words, nearest first. */
export interface VocabScope {
  lesson: readonly string[];
  module: readonly string[];
  course: readonly string[];
}

/** What scoreWriting says about one candidate, reduced to what ranking needs. */
export interface Scored {
  text: string;
  score: number;
  precision: number;
  recall: number;
}

export interface ShortlistPolicy {
  size: number; // scorer calls per scope
  aspectWeight: number; // 0.12
  dotWeight: number; // 0.06
}
export interface NamePolicy {
  minScore: number;
  minMargin: number;
}
export interface RecognizePolicy extends ShortlistPolicy, NamePolicy {
  scopes: readonly (keyof VocabScope)[];
}
export const RECOGNIZE: RecognizePolicy; // values: "Recommended values for TO-31" below

export interface RecognizeDeps {
  /** cached WordModel for a word (canvas work lives in wordModel.ts, below) */
  model(text: string): WordModel;
  /** scoreWriting for one candidate: the item's mode and pass score, the word's slot layout */
  score(strokes: readonly Stroke[], text: string): Scored | null;
}

export interface Naming {
  word: string | null; // named only when confident
  best: Scored | null;
  runnerUp: Scored | null;
  margin: number; // best.score - runnerUp.score
}
export interface Recognition extends Naming {
  scope: keyof VocabScope | null;
  shortlist: string[];
  calls: number;
}

export function inkShape(strokes: readonly Stroke[]): InkShape | null;
export function rankScope(ink: InkShape, words: readonly WordModel[], policy?: ShortlistPolicy): { text: string; cost: number }[];
export function nameWord(scored: readonly Scored[], policy: NamePolicy): Naming;
/** exclude: the targets the ink just missed; they are never named. */
export function recognize(
  strokes: readonly Stroke[],
  scope: VocabScope,
  exclude: readonly string[],
  deps: RecognizeDeps,
  policy: RecognizePolicy,
): Recognition;

/** Pure over the course data: the lessons that teach the item's target words, their modules, the course. */
export function scopeFor(targets: readonly string[], modules: readonly CourseModule[]): VocabScope;
```

And the one canvas file, `src/writing/wordModel.ts` (TO-31): `buildWordModel(text: string, layout: LineLayout, script: ScriptConfig): WordModel`, the body skeleton taken the way `debug.ts` `skeletonStrokes` does it (render, `thin`, `components`, drop the model's dots), normalised with the prototype's `normaliseOutline`; and `wordModels(texts, layout, script)` with a cache keyed by script and text. Building one model took a median of 27.6 ms on this host (`results.md`), so a lesson's 40 or so words cost about 1.1 s: build them in idle time when the item opens (`requestIdleCallback`, one word per slice), not on the miss.

`scopeFor` needs an index from written word to the lessons that teach it (lesson `words` lists and write items, split with `splitWords`), built once from `MODULES`. Write items in drills, Today and Keep writing carry no lesson id, so the scope comes from their target words, not from where the item was opened.

### Recommended values for TO-31

```ts
export const RECOGNIZE: RecognizePolicy = {
  scopes: ['lesson'], // module and course: lower recall, more wrong namings, more time
  size: 3, // scorer calls: 97.2% recall at medium, 110 ms median, 164 ms max on this host
  aspectWeight: 0.12,
  dotWeight: 0.06,
  minScore: 95, // the floor is what keeps words outside the scope from being named
  minMargin: 10, // the kill criterion's "high margin"
};
```

How TO-31 should run it: only on a miss (AF-9), never on a pass, and never to set or accept a word. Build the lesson's word models in idle time when the item opens (about 27 ms a word here). After the miss is shown at pen up (MER-02-flow 2.6), run one scorer call per macrotask (`setTimeout(0)` between calls) so the pen is never blocked for more than one call; drop the run if the pen goes down; add "You wrote X" to the slip only when `word` is not null. AF-9's unit test can use this harness's synthetic ink: ink of a lesson word names that word; ink of a word removed from the scope names nothing.

## Reproduce

From `/home/claude/wt/TO-28` (the built `dist/index.html` must exist; it is committed):

```
CHROME_PATH=/usr/bin/google-chrome npx playwright test -c tests/spike/spike.config.ts
```

Writes `test-results/spike/results.md` and `results.json`. The final run took 17.6 minutes on this shared host: word models 1.1 min, the six measurement shards on two workers 4.1 to 6.3 min each (4 to 6 min per level), timing 57 s, the report 7 s. Accuracy numbers are deterministic (seeded ink, the same scorer); timings depend on the host. Unit tests of the prototypes: `npx vitest run -c tests/spike/vitest.spike.config.ts` (27 tests). The prefilter weight search is opt-in: `SPIKE_TUNE=1 ... --project=tune`.

Files: `tests/spike/spike.config.ts` (projects: platform, models, measure, timing, report), `page.ts` (in-page synthesis, scoring and font measurements through `window.__qalam`), `course-words.ts`, `data.ts`, `analyze.ts` (every number in this memo), `measure.spike.ts`, `timing.spike.ts`, `report.spike.ts`, `platform.spike.ts`, `models.spike.ts`, `tune.spike.ts`; prototypes `proto/boundary.ts`, `proto/recognize.ts` and their tests.

## Limits

- **Synthetic ink.** Every ink is the font's own skeleton, distorted. The right word therefore scores 95 to 100, which no hand will; wrong words score as they would. Accuracy and margins are upper bounds; the naming rule's coverage on real ink will be much lower; the prefilter's recall on real ink is unknown; the boundary thresholds rest on studies of other writers and on the font, not on Cal's pen. The pen e2e tests TO-30 writes will use the same kind of ink, so they cannot settle these either. The cold run should record a few sentences of Cal's ink on the Surface (kept on the device) and re-run the rule search and the pause and gap values on it.
- **Sample.** 144 inks per level (3 per lesson), not every word: the full lesson cross product is 101,408 scorer calls per level. Intervals are given; at 100% the 95% interval is 97 to 100.
- **Module and course scopes** were measured through the prefilter's shortlist plus 6 random words, not in full; the upper bounds assume no unscored word beats the right one (none of the 864 random checks at medium did).
- **Time.** The order asked for runs of about 15 minutes. Each level's measurement took 4 to 6 minutes in the final run (7 to 8 in earlier runs); the whole command took 17.6 minutes (24 and 31 in earlier runs, when two other seats were running browser tests on the same 2 CPUs). Timings are from that shared host; the Surface was not measured.
- **Q1** is answered from documentation and a Chromium check on Linux, not from Edge on the Surface; the one-minute console check above would close that.
- **The prefilter's weights** were chosen on the same inks they are measured on (nine settings); the risk of overfitting is small but not zero.
