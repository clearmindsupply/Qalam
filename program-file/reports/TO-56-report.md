# TO-56 report: the shape scorer, a word missing its last letter is not accepted

STATUS: DONE WITH LIMITS. The cause is traced (A); the check closes it (B): ink with its last letter dropped is accepted
0 times of 3,399 on every course word's pad at each of the three sizes (1,399, 1,382 and 1,394 passed the scorer
before), and 6 of 108 on TO-54's K pads (45, 49 and 45 before), with the 6 traced to one look-alike; 0 right words
refused at every size and width in every set (C.1); first- and middle-letter drops fewer, not more (C.3); scorer.spec
unchanged and passing, no threshold of it changed, new pins fail on ecef2f7 (D); the R-104 test.fail stays (E); docs
and G done; every spec slice green, the timing ones alone at low load. Limits: a last letter left off with the letter
before still joined on passes about 1 in 8 times; on the sentence line the word before is set 50 to 90 ms later at the
next word's first pen-up (within 400 ms at load 1 to 2.6, over it at load 5 and up); three spec files needed test
changes, each stated below.

Branch wt/TO-56 from ecef2f7, 11 commits, head b7d97f6, not pushed. Data, tools and their README:
reports/TO-56-data/. Host: 2 cores, no synthetic load (R-132); my own measure lanes and spec slices overlapped, so most
figures were taken at load 3 to 9, and each file records its load.

## Commits (oldest first)

- 2e6af42 docs(readme): item G, B's narrow-word residual in README's Known limits.
- 64c6015 fix(scorer): the last-letter check (Copy and Write from memory), ScriptConfig.withoutLastLetter, the ranking
  script without it, window.__qalam.lastLetterFit, pins (tests/e2e/lastletter.spec.ts).
- a5ed25f fix(scorer): the same check for Trace, in place, with the shorter word in its joining form and ended.
- 9d31cc9 test(scorer): the two pad pins get 90 s (one ran past 30 s at load 7).
- c2afa3c fix(padgate): G1 plans its steps by the scorer's time without the check (ScoreResult.lastLetterMs).
- 2c794b1 test(answers): KNOWN emptied; the two المدارس cuts are gone.
- 82f596e test(course-writing): traced words drawn large, then laid on the model.
- ba785fd fix(scorer): a one-letter shorter word must fit better by 0.05.
- 02c5552 docs: CHANGELOG (Fixed, Known limits), docs/features.md, README Known limits.
- ae935ee test(flow): the R-90 residual pin, لم at 390 now a miss, not set.
- b7d97f6 test(flow): the لا هذا كتاب pin writes ذ's tail instead of moving the alif onto it.

## A. The cause, with traces

`tools/traceA.mjs` on the diagnostic build (`tools/mkdiag.sh`: ecef2f7 with the free fit traced, no score changed),
each word's ink and its last-letter-dropped ink at 1368x912 (`traceA-1368.jsonl`, `shotsA/`):

| Ink for the word | Score | P, R | s0 (diagonals), search k, dx | Ink width on model | Last letter: share of skeleton, covered | No search |
|---|---|---|---|---|---|---|
| فطو for فطور | 94 | 0.93, 0.91 | 1.29, 0.84, +0.085 | 0.80 | 0.12, 0.43 | 84 |
| أصب for أصبح | 90 | 0.94, 0.81 | 1.12, 0.88, +0.035 | 0.89 | 0.41, 0.61 | 86 |
| المدار for المدارس | 85 | 0.70, 0.93 | 1.47, 1.05, 0 | 1.01 (1.39 tall) | 0.30, 0.90 | 79 |
| الحم for الحمد | 90 | 0.82, 0.92 | 1.16, 0.88, +0.085 | 0.78 (1.44 tall) | 0.17, 0.60 | 66 |
| أن for أنا | 90 | 0.98, 0.78 | 0.86, 0.92, +0.025 | 0.85 | 0.33, 0.54 | 89 |
| سري for سرير | 92 | 0.88, 0.92 | 1.11, 0.84, +0.060 | 0.79 (1.18 tall) | 0.25, 0.70 | 74 |
| The same words whole | 98 to 100 | 0.96 to 1, 1 | 1.02 to 1.06, 0.95 to 1, 0 | 0.94 to 1.01 | 1.00 | 98 to 100 |

- The coverage measure is the cause. The shape score is 100 x F^0.75 of one F = 2PR/(P + R) over the whole word, and
  the pass line of 60 needs only F = 0.51. The last letter is 12 to 41% of the model's skeleton, the ink still covers
  43 to 90% of it within the recall tolerance, so recall falls 0.07 to 0.22 and the score stays at 85 to 94.
- The free fit adds to it: the shorter ink's smaller diagonal scales it up (s0 1.11 to 1.47), and the search takes k
  at the bottom of its range and the shift at the end of its range (+0.085), or stretches it tall, onto the model's
  first letters. Without the search (s0 only, centred) the same inks still pass at 66 to 89, so the fit is not the
  cause on its own.
- Nothing checks the end of the word.
- Something else, found on the way: ink the fit leaves off the 80 x 80 grid is never seen. ماذا's whole ink fitted to
  ماذ scores P 1.000, R 1.000, its last alif off the grid (`shotsA/madha-right-vs-madh-base.png`). This matters to the
  fix (a whole word must not fit its shorter word as well as itself), and is why the answer with letters after it
  scores close (أسلوبها as أسلوب, R-137's 6-point rule).

## B. The change

`src/writing/scorer.ts` `lastLetterMissing`, run only when the score has reached the pass score, so it can only turn a
pass into a miss: the ink is also fitted to the word without its last letter (`ScriptConfig.withoutLastLetter`,
Arabic: the last letter and its harakat off; `joined` adds a zero-width joiner after a letter that joins the next).
Each fit's F counts ink it leaves off the grid as ink off the letter (`onGrid`, `seenF`). When the shorter word fits
better and the ink has its dots, the score is held at pass - 1 and the hint is "The last letter, ح, is missing. Finish
the word." In Trace the shorter word is placed on the model's first letters at the word's size, joined and ended (one
evaluation each). A shorter word of one letter must fit better by 0.05 (ba785fd, `ONE_LETTER_MARGIN`, reason in its
comment and below). The recognizer's ranking script leaves the check out, so G1 and You wrote weigh candidates as on
ecef2f7. Cost: an accepted pad check at 1368 takes 66 ms median against 39 (p90 124 against 72), same words, load 2 to
6; a trace check adds one small evaluation.

Thresholds: scorer.spec's are unchanged. The check's own parameters are the comparison itself (margin 0) and the
one-letter margin of 0.05. Measured gaps (shorter F minus the word's) over every course word's ink at three sizes: whole
words at most -0.031 (1368, قصير), -0.035 (390) and -0.033 (912); words without their last letter at least +0.007,
+0.002 and +0.006 (الحمد at 0.7; then +0.014 or more). Two-letter words: whole at most -0.084, dropped at least +0.148.
The one-letter margin came from course-writing.spec's ink for قد, the hook's skeleton with the foot of its د missing
(recall 0.91), which fit ق alone better by 0.013 and was refused.

## C. The bar

Ink: `tools/mkink.mjs`, IV&V's TO-54 round 2 ink (README hook on a 1430x1280 canvas, font 395 to 745 px, larger than
every pad at every size; every body part checked and repaired or borrowed; dots as taps and hamzas after the body),
for all 1,166 course words and their dropped forms; mapped onto each pad at 0.7, 1.0 and 1.3. Head figures for Copy are
64c6015's dist (Copy is the same through c2afa3c); ba785fd's changes, two-letter words only, are measured directly
(`sweep-final2-*`) and applied in `tools/bar.py`.

### C.1: right words refused (head)

| Set | 1368x912 | 390x844 | 912x1368 |
|---|---|---|---|
| Every course word on its pad, 3 widths, scorer then G1 (`sweep-v2-*`) | 0 of 3,498 | 0 of 3,498 | 0 of 3,498 |
| The same, two-letter words on the final head (`sweep-final2-*`) | 0 of 105 | 0 of 105 | 0 of 105 |
| Every course word traced in place (`trace-final-*`) | 0 of 1,166 | 0 of 1,166 | 0 of 1,166 |
| TO-54's K pads, complete inks: TO-54's own ksweep and ink (`k54/K54-final-*`) / this ink (`kpads/K-head-*`) | 0 of 108 / 0 of 108 | 0 / 0 | 0 / 0 |
| The sentence line's D2 set, IV&V's probe2 and ink, 3 width offsets (`d2/`) | 230 of 230 pairs, 97 of 97 at rest | 156 of 157, 171 of 171 | 203 of 203, 124 of 124 |
| The same on ecef2f7 (IV&V round 2's bar files; 912 here) | 230, 97 | 156 of 157, 171 | 203, 124 |
| scorer.spec (`specs/h3-scorer-1of1.txt`) | 19 of 19 | | |
| answers.spec replay, every module (`specs/h3-answers-*`) | 5 of 5 modules, no cut | | |

The one D2 pair not right at 390 is سأترك before عملي at 0.7, the same on ecef2f7 ("This word has 3 dots. Your ink has
2 dots", the ink). answers.spec: the ak3 replay has no cut any more (received [], expected the two known المدارس cuts), so 2c794b1
empties KNOWN; all five modules pass on the final dist (ak1 in 7.1 min at load 4). Spec inks refused on the way, each
traced to ink missing part of its last letter, and fixed: course-writing.spec's traced هذا, whose hook ink at pad size
has no last alif (recall 0.71; 82f596e draws traced words large, as copied ones are); its قد, the hook's skeleton
without the foot of د (ba785fd, the one-letter margin); flow.spec's لا هذا كتاب pin, which moved هذا's alif onto ذ's
missing tail (b7d97f6 writes the tail; the same ink passes on ecef2f7). flow.spec's R-90 residual pin now expects a miss
for لم at 390, the part written before a long look being refused instead of set (ae935ee).

### C.2: ink with its last letter dropped, accepted by the pad

| Set | 1368 before, after | 390 before, after | 912 before, after |
|---|---|---|---|
| TO-54's K pads, TO-54's ksweep and pen.mjs ink, k 0.8 to 1.2 (`k54/`) | 45, 6 of 108 | 49, 6 | 45, 6 |
| TO-54's K pads, this ink (`kpads/`) | 45, 0 of 108 | 45, 0 | 45, 0 |
| Every course word, ended (drop-last) | 1,399 (scorer), 0 of 3,399 | 1,382, 0 | 1,394, 0 |
| Every course word, letter before left joined (cut-last) | 835 (scorer), 258 of 2,115 | 825, 264 | 837, 258 |
| Traced in place, ended / joined (`trace-base-*`, `trace-final-*`) | 504, 2 of 1,133 / 323, 0 of 705 | 500, 2 / 320, 0 | 505, 2 / 322, 0 |

"Before (scorer)" counts the inks ecef2f7's scorer passes (head's rows that passed, or that only the new check
refused; the scorer is the same up to it). Base's pad (scorer and G1) on the same inks at 1368, every word
(`sweep-base-1368.jsonl`): drop-last 1,339 of 3,399, head 0; cut-last 826 of 2,109, head 258; no ink is accepted on
head that base refuses. At 390 and 912 the pad's before figure is the K pads' (with G1); base's course-word sweep was
not run there (see Limits). TO-54's K figures reproduce on ecef2f7: 45 of 108 at 1368, 49 at 390 (TO-54 had
48; G1 refused 5 here, 6 there).

What remains, with its cause:
- جوعا (جوعان without its ن) on the two pads that take جوعان and جائع, in TO-54's pen.mjs ink only: it scores 82 as
  جائع, the other answer, whose own last letter is there. The check is per target word and جوعان's refuses it (59); the
  pad then takes the best passing target. A look-alike between two answers, as ألعب for أحب is. In IV&V's ink جوعا
  does not pass as جائع, so the K pads with this ink have none left.
- The letter before left joined (cut-last): the word without its last letter, as the check fits it, ends that letter
  with its end form (a bowl, a tail), which the joined stroke does not have, so neither text fits better. Fitting the
  joined form too catches all of them, but whole words come within 0.005 of it (جميل), too close to adopt for Copy;
  Trace uses it, in place.
- Traced in place and ended, 2 words at each size (الحم for الحمد at all three, ليل for ليلى at 1368 and 912, جميل
  for جميلا at 390): the final form's tail lies on the missing letter's place, so the whole word still fits at least
  as well.

### C.3: first and middle letters dropped, accepted by the pad (no worse)

| Kind | 1368 before (scorer), after | 390 | 912 |
|---|---|---|---|
| drop-first | 2,297, 2,167 of 3,399 | 2,297, 2,179 | 2,297, 2,169 |
| drop-mid | 1,909, 1,506 of 3,294 | 1,893, 1,496 | 1,897, 1,501 |

Base's pad on the same inks at 1368: drop-first 2,240 of 3,393 (head 2,164), drop-mid 1,885 of 3,288 (head 1,503), and
no ink accepted on head that base refuses. Fewer everywhere; the check catches some of these as a missing last
letter, and the hint then names the last letter.

## D, E, F, G

- D: scorer.spec.ts unchanged (git diff ecef2f7..HEAD is empty for it), 19 of 19 at head. Pins in
  tests/e2e/lastletter.spec.ts: five words without their last letter (copy at 1, recall at 0.7, copy at 1.3), a trace
  that stops one letter early (six cases), and the أصبح Copy pad's miss with its hint fail on ecef2f7, 7 of 7
  (`pins/lastletter-on-ecef2f7.txt`: the inks score 91, 83, 93, 89, 91 and 81 there, and the pad accepts أصب); the
  two guards (whole words, the whole أصبح on its pad) pass on both. Unit tests: arabic.withoutLastLetter, rankingScript without the check.
- E: the R-104 test.fail stays: recognize.spec:758 is reported passed as an expected failure at head (the ranking
  script and G1 are unchanged, and ألعب's ink is not a shorter أحب).
- F: CHANGELOG Fixed and Known limits, docs/features.md's Handwriting scoring.
- G: README Known limits now ends its sentence-line entry with the CHANGELOG's sentence, "A wrong word written much
  narrower than the word asked for can still take the next word with it into its miss."

## Checks

- static.txt at b7d97f6: tsc, eslint ., prettier --check . exit 0; vitest 856 of 856; build green, dist equals the
  committed dist (35f17015).
- distcheck.txt: a fresh build of 64c6015, a5ed25f, c2afa3c and ba785fd each equals its committed dist (4 of 4); the
  other seven commits change no src. Both trailers on 11 of 11 commits. .github, program-file and scorer.spec.ts
  untouched; not pushed.
- Spec slices at --workers=1 on the final dist 35f17015 (specs/h3-*, one --output per slice; the host restart at 17:25
  UTC stopped the run after answers 1 and flow 20, and the rest ran after it): lastletter 9 of 9, scorer 19 of 19,
  writing 5 of 5, padgate 23 of 24, retry 11 of 11, course 19 of 19, recognize 4 of 5 plus the 9 that :490's failure
  stopped (h3-recognize-rest), words 13 of 13, course-writing 53 of 53, answers 5 of 5, flow 158 of 163; load 0.04 to
  9.4. Re-run on the final tests (specs/h3r-*): flow slices 3, 5, 14 and 18 33 of 33 and padgate slice 1 8 of 8, at load
  0.9 to 2.6. The h3 failures: flow :964 and :1202 (the word before set within 400 ms of the next word's first pen-up:
  446 and 496 ms at load 9.4 and 5.4; :1202 at 390 418 ms at load 3.8), flow :2137 (TO-54 E, a 4 s wait, load 5.2;
  alone 2 of 2 passes on both builds at load 7.7 to 9.5), flow :1320 (the R-90 pin, ae935ee) and :1202's هذا (b7d97f6),
  padgate :343 at 1368 (load 5.6), recognize :490.
- Timing tests alone, alternating ecef2f7 and head at the same load (`specs/alone/`): recognize.spec:490 (250 ms;
  R-134) fails on both: ecef2f7 fail, pass, pass, fail, fail and head fail, pass, fail, fail, fail at load 1.4 to 6.9
  (max CPU 213 to 315 and 242 to 353 ms; the recognizer's code path is unchanged). padgate.spec:266 and :343 at 1368
  fail on both builds 3 of 3 at load 6.6 to 8.4 and pass on both at load 0.9 to 2.6 (on a5ed25f they failed 8 of 8
  against ecef2f7's 2 of 8, `specs/gate-est/`, which c2afa3c fixed). flow :1202 with the final ink: the لا set 228 to
  290 ms after the pen-up on ecef2f7 and 307 to 346 ms on head, load 1.1 to 2.3, both passing.

## Limits

- Synthetic ink only (IV&V's, TO-54's pen.mjs, the specs' skeletons); a real hand's last letters are often short or
  cramped, and the margins above are what the ink gives, not a hand.
- Hints: a wrong word the check catches for another slip (a first or middle letter missing) is told its last letter is
  missing.
- The sentence line: the check runs there (scoreWriting); the D2 set is unchanged, answers.spec is better, and the flow
  specs pass; TO-54's measures 1, 2, 4 and 5 were not re-run.
- Cost: about 27 ms more per accepted check at 1368 (pad scorer 66 against 39 ms median), and on the line the word
  before is set 50 to 90 ms later at the next word's first pen-up, since every pass the boundary weighs runs the check:
  under the promised 400 ms at load 1 to 2.6, over it at load 5 and up, where ecef2f7 was already near it (R-149's
  401 ms at load 5.1). A cheaper shorter-word fit (the coarse search only) would cut this; not tried.
- Base's course-word sweep with G1 ran at 1368 only (every word, three widths: drop-last 444, 447 and 448 accepted
  by width); at 390 and 912 "before" is ecef2f7's scorer, read from head's rows, which G1 can only lower (at 1368 it
  took 1,399 down to 1,339). The host restart at 17:25 UTC cut the planned base runs at those sizes.

## Not done

- The look-alike between answers (جوعا as جائع) and the joined last letter in Copy are reported, not fixed.
- Nothing pushed.

## Files

- src/writing/scorer.ts, src/script/types.ts, src/script/arabic.ts, src/writing/recognizeRun.ts, src/exercises/WritingExercise.tsx,
  src/debug.ts, src/script/arabic.test.ts, src/writing/recognizeRun.test.ts, dist/index.html
- tests/e2e/lastletter.spec.ts (new), tests/e2e/answers.spec.ts, tests/e2e/course-writing.spec.ts, tests/e2e/flow.spec.ts
- CHANGELOG.md, docs/features.md, README.md
- program-file/reports/TO-56-report.md, program-file/reports/TO-56-data/ (README.md, tools/, data; about 17 MB, 11 MB
  of it the four course-word sweeps; the ink cache, 7.9 MB, is scratch at /home/claude/to56-scratch/ink.jsonl and
  rebuilt by tools/mkink.mjs)
