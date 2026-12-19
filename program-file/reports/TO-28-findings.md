# TO-28 findings: reading a word while it is written

Program PATH, phase FLOW (A-3) | Seat ENGINEERING with the INTEL lane (opus) | Class SPIKE | 2026-12-10
Worktree `/home/claude/wt/TO-28`, branch `wt/TO-28`, commits `1261a05`, `9c8798b`, `f64a6ea` (fix round 1) and `58f71f7` (fix round 2) on `6dfe6df`. Not pushed. Fix round 1 (IV&V round 1, `verification/TO-28-ivv.md`) changed Q3 and Q4, the confidence-rule and next-word-set wording in Q2, and the sources. Fix round 2 (IV&V round 2, `verification/TO-28-ivv-r2.md`, ruling R-75) replaced the next-word rule and changed Q3 and Q4 again; the list of every interface change, per round, is at the end of Q4. Measured against the committed `dist/index.html` (SHA-256 913eefb8..., the build of `6dfe6df`).

## Bottom line

1. **Platform recognition: no.** Edge on Windows 11 gives a page no handwriting recognizer it can use, and nothing for Arabic. The WICG API is on by default only on ChromeOS (English only) and is meant for HTTPS pages; Edge's pen-to-text in text fields is Windows Ink, has no Arabic, and gives the page no strokes or candidates. Build nothing on either.
2. **Closed-vocabulary recognition works on synthetic ink, but the full lesson is too slow, so the kill criterion fires on time.** Against its own lesson the existing scorer ranks the written word first for 100% of light and medium inks (144 each) and 80.6% of heavy. Scoring one word against its whole lesson takes a median of 1,505 ms on this host (kill line: 250 ms). **As the order requires: the recognizer may only name a written word above a high margin, and it never accepts an answer.** Acceptance stays with the per-target scorer, as the Charter already says (A3.6).
3. **What TO-31 should build:** lesson scope only; a shape prefilter that keeps 3 words (median 110 ms, at most 164 ms here with 3 scorer calls); name a word only when its score is at least 95 and it beats the runner-up by at least 10. At medium, of inks whose word is in scope it names 88.2%, all of them right (127 of 127); of inks whose word is not in scope it wrongly names 2.1% (3 of 144). How right the namings are in the app depends on how many misses are other lesson words (Q2, confidence rule). On real handwriting it will name far less often, because synthetic ink fits the font almost perfectly (median 98). It fails toward saying nothing.
4. **The per-target scorer is lenient between words.** Ink of one lesson word passes (60 or more) as another lesson word in 3.2% of pairs at medium; 56.3% of inks pass at least one other word in their lesson; the prefilter's 12 nearest course look-alikes pass 24.6% of the time. In the course's own next-word target sets, 15.6% of alternative pairs pass each other (mostly article and prefix pairs such as الفطور and فطور). The right word scored higher in every pair at medium; at light الفطور and فطور tied at 97, and at heavy the other target scored higher in 2 of 128 pairs (أفهم and نعم, 59 against 86; كتب and في, 82 against 86) and tied in 1 (القهوة and قهوة, 91 each).
5. **Word boundary (revised in fix rounds 1 and 2, ruling R-75):** pause `P` = 700, 1200 (default), 2000 ms, plus a grace of 0.75P while the ink has fewer marks or parts than the most demanding target. At the pen up of a stroke that is not a mark and starts more than 0.25F to the left of the unchecked ink, the stroke joins the word only if it raises the best shape score over the live targets by 8 points or more; otherwise the word is finished at once, pass or miss, and the stroke starts the next word. Never judge ink under 0.6 of the narrowest possible word or with no stroke of 0.25F; pen hover holds the timer. On synthetic ink at medium a whole word followed at once by the next word splits 100% of the time, compact hands and shorter alternatives included (F-8 fixed). Residuals: a word with its last part written 0.3F or more apart is cut before it 17% to 43% of the time at medium and heavy (more at wider gaps), and a wrong word followed at once by the next word takes that word's first stroke into its check 9% to 13% of the time at medium (12% to 16% at heavy); the pause path cuts a word missing a part that counts whole after `P`. Prototyped, 35 unit tests green.
6. **Interfaces** for `src/writing/boundary.ts` (TO-30) and `src/writing/recognize.ts` (TO-31) are pinned in full in Q4; both are pure, and the prototypes implement them. Fix round 1 changed both and fix round 2 changed the boundary again (an injected score function instead of the pass test); every change is listed at the end of Q4. Charter AF-1 and AF-3, R-73 N-1, and MER-02-flow 2.3, 2.6, 5.2 and section 14's settle and next-word-miss tests stand as written.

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

**Sources (A official, B reputable secondary, C forum).** All read 2026-12-10.

| Grade | Source | What it says |
|---|---|---|
| A | Chromium source, `runtime_enabled_features.json5` (main), https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/platform/runtime_enabled_features.json5 | `HandwritingRecognition` status: ChromeOS `stable`, default `experimental`. |
| A | blink-dev, "Intent to Ship: Handwriting Recognition API" (ship at M99), https://groups.google.com/a/chromium.org/g/blink-dev/c/s3n3bGl6i1M | "This intent is for shipping on Chrome OS." "We'll send separate I2S and security/privacy reviews for shipping on other platforms." Names Windows Ink only as an example backend. No later intent for Windows was found. |
| A | developer.chrome.com, "Recognize your users' handwriting" (the copy read said last updated 2024-10-30), https://developer.chrome.com/docs/web-platform/handwriting-recognition | Available from Chromium 99; "only available for websites delivered via HTTPS, and may only be called from the top-level browsing context"; the ChromeOS implementation recognizes one language at a time and "only supports English (`en`)" plus a gesture model. |
| A | WICG, Handwriting Recognition API, Draft Community Group Report, https://wicg.github.io/handwriting-recognition | Methods are `[SecureContext]`; which recognizers and languages exist is "at the discretion of the user agent"; a query that cannot be met resolves to `null`. |
| A | Microsoft Edge blog, "Improving text editing on the web" (2024-04-23), https://blogs.windows.com/msedgedev/2024/04/23/improving-text-editing-on-the-web/ | Windows Ink lets you "write with a digital pen directly into an input field on Windows touch devices": textarea, input, contenteditable, address bar; switch at `edge://settings/content/HandwritingToText`. No language list, no page API. |
| A | Microsoft, Windows tips, "Windows handwriting", https://www.microsoft.com/en-us/windows/tips/creativity/windows-handwriting | "use your digital pen to write into any text field you can type into"; languages: English (US, UK, Australia, Canada, India), Spanish (Spain, Mexico), Japanese, Korean, French (France, Canada), German, Portuguese (Brazil), Italian, Chinese Simplified. "Language restrictions apply." No Arabic. |
| A | Windows Insider blog, "Releasing Windows 11 Builds 22621.3078 and 22631.3078 to the Release Preview Channel" (2024-01-11), https://blogs.windows.com/windows-insider/?p=176813 | Inking in "some edit boxes" expanded to the same language list. No Arabic. |
| A | Microsoft support, "Explore the Ink to Text Pen" (Office), https://support.microsoft.com/office/explore-the-ink-to-text-pen-b1fcd978-e1a4-4111-86ed-21ff654c7555 | Converts "as you write" in Word, Excel, PowerPoint, OneNote; languages English, Spanish, Japanese, French, German, Portuguese (Brazil), Italian, Simplified Chinese, Korean; "Language is determined based upon the Windows input language." No Arabic. No timing given. |
| A | MSEdgeExplainers, Handwriting `touch-action` keyword explainer, https://microsoftedge.github.io/MSEdgeExplainers/Handwriting/HandwritingIntentCSSValue.html | The operating system recognizes and inserts the text; pages can only allow or disallow handwriting per element. |
| A | Microsoft Edge origin trials, "HTML+IDL handwriting attribute" (Edge only), https://developer.microsoft.com/microsoft-edge/origin-trials/trials/36b56357-0271-4e89-a091-3be27184808a | Per-document and per-element allow or disallow; trial expired 2025-06-14. |
| B | Windows Report, "Windows 11 expands language support for Ink Anywhere" (2023-09-25), https://windowsreport.com/windows-11-expands-language-support-for-ink-anywhere/ | Same expansion list; Arabic not listed. |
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

What this means for acceptance: when a sentence position has two targets, the passing target with the higher score wins. At medium the right one scored higher in every pair; at heavy the other target scored higher in 2 of 128 pairs, and the learner's line then follows the other answer; a third heavy pair tied (القهوة and قهوة, 91 each). At light الفطور and فطور tied at 97; the harness breaks ties on shape agreement (فطور won, the 1 in the table; the heavy column's 3 counts the tie too), but the app keeps the first target in its list on a tie (`WritingExercise.tsx` `check()` replaces the best only on a higher score), so what the app picks there depends on the order of the accepted answers. When there is one target, a different lesson word written in its place passes about 3% of the time, and a close look-alike about a quarter of the time. That is the scorer leniency the Charter lists (section 9); TO-29 should keep next-word variants to natural forms, as A3.6 says, and TO-30 should keep "highest passing score wins".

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

**Confidence rule** (medium). Two numbers matter and are reported apart: how often a naming is right when the written word is in scope (in-scope precision), and how often a word is named at all when the written word is not in scope (out-of-scope false naming: the same inks with their word removed from the scope, which is what a misspelled or half-remembered target looks like to the recognizer, since the missed targets are excluded).

The search (score floor 60 to 99, margin 0 to 40, steps of 1, the most coverage at 95% or better in both lesson pools, counting in-scope and out-of-scope inks one to one) found: score 95 or more and a margin of 2 or more. Coverage 96.5% (whole lesson) and 94.4% (shortlist 3). With a lower floor, the margin must reach 36 to hold 95% (coverage 42.4%): a wrong word that is the only good fit can win by a lot, so the floor, not the margin, protects against words not in scope. The wrong namings at 95 and 10 have margins of 13 to 38 (القاهرة named القادمة, العربية named الهوية, البحر named الجو, ص named س). The floor sits at the right word's synthetic 5th percentile.

**Recommended rule: score at least 95 and margin at least 10**, because the kill criterion fired and asks for a high margin (all pools and levels in `results.md`):

| Level | Pool | Named | Right | Coverage | Out of scope, wrongly named | Right, in and out of scope together |
|---|---|---|---|---|---|---|
| light | lesson, shortlist 3 | 123 | 122 | 85.4% | 5 of 144 | 95.3% |
| medium | lesson, whole | 110 | 110 | 76.4% | 4 of 144 | 96.5% |
| medium | lesson, shortlist 3 | 127 | 127 | 88.2% | 3 of 144 (2.1%) | 97.7% |
| heavy | lesson, shortlist 3 | 29 | 29 | 20.1% | 0 of 144 | 100% |

(The shortlist covers more than the whole lesson because the runner-up comes from 3 words, not 40: fewer near rivals.) The course pool with the search's rule names 6.9% of out-of-scope inks wrongly at medium (92.1% overall), another reason to stay in the lesson.

The "right, in and out together" column weighs in-scope and out-of-scope inks one to one, which the app will not do. The recognizer runs only on a miss, with the missed targets excluded. If `q` is the share of misses where the learner wrote another lesson word, `c` the coverage (0.882), `p` the in-scope precision (1.0) and `f` the out-of-scope false naming (0.021), the share of namings that are right is `q c p / (q c + (1 - q) f)`: 82% if 1 miss in 10 is another lesson word, and 95% only if 31% or more are. Most misses will more likely be a target written badly, which is the out-of-scope case, so the in-app precision is probably below the column's figure.

In-sample: the search and these precisions use the same 144 inks. Split by shard (`results.md`, split-half check), the search on one half picks score 92 and margin 2, which gives 89.9% one-to-one precision on the other half's whole lesson; the fixed 95 and 10 gives 94.8% to 98.4% across halves and pools. Recalibrating on Cal's ink needs a held-out set and, above all, out-of-scope inks: at least 150 badly written or half-written targets, so that zero wrong namings bounds the false-naming rate at 2% (95% confidence, rule of three), plus about 50 in-scope inks of other lesson words; search on half, check on the other half.

What synthetic ink does to this: the right word's score here (median 98) is far above what a hand will reach against the font. On real ink a floor of 95 will rarely be met, so coverage will drop well below these numbers and the recognizer will mostly say nothing; it fails safe. The floor and margin are policy constants so the cold run can lower them on Cal's ink, by re-running this rule search on his ink with the out-of-scope sample and held-out half described above.

## Q3. Word boundary

Revised twice. Fix round 1 (IV&V round 1, F-1 and F-2) stopped four ways of cutting a slow writer's word early. Its split gate ("the ink before passes and counts whole") then marked correct words wrong when the next word followed at once (IV&V round 2, F-8), so ruling R-75 replaced it in fix round 2 with a score comparison, measured below. Every IV&V case and probe is a unit test.

**Prototype.** `tests/spike/proto/boundary.ts`, `wordBoundary(strokes, now, line, policy, expect?, hover?)`, pure, with `expectationFor` and `inkCounts`. Unit tests: `tests/spike/proto/boundary.test.ts`, 35 tests, green (`npx vitest run -c tests/spike/vitest.spike.config.ts`). The caller calls it at every pen down, every pen up, at the time it last asked for (`until`), and on pen hover samples; it answers `empty`, `writing`, `wait` (with the reason and when to call again, or no timer), or `finish` with how many of the unchecked strokes form the word. When `count` is less than all of them, the rest are the start of the next word.

**Rules.**
1. Next word (R-75). At the pen up of a stroke S that is not a mark, starts more than 0.25F beyond the leading edge of the unchecked ink A before it (to its left in Arabic) and inside the line's band, after A is big enough to be a word (rule 4): the caller's `score` gives the best shape score of A and of A+S over every live target. If A+S beats A by 8 points or more, S belongs to the word (the next part of a word written with a wide gap). Otherwise A is finished at once, pass or miss, and S starts the next word.
2. Pause. With the pen up, the word ends `P` after the last pen up; any pen down cancels and the timer restarts at the next pen up. While the ink has fewer marks or parts than the most demanding target, the wait is `P` plus a grace of `0.75P`. A pen hovering within `0.5F` of the ink holds the timer while it stays, up to one extra `P`. Marks and parts only lengthen the wait; they never decide a split, and the pause never splits.
3. Marks and parts. A mark is a stroke under 0.3F (a dot, a hamza); a flat one (a dash, a madda: wider than twice its height and over 0.08F) stands for two dots, on the ink and, since fix round 2, on the model (F-9). The ink's parts are its other strokes grouped along the line, joined within 0.08F. `expectationFor` counts the model the same way: dots plus dot-sized pieces (hamza, madda) are marks, other pieces parts. It takes the size floor from the narrowest target and the marks and parts from the most demanding.
4. Too small to judge. Never judged automatically (no wait line, no timer; Check word still works): ink whose longest stroke is under `0.25F`, or whose width is under 0.6 of the narrowest possible next word printed at `F`.
5. A stroke that starts right of, over, or less than 0.25F left of the unchecked ink belongs to it. That is how a writer goes back for dots and hamza.

`F` is the flow line's font size in pad px (MER-02-flow 2.1: 104 at 1368 px, 56 at 390 px). Every geometric threshold is in `F`.

**The score the rule compares.** The shape score, `100 x F^0.75` with `F = 2PR / (P + R)` from the scorer's precision and recall, not the scorer's own score. At S's pen up the last part's dots are not written yet, so the scorer caps A and A+S alike at the pass score minus one and cannot see the part arrive: with its own score, a cut word joins its last part only 34% to 58% of the time (`results.md`, rows of kind "score").

**Measurement (R-75).** `tests/spike/split.spike.ts`, synthetic ink, 144 sampled words per level plus the course's 95 next-word set members. Each case puts the next stroke S at 0.3F, 0.6F and 1.0F to the left of A and scores A and A+S with the app's scorer (`results.md`, "Q3 fix round 2"):
- (1) a whole word, then the next word's first stroke: should split. Also the 12 (medium) and 58 (heavy) words the boundary counts short of their own marks or parts (a compact hand), and the next-word sets, 45 members of which are a shorter alternative.
- (2) a word cut before its last part, then that part's longest body stroke: should join.
- (3) another word of the lesson written in place of this one, then the next word's first stroke: should split.

Shape score, medium (heavy in brackets):

| Gap | Margin | (1) whole word splits | counted short | sets | shorter alternative | (2) cut word joins | (3) wrong word splits |
|---|---|---|---|---|---|---|---|
| 0.3F | 3 | 100% (97.9%) | 100% (100%) | 100% (97.9%) | 100% (100%) | 100% (96.0%) | 65.3% (59.0%) |
| 0.3F | 8 | 100% (99.3%) | 100% (100%) | 100% (100%) | 100% (100%) | 83.2% (81.2%) | 86.8% (84.0%) |
| 0.3F | 10 | 100% (99.3%) | 100% (100%) | 100% (100%) | 100% (100%) | 81.2% (75.2%) | 91.0% (89.6%) |
| 0.6F | 3 | 100% (99.3%) | 100% (100%) | 100% (98.9%) | 100% (100%) | 84.2% (83.2%) | 66.7% (63.2%) |
| 0.6F | 8 | 100% (99.3%) | 100% (100%) | 100% (100%) | 100% (100%) | 70.3% (72.3%) | 87.5% (85.4%) |
| 1.0F | 3 | 100% (99.3%) | 100% (100%) | 100% (100%) | 100% (100%) | 68.3% (71.3%) | 70.1% (65.3%) |
| 1.0F | 8 | 100% (99.3%) | 100% (100%) | 100% (100%) | 100% (100%) | 57.4% (60.4%) | 91.0% (88.2%) |

Probe M (ما written right, with {ما, نعم} possible, then the next word): A+S scores 13.9, 18.3 and 26.3 points below A at medium, so it splits at once at every gap and margin.

**The margin and the gap.** A whole word followed by the next word splits at any margin of 3 or more, compact hands and shorter alternatives included: F-8 is gone. The margin trades the other two cases. At 3, the PM's start, a third of wrong words take the next word's first stroke into their check (65.3% split at 0.3F). At 8 the two errors are about even at 0.3F (17% and 13%); higher margins cut more words that were written with a wide gap. Chosen: **margin 8, gap 0.25F** (so a next word started at the flow line's print gap, 0.3F, is weighed). A smaller gap helps the join, because a last part placed nearer its word fits it better.

**Residuals, stated plainly** (synthetic ink, medium, at margin 8):
- A word whose last part is written 0.3F or more to the left of the rest is cut before that part 16.8% of the time at 0.3F, 29.7% at 0.6F and 42.6% at 1.0F (heavy: 18.8%, 27.7%, 39.6%). The cut ink is checked at once (it usually misses, or passes by the scorer's leniency, 21% of the time) and the last part becomes the start of the next word. How often Cal leaves that much space inside a word is the cold run's question; print never does (widest part gap 0.147 em).
- A wrong word followed at once by the next word takes the next word's first stroke into its check 13.2% of the time at 0.3F (16.0% at heavy). The miss then covers that stroke too, and the next word must start again.
- A whole word followed at once by the next word: split 100% at medium, 99.3% at heavy (1 of 144).
- The pause path: ink missing a part or a mark but counting whole gets only `P`. Probe B3 (سلا letter by letter with joins of 0.09 em, just over the 0.08F join, then a 1.5 s look before م) is cut on Normal and kept on Long. In the round 1 data, 10 of 101 words cut before their last part counted whole at medium. The part join is the dial: larger joins more true parts (slower checks), smaller lets loose joins count as parts (earlier cuts).

**What each part of the design costs.**

| Choice | Failure it stops | Cost |
|---|---|---|
| R-75 split on the score comparison | A correct word that counts short, or a shorter alternative, merged with the next word and marked wrong (F-8) | The two residuals above: a wide gap inside a word can cut it; a wrong word can take the next word's first stroke. |
| Shape score, not the scorer's capped score | A last part whose dots come later being invisible to the comparison | A wrong word followed by the next word is weighed on shape only and joins a little more often than with the capped score (13.2% against 4.9% at 0.3F, margin 8). |
| Parts from the ink's geometry, joined within 0.08F (F-1 a) | A part written letter by letter counted as several parts, dropping the grace | A compact hand counts short and waits `P + 0.75P` (0.9 s more on Normal); 12 of 144 sampled words at medium, 58 at heavy. It no longer blocks a split. |
| Marks and parts from the most demanding target (F-1 b) | A short or dotless alternative turning off the grace | The shorter alternative waits `P + 0.75P` at the pause. Marks differ in 50 and parts in 45 of the course's 64 next-word sets (61 differ in one or the other), counted with `expectationFor`. It no longer blocks a split: a shorter alternative followed at once by the next word splits 100% of the time. |
| Hamza and madda as marks on both sides, flat marks as two (F-1 d, F-9) | A written hamza or a flat madda using up the dot grace (Probe H2) | A madda written as a hook counts one mark of two, so the word waits the grace. |
| No next word from a mark (F-2 f) | A stray tap or a far dot ending a word | The stray mark joins the word and is checked with it; it may fail the dot check. |

**Values and reasons.**

| Parameter | Value | Reason |
|---|---|---|
| `P` Short | 700 ms | For a fluent writer: over four times adult inter-letter intervals (90 to 155 ms, Kandel et al. 2008, via Pascual et al. 2023) and above the 451 ms middle pause cluster Chenu et al. (2014) found in one writer's text. |
| `P` Normal (default) | 1200 ms | A learner copying a new script pauses between letters far longer than a fluent adult; Prunty et al. (2014, via Pascual et al.) put between-letter pauses at 250 ms to 2 s in children. 1.2 s is well above Chenu's median pause (147 ms) and middle cluster, and under the 1.6 s cluster that likely holds word-level planning. An early check costs a try (R-69), a late one a second, so the default leans long. |
| `P` Long | 2000 ms | The top of the 250 ms to 2 s between-letter band: for a slow writer who stops to look at the model. |
| Grace | `0.75P` while the ink has fewer marks or parts than the most demanding target | Dots and hamza are written after the body: "Typically, delayed strokes are written immediately after completing the word-part body" (Biadsy, El-Sana and Habash 2006); writers "use some delayed strokes by moving backward to add some diacritics" (Abdelaziz, Abdou and Al-Barhamtoshy 2014). Half the course's multi-part words are 60% written before their last part (median share 0.60), so size alone cannot protect a look before the last part. The grace is finite: a look longer than `1.75P` still ends the word (the Long setting is for that writer). |
| Hover hold | within `0.5F` of the ink, up to `+P`; a sample older than 150 ms does not count | A Surface Pen in range sends pointer moves with no button (MER-02-flow section 13 item 5). A pen held over the word is about to add something. Capped so a resting hand cannot hold the check forever. |
| Gap | `0.25F` | Above the font's widest part gap (0.147 em; p99 0.136 em, on all 1,183 course words) and under the flow line's print word gap (0.3F, MER-02-flow 2.4), so a next word started at print spacing is weighed at once. Safe this low only because the score comparison decides; it was measured from 0.3F. |
| Join margin | 8 shape points | From the table above: at 0.3F the cut-word and wrong-word errors are about even (16.8% and 13.2% at medium); whole words split 100% at any margin from 3. |
| Part join | `0.08F` | Just under the font's median part gap (0.086 em). It only affects the grace now. |
| Band | start y within `[ascender - 0.5F, descender + 0.5F]` | Limits the next-word rule to the writing line on a pad taller than the line. On MER-02-flow's pad it covers y 0 to 244 of 250 px (F 104) and 0 to 131 of 136 (F 56), the whole pad but the bottom strip, so it does nothing there. Stray taps are excluded because a mark never starts a next word. |
| Smallest judgeable ink | longest stroke `>= 0.25F`, and width `>= 0.6 x` the narrowest possible next word printed at `F` | A dot is about 0.1 em and a hamza about 0.2 em, so no mark alone passes 0.25F. Course words are 0.92 em wide at p5 and 1.90 em at the median; a whole word written 25% narrow is still above 0.6 of print. |
| Mark | box `< 0.3F` and path `< 0.6F`; a flat one (wider than twice its height and over 0.08F) is two dots | Naskh dots, hamza and madda fall under it; letter bodies do not. The madda measures 0.29 x 0.08 em (IV&V), just under 0.3F, and flat: two marks on both sides. |

**Tested sequences** (`F` = 200 px, right to left; times in ms):

| Sequence | Result |
|---|---|
| Body then dots: بيت body, then five dots 0.6 to 1.5 s later | One finish, `P` after the last dot (count 6); a learner who looks 1.8 s before the first dot still gets all six (grace). Without the expectation the same learner is cut after the body, so TO-30 must always pass it. |
| Word in parts at non-joining letters: د, ا, ر with pen lifts | One finish after the pause, count 3; with the gap before ر at 0.08F it counts a part short and finishes 0.9 s later. The first part alone is never judged, even after 60 s on Short. |
| Slow writer | كتاب with 1 s looks: open until every stroke is in, even on Short. سلام with a 1.5 s look before م: kept whole on Normal (0.9 s late, since م counts with سلا); a 2.3 s look ends it after سلا on Normal and not on Long. |
| Fast writer | كتاب with strokes 20 to 80 ms apart finishes `P` after the last stroke; the next word started 0.7F left finishes it at that stroke's pen up, written compactly or not. |
| Next word started at once | Decided at the new stroke's pen up (`writing` while it is down); a word still missing its dots is finished all the same and checked (it misses). A stroke 2.5F above the line, or 0.2F left, does not split. A stroke past the gap that raises the score by 8 joins; by 7, splits. |
| IV&V F-1 a, b, d | سلا letter by letter, a 1.5 s look, then م: kept. أفهم with نعم possible, the ف dot after 1.5 s: kept. With ما possible, نعم still waits for its dot. |
| IV&V F-1 c | م started 0.6F left of سلا with no pause: kept when it raises the score by 8 or more; cut when it raises it by less (the residual, measured above). |
| IV&V F-2 e and f | Two words 0.39F apart: split at once, the first right or wrong. A dot-sized stroke 0.6F left does not end a word. |
| IV&V round 2 probes | M: ما then the next word 0.6F left, with {ما, نعم}: split at once. H2: آسف with the alif apart from سف and a flat madda, a 1.5 s look before the ف dot: kept (and with a hooked madda). B3: سلا with 0.09 em joins counts whole and is cut on Normal before م (the stated residual), kept on Long. |
| Guards | Never finishes while the pen is down on the current word; a lone dot is never judged; asks to be called back at the right time; hover holds and releases; no `score` means no next-word rule; left to right works. |

**Still open, for the cold run** (Cal's own ink on the Surface): how often he leaves 0.25F or more inside a word and how often he goes straight on after a wrong word (the two residuals), how close he writes parts (the part join), how long he looks before dots and last parts (the grace), and whether shape scores on his ink separate the cases as they do on synthetic ink (the margin).

**OneNote.** Microsoft documents Ink to Text as converting "as you write" and gives no pause, gap or size value; Windows Ink in text fields gives none either. There is no published number to copy.

**Q3 sources** (all read 2026-12-10): Biadsy, El-Sana and Habash (2006), "Online Arabic Handwriting Recognition Using Hidden Markov Models", https://www.cs.columbia.edu/nlp/papers/2006/biadsy_al_06.pdf (A); Abdelaziz, Abdou and Al-Barhamtoshy (2014, arXiv 1410.4688, version 3 read), "Large Vocabulary Arabic Online Handwriting Recognition System", https://arxiv.org/abs/1410.4688 (B, preprint); Chenu, Pellegrino, Jisa and Fayol (2014), "Interword and intraword pause threshold in writing", Frontiers in Psychology 5:182, https://pmc.ncbi.nlm.nih.gov/articles/PMC3971171 (A); Pascual, Soler and Salas (2023), "In a split second: Handwriting pauses in typical and struggling writers", Frontiers in Psychology 13:1052264, https://pmc.ncbi.nlm.nih.gov/articles/PMC9853007 (A; source of the Prunty et al. 2014 and Kandel et al. 2008 figures, which were not read directly); AlKhateeb, Jiang, Ren and Ipson (2009), "Component-based segmentation of words from handwritten Arabic text", https://strathprints.strath.ac.uk/id/eprint/29271 (A, abstract only); Microsoft support, "Explore the Ink to Text Pen", URL in the Q1 table (A). Font and split measurements: this harness.

**Answers to MER-02-flow section 13.** (1) `P`: 700, 1200, 2000 ms. (2) Next word: a stroke that is not a mark, started more than 0.25F left of the unchecked ink within the band, is weighed at its pen up by the R-75 comparison (join if it raises the best shape score by 8 or more; otherwise the word is finished, pass or miss). (3) Smallest ink: longest stroke 0.25F and 0.6 of the narrowest next target's print width at `F`. (4) The timer restarts at every pen up; a grace of 0.75P while the ink has fewer marks or parts than the most demanding target. (5) Hover within 0.5F of the ink holds the timer, up to one extra `P`. (6) Yes, a stroke started right of or over the unchecked ink belongs to it. (7) No automatic check for single words yet: the pause is the only trigger there, and a learner who stops mid-word longer than `P + 0.75P` loses a try; keep Check for single words and letters until real pause data exists. (8) `FLOW_ROOM` cannot be tuned from synthetic ink; leave 1.3. (9) `FLOW_SETTLE` 600 ms stands, as the spec has it: a miss found when the next word's first stroke ends is now possible again (R-75 finishes the word pass or miss), the learner's next stroke lands 100 to 400 ms after that pen up, and the settle time keeps it from spending the retry.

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

/** One possible target as the pad's model draws it at the line's size (fix round 1). */
export interface TargetShape {
  /** print width at F, ems: textWidth(t, script, F) / F */
  widthEm: number;
  /** getRefInfo(t, slotLayout(...), script).dotCount */
  dotCount: number;
  /** getRefInfo(t, slotLayout(...), script).main.map((c) => c.box), px */
  mains: readonly Box[];
  /** that layout's font size, px (F) */
  fontSize: number;
}

/** What the next word can be: build it with expectationFor from the live targets (WritingExercise `targets`). */
export interface WordExpectation {
  /** narrowest target printed at F, ems: the size floor */
  minWidthEm: number;
  /** most dot marks any target has: its dots plus its dot-sized pieces (hamza; a flat one such as a madda counts two) */
  marks: number;
  /** most body parts any target has, marks not counted */
  parts: number;
  /**
   * The best shape score of the ink made of the first `count` unchecked strokes over every live
   * target (R-75): for each target, scoreWriting at its slot layout, then 100 x F^0.75 with
   * F = 2PR / (P + R) from the result's precision and recall (not its score, which the dot check caps
   * while a part's dots are still to come); the best over the targets. Asked at the pen up of a stroke
   * started past the gap, for the strokes before it and with it: two counts. Cache it per stroke
   * count; drop the cache when strokes change. Without it there is no next-word rule.
   */
  score?: (count: number) => number;
}

/** The pen's last hover sample over the pad (pointermove, pointerType 'pen', no button). */
export interface Hover {
  x: number;
  y: number;
  t: number;
}

export interface BoundaryPolicy {
  pauseMs: number; // P
  dotGraceMs: number; // 0.75 P, while the ink has fewer marks or parts than the most demanding target
  gapEm: number; // 0.25: a stroke started past this is weighed as the next word's start
  joinMargin: number; // 8: it joins the word only if it raises the best shape score by this much
  partJoinEm: number; // 0.08: ink strokes this close along the line are one part
  minWidthShare: number; // 0.6
  minBodyEm: number; // 0.25
  bandEm: number; // 0.5
  dotEm: number; // 0.3
  hoverEm: number; // 0.5
  holdMaxMs: number; // P
}

export type PauseSetting = 'short' | 'normal' | 'long';
export const PAUSE_MS: Record<PauseSetting, number> = { short: 700, normal: 1200, long: 2000 };
export const GAP_EM = 0.25;
export const JOIN_MARGIN = 8;
export function boundaryPolicy(pause?: PauseSetting): BoundaryPolicy;

export type Boundary =
  | { kind: 'empty' }
  | { kind: 'writing' }
  /** pen up, not finished; call again at `until` (null: no timer, only more ink or Check word) */
  | { kind: 'wait'; reason: 'pause' | 'dots' | 'parts' | 'small'; until: number | null }
  /** the first `count` unchecked strokes are a finished word; any after them start the next word */
  | { kind: 'finish'; reason: 'pause' | 'next-word'; count: number };

/** Size floor from the narrowest target; marks and parts from the most demanding; hamza a mark, as on the ink. */
export function expectationFor(targets: readonly TargetShape[], policy: BoundaryPolicy, score?: (count: number) => number): WordExpectation;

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
/** Marks (a dash counts two) and parts (body strokes grouped along the line) of the ink. */
export function inkCounts(strokes: readonly PenStroke[], line: PadLine, policy: BoundaryPolicy): { marks: number; parts: number };
```

Data each needs: the unchecked strokes as `PenStroke` (InkPad's `onStrokeStart({x, y, t})` and `onStrokeEnd(stroke)` from MER-02-flow FL2, plus a hover callback); the `FlowLine`; the settings pause; a `TargetShape` per live target; and the score function. At the pen up of a stroke started past the gap it costs two scorings of each live target (the ink before the stroke and with it), about 40 ms a call on this host; the one without the stroke is usually cached from the previous pen up. Reuse the cached scorer results as the check when the boundary finishes those strokes. Returns: what to do now and when to ask again. The wait line (MER-02-flow section 4) shows only when the answer is `wait` with reason `pause`, `dots` or `parts`, and runs to that answer's `until`: from `0.4` of the whole wait to its end, so with the grace it fills over `P + 0.75P`, not `P`.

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
export const RECOGNIZE: RecognizePolicy; // values: "Recommended values for TO-31" below; in the prototype too

export interface RecognizeDeps {
  /** cached WordModel for a word (canvas work lives in wordModel.ts, below) */
  model(text: string): WordModel;
  /** scoreWriting for one candidate: the item's mode and pass score, the word's slot layout */
  score(strokes: readonly Stroke[], text: string): Scored | null;
  /** resolves on the next macrotask: () => new Promise((r) => setTimeout(r, 0)); awaited before every scorer call */
  yieldNow(): Promise<void>;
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

export const DEFAULT_SHORTLIST: ShortlistPolicy; // { size: 3, aspectWeight: 0.12, dotWeight: 0.06 }
/** Resample paths to about 96 points in their joint box (used by wordModel.ts and inkShape). */
export function normaliseOutline(paths: [number, number][][], n?: number): { outline: Float32Array; aspect: number } | null;
export function inkShape(strokes: readonly Stroke[]): InkShape | null;
export function rankScope(ink: InkShape, words: readonly WordModel[], policy?: ShortlistPolicy): { text: string; cost: number }[];
export function nameWord(scored: readonly Scored[], policy: NamePolicy): Naming;
/**
 * exclude: the targets the ink just missed; they are never named. One scorer call per macrotask
 * (deps.yieldNow() before each); when signal.aborted is true (the pen went down) the run stops before
 * its next call and resolves to null. Pure apart from what deps does (fix round 1, IV&V F-6).
 */
export function recognize(
  strokes: readonly Stroke[],
  scope: VocabScope,
  exclude: readonly string[],
  deps: RecognizeDeps,
  policy?: RecognizePolicy, // default RECOGNIZE
  signal?: { readonly aborted: boolean }, // an AbortSignal fits
): Promise<Recognition | null>;

/** Pure over the course data: the lessons that teach the item's target words, their modules, the course. */
export function scopeFor(targets: readonly string[], modules: readonly CourseModule[]): VocabScope;
```

And the one canvas file, `src/writing/wordModel.ts` (TO-31): `buildWordModel(text: string, layout: LineLayout, script: ScriptConfig): WordModel`, the body skeleton taken the way `debug.ts` `skeletonStrokes` does it (render, `thin`, `components`, drop the model's dots), normalised with `normaliseOutline` (now among the pinned exports); and `wordModels(texts, layout, script)` with a cache keyed by script and text. Building one model took a median of 27.6 ms on this host (`results.md`), so a lesson's 40 or so words cost about 1.1 s: build them in idle time when the item opens (`requestIdleCallback`, one word per slice), not on the miss.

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

How TO-31 should run it: only on a miss (AF-9), never on a pass, and never to set or accept a word. Build the lesson's word models in idle time when the item opens (about 27 ms a word here). After the miss is shown at pen up (MER-02-flow 2.6), call `recognize` with `yieldNow` and an `AbortController` signal that the pad aborts on pen down: one scorer call per macrotask, so the pen is never blocked for more than one call; add "You wrote X" to the slip only when the result is not null and `word` is not null. AF-9's unit test can use this harness's synthetic ink: ink of a lesson word names that word; ink of a word removed from the scope names nothing.

### Fix round 1: every interface change (items 1, 5 and 6 for TO-30 were changed again in fix round 2, below)

For TO-30 (`boundary.ts`), against the version TO-30 lifted (head `9c8798b`):
1. `WordExpectation`: `minDots` replaced by `marks` (the most any target has, hamza included); `minParts` replaced by `parts` (the most any target has, required); new optional `passes(count)`. The meaning changed from fewest to most, so the names changed too.
2. New `TargetShape` and `expectationFor(targets, policy, passes?)`: build the expectation with it instead of computing counts in `WritingExercise.tsx`. It sorts the model's pieces into marks and parts with the same 0.3F rule the ink uses.
3. New `inkCounts(strokes, line, policy)`: marks and parts of the ink (parts are grouped strokes, not strokes).
4. `BoundaryPolicy`: new `splitGapEm` (0.25) and `partJoinEm` (0.08); `gapEm` stays 0.5. New export `SPLIT_GAP_EM`.
5. `wordBoundary` keeps its signature. Behaviour: a next-word finish now comes at the far stroke's pen up (not its pen down), only when `passes` is given, the stroke is not a mark, and the ink before passes and is not short; without `passes` there is no next-word rule. A `pause` finish may now have `count` below all strokes (a split at the pause): the strokes after `count` stay as the start of the next word. The grace now follows the most demanding target and is not skipped for ink that passes.
6. MER-02-flow 5.2 (a miss found on the next word's pen down) is no longer reached from the boundary; see Q3 answer (9).

For TO-31 (`recognize.ts`), against `9c8798b`:
1. `recognize` is now `async`, takes an optional `signal`, resolves to `Recognition | null`, and awaits `deps.yieldNow()` before every scorer call; `policy` defaults to `RECOGNIZE`.
2. `RecognizeDeps` gains `yieldNow()`.
3. `normaliseOutline` and `DEFAULT_SHORTLIST` are pinned exports; `DEFAULT_SHORTLIST.size` is 3 (was 8), equal to `RECOGNIZE`; `RECOGNIZE` is in the prototype.

### Fix round 2: every interface change

For TO-30 (`boundary.ts`), against fix round 1 (`f64a6ea`), under ruling R-75:
1. `WordExpectation.passes(count): boolean` is replaced by `score(count): number`, the best shape score of the first `count` unchecked strokes over every live target (definition in the block above). `expectationFor`'s third argument changes with it.
2. `BoundaryPolicy`: `splitGapEm` is removed and `joinMargin` (8) added; `gapEm` is now 0.25 (was 0.5). `SPLIT_GAP_EM` is removed; `GAP_EM` (0.25) and `JOIN_MARGIN` (8) are exported.
3. `wordBoundary` keeps its signature. At the pen up of a stroke S past the gap (in the band, not a mark, after ink big enough to be a word), it returns `finish` with reason `next-word` and `count` = the strokes before S unless `score(count + 1) - score(count) >= joinMargin`. The word it finishes may pass or miss. The pause never splits any more: a `pause` finish always has every unchecked stroke.
4. `expectationFor` counts a flat dot-sized model piece (wider than twice its height and over 0.08F, such as a madda) as two marks, as `inkCounts` does on the ink.
5. What this restores, against the round 1 rule: Charter AF-1 (a word is checked at once when the pen starts the next word to its left) and AF-3 (a correct word is never marked wrong because the next word followed at once) hold, and R-73 N-1, MER-02-flow 2.3 held strokes, 2.6 item 2, 5.2 and section 14's "Nothing moves under the pen: during a next-word trigger that misses" and "Settle (F-1)" e2e tests stand as written: a next-word finish can be a miss again, shown at S's pen up, with S held. Round 1's item 6 (5.2 not reached) is withdrawn. `FLOW_SETTLE` 600 ms stands (Q3 answer 9).
6. The wait line runs to `until` (block above).

For TO-31 (`recognize.ts`): no change in round 2.

## Reproduce

From `/home/claude/wt/TO-28` (the built `dist/index.html` must exist; it is committed):

```
CHROME_PATH=/usr/bin/google-chrome npx playwright test -c tests/spike/spike.config.ts
```

Writes `test-results/spike/results.md` and `results.json`. The final run took 17.6 minutes on this shared host: word models 1.1 min, the six measurement shards on two workers 4.1 to 6.3 min each (4 to 6 min per level), timing 57 s, the report 7 s. Accuracy numbers are deterministic (seeded ink, the same scorer); timings depend on the host. Unit tests of the prototypes: `npx vitest run -c tests/spike/vitest.spike.config.ts` (45 tests: 35 boundary, 10 recognizer). Fix round 1 added the `prefix` project (words cut before their last part, 8.3 min on two workers here) and the split-half check in the report; fix round 2 added the `split` project (R-75 split or join, 12.5 min on two workers, and the next-word set recount). Both run with the others in the same command. Neither round re-ran the measure steps, whose records are unchanged. The prefilter weight search is opt-in: `SPIKE_TUNE=1 ... --project=tune`.

Files: `tests/spike/spike.config.ts` (projects: platform, prefix, split, models, measure, timing, report), `page.ts` (in-page synthesis, scoring and font measurements through `window.__qalam`), `course-words.ts`, `data.ts`, `analyze.ts` (every number in this memo), `measure.spike.ts`, `timing.spike.ts`, `report.spike.ts`, `platform.spike.ts`, `models.spike.ts`, `prefix.spike.ts`, `split.spike.ts`, `pens.ts`, `tune.spike.ts`; prototypes `proto/boundary.ts`, `proto/recognize.ts` and their tests.

## Limits

- **Synthetic ink.** Every ink is the font's own skeleton, distorted. The right word therefore scores 95 to 100, which no hand will; wrong words score as they would. Accuracy and margins are upper bounds; the naming rule's coverage on real ink will be much lower; the prefilter's recall on real ink is unknown; the boundary thresholds rest on studies of other writers and on the font, not on Cal's pen. The pen e2e tests TO-30 writes will use the same kind of ink, so they cannot settle these either. The cold run should record a few sentences of Cal's ink on the Surface (kept on the device) and re-run the rule search and the pause and gap values on it.
- **Sample.** 144 inks per level (3 per lesson), not every word: the full lesson cross product is 101,408 scorer calls per level. Intervals are given; at 100% the 95% interval is 97 to 100.
- **Module and course scopes** were measured through the prefilter's shortlist plus 6 random words, not in full; the upper bounds assume no unscored word beats the right one (none of the 864 random checks at medium did).
- **Time.** The order asked for runs of about 15 minutes. Each level's measurement took 4 to 6 minutes in the final run (7 to 8 in earlier runs); the whole command took 17.6 minutes (24 and 31 in earlier runs, when two other seats were running browser tests on the same 2 CPUs). Timings are from that shared host; the Surface was not measured.
- **Q1** is answered from documentation and a Chromium check on Linux, not from Edge on the Surface; the one-minute console check above would close that.
- **The prefilter's weights** were chosen on the same inks they are measured on (nine settings); the risk of overfitting is small but not zero.
- **The naming rule** was chosen and measured on the same inks (split-half spread in Q2), and its one-to-one precision is not the in-app precision (base-rate formula in Q2).
- **Word boundary (after fix round 2).** On synthetic ink at medium, margin 8, the R-75 rule leaves two residuals at the next-word decision: a word whose last part is written 0.3F, 0.6F or 1.0F apart from the rest is cut before it 16.8%, 29.7% and 42.6% of the time (heavy 18.8%, 27.7%, 39.6%), and a wrong word followed at once by the next word takes that word's first stroke into its check 13.2%, 12.5% and 9.0% of the time (heavy 16.0%, 14.6%, 11.8%). A whole word followed at once by the next word splits 100% at medium and 99.3% at heavy. The pause path has its own residual (F-9): ink missing a part or a mark that counts whole gets only `P`, not `P + 0.75P`, so a look longer than `P` before the last part cuts the word. Probe B3 (letter-by-letter joins of 0.09 em, just over the 0.08F part join) is cut on Normal before م; in the round 1 data 10 of 101 words cut before their last part counted whole at medium. The part join is the dial (larger: slower checks for more words; smaller: more of these cuts). Words spaced closer than 0.25F merge with the next word and are checked together at the pause. None of these rates is known for a real hand: they need Cal's ink (Q3, still open).
