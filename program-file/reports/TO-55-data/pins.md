# TO-55: every pin TO-52 and TO-53 added, on the merged head f938324

From reports/TO-52-report.md (items A to G and FIX ROUND 1) and reports/TO-53-report.md (items A to H). All ran at --workers=1, system Chrome, load 0.6 to 3.5 as it occurred (specs/*.txt line 2), no synthetic load. Unit pins ran in the full vitest (static-vitest.txt: 64 files, 844 passed) and R-143's again (R143-unit.txt).

## TO-52

| Item | Pin | Result on f938324 |
|---|---|---|
| A | gamify "skipping every item of Write earns no letters badge; writing each letter with the pen does" | pass (specs/gamify.txt) |
| A, B, F-1 | gamify "Keep writing runs past 20 items ... then sums up" (0 written, then 1 written, keep.items 1) | pass (gamify.txt) |
| A, F-3 | gamify "a badge unlock opens a dialog ..." (record lists the part's keys) | pass (gamify.txt) |
| A, F-3 | badges.test (reversed part, mode change, list of places), stored.test, backup.test | pass (R143-unit.txt; model R143-credit-model.json) |
| B | xp "a part with every item skipped gets no praise and no XP; one answer brings them back" | pass (xp.txt) |
| B | celebrations.test, gamify streak (answerOne in a round), reduced-motion Units complete | pass |
| C | today "Today's new words never come from a finished New words part ..." (cards before checks); today.test | pass (today.txt, vitest) |
| D | today "after Today is done the card says so ..."; todayStore.test | pass |
| E | celebrate "an item that opens under a level page speaks only once the page is closed"; speech.test | pass (celebrate.txt, vitest) |
| F | storage "a second window does not turn Check words as I write back off ..."; settings.test | pass (storage.txt, vitest) |
| F-4 | xp "at 390x844 the narrow goal drawer keeps its XP unit ..." (41 of 120 XP, 41/120 XP exact); today exact review count | pass |
| F-7 | today "a Today with every item skipped is not done: the card keeps offering it" | pass |
| G13 | explain.test (one full stop) | pass (vitest) |
| G14 | gamify "at 390 by 844, the daily goal pill shows its number ..." and the 390 budget test | pass |
| G15 | storage "a key Claude refuses: Test connection says to check the key above"; claude.test | pass |
| G16 | speech "Match cards that say a sound ... are not spoken; meanings are"; match.test | pass |
| G18 | today.test (4), today spec new-learner line "New words come in a later unit." | pass |

## TO-53

| Item | Pin | Result on f938324 |
|---|---|---|
| A | arabic.test bareSeats; flow "TO-53 A: Show me this word draws أنا alif first ..." at 1368 and 390; flow "TO-53 A: <pair> copied in Show me's order ... both right" (أنا then طالب, أمريكية, أسكن) at both sizes; course-writing "Show me never starts a course word with a mark" (1,166 words, three sizes) | pass (vitest; flow-*.txt: 20 TO-53 tests passed, 0 failed, with course-writing) |
| B, C | course-writing "the answer line names the item's own sentence (TO-53 items B and C)" sweeps; flow "TO-53 C" at both sizes | pass (cw-*.txt, flow-*.txt) |
| D | flow "TO-53 D: Show me draws on every kind of writing item"; course-writing draws a body for every word | pass |
| E | course.test "every Write part starts with a Trace ..."; course.spec R-71/Write order; flow R-71 (5) by text | pass (vitest, course.txt, flow) |
| F | flow "TO-53 F: skipping a dictation shows the sentence played and its meaning, then Continue moves on" at both sizes; skipItem in 15 specs | pass |
| G | flow "TO-53 G: the Hint's Arabic word does not touch its speaker button" at both sizes | pass |
| H | flow "TO-53 H: on "I worked at a bank." ... explained against عملت" at both sizes | pass |
| AC3 | answers.spec, five modules, only the two known cuts | pass (answers-1..5.txt) |

## Host-limited timing tests (R-134, R-137)

- recognize.spec:490 (250 ms): passed, 11 ms, load 1.5 to 2.0 (recognize.txt).
- R-137's flow.spec:1952 at 614f1f6 is flow.spec:2303 on this head ("line full, narrow room (F-2)", the 560 ms check at :2342 and :2357): passed at 1368 (flow-8.txt region, load 1.0 to 1.3).
- No timing failure, so no re-run against 8cc5dd4 or 26a42a0 was needed. Clean trees of both parents were made ready and not used.
