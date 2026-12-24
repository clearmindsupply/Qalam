VERDICT: PASS WITH FINDINGS | TO-56 | round 1 | confidence: high

Deliverable: wt/TO-56, ecef2f7..b7d97f6 (11 commits), head dist 35f17015. Base ecef2f7, dist 99fe905b. Seat report:
reports/TO-56-report.md. Every figure below was produced by IV&V in this run with IV&V's own ink; raw files are in
verification/TO-56-ivv/, tools in /home/claude/ivv56tools/. Host: 2 cores, no synthetic load (R-132); most sweeps and
slices ran at load 5 to 8 with up to three lanes; every timing result was re-run alone at load 0.02 to 2.3. The host
restarted at 21:59 UTC and every cut run was resumed from disk.

## Criteria

| AC | Result | Evidence |
|----|--------|----------|
| 1 The cause, with traces | MET | scorer.ts: one F = 2PR/(P+R) over the whole word, score 100 x F^0.75, pass 60 needs F 0.506; fitFree scales by the diagonal ratio and searches k 0.88 to 1.12 and shifts up to 0.085. On ecef2f7, IV&V's last-letter-dropped inks pass the scorer 1,423 / 1,417 / 1,418 times of 3,399, median P 0.857, R 0.857, score 89 (sweep/base-*.jsonl). The off-grid blind spot reproduces: whole ماذا ink scored as ماذ gives 100, P 1.00, R 1.00; هذا as هذ 100 (tests/cause-probe.txt). The stated cause is right, and so is "the fit is not the cause on its own". |
| 2 C.1: 0 right words refused | MET | 0 right inks refused on b7d97f6 that ecef2f7 accepts, in every set, size and width (table C.1). The only right inks refused on head are refused identically on ecef2f7 (OBS-1, outside TO-56). |
| 3 C.2 before and after; C.3 no worse | MET | Dropped last letter on the pad (scorer then G1): 1,365 / 1,355 / 1,362 of 3,399 on ecef2f7, 0 / 0 / 0 on head. No ink in any set is accepted on head that ecef2f7 refuses. Drop-first and drop-mid fall at every size (tables C.2, C.3). |
| 4 scorer.spec unchanged and passing; thresholds; new pins fail on BASE | MET | git diff ecef2f7..b7d97f6 -- tests/e2e/scorer.spec.ts is empty; 19 of 19 (specs/head-scorer.txt). scorer.ts loses only one import line; the one new number is ONE_LETTER_MARGIN 0.05, stated and justified in the code comment, commit ba785fd, report and features.md. lastletter.spec against ecef2f7's dist: the 7 pins fail for the right reason (shorter inks score 91, 83, 93, 89, 91; the stopped trace 81; the أصبح pad reports correct), the 2 guards pass (specs/base-lastletter.txt). On head 9 of 9. |
| 5 tsc, eslint, prettier, vitest, build; slices green; dist per commit | MET | All exit 0; vitest 856 of 856; two builds of the clean copy both 35f17015 = committed; fresh builds of 64c6015, a5ed25f, c2afa3c, ba785fd each equal their committed dist (4 of 4; the other 7 commits touch no src). Every slice green or, for each failure, a timing assertion that passes alone on head (and on ecef2f7) at low load (Checks). |
| 6 G: README and CHANGELOG agree on B's residual | MET | README Known limits ends its sentence-line entry with the CHANGELOG's sentence word for word: "A wrong word written much narrower than the word asked for can still take the next word with it into its miss." |
| E R-104 test.fail | MET | recognize.spec:758 still test.fail(true, ...); listed as the expected failure in a passing run, 10 passed (specs/head-recognize.txt). Not fixed by TO-56, as reported. |
| F Docs | MET | CHANGELOG Fixed and Known limits under [Unreleased], docs/features.md Handwriting scoring, README Known limits. Plain, sentence case, no em dash in any added line. Claims match the data, with the small differences noted under C.2. |
| Scope | MET | No course content changed (no accepted answer removed). withoutLastLetter and its joining rule live in the ScriptConfig (arabic.ts, types.ts). Both trailers on 11 of 11 commits. No remote branch contains b7d97f6 or 64c6015. .github and the worktree's program-file untouched in every commit and in the working tree. |

## IV&V's ink (built apart from the seat's tools)

myink.mjs, new code, not derived from tools/ink.mjs (TO-54 IV&V's, which the seat reused). The README hook
window.__qalam.skeletonStrokes is called with the font at 1.3 x the largest font any pad gives that text (at least 480 px;
the 912x1368 pad gives up to 595 px, so the call reaches 774 px). Parts check: each body component of the model
(getRefInfo at the same layout) is tested pixel by pixel for ink within 0.8 stroke widths; every uncovered cluster longer
than a stroke width is drawn as its own binned principal-axis centreline, joined to the nearest skeleton point (spliced
into the stroke as an out-and-back branch when it starts inside one). Final body coverage is at least 0.946 for every
course word; no stray short body stroke remains. Bodies right to left, one stroke per run of touching pieces; dots
(the hook's taps, one per model dot) as short dabs, and hamzas and madda, after the whole body, right to left. Resampled
at 0.02 em, smooth wobble of 1% em, 0.3 px noise, seeded. Pad placement: a seeded offset within the room (up to 0.6 em
across, 0.15 em up or down); trace: size 0.97 to 1.03 and offset up to 0.03 em, in place. Dropped kinds are the shorter
text rendered and inked the same way (drop-last ended; cut-last with a zero-width joiner; drop-first; drop-mid at
floor(n/2)). Contact sheets: ink-sheet-1.jpg, ink-sheet-2.jpg. A first version left a few short repair strokes apart from
the body, which the dot check read as dots on both builds; it was fixed and every sweep re-run from scratch (old files in
scratch/old-ink/).

## C.1: right inks refused (head; ecef2f7 beside it)

| Set | 1368x912 | 390x844 | 912x1368 | Seat |
|---|---|---|---|---|
| Every course word on its pad, 0.7 / 1 / 1.3, scorer then G1 (sweep/head-*) | 0 of 3,498 | 6 of 3,498, all 6 refused the same on ecef2f7 (OBS-1) | 0 of 3,498 | 0 of 3,498 each |
| The same inks, ecef2f7, scorer only (scratch/base-right-check.jsonl) | 0 of 3,498 | (probed: the 6 above) | | |
| Every course word traced in place, 3 seeds (trace/) | 3,498 of 3,498 pass on both | 3,490 of 3,498 on both; the 8 are OBS-1 | 3,498 of 3,498 on both | 1,166 of 1,166 each |
| TO-54's K pads, every accepted text, checked as WritingExercise.check does (kpads/) | 108 of 108 on both | 108 of 108 on both | 108 of 108 on both | 108 each |
| scorer.spec corpus with IV&V ink, 11 cases x 3 seeds (corpus/) | 33 of 33 at 85 or more on both (min 98); the 6 mistake cases x 3 stay under 60 on both | | | 19 of 19 (spec) |
| scorer.spec itself | 19 of 19 | | | 19 of 19 |
| answers.spec replay | 5 of 5 modules on head (no cut). On ecef2f7 with head's test: exactly the two المدارس cuts | | | 5 of 5 |
| The sentence line's D2 set (ak1-c8 to c12, chain, Normal, 3 width offsets; d2/) | pairs 229 of 229, at rest 98 of 98 | pairs 153 of 153, at rest 176 of 177 (بنك at 1.3, same on ecef2f7: OBS-1) | pairs 203 of 203, at rest 124 of 124 | 230/97, 156 of 157/171, 203/124 |

## C.2: last letter dropped, accepted by the pad (ecef2f7 -> head)

| Set | 1368 | 390 | 912 | Seat (before, after) |
|---|---|---|---|---|
| Course words, drop-last, pad (scorer then G1) | 1,365 -> 0 of 3,399 (scorer 1,423) | 1,355 -> 0 (scorer 1,417) | 1,362 -> 0 (scorer 1,418) | scorer 1,399 / 1,382 / 1,394 -> 0; pad 1,339 at 1368 |
| Course words, cut-last (letter before joined) | 918 -> 309 of 2,115 (pad) | 911 -> 320 (scorer) | 915 -> 315 (scorer) | 835/825/837 -> 258/264/258 |
| K pads, drop-last | 45 -> 3 of 108 | 43 -> 3 | 45 -> 2 | 45/45/45 -> 0 (seat's ink); 45/49/45 -> 6 (TO-54 ink) |
| K pads, cut-last | 15 -> 7 of 42 | 15 -> 5 | 15 -> 7 | not given |
| Traced, ended / joined (1368) | 496 -> 0 of 1,133 / 323 -> 0 of 705 | | | 504 -> 2 / 323 -> 0 |

Every K-pad residual on head is جوعا (جوعان without its ن) passing as جائع, the other answer, at 80 to 82: the stated
look-alike. Cut-last on head is 14.6 to 15.1% (about 1 in 7) against 43% before; the CHANGELOG's "about 1 in 8 ...
against about 2 in 5" is the seat's ink (12.2%) and is fair as "about". Trace at 390 and 912 was run for whole words only.

## C.3: first and middle letters dropped (ecef2f7 -> head; no worse)

| Kind | 1368 (every word, pad) | 390 (every third word, scorer) | 912 (every third word, scorer) |
|---|---|---|---|
| drop-first | 2,236 -> 2,170 of 3,399 | 747 -> 722 of 1,137 | 745 -> 718 of 1,137 |
| drop-mid | 1,938 -> 1,545 of 3,294 | 673 -> 531 of 1,095 | 682 -> 535 of 1,095 |

Seat at 1368: drop-first pad 2,240 -> 2,164, drop-mid 1,885 -> 1,503. Of head's refusals at 1368, 66 drop-first and 396
drop-mid inks get the last-letter hint (the stated hint limit); no right ink gets it.

## Test changes (item 4)

- 9d31cc9 (lastletter.spec, 90 s for the two أصبح pad pins): no ink changed; the tests prove the same. Accepted.
- c2afa3c (padgate time estimate; src, not a test edit): G1 now plans by the scorer's time less the check's (lastLetterMs),
  since ranking leaves the check out. G1 can only refuse, and a late gate grades by the scorer alone, so this cannot
  hide a refused right word; it restores G1's refusals of wrong words under load. padgate :266 and :343 fail at load
  6 to 7 on head and pass alone on head 2 of 2 and on ecef2f7 2 of 2 at load 1.4 to 2.3. Accepted.
- 2c794b1 (answers.spec KNOWN emptied): the "known" entries were failures, المدارس's first 4 strokes taken as the whole
  word. head's test on ecef2f7 fails with exactly those two cuts; on head all 5 modules pass. The test now proves more
  (any cut fails). Accepted.
- 82f596e (course-writing traces drawn large): the old trace ink (the hook at the pad's 1100x480) left a body part under
  60% covered in 37 of 112 traced words; هذا had no last alif at all (coverage 0, R 0.71). Head refuses only هذا (59,
  last-letter hint; old spec on head: "trace هذا ... R 0.71, Received 59"); ecef2f7 passed it. Not a right word. New ink:
  0 refused, min 86 on both builds; IV&V's traced ink: 0 refused, min 98 on both (tests/82f596e-*.jsonl). The test still
  proves that every course word's correct ink passes in its mode. Accepted.
- ba785fd (one-letter margin; src): course-writing's قد ink lacks the foot of د (R 0.91, score 97); IV&V's complete قد
  passes with a gap of -0.13 to -0.15, so the margin is not needed for complete ink, and it only accepts more. With
  IV&V's ink every two-letter right word passes and every two-letter drop-last is refused at all sizes. Accepted.
- ae935ee (R-90 pin, لم at 390 now a miss): the ink is by design the part written before the look, every body stroke
  but the last; the missing piece is the tail of م (0.09F wide, 0.38F tall). It scores 80 on ecef2f7 (below the 85
  standard), 59 on head with the last-letter hint; IV&V's complete لم scores 100 on both (gap -0.38). Old test on head
  fails only there (set expected, miss received); head's test on ecef2f7 fails only there (ecef2f7 still sets it), alone
  and loaded. Not a right word; the pin still proves the residual (a look longer than the promised wait checks the
  part already written), with one outcome changed. Accepted (see OBS-2).
- b7d97f6 (لا هذا كتاب pin writes ذ's foot): the old ink was the hook's هذا with ذ missing its foot and the alif moved to
  0.12F from ذ. It is not a complete هذا, though it scores 90 on ecef2f7 (meets scorer.spec's 85). On head it scores 59,
  fits هذ better by 0.09, and the line refuses it with "The last letter, ا, is missing." although the alif is written
  (alone, low load: failed at هذا with that hint on screen; ecef2f7 passes). The hook's ink unedited passes on head (98,
  gap -0.14); the new ink 100 (gap -0.12); IV&V's complete هذا 100 on both (gap -0.11). The change replaces defective
  ink and hides no refused right word; the edited pin still proves the لا set within 400 ms of the next word's first
  pen-up and every word right (18 of 18 alone on head). It does expose a misleading hint (MINOR-2). Accepted.

## Latency (item 6)

flow.spec's لا هذا كتاب pin with a log line (trees /tmp/ivv56lat-*), the time from هذا's first pen-up to لا set, 3
repeats at both sizes per run, head and ecef2f7 alternating, other lanes held, load 1.3 to 3.2 (specs/lat-*.txt):

| | 1368x912 | 390x844 |
|---|---|---|
| head (9 each) | median 292 ms, 285 to 306 | median 270 ms, 253 to 300 |
| ecef2f7 (9 each) | median 221 ms, 208 to 238 | median 201 ms, 191 to 210 |
| added by TO-56 | +71 ms | +69 ms |

Within the 400 ms the docs promise ("within 0.4 s of that lift", features.md), with about 95 to 145 ms to spare, against
160 to 210 ms on ecef2f7. Under load both builds miss it: head 480 to 866 ms in the slices at load 5 to 7, ecef2f7 429 to
609 ms at load 6 to 7 in the same pin. flow :964's twelve 400 ms checks pass alone on head and ecef2f7 (12 of 12 each,
load 0.02 to 1.7). The seat's figures (307 to 346 against 228 to 290) and its limit statement hold. MINOR-1.

## Checks

- Static in the clean copy (git archive b7d97f6 into /tmp/ivv56, node_modules from wt/FLOW): tsc, eslint ., prettier
  --check . exit 0; vitest 64 files, 856 of 856; build twice, both 35f17015 = committed (static-*.txt).
- distcheck.txt: 64c6015 602424404, a5ed25f 63b861eb, c2afa3c 661a079c, ba785fd 35f17015: fresh = committed, 4 of 4.
- Slices at --workers=1, system Chrome, one --output each (specs/): scorer 19/19, lastletter 9/9, writing 5/5, retry
  11/11, course 19/19, answers 5/5, recognize 10/10 (:490 passed; :758 expected failure), padgate 22/24, course-writing
  48/53, flow 158/163 in six shards. Every failure is a timing limit, re-run alone:
  - padgate :266 and :343 at 1368 (G1 late at load 6 to 7): alone 4/4 twice on head, 4/4 twice on ecef2f7.
  - course-writing, five lessons over their item-based timeout at load 7.6: alone 6/6 on head (27 to 35 s a lesson) and
    6/6 on ecef2f7 (21 to 27 s). Head is about 25% slower per lesson, the check's cost.
  - flow :964 لم at 1368 (488 ms) and :1202 at both sizes (480, 866 ms): alone :964 12/12 on both builds; :1202 18/18
    on head in the latency runs. flow :1339 (Long pause keeps the words whole) at both sizes under load: alone 4/4 on
    head; ecef2f7 alone passes :1339 and fails only :1323 at 390 (the لم change, as expected).
- Cross-runs (item 4): old tests on head's app (/tmp/ivv56mixo) and head's tests on ecef2f7's app (/tmp/ivv56mixb), as
  listed above.

## Findings

- [MINOR-1] The check costs about 70 ms where the sentence line promises 0.4 s: the word before is set 285 to 306 ms
  (1368) and 253 to 300 ms (390) after the next word's first pen-up on head, against 191 to 238 ms on ecef2f7 at load
  1.3 to 3.2, so the promise holds with less room, and under load (5 and up on this host) both builds miss it, head by
  more. The seat states it. Fix: make the shorter-word fit cheaper (the coarse search only, or reuse the word's own fit
  grid), then measure on the Surface Pro before the cold run; if the Surface is under 300 ms at rest, record the limit
  and move on.
- [MINOR-2] The hint can name a last letter that is written. Ink whose middle letter is cut short can fit the word
  without its last letter better, and is then told "The last letter, ا, is missing." (flow pin's old هذا: ذ without its
  foot, alif present; ecef2f7 scored it 90). The stated limit covers "another slip, such as a missing first letter" but
  not a hint that contradicts the learner's own ink. Fix: name the letter only when the ink has little or nothing over
  the last letter's place in the word's own fit (for example under 30% recall on that letter's skeleton); otherwise use a
  neutral hint such as "The end of the word does not match. Compare with the green model."

## Observations (not TO-56 findings)

- [OBS-1] Same on ecef2f7: at the 390x844 pad, and on the 390 line at 1.3 width, the model of a word ending in ك shows
  one more dot than the font draws at large size (ك's inner stroke reads as a dot), so right ink with the font's dots is
  refused: حالك, يشارك, الاستهلاك on the pad (6 checks, 8 more in trace), بنك at rest on the line. For the owner's
  checklist or a later scorer order.
- [OBS-2] R-90's slow-writer residual at 390: the part of لم written before a long look is now a miss instead of being
  set. Both outcomes are the stated residual (the Long pause covers it); the learner docs do not describe this residual,
  before or after.
- The report says the score "is held at pass - 1"; the code takes min(round(0.85 x score), pass - 1), which is lower for
  scores under 70. The docs say "held under the pass score", which is right.

## Limits

- Synthetic ink only, as the seat's. A real hand's last letters are shorter and more cramped than any ink here; the
  check's margin on complete ink looked wide where IV&V measured it (هذا, لم, قد: the whole word fits 0.11 to 0.42
  better than the shorter word), but IV&V did not measure that gap over every word. Ink that lacks part of a letter can
  flip it (MINOR-2, and the قد case behind ba785fd).
- At 390 and 912, G1 ran for right and drop-last inks only; cut-last, drop-first and drop-mid there are scorer figures,
  and drop-first and drop-mid cover every third word. G1 can only lower them, on both builds alike.
- Trace at 390 and 912 was run for whole words only (C.1); the dropped trace kinds at 1368.
- Timing figures are from this 2-core host, not the Surface.

## Tools and files

/home/claude/ivv56tools/: myink.mjs (ink), sweep.mjs (pads), trace.mjs, kpads.mjs, corpus.mjs, tc-trace.mjs and
tc-ink.mjs (test inks), d2probe.mjs and d2lib.mjs (TO-54 IV&V's line probe with this ink), specs.sh and specq*.sh
(slices, cross-runs, alone runs), static.sh, distcheck.sh, setup.sh, sumsweep.py, sumrest.py, sumspecs.py.
Results: verification/TO-56-ivv/ (sweep, trace, kpads, corpus, d2, tests, specs, static-*, distcheck.txt).
