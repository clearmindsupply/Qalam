# TO-54 report: the sentence line and the pad gate after the cold run's pen pass

STATUS (round 1, 87c496b): DONE WITH LIMITS. A met (the cold run's D2 set all right on head at both sizes); B cut (1368: 13 of 36 to 3 of 43; 390: 18 of 46 to 9 of 46) with its residual reported; C, D, E fixed and pinned; F tried and not adopted, with the reason; G measured before and after; J, K part 1 and L done; K part 2 measured and reported; measures 1, 2, 4, 5 restated; every check green but recognize.spec:490, the R-134 host limit, which fails alike on 580cb56.

Branch wt/TO-54 from 580cb56, 10 commits, head 87c496b, not pushed. Data, tools and their README: reports/TO-54-data/.
Host: 2 cores, shared; no synthetic load (R-132). The 1-minute load is given with every figure, from each run's own
record. Many of my runs overlapped (measures, spec slices and probes), so most head figures were taken at load 2 to 8,
against under 1 for the cold run: that is real load, recorded as it was, and it shows in the timings.

## FIX ROUND 1 (R-148)

STATUS (fix round 1): DONE WITH LIMITS. F-1 and F-2 fixed and pinned; the bar met: 0 right words marked wrong that
580cb56 marks right, over the D2 set, IV&V's 281 own pairs and a sweep of 77 sentences with a short next word at 1.3, at
both sizes; B's, C's and E's gains kept, measure 1 restated; F-3 to F-7 done. Limits and concerns at the end of this
section.

Branch wt/TO-54, four more commits from 87c496b: e076fd1, 1e357a1, 281bf38, 0d4c532. Head 0d4c532 (its dist is
281bf38's; 0d4c532 changes CHANGELOG.md only), not pushed. Data and tools: reports/TO-54-data/fr1/ (README.md there).
Builds measured: 281bf38's dist (99fe905b...), 580cb56's and 87c496b's. Ink: IV&V's (complete parts, one stroke per
joined group, body then marks), with IV&V's probe and pad tools copied to fr1/tools; my round 1 measure (the cold run's
items replayed, my ink) for measure 1 and the cold run's D2 replay. Runs overlapped (two probes and the spec slices), so
most figures were taken at load 2 to 6; each figure carries its load. The host restarted at about 08:16 UTC on Dec 24;
the runs it stopped (the rest of IV&V's own items at 390, item G's probe, my measures 1 and 2) were re-run from what was
on disk, at load 0.6 to 2.6.

### What changed

- e076fd1 (F-1): item B's cut runs only while the boundary waits the plain pause, or at its end, with no dots, hamza
  or parts still due by the grace (boundary.ts `gracePending`; `evaluate` in WritingExercise.tsx). A word written body
  first, its dots after, is no longer cut and checked without them.
- e076fd1 and 281bf38 (F-2): Check word splits off a first word only when that part passes a target; a wrong word is
  checked whole (`firstWordOf`). At Skip word, held strokes that pass as the next word all stay; when the strokes from a
  next-word start pass as it, the strokes before that start (the rest of a miss that was cut short) fade; held strokes
  that do not yet pass stay as the next word's start, as on 580cb56. Item C's check after Skip word runs only on strokes
  that pass (`keptAfterSkip`). e076fd1 first faded every held stroke that did not pass; flow.spec:1634 ("Skip word keeps
  the stroke held in W1 as the start of the next word, at full ink") failed on it in the spec slices
  (fr1/specs/on-1e357a1/fr1-flow-6of20.txt), and 281bf38 keeps them.
- e076fd1 (F-3, F-6, F-7, F-4): the بنك then مهندس pin is named as C's; the comment is back above `withArabic`; Known
  limits in the CHANGELOG and README name a wrong word cut short and what Skip word keeps; features.md and the B, C, D
  and G lines of the CHANGELOG say what the line now does. 0d4c532 gives the phone-size G figure as measured.
- 1e357a1 (F-5): the Runner's idle build of the lesson scope's models waits while a gate check runs (padGate.ts
  `gateRunning`).

### Evidence per finding

- F-1: flow.spec "TO-54 IV&V F-1" (سأسافر, أسافر, أشتاق at 1.3, every body stroke before the hamza and dots, left to
  rest and before إلى, x 2 sizes) passes on 281bf38 and on 580cb56 (6 of 6) and fails on 87c496b for سأسافر and أشتاق at
  both sizes (أسافر passes there and stays as a guard) (pins-F1.txt, specs/fr1-flow-*.txt). With IV&V's probe and ink the
  three words at 1.3, written on and left to rest, are right 12 of 12 on 281bf38 (F1/F1-final-*, load 3.7 to 5.6); on
  87c496b سأسافر misses written on and at rest ("This word has 1 dot. Your ink has no dots.") (F1/F1-old-*). The F-1 cases
  in IV&V's own D2 runs (سأسافر at 1.3, once at 1368 and twice at 390; القادمة at 1.3 at 1368) are right on 281bf38.
- F-2: course.spec 19 of 19 on 281bf38, :237 included (specs/fr1-course-*.txt). IV&V's six measure 1 cases whose next
  word missed after Skip word on 87c496b (أمي, هذه, ابن, أنا at 1368; أنا, ابن at 390) set the next word on 281bf38, 6 of
  6 (F2/F2-final-*, load 3.3 to 4.0); measure 1 below has 0 next words missed after Skip word (87c496b: 4 of 66 and 2 of
  118). Pins: flow.spec "TO-54 IV&V F-2" (جامعة for أنا, طالبة for ابن, at 1.3, x 2 sizes) assert the cut-short miss, Skip
  word and the next word set by itself; 12 of 12 at load 4.3 on 281bf38, 8 of 8 fail on 87c496b (pins-F2.txt).
- F-3: with B's cut switched off in a scratch build, "TO-54 B: a wrong word that kept the next word's strokes misses at
  once" fails at both sizes (a real B pin), and the renamed "TO-54 C: بنك written for أبي, then مهندس" passes (mut-B.txt).
- F-4: the CHANGELOG's G line says the first check is "usually" gated, almost always on a wide screen, and on a
  phone-size screen "some first checks still come before it is ready (3 to 6 of 20 in testing)": IV&V's 6 of 20 on
  87c496b, and 3 of 20 on 281bf38 with IV&V's gpad.mjs (G-fr1-390-a/b, load 0.8 to 2.6); 1368, 0 of 20 first checks and
  0 of 42 later checks before ready (G-fr1-1368-a/b, load 1.1 to 3.1); opening medians 9 to 10 ms to the first Write it,
  7 to 10 ms to the pad. The Known limit adds that it happens more on a phone-size screen.
- F-5: padgate.spec:416 alternated in blocks of 5 on 1e357a1 (padGate.ts and Runner.tsx as at head), 580cb56 and
  87c496b: 15 of 15 on each, load 0.04 to 3.94 (F5-padgate416.txt). IV&V's 2 of 15 failures on 87c496b did not occur on
  a quiet host on any build, so the `gateRunning` pause is a mitigation, not a measured fix. padgate 24 of 24 in the
  281bf38 slices.
- F-6: the "Render runs of Arabic inside an English hint" comment sits above `withArabic` (WritingExercise.tsx:99);
  WAIT_NOTE is above it, with its own comment.
- F-7: CHANGELOG Known limits and README Known limits: a wrong word written with the next word right after it is now
  and then cut short; the miss marks only its first letters; Try again clears the rest; after Skip word the rest fades
  when the next word's ink passes as that word, and stays as the next word's start when Skip word is pressed before the
  next word is written; a wrong word much narrower than the word asked for can still take the next word.

### The bar: right words written on, 281bf38

| Set (IV&V's ink unless named) | 1368 | 390 | Not right, and on 580cb56 |
|---|---|---|---|
| D2 routes (ak1-c8 to c12), all three widths | 308 of 308 pairs, 128 of 128 at rest (0.8 to 8.6) | 156 of 157 pairs, 171 of 171 at rest (0.8 to 8.6) | سأترك before عملي at 0.7, 390: misses on 580cb56 and 87c496b too (2 of its 3 dots read; IV&V found the same) |
| IV&V's D2 pairs, by IV&V's own keys | 226 of 226 | 153 of 154 | the same سأترك |
| IV&V's own items exactly (12 routes, IV&V's item numbers, so its widths) | 166 of 166 pairs, 71 of 71 at rest (2.4 to 5.5) | 117 of 117 pairs, 120 of 120 at rest (0.9 to 5.5) | none; IV&V had لم at 1.3 not right on 87c496b, right here |
| IV&V's own routes, more widths (resumed slices) | 299 of 299, 125 of 125 | 275 of 275, 280 of 280 | none |
| Short next word sweep: 77 Copy sentences of ak1 to ak3 with a short word after another word, every pair at 1.3 | 260 of 260 pairs, 138 of 138 at rest (2.0 to 6.1) | 142 of 142 pairs, 255 of 256 at rest (1.9 to 5.9) | ذلك at rest, 1.3, 390: misses alike on 580cb56, 87c496b and 281bf38 ("This word has 2 dots. Your ink has 1 dot.", the ink) (base/SW-*-dhalika) |
| The cold run's D2 items replayed (my ink) | 23 of 23 (0.8 to 1.1) | 40 of 40 (1.1) | none |

So no right word is marked wrong on 281bf38 that 580cb56 marks right in these sets. IV&V's own pairs: 281 (164 at
1368, 117 at 390); my exact run writes the same items and records 166 and 117 pairs, since a chain that sets every word
judges each pair it reaches.

### Measure 1 restated, and the gains kept

IV&V's tool, items, wrong words and widths (M1-fr1-*; 580cb56 and 87c496b from IV&V's M1-base-* and M1-head-*):

| Size | Figure | 580cb56 | 87c496b | 281bf38 |
|---|---|---|---|---|
| 1368 | Wrong word took the next word | 19 of 66 (0.9 to 3.3) | 5 of 66 (1.5 to 6.3) | 6 of 66 (2.5 to 5.0) |
| 1368 | After Skip word: next word set / missed / nothing held | 0 / 0 (not checked) | 58 / 4 / 4 | 61 / 0 / 5 |
| 390 | Wrong word took the next word (two passes) | 31 of 118 (1.4 to 7.2) | 7 of 118 (4.4 to 8.0) | 8 of 118 (2.4 to 5.0) |
| 390 | After Skip word: set / missed / nothing held | 0 / 0 (not checked) | 110 / 2 / 6 | 111 / 0 / 7 |

Cut short: 4 at 1368 and 2 at 390 on all three builds. The one more taken at each size is أذاكر with كبيرة at 0.7:
87c496b's cut caught it, 281bf38 does not, and 580cb56 takes it too; not traced.

My measure (the cold run's items replayed, my ink; I-*-D1*): 1368, took the next word 3 of 43, +1 cut short (round 1
on 11c1a80: the same; 580cb56: 13 of 36, +1), after Skip word 40 set, 0 missed, 3 with nothing held (round 1: 39, 1,
3), load 0.8 to 1.4; 390, 9 of 46 (round 1: 9 of 46; 580cb56: 18 of 46), after Skip word 30 set, 6 missed, 10 with
nothing held, load 0.6 to 1.6. The 6 missed next words (أنظف, أحب, لا, المدينة in D1c) miss the same way on 580cb56 when
Check word is pressed (diag-390-D1c): this ink's next words do not pass on their own there. On 281bf38 the line no
longer checks 4 of them by itself after Skip word (they do not pass), so 35 of 46 are checked by themselves against 39
in round 1; the measure then presses Check word.

B is kept (above); C is kept for next words that pass as the next word; E's code is unchanged, and flow.spec "TO-54 E"
passes in the 281bf38 slices. Measures 2, 4 and 5 were not re-run beyond the bar; F-1 and F-2 touch only the cut and
Skip word, which measures 4 and 5 (a word left to rest) do not reach.

### Checks

- tsc, eslint ., prettier --check . exit 0; vitest 853 of 853 (a gracePending test added) (static.txt).
- dist equals a fresh build at every commit that touches src/: 12 of 12 EQUAL; 3084778 and 0d4c532 change no src
  (distcheck.txt). Every commit carries both trailers (14 of 14). scorer.ts, its thresholds and scorer.spec unchanged;
  .github and program-file untouched by the branch; nothing pushed.
- Spec slices at --workers=1 on 281bf38's dist (specs/fr1-*.txt, load 1.9 to 7.2): flow 163 of 163 (20 slices), course
  19 of 19, answers 5 of 5 (only its known cuts), padgate 24 of 24, writing 5 of 5, retry 11 of 11, recognize 10 of 10
  (:490 passed this time), course-writing 53 of 53, today 9 of 9, gamify 9 of 9, words 13 of 13.

### Limits and concerns

- A wrong word cut short whose next word is not yet written when Skip word is pressed: its rest stays as the next word's
  start and is checked with it (580cb56 kept it too). It is in Known limits; telling it from a next word only begun
  would need the scorer to judge partial ink.
- Seen while making the F-2 pin, not traced: with 150 ms rests between strokes at load 4 to 5, the miss for the wrong
  word sometimes showed before the next word began, the 0.6 s settle ran out under late pen events, and the right next
  word was taken as the retry and marked wrong for the word before (2 of 40 runs, a screenshot shows "You wrote أَكْبَر" in
  the retry; 5 more of the 40 failed because the miss was not cut short that time). B's cut can show a miss at the wrong word's own last pen-up, before the next word; on 580cb56 the miss
  waits for the next word's first pen-up or the pause. The pins now write without rests (12 of 12). This needs a trace
  and IV&V's look; I did not change the settle.
- C now checks by itself only held ink that passes as the next word. A next word written wrong before Skip word, or
  only begun, waits for more ink or Check word, as on 580cb56.
- أذاكر with كبيرة at 0.7 is taken again at both sizes (one case in each measure 1 set), untraced.
- F-5's failure did not reproduce on any build at load up to 3.9; the mitigation is untested against it.
- Some chain slices resumed under the n-shift in IV&V's probe and wrote items again at another width; they are extra
  samples, listed apart in the bar. The exact own run uses IV&V's item numbers.
- All ink is synthetic (IV&V's and mine); the owner's hand is still the test that matters.

## First: the cold run's ink was missing parts at 390

The cold run took the README hook `window.__qalam.skeletonStrokes` at the pad's own size. On the 390 sentence line the
hook's floor of 40 px on body pieces dropped short pieces: the ink had no alif for أنا, هذا, أعمل, أكبر and أمريكية and
no body at all for إذا (its hamza and dot only); at 1368 only أمريكية's alif was missing (`tools/inkcheck.mjs`). As R-145
asks, TO-54's ink is the cold run's, byte for byte where every part is present (same seeds), with each missing part (by
getRefInfo's main parts) taken from the hook at 2 to 6 times the pad's size and mapped back. آدم's madda is still
missing at 6 times. A part only shortened, such as ذ's tail (R-90's P3 artifact), is not caught by this check.

Every figure below uses this ink. "Base" is 580cb56 with the same ink and method, so base to head is the code, and the
cold run to base is the ink. Measure files that replay the cold run take its items by sentence (KMAP), since TO-53
reordered the Write parts: each sentence gets the cold run's width, seed and wrong words.

## Items

**A. Right words written on at once (friction 20).** Cause of each of the cold run's 8 cases at 390, and its 1 at 1368:
- هذا هو (0.7 and 1.0 of the print's width), إذا كان (1.0 and 1.3) and سوف أعمل (0.7): the ink had no alif in هذا and
  أعمل and no body in إذا. With every part present all five are right on 580cb56 (base-390-D2a). Not the app's.
- تخرجت من, أنا عملت, سأترك عملي (0.7); عندي زميل and أنا أفضل (0.7), which the old ink happened to pass; and 1368's
  أكبر من (0.7): the next word's first stroke (the م of من, the ع of عملت and عملي, the ز of زميل, the alif of أفضل) at
  0.7 of the width is 0.18 to 0.25 em, under the dot size of 0.3 em, so the next-word rule never weighed it
  (`isDotMark`), and the right word was checked with the next word at the pause, and missed. The trace shows this for
  all six (diag-*-D2a-trace.jsonl).
- Fix (f65dfed): a dot-sized stroke that spans 0.15 em or more and sits on the line (its bottom within 0.12 em of the
  baseline, its top above it) is a small body, weighed like any stroke; dots, hamzas and taps never are (`isSmallBody`).
- The cold run's D2 set: 390, base 33 of 38 right (the 5 at 0.7 above; base-390-D2a and D2b, load 0.0 to 0.8), head 40
  of 40 (I-390-D2a, load 2.3 to 6.1; the two أنا سوف items, whose model TO-53 changed, are in head's 40 and not in
  base's 38). 1368, base 21 of 22 (diag-1368-D2a, load 0.3 to 2.8), head 22 of 22 (I-1368-D2a, load 3.2 to 5.4).
  Every width: head 17 of 17 at 0.7, 15 of 15 at 1.0, 8 of 8 at 1.3 (390).
- Still marked wrong, at rest rather than written on: هذا at 1.3 left to rest misses in the cold run and on head alike
  (I-*-D5*, M-*-D5*, once per run). Its cause is the ink: the hook's skeleton drops ذ's tail (R-90's P3 artifact); with
  the 208 px skeleton flow.spec uses ("TO-42A A, 40A-01: هذا ... at 0.8x, 1x and 1.3x") it is right.

**B. A wrong word swallowing the next word (friction 19).** Three causes, from the traces (`tools/d1why.py`, `joins.py`):
(1) the next word's first stroke under the dot size, as in A; (2) a stroke of the next word joined the wrong word
because it raised the wrong word's score, by R-75's margin of 8, or within the word's reach by the 1 point allowed to
ink that passes nothing (كتب written for درست: التجارة's alif lifts it 76.3 to 78.9); (3) a wrong word narrower than the
size floor, 0.6 of the target's centreline (طالبة for مصري at 0.7: 1.23 against 1.25 em), which the next-word rule may
not end. Fixes: A's small body for (1); for (2) (3f067a6, 120761b), at a pen-up or at the pause, ink that passes no live
target is cut at a next-word start (a weighed stroke past the gap, the widest gap first) when the strokes from there
pass a target of the next word and the strokes before could be a word (`splittable`). (3) is not changed: ending ink
under the floor would cut words written in parts, the reason for the floor (R-87, R-90).
- Measure 1 on head against base (same ink and items): 1368, 3 of 43 took the next word (+1 cut short) against 13 of 36
  (+1); 390, 9 of 46 against 18 of 46 (by width at 390: 0.7, 5 of 18 against 12 of 19; 1.0, 3 of 16 against 4 of 16;
  1.3, 1 of 12 against 2 of 11).
- What remains: mostly (3) at 0.7, and the rule ending a wrong word partway into the next word (بنك for أبي, ended at
  مهندس's س after its م joined by R-75's margin). A fix for the latter (8cfe365: end at the earliest word-sized start)
  turned a clean miss into a cut-short one in the 390 replay (جامعة for عائلة at 1.3, cut at its own piece gap;
  J-390-D1b), so 11c1a80 dropped it; it is a stated residual in the CHANGELOG and features.md.
- Promptly: a cut miss shows at the pen-up of the stroke that completes the next word, not a pause after it; a merge that
  remains still shows at the pause (1368: 4.6 to 5.9 s after the next word began, median 5.4; 390: 2.3 to 4.5 s).
- Skip word keeps the next word: after Skip word the next word was right 39 of 43 at 1368 (base 22 of 36) and 30 of 46
  at 390 (base 21 of 46).
- Pins: flow.spec "TO-54 B" (prompt miss under the wrong word alone, the next word kept; "بنك ... مهندس"; and a guard,
  المطبخ written wide then أكبر, which the first version of the cut refused in the D2 replay, set right). The first two
  fail on 580cb56.

**C. The next word after Skip word (friction 23).** Strokes held during a miss are checked by themselves after Skip
word, after a rest counted from the press (the learner stopped to read the miss). Checked by itself without Check word:
1368, 40 of 43 (base 0 of 36, cold run 0 of 37); 390, 39 of 46 (base 5 of 46, cold run 4 of 43). Pinned (flow.spec
"TO-54 C", fails on 580cb56).

**D. Check words as I write off (friction 24).** Check word splits the unchecked ink by the next-word rule and checks
each word in turn; a miss holds the rest as the next word's start. Pinned (flow.spec "TO-54 D", fails on 580cb56).

**E. Waits of about 1.75 times the pause (friction 25).** The rule, now stated in docs/features.md: the line waits the
pause after the last stroke; when the ink has fewer dots or hamzas, or fewer pieces, than the word could have, it waits
three quarters of the pause longer (1.23 s at Short, 2.1 s at Normal, 3.5 s at Long) so they can be added. While it waits
that longer time the saffron line is dotted and the bar says "Waiting a little longer for any dots or hamza." or
"Waiting a little longer for the rest of the word." The wait itself is kept: removing it would cut words whose dots come
after a look (TO-28's slow writer). Pinned (flow.spec "TO-54 E", fails on 580cb56). With the full ink, fewer first words
get the longer wait at 390 (Short 1 of 25 against the cold run's 8 of 24; Normal, the D5n run, 3 of 21 against 10 of
22): أنا with its alif has as many pieces as the word, so the pieces grace no longer applies.

**F. A recognizer gate for a word left to rest (friction 21): tried, not adopted.** A shadow gate (logged, never acted
on) in a diagnostic build: G1 as on pads (beats the runner-up by 10 and outscores the target; gate twins never named), the
live words never refused, a 4 s budget so the recognizer always answered; with the live words' lesson scope and with the
item's own lesson scope, as a pad has. Right words: it refused none of 187 first words left to rest in the cold run's
method (F-390-first, F-1368-first, F2-390-first) and none of the 3,383 words of the answers.spec replay, every module,
with either scope (F-answers-gate.jsonl, F2-answers-gate.jsonl; the replay copy is
tools/F-answers-gate.spec.ts.txt). Wrong words accepted at rest: it refused none of the 6 (لكن as أنا 4 times, نوم,
أجد; F-*-D4a, F2-*-D4a): with the item's scope لكن is named at 100 but كان scores 91 to 92, and نوم 96 against نعم 90,
under G1's margin of 10, and أجد ranks nothing. So it meets the never-refuse bar but fixes no case, and it would add up to
400 ms to every word left to rest. Reaching لكن would need a margin under 8, which R-113 and R-137 set at 10 after lower
margins refused correct ink on pads. Friction 21 stays open: head accepts 2 of 24 at 1368 and 4 of 24 at 390, as base
does; the cold run's fifth at 390 (أجد at 0.7) was its missing alif.

**G. The pad gate at a part's first check (friction 27).** The Runner builds the set's writing items' lesson scopes in
idle time from the moment it opens, one word per idle slice and never while a pointer is down; the item's own build then
finds them (2cb008b). A first version worked out the scopes during the Runner's render, which builds the course index on
its first call, and the first card's Write it came 238 ms after the route opened against 33 ms; 87c496b moved that into
the first idle slice. Measured with `tools/pad54.mjs` (the cold run's pad.mjs plus the opening times), on the New words 1 parts of Part One chapters 1 to 11, 3 pads each, base and head runs alternating (G-*.jsonl). First checks of a part graded before the gate was ready (late for models): 1368, base 9 of 11 (the cold run's figure) and head 4 of 11; 390, base 4 of 11 and head 2 of 11. Later checks: 1368, 9 of 22 and 0 of 22; 390, 1 of 22 and 0 of 22. Check to grade, median: 120 and 91 ms (1368), 79 and 81 ms (390). The opening: route to the first card's Write it, median 37 ms (24 to 103) on base and 53 ms (22 to 247) on head at 1368, 37 (25 to 163) and 43 (29 to 393) at 390; Write it to the pad on a part's first item, 325 and 301 ms at 1368, 161 and 227 ms at 390. Loads: base 0.4 to 7.0 and head 1.0 to 7.0 at 1368, 3.0 to 5.1 and 3.0 to 4.2 at 390. The medians are within the noise of the load; the head's highest opening times (247 and 393 ms) came in runs beside spec slices, and a model built in an idle slice can hold a tap for one model, about 30 to 80 ms. The first checks still late on head came about 10 s after the route opened, before the lesson's 38 or so models were built in the idle time the probe left (it writes about 100 ms after the pad opens). Pinned (padgate.spec "TO-54 G": every scope word built while the first card shows,
the first check not late for models; fails on 580cb56).

**H. The next-word promise.** docs/features.md and the CHANGELOG say the word before is checked as the pen lifts from
the next word's first stroke, within 0.4 s of that lift, after the time that stroke takes.

**J (R-144).** N-1: a finished Today played again and fully skipped says "Today stays done from earlier", chosen from the
live Today store (today.spec, fails on 580cb56). N-2: recordPart merges the keyed written list across a changed total; a
record with no list stays as it is (badges.test at total + 1, fails on 580cb56).

**K (R-145).** Part 1: a single Copy pad's miss is explained against the item's own word; the الشاي pad now says Answer
الشَّاي (writing.spec, fails on 580cb56). Part 2, measured, not fixed: on the 18 single-word Copy pads of the course that
accept another answer (`tools/ksweep.mjs`; ink with every part present, k = 0.8, 1, 1.2; G1 with its models built), ink
with its last letter dropped was accepted 45 of 108 times at 1368 (24 of 54 from another answer, 21 of 54 from the item's
own word, load 2.4 to 3.7) and 48 of 108 at 390 (27 and 21, load 3.3 to 3.7); G1 refused 6 (صا as ما); every complete
accepted ink passed, 108 of 108 at each size. The scorer passes a word without its last letter whether it is the item's
own word or another answer (فطو on فطور 93, أصب on أصبح 90, المدار on المدارس 82), so the fix belongs to the shape check,
which this order may not change, and needs a completeness test measured against right inks with a short last letter.

**L (R-146).** gamify.spec writes only ak1-c1's Trace with the pen and expects exactly its review key and "1 of 10
sentences"; reversing the place-to-key mapping in App.tsx fails it (shown in this run). The CHANGELOG's two lines on
Listen and write items playing the new form are now one.

**I. The cold run's measures 1, 2, 4 and 5, restated.** Same method and summarizers (`tools/isum.py` reproduces the cold
run's figures from its own files). Head runs: I-*.jsonl, on 11c1a80's dist (c677473c…), which is head's but for when
item G works out the scope; base runs: diag-* (580cb56 with the decision trace) and base-*.

| Size | Measure | Cold run (load) | Base, full ink (load) | Head (load) |
|---|---|---|---|---|
| 1368 | 1. Wrong word, next at once: took the next word | 13 of 37, +1 cut short (0.2 to 0.5) | 13 of 36, +1 (1.9 to 4.5) | 3 of 43, +1 (2.3 to 7.9) |
| 1368 | 1. Next word checked by itself after Skip word | 0 of 37 | 0 of 36 | 40 of 43 |
| 390 | 1. Same, wrong word first on the line (D1b, D1c) | 16 of 43 (13 of 36 as reported) (0.0 to 0.4) | 18 of 46 (2.6 to 3.4) | 9 of 46 (4.5 to 7.5) |
| 390 | 1. Next word checked by itself after Skip word | 4 of 43 | 5 of 46 | 39 of 46 |
| 1368 | 2. Right word, next at once: judged right | 22 of 23; 59 ms after the next word's first pen-up (0.1 to 1.0) | 21 of 22; 59 ms (0.3 to 2.8) | 22 of 22; 96 ms, max 161 (3.2 to 5.4) |
| 390 | 2. Same | 32 of 40; 57 ms (0.4 to 0.7) | 33 of 38; 52 ms (0.0 to 0.8) | 40 of 40; 95 ms, max 314, 21 of 40 within 400 ms of pen-down (2.3 to 6.1) |
| 1368 | 4. Wrong word left to rest | 22 marked, 2 accepted, median 2,107 ms (0.2 to 0.5) | 22, 2, 2,110 (1.6 to 3.8) | 22, 2 (لكن twice), 2,112 (4.5 to 5.7) |
| 390 | 4. Same | 19 marked, 5 accepted, 2,108 (0.3 to 0.5) | 20, 4, 2,114 (4.1 to 4.5) | 20, 4 (نوم, لكن twice, أجد), 2,111 (5.0 to 6.9) |
| 1368 | 5. First word, pen-up to check: Short / Normal / Long (medians; longer waits) | 711, 5 of 25; 1,209, 16 of 62; 2,011, 7 of 15 | not run | 717, 3 of 25; 1,227, 13 of 55; 2,085, 7 of 15 (3.8 to 5.0) |
| 390 | 5. Same (Normal: the D5n run) | 707, 8 of 24; 1,209, 10 of 22; 2,009, 6 of 15 | not run | 731, 1 of 25; 1,247, 3 of 21; 2,076, 6 of 15 (4.7 to 6.3) |

The wrong-word cost (R-117, R-119) is measure 1's first row at each size. The head timings (95 ms against 57 ms after
the pen-up, and medians 20 to 75 ms over the pause) were taken at load 2 to 7, against under 1 for the cold run.

## Commits (wt/TO-54, oldest first)

- 50993d7 fix(progress): J and L.
- f65dfed fix(flow): A, C (code), D, E, H.
- 2cb008b fix(padgate): G.
- 3f067a6 fix(flow): B, the cut at the next word, and C's pin.
- 00f155a fix(writing): K part 1.
- 120761b fix(flow): B, the cut only after strokes that could be a word (the المطبخ guard).
- 8cfe365 fix(flow): B, the earlier cut (reverted).
- 3084778 docs: B's residual.
- 11c1a80 revert(flow): the earlier cut dropped; its pin kept.
- 87c496b fix(padgate): G, the scope worked out in idle time.

Every commit that touches src/ carries a dist equal to a fresh build of its own tree (`tools/distcheck.sh`,
TO-54-data/distcheck.txt: 10 of 10 EQUAL; 3084778 changes no src).

## Files

- src/writing/boundary.ts (isSmallBody, SMALL_BODY_EM, ON_LINE_EM, nextWordStarts), src/writing/boundary.test.ts
- src/exercises/WritingExercise.tsx (expectFor, firstWordOf, checkWordNow, nextTargetsOf, nextWordCut, Skip word's held
  strokes, the longer wait's note, the single pad's own-word miss), src/exercises/FlowLayer.tsx, src/styles.css
- src/exercises/Runner.tsx (setScope, useSetModels, TODAY_STILL_DONE), src/App.tsx, src/course/progress.ts,
  src/course/badges.test.ts
- tests/e2e/flow.spec.ts, padgate.spec.ts, today.spec.ts, gamify.spec.ts, writing.spec.ts
- CHANGELOG.md, docs/features.md, dist/index.html
- program-file/reports/TO-54-report.md, program-file/reports/TO-54-data/ (README.md, tools/, measure and spec files)

## Evidence per criterion

1. **A** (no right word marked wrong in the cold run's D2 set, or each remaining case reported with its cause; pinned):
   MET. Head 40 of 40 at 390 and 22 of 22 at 1368 (I-390-D2a, I-1368-D2a); each of the cold run's 9 cases has its cause
   above (5 were the ink's missing parts; 4, plus 2 the old ink hid, the small first stroke, fixed). Pins: boundary.test
   "TO-54 A", flow.spec "TO-54 A" at both sizes (fails on 580cb56, shown in this run).
2. **B to E** (each fixed and pinned by a test that fails on 580cb56, or reported with its cause): B, cut and pinned
   (flow.spec "TO-54 B", 2 tests x 2 sizes fail on 580cb56), with its residual reported (wrong words under the size floor;
   the split inside the next word); C, D, E fixed and pinned, each failing on 580cb56 at both sizes (shown in this run).
3. **F and G**: F tried as a shadow and not adopted, with the reason (it refuses no right word in 187 first words and
   3,383 replay words, and none of the 6 wrong words either). G's first-check rate and opening time measured before and
   after at both sizes (1368: 9 of 11 late to 4 of 11; 390: 4 of 11 to 2 of 11; opening medians 37 to 53 ms and 37 to
   43 ms, with loads).
4. **Measures 1, 2, 4, 5** restated at both sizes beside the cold run's, with base and the load: the table in item I.
5. **Checks**: tsc, eslint ., prettier --check ., vitest (852 tests) green at 87c496b (specs/static-head.txt, load 0.8
   to 7.6); the build is green and dist equals a fresh build at every commit that touches src/ (distcheck.txt, 10 of 10).
   Spec slices at --workers=1 on the final dist: flow 151 of 151 (20 slices), answers 5 of 5 (only its known cuts), padgate 24 of 24, writing 5 of 5, retry 11 of 11, course-writing 53 of 53, today 9 of 9, gamify 9 of 9, recognize 9 of 10 (specs/h4-*.txt, load 0.4 to 7.2; slice 19 of flow was cut by the host restart at 23:06 UTC and re-run). recognize.spec:490 (250 ms) failed in its slice (301 ms, load 2.1), and alone at load 1.0 to 1.3 it failed on head twice (267, 270 ms) and on 580cb56 once of twice (263 ms; passed once): the R-134 host limit, in code TO-54 does not touch (specs/h4-recognize-490-alone.txt); the 5 recognize tests that its failure stopped passed in a re-run without it (h4-recognize-rest.txt, 9 passed).

## Limits

- All figures use synthetic ink from the README hook (TO-51's, with missing parts restored). Only the owner's hand can
  settle how often A's small first stroke, B's merges, and F's accepted wrong words happen.
- B: a wrong word under the size floor (0.6 of the target's centreline) still takes the next word with it and misses at
  the pause; so does a wrong word the rule ends partway into the next word. Most remaining cases are at 0.7 of the width.
- B's cut asks the scorer for the ink and the tail at each pen-up while a kept word has a next-word start past the gap:
  one or two more scorer runs (30 to 90 ms each) at those pen-ups.
- C counts the rest from the Skip word press, so a word the learner had finished before the miss waits one more pause.
- E keeps the longer wait; it only says why.
- G: a learner who taps Write it and checks within a second or two of opening a part can still be graded by the shape
  check alone (4 of 11 first checks at 1368, 2 of 11 at 390, from a probe that writes at once). The set's models are
  built in idle time for the whole set; for Today, Review or a drill that spans many lessons that is more models than one
  lesson's, still one per idle slice.
- K part 2 (last letter dropped) is the scorer's and stays as measured.
- هذا at 1.3 left to rest misses with this ink (ذ's tail missing from the hook's skeleton), as in the cold run.
- Head timings were taken at load 2 to 7 (my overlapping runs); the cold run's at under 1. recognize.spec:490 fails on
  this host on head and on 580cb56 (R-134); flow.spec's 560 ms test (R-137) passed in its slice.

## Not done

- F is not adopted (see item F); the gate would need a margin under 8 to reach لكن, which is a ruling, not a seat call.
- K part 2 not fixed (scorer).
- No dedicated browser pin for the inner split (بنك ended at مهندس's س): with the flow specs' 208 px skeleton ink the
  case does not occur, and the fix for it was dropped (11c1a80).
- Measure 3's other figures beyond item G, and Show me's hamza-first order (TO-53's), were not re-measured.
- Nothing was pushed, and .github/ is untouched.
