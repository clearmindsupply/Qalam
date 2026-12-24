VERDICT: FAIL | TO-54 | round 1 | confidence: high

IV&V of TO-54 (the sentence line and the pad gate after the cold run), branch wt/TO-54, 580cb56..87c496b, head 87c496b,
dist SHA-256 cec0588c…1a8b. I did not build this work and edited nothing in it. Everything below was produced in this
run on the shared host (2 cores, no synthetic load, R-132); the 1-minute load is given with each figure. My files are in
verification/TO-54-ivv/ (each name below is a file there); my ink, probes and summarizers are in its tools/ folder.

Two right words are marked wrong on head that 580cb56 sets right with the same ink, one through item B's new cut and one
through item D's new split at Check word. Under the order's first rule both are BLOCKERs. The rest holds up: the cold
run's D2 set is right on head at both sizes and all three widths, the small-first-stroke fix is real (shown with a
second ink that writes each skeleton piece as its own stroke), C, E, J, K part 1 and L do what they say, G gates every
first check at 1368 in my probe, F was not adopted, and the static checks and dist are clean.

| AC | Result | Evidence |
|----|--------|----------|
| 1 (A) | NOT MET | The cold run's D2 pairs are right on head: 1368, 22 of 22 pairs, 66 of 66 samples at 0.7, 1.0 and 1.3; 390, 19 of 23 pairs in their own items, 50 of 51 samples, plus the 4 أنا pairs (whose model TO-53 C changed) written as the other accepted answer, 25 of 25 samples (12 at 1368, every width; 13 at 390, all three widths for أنا عملت and two each for the others) (A-head-*-D2-k0/1/2.jsonl, ALT-head-*.jsonl). With this complete ink 580cb56 also gets the D2 set right (measure 2 below), so most of the cold run's 390 misses came from its ink, as the seat found. The one D2 miss, سأترك then عملي at 0.7 at 390, is my ink's: سأترك alone at rest misses the same way on head and on 580cb56 (2 of its 3 dots read; trace-*-390-satruk*.jsonl). With split-piece ink, 580cb56 misses the cold run's cases (تخرجت من, أكبر من, الذي, زميل, إلى at 0.7; 17 of 198 pairs) and head sets them right (185 of 186; SPL-*.jsonl). My own pairs: 281 more on head (117 of 117 at 390, 163 of 164 at 1368; A-head-*-own-k0.jsonl). But right words are refused on head that 580cb56 accepts: F-1 (B's cut, سأسافر, أسافر and أشتاق before إلى at 1.3) and F-2 (D's split). Pins: boundary.test "TO-54 A" and flow.spec "TO-54 A" fail on 580cb56 and pass on head; isSmallBody forced false fails both (mut-SB*.txt). |
| 2 (B to E) | NOT MET | Each pin fails on 580cb56 for its own reason and passes on head (pins-base-*.txt, pins-head-*.txt; reasons under CHECKS). C and E are fixed as stated. B is cut (measure 1 below) but its cut refuses right words (F-1); D splits two right words as stated but splits one wrong word too, which then refuses the next right word (F-2, course.spec:237 red on head, green on 580cb56). The بنك pin is a C pin, not a B pin (F-3). |
| 3 (F, G) | MET | F: no gate on the sentence line in head (WritingExercise.tsx: gatePad is called only from the single pad's check; flowCheck grades by the scorer); measure 4 is the same on head and 580cb56. G measured both sides (table below): first checks before the gate was ready 19 of 20 to 0 of 20 at 1368, 10 of 20 to 6 of 20 at 390, opening times unchanged. |
| 4 (I) | MET (with the seat's figures restated below) | Measures 1, 2, 4 and 5 restated at both sizes on head and 580cb56 with the same ink and method; the seat's table is consistent with mine in direction, not in rates, since the inks differ (table below). |
| 5 (checks) | MET for the order's list; course.spec red | tsc, eslint ., prettier --check . exit 0; vitest 852 of 852 (64 files); two fresh builds and the committed dist are byte-identical (cec0588c…); every src commit's dist equals a fresh build of its tree (9 of 9, distcheck.txt). Specs at --workers=1: flow 153 of 153, answers 5 of 5, recognize 10 of 10 (:490 passed at load 5.4), padgate 23 of 24 (:416 timing, F-5), writing 5 of 5, retry 11 of 11, course-writing 53 of 53, today 9 of 9, gamify 9 of 9, words 13 of 13, course 18 of 19 (:237, F-2). |

Order items without their own AC:

| Item | Result | Evidence |
|------|--------|----------|
| H | MET | The docs and CHANGELOG now say the word before is checked as the pen lifts from the next word's first stroke, within 0.4 s of that lift. Measured on head: 57 ms median (max 241) after that lift at 1368, 62 ms (max 205) at 390, load 0.7 to 9.3; 114 of 232 and 81 of 158 within 400 ms of its pen-down. H has no pin of its own; flow.spec "TO-54 A" asserts the 400 ms from that pen-up. |
| J | MET | today.spec "a finished Today played again and fully skipped" fails on 580cb56 ("...and Today is not done yet.") and passes on head; badges.test N-2 tests fail on 580cb56 (the list dropped at total + 1; [] stored for a record with no list) and pass on head. |
| K part 1 | MET | writing.spec "a Copy pad that takes another answer explains a miss against its own word" fails on 580cb56 ("Answer شاي ...") and passes on head. K part 2 is a scorer limit, sent to TO-56 by R-147; not re-measured. |
| L | MET | gamify.spec "writing only ak1-c1's Trace" passes on 580cb56 (the mapping was right there) and on head, and fails when the place-to-key mapping is reversed (mut-L.txt: expected [trace key], received another). The CHANGELOG pair is now one line, and the kept line covers the dropped one. |
| E rule | MET | features.md's rule matches what the line does: first-word waits on head, median 708 to 710 ms at Short, 1,210 to 1,211 ms at Normal, 2,008 to 2,010 ms at Long; the longer waits are 1,239 to 1,247 ms, 2,106 to 2,108 ms and 3,509 ms (1.23, 2.1, 3.5 s). Every longer wait on head showed the dotted line and the bar note (1, 5 and 2 of 1, 5 and 2 at each size), and no plain wait did; 580cb56 has the same waits and no dotted line (M5*-*.jsonl, E-dotted-wait-head-1368.jpg). |
| Scope | MET | scorer.ts, its thresholds and scorer.spec untouched; .github and program-file untouched by the branch; nothing pushed (wt/TO-54 has no upstream); every commit carries both trailers; no new speech path (no speechSynthesis or Audio use added); the new geometry constants live with the boundary policy beside dotEm and bandEm, as before; no placeholders; no em dashes in the changed docs, strings or code. |

Item G, my probe (gpad.mjs: New words 1 of Part One chapters 1 to 11, 3 pads each, the word written at once with my ink
made in a second browser context, two runs a build, head and 580cb56 alternating), beside the seat's figures:

| Size | Figure | Seat base / head | IV&V 580cb56 | IV&V head |
|------|--------|------------------|--------------|-----------|
| 1368 | First checks before ready | 9 of 11 / 4 of 11 | 19 of 20 | 0 of 20 |
| 1368 | Later checks before ready | 9 of 22 / 0 of 22 | 18 of 42 | 0 of 42 |
| 1368 | Route to the first Write it, median | 37 / 53 ms | 22 ms (7 to 47) | 20 ms (8 to 43) |
| 1368 | Write it to the pad, first item, median | 325 / 301 ms | 14 ms | 19 ms |
| 1368 | Check to grade, median | 120 / 91 ms | 87 ms | 145 ms (the gate now runs) |
| 390 | First checks before ready | 4 of 11 / 2 of 11 | 10 of 20 | 6 of 20 (ak1-c1, c4, c9 both runs) |
| 390 | Later checks before ready | 1 of 22 / 0 of 22 | 7 of 42 | 0 of 42 |
| 390 | Route to the first Write it, median | 37 / 43 ms | 18 ms (8 to 43) | 18 ms (7 to 59) |
| 390 | Write it to the pad, median | 161 / 227 ms | 12 ms | 8 ms |
| 390 | Check to grade, median | 79 / 81 ms | 102 ms | 95 ms |

Load: 580cb56 2.6 to 8.5, head 3.1 to 8.4. Every right answer was graded right (124 of 124 on each build). My
"Write it to the pad" is timed in the page to the pad on screen; the seat's includes more, so only the before and after
within each column compare. My first check came 3.5 to 3.6 s after the part opened at 390 and 5.8 to 7.6 s at 1368,
which is why 390 still shows late first checks.

Measures 1, 2, 4 and 5 (item I), my ink and probes on head and on 580cb56, beside the cold run's and the seat's head:

| Size | Measure | Cold run | Seat head | IV&V 580cb56 (load) | IV&V head (load) |
|------|---------|----------|-----------|---------------------|------------------|
| 1368 | 1. Wrong first word, next at once: took the next word | 13 of 37, +1 cut short | 3 of 43, +1 | 19 of 66, +4 cut short (0.9 to 3.3) | 5 of 66, +4 cut short (1.5 to 6.3) |
| 1368 | 1. By width 0.7 / 1.0 / 1.3 | 6/9, 7/19, 1/9 | | 11/22, 6/22, 2/22 | 3/22, 1/22, 1/22 |
| 1368 | 1. Next word checked by itself after Skip word | 0 of 37 | 40 of 43 | 0 of 66 | 62 of 66 (58 right, 4 missed: the cut-short remnant, F-2) |
| 390 | 1. Same, wrong word first on the line | 13 of 36 | 9 of 46 | 31 of 118, +2 (1.4 to 7.2) | 7 of 118, +2 (4.4 to 8.0) |
| 390 | 1. By width 0.7 / 1.0 / 1.3 | 7/13, 2/12, 4/11 | 5/18, 3/16, 1/12 | 19/44, 8/43, 4/31 | 5/44, 1/43, 1/31 |
| 390 | 1. Next word checked by itself after Skip word | 2 of 36 | 39 of 46 | 0 of 118 | 112 of 118 (110 right, 2 missed: cut-short remnant) |
| both | 1. When the miss shows | 3.5 to 7 s late | prompt when cut | merged: at the pause, 1.2 s after the next word's last pen-up | cut: before the next word's last pen-up; still merged: at the pause, median 1.25 to 1.28 s after it (5.4 to 5.7 s after its pen-down) |
| 1368 | 2. Right word, next at once (D2 routes): judged right | 22 of 23, 59 ms | 22 of 22, 96 ms | 230 of 230, 49 ms median, max 205 (0.6 to 3.7) | 232 of 234, 57 ms median, max 241 (0.7 to 9.1); both misses are F-1 |
| 390 | 2. Same | 32 of 40, 57 ms | 40 of 40, 95 ms | 156 of 157, 51 ms median, max 216 (0.7 to 3.7); the miss is سأترك at 0.7, the ink, as on head | 158 of 161, 62 ms median, max 205 (0.7 to 9.3); 2 misses are F-1, 1 is سأترك |
| 1368 | 4. Wrong first word left to rest: marked, accepted, median | 22, 2, 2,107 ms | 22, 2, 2,112 ms | 43, 2 (طالبة as ما), 2,106 ms, 3 not judged (1.0 to 3.1) | 43, 2 (طالبة as ما), 2,107 ms, 3 not judged (1.3 to 2.9) |
| 390 | 4. Same | 19, 5, 2,108 ms | 20, 4, 2,111 ms | 44, 1, 2,107 ms, 3 not judged (1.3 to 3.0) | 44, 1, 2,106 ms, 3 not judged (0.9 to 2.4) |
| 1368 | 5. First word, pen-up to check: Short / Normal / Long (longer waits) | 711 (5/25); 1,209 (16/62); 2,011 (7/15) | 717 (3/25); 1,227 (13/55); 2,085 (7/15) | 709 (1/26); 1,210 (5/24); 2,009 (2/16) (0.7 to 2.1) | 710 (1/26); 1,211 (5/24); 2,010 (2/16) (0.8 to 2.6) |
| 390 | 5. Same | 707 (8/24); 1,209 (10/22); 2,009 (6/15) | 731 (1/25); 1,247 (3/21); 2,076 (6/15) | 707 (1/26); 1,206 (5/24); 2,006 (2/16) (0.8 to 2.6) | 708 (1/26); 1,211 (5/24); 2,008 (2/16) (1.0 to 3.1) |

Read with care: my ink is not the cold run's or the seat's (it keeps every part of every letter and writes each joined
group in one stroke), so its rates are mine, and only head against 580cb56 in the same column pair compares. Measure 1
is the wrong-word cost (R-117, R-119): on head it falls by about two thirds at both sizes. The not-judged wrong words
of measure 4 (جامعة for أصبحت, رواية for السوق, at 0.7) got no check in 6.5 s, the same on both builds; I take them for
ink under the size floor (R-91) but did not trace them. طالبة accepted for ما at 1.3 is the scorer's, the same on both. The seat's head timings ran at load
2 to 8; mine at load 0.7 to 9.3, and the medians still match the cold run's within about 10 ms.

FINDINGS
- [BLOCKER] F-1. Item B's cut marks a right word wrong while the learner is still writing it. A word written as a learner
  writes it, body first and then its dots and hamza, is cut at the pen-up of a body stroke when the ink so far passes no
  live target (its dots are not written yet) and its last piece passes as the next word. The first pieces are checked
  alone and miss, and the last piece is held faint as the next word's start. Found with my ink, which is complete (every
  part present, ذ and د with their tops), at 1.3 of the print's width: سأسافر before إلى (cut after سأسا, because فر
  passes as إلى; 1368 and 390, in "السنة القادمة سأسافر إلى مصر إن شاء الله" and "سأسافر إلى مصر"), أسافر before إلى
  ("لم أسافر إلى مصر", 1368) and أشتاق before إلى ("أشتاق إلى بلدي", 1368, the word left to rest, not written on). The
  slip says "This word has 1 dot. Your ink has no dots." (سأسافر) and "This word has 7 dots. Your ink has no dots."
  (أشتاق). It happens with the word left to rest as well as written on. 580cb56 sets each of these right with the same
  ink, written on and left to rest. The traced builds show the cut (cut = 2 at the third stroke's pen-up, then a check
  of 2 strokes, score 59) on head and no cut on 580cb56. The report does not name it. How often in my runs: written on, 6 of 945 right-word pairs on head (5 of 759 with my complete ink,
  1 of 186 with the split-piece ink), all at 1.3 and all before إلى; left to rest, 1 of 1,296 words in the at-rest sweep
  of every Copy sentence (أشتاق, 1 of 216 words at 1.3 at 1368; none of 649 at 390), and سأسافر at 1.3 at both sizes
  when its item was re-run left to rest. Files: trace-head-1368-sasafir-r1.jsonl and -r2, trace-base-1368-sasafir-r1.jsonl
  and -r2, diag-*-sasafir*.jsonl, trace-*-1368-lam.jsonl, trace-*-1368-ashtaq.jsonl, F1-sasafir-rest-head-1368.jpg.
  Fix: do not cut while the boundary is still in its grace for dots or parts (run nextWordCut only when the wait reason
  is the plain pause, or at the pause itself), or require that the strokes before the cut point hold the marks the word
  needs; pin سأسافر إلى and أشتاق إلى at 1.3 with the body written before the marks, at both sizes, left to rest and
  written on; and re-run B's measure on the new rule.

- [BLOCKER] F-2. Item D's split at Check word cuts one wrong word into pieces, and the next right word is then marked
  wrong. course.spec.ts:237 ("a full sentence is written one word at a time") fails on 87c496b every time (its slice and
  2 of 2 runs alone, at load 3.3 to 8.7) and passes on 580cb56 2 of 2 (46 and 49 s) with the same test and ink. With
  Check words as I write off, the test writes كتاب for أنا and presses Check word: firstWordOf now splits كتاب by the
  next-word rule, checks its first 2 strokes as أنا ("This word has 1 dot. Your ink has no dots."), and holds the rest
  as the next word's start. After Skip word those held strokes stay, and the right بخير written next is checked with
  them, 13 strokes, and missed ("This word has 4 dots. Your ink has 7 dots."); the retry is then spent and the item
  ends with a filled-in word. The traced run is tools/ivv237.spec.ts.txt on a scratch build (decision log under CHECKS).
  TO-54's acceptance list (flow, answers, recognize, padgate, writing, retry, course-writing) leaves course.spec out, so
  the seat did not run it. The same held remnant also turns a wrong word that the line cut short into a miss of the next right word
  after Skip word, now that item C checks held strokes by themselves: 4 of 66 wrong words at 1368 and 2 of 118 at 390 on
  head in my measure 1, every one at 1.3 (طالبة for أمي before أستاذة, شارع for هذه before مدينة, طالبة for ابن before
  عمي, جامعة for أنا before أكبر; at 390 جامعة for أنا and for ابن). 580cb56 cuts the same six wrong words short in the
  same place but leaves the rest and the next word unchecked (friction 23); I did not check what Check word does there. Fix: in firstWordOf split only when the first part passes a live target
  (so a wrong word is checked whole, as before), and when Skip word fills in a word whose miss was cut short, drop or
  re-check its leftover strokes rather than keep them as the next word's start; add course.spec to the order's spec list.

- [MINOR] F-3. The "بنك written for أبي, then مهندس" pin in flow.spec ("TO-54 B") does not pin B's cut: with
  nextWordCut disabled (mutation B) it passes at both sizes, while the first B pin fails. On 580cb56 it fails at
  "مهندس set after Skip word", which is item C's behaviour. The report counts it as a B pin. Fix: call it a C pin, or
  make it write a case only the cut fixes.

- [MINOR] F-4. The CHANGELOG's G line says the first word of a New words part "is now checked for being another course
  word, as later words are". At 1368 that held in my probe (0 of 20 first checks before the gate was ready, against 19
  of 20 on 580cb56), but at 390 6 of 20 first checks on head were still graded by the shape check alone (10 of 20 on
  580cb56), the same three parts each time (ak1-c1, c4 and c9 New words 1), with the first check about 3.6 s after the
  part opened. The Known limits line on the first seconds of a lesson still covers it, so the Fixed line overstates.
  Fix: say "usually" and point to the Known limit, or build the first item's own scope first.

- [MINOR] F-5. padgate.spec.ts:416 (ذ on "Copy zāy" graded by the scorer alone, gate "passed") failed once in its slice
  on head (load 6.3) and once in 14 runs alone (load 4.8), and passed 14 of 14 on 580cb56 alone, the two run in turn at
  the same loads, 1.1 to 6.6 (specs/alone-padgate416.txt): "late" in place of "passed". It is a timing assertion on a loaded host, so I do not call
  it a fault, but G now builds models in idle slices while that pad is open, which can hold the recognizer for one
  model. Fix: re-run it on a quiet host on both commits; if head still fails more, keep the idle build off while a pad's
  own gate is running.

- [MINOR] F-6. A doc comment is orphaned: WritingExercise.tsx:92 "/** Render runs of Arabic inside an English hint in
  the Naskh face. */" now sits above the new WAIT_NOTE constant, not above withArabic. Fix: move it back.

- [MINOR] F-7. The README and CHANGELOG Known limits do not list B's residual (a wrong word much narrower than the word
  asked for still takes the next word with it, and a wrong word the line cuts short leaves its rest to the next word);
  the first half is stated only inside a Fixed line and features.md, the second nowhere. F's limit is covered only by
  the general line "Some other words are still accepted when their shape is close to the answer". R-147 makes both
  stated limits. Fix: one Known limits line for B's residual, naming both halves, and name the sentence line in F's.

CHECKS RUN
- Clean copy: git archive 87c496b into /tmp/ivv54, node_modules linked to /home/claude/wt/FLOW/node_modules.
  tsc --noEmit, eslint ., prettier --check .: exit 0 (static-tsc.txt, static-eslint.txt, static-prettier.txt, load
  0.2 to 1.4). vitest run: 64 files, 852 passed (static-vitest.txt). vite build twice: both cec0588c0d96…1a8b, equal
  to the committed dist (static-build.txt). For each of the 10 commits: 9 touch src/ and each committed dist equals a
  fresh build of that commit's tree; 3084778 changes only CHANGELOG.md and docs/features.md (distcheck.txt).
- Commits: 10, each with "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" and "Claude-Session: …"; no
  upstream for wt/TO-54 and no remote branch contains any of them; no change under .github/ or program-file/, none in
  src/writing/scorer.ts or tests/e2e/scorer.spec.ts.
- Pins on 580cb56 (its tree and dist, with head's tests and unit tests copied in) and on head, --workers=1:
  flow "TO-54 A" 2 failed / 2 passed (base: تخرجت never set, the 8 s wait for a set word times out); "TO-54 B"
  4 failed and the المطبخ guard 2 passed / 6 passed (base: the miss 1,290 ms after the next word's last pen-up against
  under 400; بنك: مهندس not set after Skip word); "TO-54 C, D, E" 6 failed / 6 passed (base: the next word not set
  after Skip word; أنا not set by Check word; no is-longer wait line); padgate "TO-54 G" 2 failed / 2 passed (base:
  "models not built while the card shows", 38 of them); today N-1 1 failed / 1 passed; writing K 1 failed / 1 passed;
  gamify L 1 passed / 1 passed; unit tests 9 failed of 106 / 106 passed (base: isSmallBody and nextWordStarts missing,
  the policy's two new values, and both N-2 tests). Files pins-base-*.txt, pins-head-*.txt.
- Mutations of head, each rebuilt (mkmut.sh): App.tsx position-to-key mapping reversed: gamify L fails (mut-L.txt);
  isSmallBody forced false (boundary.ts): flow "TO-54 A" fails at both sizes and 3 boundary unit tests fail
  (mut-SB.txt, mut-SB-unit.txt); Skip word's re-check of held strokes removed (WritingExercise.tsx): flow "TO-54 C"
  fails at both sizes (mut-C.txt); the is-longer class dropped (FlowLayer.tsx): flow "TO-54 E" fails at both sizes
  (mut-E.txt); nextWordCut disabled (WritingExercise.tsx): flow "TO-54 B" first test fails at both sizes, the بنك test
  and the guard pass (mut-B.txt).
- Spec slices on the clean copy at --workers=1 with CHROME_PATH=/usr/bin/google-chrome, each under 10 minutes,
  load 1.9 to 8.4 at their starts (specs/h-*.txt): writing 5, today 9, retry 11, gamify 9, recognize 10 (R-104's
  expected failure counted as passed), padgate 23 of 24, answers 3 of 5, course 18 of 19, words 12 of 13,
  course-writing 53, flow 153 (20 slices, including flow.spec's 560 ms lift test at both sizes). answers 3 and 4 of 5
  and words.spec:267 failed with ENOENT on Playwright's trace files: my own ad hoc runs in the same tree cleared its
  test-results folder; each passed when re-run alone with its own output folder (specs/rerun-answers-ak1-head.txt,
  6.3 min; rerun-answers-ak2-head.txt, 4.0 min; rerun-words-head.txt). course.spec:237 failed in its slice and in both
  runs alone on head and passed both runs on 580cb56 (specs/alone-course237.txt; F-2). padgate.spec:416, see F-5.
- F-2 traced: a scratch copy of the test with a dump of a decision log (window.__ivt, added to a scratch build of head
  by tools/mktrace.sh, never committed): "check button n=2 أنا 59" for كتاب, Skip word, then "check button n=13 بخير
  59" ("4 dots, your ink has 7").
- My ink (tools/ink.mjs): window.__qalam.skeletonStrokes called at 3 times the pad's size; each skeleton point assigned
  to the font component under it (getRefInfo labels); a body part with no skeleton there taken from the hook at 2, 4
  or 5 times, mapped back; a part missing at every size (the madda of آ) drawn as its own centreline from the font
  bitmap; a part whose skeleton covers under 93% of its pixels (the tops of د and ذ, the tail of ذ, part of ر, which the
  hook's 0.32 em floor drops at any size) replaced by its own thinned skeleton walked as one stroke. Bodies right to
  left, one stroke per joined group (an alif top to bottom), then dots, hamzas and madda right to left, 250 ms before
  each mark and 150 ms between bodies, real pen events through Chrome (pointerType pen). Width 0.7, 1.0 or 1.3 of the
  print, the word's baseline on the line, the next word one 0.3 em gap to the left, 200 ms after the last stroke. A
  second variant (INK_SPLIT) writes each skeleton piece of a joined group as its own stroke, as the cold run's ink did,
  which gives the small first strokes of friction 20. scratch/ink-viz.jpg shows nine words over their print.
- Probes (tools/probe.mjs): chain (every right word followed at once by the next, the last left to rest), restchain
  (every word left to rest), wrongnext (measure 1, then Skip word), wrongrest (measure 4), firstrest (measure 5 and the
  E rule). Item A: the cold run's D2 routes (ak1-c8 to c12, every Copy sentence) three times with the widths rotated,
  at both sizes, on head (A-head-*-D2-k0/1/2.jsonl); 12 more Write parts (ak1-c1, c5, c6, c7, c13; ak2-l2, l3, l5;
  ak3-l1, l5, l7, l9) on head (A-head-*-own-k0.jsonl); the 4 أنا pairs written as the other accepted answer on both
  builds (ALT-*.jsonl); split-piece ink on both builds (SPL-*.jsonl); every Copy sentence of every Write part in
  ak1, ak2 and ak3, every word left to rest, on head at both sizes (S-head-*-k0.jsonl: 1,296 words, 2 misses, the F-1
  word أشتاق and بنك at 0.7 at 390, which misses the same way on 580cb56). Every miss on head was re-run with the same
  seed and width on 580cb56 and on traced builds of both (trace-*.jsonl, diag-*.jsonl).
- Item G: tools/gpad.mjs, runs G-head-*-a/b.jsonl and G-base-*-a/b.jsonl, 1368 and 390 in turn, summary tools/gsum.py.
  Measures 1, 4 and 5: M1-*.jsonl (ak1-c2 to c8; two passes at 390, one at 1368), M4-*.jsonl (ak2-l1 to l3, two
  passes), M5s/M5n/M5l-*.jsonl (ak2-l4 to l6, ak2-l9, l10 and ak3-l2, ak2-l7 and l8), all on both builds; measure 2 is
  the item A chain runs on the D2 routes (A-head-* and A-base-*-D2-*.jsonl). Summaries tools/msum.py and asum.py.
- Item F: gatePad is called only from WritingExercise's single-pad check; the sentence line's flowCheck grades by the
  scorer alone, as on 580cb56.

LIMITS
- All ink is synthetic, from the README hooks. Mine keeps every part and writes each joined group in one stroke, so it
  rarely makes the small first strokes of friction 20; the split-piece variant does, and the order's cases were
  checked with it. Rates (measure 1's takes; F-1's 6 of 945 pairs written on and 1 of 1,296 words at rest) are for this ink only; only the owner's hand
  can settle them.
- F-1 was found by the probes, not searched for: I did not sweep every word followed by إلى, في or من at 1.3 written
  on. A last piece that passes as a short next word is the pattern; other pairs may show it.
- Two cores, shared by my own lanes (up to four browsers at once): most runs were at load 2 to 8. Timing figures are
  given with their load; padgate.spec:416 failed on head only, twice in 15 runs, which is not enough to settle (F-5).
- Measure 1's wrong words and items are my own choice (another course word in place of the first word of a Copy
  sentence of ak1-c2 to c8), not the cold run's; the cold run's and the seat's rates are beside mine for direction only.
- Item G's probe writes the first word 3.5 to 7.6 s after the part opens; a learner who writes later gets more idle
  time for the models.
- K part 2 (TO-56) and measure 3 beyond G were not re-measured; F's shadow gate was not rebuilt (it was not adopted, and
  head has no gate on the line).
- Not checked: real Edge, the Surface pen, Windows voices.
- Scratch copies (/tmp/ivv54*, the mutation and trace builds) are deleted at the end of this run; the traced builds'
  patch is tools/mktrace.sh.
