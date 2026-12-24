VERDICT: PASS WITH FINDINGS | TO-54 | round 2 (fix round 1, R-148) | confidence: high

IV&V of the TO-54 fix round, wt/TO-54 87c496b..0d4c532 (e076fd1, 1e357a1, 281bf38, 0d4c532), head 0d4c532, dist SHA-256
99fe905b26bd... (281bf38's). I did not build this work and edited nothing in it. Every figure below was produced in this
run on the shared host (2 cores, no synthetic load, R-132), with my round 1 ink and probe (round 1's tools copied to
verification/TO-54-r2-ivv/tools with results pointed there, plus probe2.mjs, which adds named cases, a uniform rest
between strokes and three Skip word plans). Builds: head = 0d4c532's dist, base = 580cb56's, old = 87c496b's. The
1-minute load is given with each figure. The host restarted once during the run; the runs it cut short (item G's
second run at 390, one alternate-answer item, flow slices 15 to 20) were resumed from disk. File names below are relative to verification/TO-54-r2-ivv/.

Both BLOCKERs are fixed and the bar holds: no right word is marked wrong on head that 580cb56 marks right, over the cold
run's D2 set, my 285 own pairs (round 1's 281 plus the 4 more a fixed chain now reaches) and my own short-next sweep of
97 sentences at 1.3, at both sizes. The seat's concern 2 is real but not new: it comes from the 0.6 s settle, which
580cb56 has too, and it acts the same on both builds with the same ink and timing. Two MINOR findings remain.

| Finding | Result | Evidence |
|---------|--------|----------|
| F-1 (BLOCKER) | FIXED | Probe, round 1's seeds, every named word at 1.3, body first, both sizes, written on and left to rest (4 items x 2 plans x 2 sizes): head 16 of 16 runs every word right; base 16 of 16; old misses in 14 of 16 (سأسافر both sizes, on and at rest, "This word has 1 dot. Your ink has no dots."; أشتاق both sizes, "7 dots ... no dots"; أسافر at 1368 on and at rest) (F1/*.jsonl, load 0.0 to 4.9). Pins: flow.spec "TO-54 IV&V F-1" 6 of 6 on head; on old 4 fail (سأسافر, أشتاق, both sizes) for that reason and أسافر passes there as the seat says (pins/head-F1.txt, pins/old-F1.txt, pins/old-errors/). The cut now runs only at the plain pause (`plain` in evaluate, boundary.ts `gracePending`). |
| F-2 (BLOCKER) | FIXED | course.spec:237 passes on head (30 s) and fails on old (pins/head-course237.txt, old-course237.txt). Round 1's six cut-short cases (أمي, هذه, ابن, أنا at 1368; ابن, أنا at 390), same seeds and widths: after Skip word the next word is set by itself on head 6 of 6, missed with the held rest on old 6 of 6, not checked on base 6 of 6 (F2/*.jsonl, load 1.6 to 3.2). Pins "TO-54 IV&V F-2" 4 of 4 on head, 4 of 4 fail on old with "Word 2 ... This word has 1 dot. Your ink has 3 dots." (and "2 dots ... 3 dots" for عمي). firstWordOf now splits only a first part that passes; keptAfterSkip fades a cut miss's rest. |
| F-3 (MINOR) | FIXED | Head with nextWordCut switched off and rebuilt (/tmp/ivv54r2m-B, SHA 8c378813...): "TO-54 B: a wrong word that kept the next word's strokes misses at once" fails at both sizes; the renamed "TO-54 C: بنك ..." and the المطبخ guard pass, 4 of 4 (pins/mutB-flowB.txt). |
| F-4 (MINOR) | FIXED | My G recount on head (gpad.mjs, two runs a size): 1368, 0 of 20 first checks before the gate was ready, 0 of 42 later (load 2.9 to 6.4); 390, 5 of 20 first checks (ak1-c1 twice, c10 twice, c5), 0 of 42 later (load 0.3 to 5.2); every right word graded right (124 of 124). Round 1 on the same probe: 580cb56 19 of 20 and 10 of 20, 87c496b 0 of 20 and 6 of 20. The CHANGELOG's "almost always ready" on a wide screen and "3 to 6 of 20 in testing" on a phone-size screen are true. Opening times unchanged: route to the first Write it 17 ms and 13 ms median, Write it to the pad 19 ms and 12 ms. |
| F-5 (MINOR) | FIXED (settled) | padgate.spec:416 run alone, head and base (580cb56's dist with head's tests) in turn: 10 of 10 each, load 1.6 to 4.5 (F5-padgate416-quiet.txt). The same at load 6.3 to 11.5 while my other lanes ran: head 5 of 10, base 2 of 10, every failure "late" for "passed" (F5-padgate416-loaded.txt). The failure is the host's, as R-134 and R-137 found for others, and head is no worse than 580cb56 at the same load. The `gateRunning` pause cannot stick: every gate result resolves (deadline timer, the run's catch, or cancel), and settle() runs once on result or cancel (padGate.ts gatePad). It is a mitigation, as the seat says. |
| F-6 (MINOR) | FIXED | WritingExercise.tsx: "Render runs of Arabic inside an English hint" sits above withArabic; WAIT_NOTE has its own comment. |
| F-7 (MINOR) | PARTLY FIXED | CHANGELOG Known limits names both halves of B's residual (cut short; much narrower still takes the next word). README Known limits names only the cut-short half. See N-1. |

THE BAR (R-148): right words written on, head, my ink

| Set | 1368 | 390 | Not right on head, and 580cb56 |
|-----|------|-----|--------------------------------|
| D2 routes (ak1-c8 to c12), widths rotated three times | 230 of 230 pairs, 97 of 97 at rest (load 1.6 to 11.4) | 156 of 157 pairs, 171 of 171 at rest (1.5 to 11.3) | سأترك before عملي at 0.7, 390: 580cb56 misses the same item and seed (round 1 A-base-390-D2-k2, n 24) |
| The cold run's D2 pairs within them | 22 of 22 pairs, 66 of 66 samples | 19 of 23 pairs reached, 50 of 51 samples | the same سأترك |
| The 4 أنا pairs, written as the other accepted answer | 15 of 15 samples | 13 of 13 samples | بنك at rest at 0.7, 390, after a right أنا عملت في: 580cb56 misses it the same way (round 1 ALT-base-390-k0, n 2) |
| My own routes, round 1's items, seeds and widths | 168 of 168 pairs, 69 of 69 at rest (1.3 to 3.9) | 117 of 117 pairs, 120 of 120 at rest (1.2 to 3.7) | none (round 1's one miss, لم at 1.3, is right now, so the chain reaches 4 more pairs: 285 against 281) |
| Short-next sweep: every Copy sentence of ak1 to ak3 with a word of 3 letters or fewer after another word (97), every word at 1.3 | 319 of 319 pairs (146 of them before a short word), 165 of 165 at rest (1.7 to 8.1) | 174 of 174 pairs (113 before a short word), 310 of 310 at rest (2.0 to 8.5) | none |

So no right word is marked wrong on head that 580cb56 marks right. 58 distinct short next words at 1368 and 47 at 390
were written on (في, كل, أن, من, إلى, يوم, إن, مع, على and others); the short-next positions not written on are those where
the next word at 1.3 did not fit on the line, so the word before was left to rest. Files bar/*.jsonl; summaries
tools/r2sum.py bar and tools/d2set.py head.

MEASURE 1 recount (item 5), my items, wrong words and widths; 580cb56 and 87c496b from round 1 with the same tool

| Size | Figure | 580cb56 | 87c496b | 0d4c532 | Seat (281bf38) |
|------|--------|---------|---------|---------|----------------|
| 1368 | Wrong word took the next word | 19 of 66 (0.9 to 3.3) | 5 of 66 (1.5 to 6.3) | 6 of 66 (4.2 to 11.4); 4 / 1 / 1 at 0.7 / 1.0 / 1.3 | 6 of 66 |
| 1368 | After Skip word: next word set / missed / nothing held | 0 / 0 (not checked) | 58 / 4 / 4 | 61 / 0 / 5 | 61 / 0 / 5 |
| 390 | Wrong word took the next word (two passes) | 31 of 118 (1.4 to 7.2) | 7 of 118 (4.4 to 8.0) | 8 of 118 (1.6 to 5.5); 6 / 1 / 1 | 8 of 118 |
| 390 | After Skip word: set / missed / nothing held | 0 / 0 | 110 / 2 / 6 | 111 / 0 / 7 | 111 / 0 / 7 |

Cut short: 4 at 1368 and 2 at 390 on all three builds. Head's takes are a subset of 580cb56's; the one take more than
87c496b at each size is أذاكر with كبيرة at 0.7 (concern 3). Files M1/*.jsonl.

CONCERN TRACES

Concern 2 (the settle, untraced by the seat). Not a BLOCKER: the right next word is taken as the retry on head and on
580cb56 alike, with the same ink and timing.
- Cause, traced on scratch builds of head and 580cb56 that log each boundary decision, each check and each pen-down on a
  missed word with its settle decision (tools/mktrace.sh): for these pairs the miss is found by the next-word rule
  partway through the wrong word, after its first, second or third stroke, on both builds, so it shows before the next
  word begins on 580cb56 too. The strokes after it are held only while each pen-up to pen-down gap, in event time, is
  under FLOW_SETTLE (600 ms; onFlowStrokeStart in WritingExercise.tsx). A longer gap makes that pen-down Try again:
  tryAgain takes the missed ink and every held stroke off the pad, and what follows is checked as the retry of the missed
  word, so the right next word is marked wrong and the retry is spent. With a 700 ms rest between every stroke, 6 of 7
  cases on each build went this way, with the same checks and settle decisions (gap 742 to 847 ms, held false on both;
  the seventh, ابن for طالبة at 390, the same on both) (C2/C2x-*-r700.jsonl).
- The seat's statement that B's cut shows the miss at the wrong word's own last pen-up while 580cb56 waits for the next
  word does not hold for the F-2 pins' pairs: with the pins' own ink (bodyFirstInk at 1.3, a scratch copy of flow.spec,
  tools/ivvc2-block.ts.txt) the miss came after the 3rd of 10 pen-ups for جامعة then أكبر and the 2nd of 8 for طالبة then
  عمي, on both builds, 80 of 80 runs.
- Rests of 100, 150, 200, 250 and 300 ms, run alone, head and base in turn: my ink, round 1's cut-short cases (4 at 1368;
  2 at 390, plus ابن عمي معيد, the F-2 pin's pair), 35 runs a build, load 0.2 to 1.4, largest gap 474 ms; the pins' ink, 2 pairs x 5 rests x 2 reps x 2 sizes, 40 runs
  a build, load 0.2 to 2.1, largest gap 416 ms. No run on either build took the next word as the retry. Head set the next
  word after Skip word in all 75; 580cb56 checked none (C2/C2-*.jsonl, C2/pin-*.jsonl). The seat's 2 of 40 at load 4 to
  5 fits late pen events pushing one gap past 0.6 s; I did not reproduce it within 100 to 300 ms at the load I had.
- What is head's own: in 11 of 184 measure 1 wrong words (the same 11 on 87c496b), B's cut shows the miss inside the next
  word, before its last stroke, where 580cb56 waits for the pause and takes the whole next word into the miss. There the
  rest of the next word is held under the same 0.6 s settle. Every one was set after Skip word in my runs (gaps under
  0.6 s). A pause of 0.6 to 1.2 s inside that next word, before its dots for example, would spend the retry on head; on
  580cb56 the same next word is already inside the first miss, so it is not a right word that 580cb56 marks right. See
  N-2.

Concern 1 (281bf38 keeps held strokes that do not pass). Confirmed.
- flow.spec:1634 ("Skip word keeps the stroke held in W1 as the start of the next word, at full ink") passes on head, 2 of
  2 (pins/head-flow1634.txt), and in its flow slice.
- A wrong next word written at once after a wrong word, then Skip word (ak1-c2 and ak1-c7, both sizes): where the next
  word's strokes were held, head checked none of them by itself, 0 of 36; old checked 34 of 36 and missed all 34. Half of
  the next word (the first half of its body strokes): head checked 0 of 24 held halves; old checked 8 of 24 and missed
  them. The only held strokes head checked were كل written whole (one body stroke, so "half" was the whole word), which
  passes and was set, 4 of 4 (C1/C1-*-wrongbad.jsonl, -wronghalf.jsonl, load 1.2 to 8.5).
- The Known limits line on Skip word before the next word is written is true: the wrong word alone, cut short, Skip word,
  then the right next word: checked with the rest and missed on head 6 of 6 ("Word 2 ... This word has 5 dots. Your ink
  has ..."), the same on 580cb56 6 of 6 (C1/C1-*-wrongskip.jsonl).

Concern 3 (أذاكر with كبيرة at 0.7 taken again). Confirmed the same on 580cb56: taken on head at both sizes (measure 1
and F2 runs), taken on 580cb56 at both sizes (round 1 M1-base, and F2/F2-base-1368 and -390 here), not taken on 87c496b
(round 1 and F2/F2-old-*). After Skip word nothing is held, so the next word waits, as on 580cb56. Not traced further.

CHECKS RUN
- Clean copy: git archive 0d4c532 into /tmp/ivv54r2, node_modules linked to /home/claude/wt/FLOW/node_modules. tsc
  --noEmit, eslint ., prettier --check .: exit 0 (static-tsc.txt, static-eslint.txt, static-prettier.txt). vitest: 64
  files, 853 passed (static-vitest.txt). vite build twice: both 99fe905b26bd76f4..., equal to the committed dist
  (static-build.txt). Dist against a fresh build of each commit of the round (distcheck.txt): e076fd1 aa28dd73... EQUAL,
  1e357a1 dbf18d13... EQUAL, 281bf38 99fe905b... EQUAL; 0d4c532 changes CHANGELOG.md only and no dist.
- Browser specs at --workers=1, CHROME_PATH=/usr/bin/google-chrome, one --output folder per run (specs/h-*.txt): writing
  5 of 5, today 9 of 9, retry 11 of 11, gamify 9 of 9, recognize 10 of 10 (R-104's expected failure counted as passed;
  :490 passed), padgate 24 of 24, answers 5 of 5, course 19 of 19 (:237 included), course-writing 53 of 53, flow
  163 of 163: 162 in the 20 slices, and :1202 at 390 ("لا هذا كتاب written at once, each word set right") failed once in
  slice 14 at load 5.1 on its timing assertion only (لا set right 401 ms after the pen-up, against under 400); run alone
  in turn with 580cb56 it passed 5 of 5 on head and 5 of 5 on 580cb56, both sizes each, load 0.7 to 2.0
  (specs/alone-flow1202.txt). Load 0.3 to 9.1 at the slices' starts; flow.spec's 560 ms test passed in its slice.
- Pins on head and on old (87c496b's dist with head's tests), files in pins/: as in the table above. On 580cb56's dist
  with head's tests: "TO-54 IV&V F-1" 6 of 6 pass (the cut was not there), course.spec:237 and flow.spec:1634 pass,
  "TO-54 IV&V F-2" 4 of 4 fail at "the next word set after Skip word" (580cb56 has no item C), so the F-2 pins guard C
  and the fade together (pins/base-*.txt).
- Scope: scorer.ts, its thresholds and tests/e2e/scorer.spec.ts unchanged (git diff 580cb56..0d4c532 empty for them);
  no content or course file changed, so no accepted answer removed (answers.spec 5 of 5); .github and program-file
  untouched by the branch; wt/TO-54 has no upstream and no remote branch contains e076fd1; all four commits carry
  "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" and the "Claude-Session: ..." trailer.

FINDINGS
- [MINOR] N-1. README Known limits does not name the second half of B's residual: "a wrong word written much narrower
  than the word asked for can still take the next word with it into its miss" is in the CHANGELOG's Known limits but not
  in README.md's (line 147 names only the cut-short half). The report's F-7 line says both files carry it. Fix: add that
  sentence to README.md's Known limits line, or correct the report.
- [MINOR] N-2. When B's cut shows a miss inside the next word (11 of 184 measure 1 wrong words on head; 580cb56 merges
  these at the pause), the rest of the next word is held only under the 0.6 s settle, so a learner who pauses 0.6 to
  1.2 s inside it, typically before its dots, has the next stroke taken as Try again: the held body goes and the retry is
  spent on the dots. Inferred from the traced mechanism (C2x) and the measure 1 timings, not run with such a pause.
  It is the same settle 580cb56 applies after any miss found at the next word's start, and no right word is marked wrong
  here that 580cb56 marks right, so it is not a BLOCKER. Fix: after a miss found by the cut, hold later strokes until the
  pen has rested for the pause rather than 0.6 s, and pin a body-then-dots next word with a 0.8 s rest before its dots.

LIMITS
- All ink is synthetic (mine, and the pins' bodyFirstInk for concern 2). Only the owner's hand settles rates.
- Concern 2 was not reproduced inside 100 to 300 ms rests: my quiet runs never pushed a gap past 0.6 s. The 700 ms run
  shows the mechanism; I did not raise the load to force it (R-132).
- The bar runs, measure 1 and the concern 1 runs overlapped with each other and with spec slices for part of the time
  (load up to 11.4 on some D2 slices); each figure carries its load. Timing-sensitive runs (concern 2, F-5's quiet
  alternation, the resumed G run) ran alone.
- 580cb56 was re-run live only where head missed or for the named cases (F1, F2, C1 wrongskip, C2, F-5); the rest of its
  column comes from my round 1 runs with the same tools, seeds and widths.
- The short-next sweep is my own definition (a next word of 3 letters or fewer), not the seat's word list.
- Not checked: real Edge, the Surface pen, Windows voices.
- Scratch copies (/tmp/ivv54r2*, the trace and mutant builds, /home/claude/ivv54r2tools) are deleted at the end of this
  run.
