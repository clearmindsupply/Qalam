# TO-55 report: TO-53 merged with TO-52 on the integration branch

STATUS: DONE. One merge commit, f938324 on wt/TO-55 (parents 8cc5dd4 and 26a42a0), not pushed. All seven conflicts are resolved and both orders' intent is kept. Items C and D are done in the same commit. Static checks are green and the committed dist equals a fresh build. All 19 browser specs pass at --workers=1 (375 tests, no timing failure). Every pin of TO-52 and TO-53 passes, and so do R-143's checks against TO-53's real reorder. No follow-up commit was needed.

## Conflicts and how each was resolved

| File | What conflicted | Resolution |
|---|---|---|
| tests/e2e/helpers.ts | Both sides added helpers at the same place: TO-52 added answerOne and writeAllWithPen, TO-53 added skipItem. | Kept all three. skipItem comes first. When answerOne meets an item it cannot answer, its skip now goes through skipItem, so it gets past a listening item's Skipped step (TO-53 F). |
| tests/e2e/celebrate.spec.ts | Import line only. | Imports answerOne and writeAllWithPen (TO-52) and skipItem (TO-53). skipToEnd keeps TO-52's answerOne first and TO-53's skipItem loop. |
| tests/e2e/gamify.spec.ts | Import line only. | Imports both sides' helpers. |
| tests/e2e/today.spec.ts | Import line only. | Imports answerOne and skipItem. |
| tests/e2e/xp.spec.ts | Import line only. | Imports pastCelebrations and penStroke (TO-52) and skipItem (TO-53). |
| docs/features.md | Sentence writing: TO-53 changed the answer-line bullet and TO-52 changed the bullet after it. | Kept TO-53's answer-line bullet (the line shows the item's own sentence, with as many slots as the Hint says). Kept TO-52's next bullet, which names the known الدرس case in place of the pointer to the CHANGELOG (G18). Every other change from both sides auto-merged (scope-check below). |
| dist/index.html | Built file. | Rebuilt from the merged tree. The committed dist equals a fresh vite build of a clean archive of f938324 (SHA-256 cdea0f4b..., dist-check.txt). |

Some lines merged without a conflict but still needed TO-53's flow. TO-52 added three skip loops with a plain Skip click, written before Skip on a listening item showed a Continue step:
- the Keep writing pin (F-1) in gamify.spec;
- the "after Today is done" test (D) in today.spec;
- the "every item skipped is not done" test (F-7) in today.spec.

Today and Keep writing both alternate memory and dictation items, so all three loops now skip with skipItem. Each still proves TO-52's rule, because a Skip followed by Continue reports no answer and does not pass the item. I checked that the change is needed: on f938324 with the two Today loops put back to a plain Skip, both tests fail while waiting for a Skip button under "Skipped" (necessity-today-plain-skip.txt). With answerOne's old plain Skip, celebrate.spec:96 fails on ak2-l1 All together, whose first item is a dictation (necessity-answerOne-plain-skip.txt).

Two plain Skip clicks from TO-52 are left as they are, in xp.spec's skipAll and celebrate.spec:436. Both skip through Letters and sounds unit 1's Write part, and no Write part in the course has a listening item (0 of 365 items). speech.spec:28 skips a match, which has no Skipped step.

The app code was not touched beyond the merge. The merge's src/ change over each parent is exactly the other order's src/ change, plus one comment (item C) (scope-check.txt). This includes the contract TO-52 depends on. A Skip on a listening item does not call onAnswer, so it is not an answer (B). Its Continue calls onDone(false), so the item is not written (A).

## Items

**A.** Done as above.

**B. R-143 against TO-53's reorder.**
- badges.test, stored.test, backup.test, today.test, todayStore.test, course.test and celebrations.test pass: 7 files, 103 tests (R143-unit.txt).
- The today and gamify specs pass, 8 and 8.
- I also modelled the written record in the merged tree (R143-model.test.ts, run in a scratch copy, not committed):
  - The merged course equals TO-53's course part for part.
  - No review key changed against ba1c095 in any of 408 parts. The 38 Write parts are reordered.
  - For each of the 38 parts, every single writing item, "trace only" and "all but the trace" were recorded twice: once in the old order by key, and once in the merged order through App's place-to-key mapping. writtenIn credited exactly the written items in 726 of 726 cases, and Sentences written was right in 726 of 726 (R143-credit-model.json).
- Every pin of both orders, listed from the two reports in pins.md, passes on f938324.

**C. R-145's two MINOR fixes.**
- MINOR-1, CHANGELOG: the Write order entry now says "First conversations lesson 1's Write about it, whose cues follow its Write items, now starts with "Hello." instead of the reply, with the same four cues." I checked the cue order in the merged course: Hello., And hello to you. I'm fine, thank God., How are you?, Fine, thanks.
- MINOR-1, ak1-c13 comment: it now says that the إن card takes قال إن الجو بارد because a card's example is chosen by vocabulary key, whatever the order of the items (40B-06). It no longer says the example comes before قررت أن أبقى هنا, which stopped being true when the Trace moved first.
- MINOR-2: docs/features.md now reads "unit 4 of Letters and sounds traces a letter and then copies its look-alike, pair by pair, and unit 7 traces ف and ق, copies ك and ل, then traces لا". This was checked against the merged course: ab-u4 runs t c t c, then copies and recalls. ab-u7 runs t t c c t, then copies and recalls.

**D. One account across the three docs.**
- The merged CHANGELOG, README and features.md hold every line from both sides, with no duplicates and no em dashes.
- I fixed two spots where lines read against each other:
  - An older Fixed entry quoted Today's card as "The next new words come in a later unit." The card no longer says that (TO-52 G18), so the entry now quotes "New words come in a later unit." TO-52's G18 entry still says what it replaced.
  - TO-53's Write order entry said that on the day you update, Today may draw other items "than before". Next to TO-52's "Today is kept for the day", that could read as a same-day change, so it now says "than your earlier version did".
- The README needed no change: its Today line, its badges line and its Hint slot line agree with features.md and the CHANGELOG.

## Evidence per criterion

1. **Each conflict resolved with both intents, explained:** see the table and notes above. The necessity checks show that the skipItem resolutions are what let TO-52's pins run through TO-53's Skipped step.
2. **Every pin of TO-52 and TO-53 passes, and so do R-143's checks:** pins.md maps each pin to its result. Unit: vitest 64 files, 844 passed. R-143: 103 unit tests, today 8, gamify 8, and the credit model 726 of 726.
3. **Static checks and dist:** tsc exit 0, eslint . exit 0, prettier --check . clean, vitest 844 passed, build green. The committed dist equals a fresh build of a clean archive of f938324 (cdea0f4b...).
4. **Browser specs at --workers=1, each slice under 10 minutes** (specs/*.txt, slices-summary.txt):

   | Spec | Passed |
   |---|---|
   | today | 8 |
   | gamify | 8 |
   | xp | 17 |
   | celebrate | 10 |
   | storage | 8 |
   | speech | 10 |
   | course | 19 |
   | words | 13 (2 shards) |
   | path | 15 |
   | compose, wrote and dragdrop | 23 |
   | writing and retry | 15 |
   | padgate | 22 |
   | recognize | 10 |
   | course-writing | 53 (5 shards) |
   | flow | 139 (8 shards, plus flow-2b) |
   | answers | 5 (5 shards, only the two known cuts) |

   - The flow 2/8 shard reached the 590 s cap after 16 passes with no failure. Its two unrun tests passed alone (flow-2b).
   - Load was 0.6 to 3.5 as it occurred. I generated no synthetic load.
   - recognize.spec:490 passed (11 ms), and so did R-137's 560 ms test, now flow.spec:2303. There were no timing failures, so no parent re-runs were needed.
5. **Items C and D:** done as above, in f938324.

## Files

- Commit: f938324 on wt/TO-55 (/home/claude/wt/TO-55). It changes the 7 conflicted files, plus CHANGELOG.md and src/course/alkitaab1b.ts (comment only) for items C and D. Both trailers are on it. It is not pushed, has no upstream and is on no remote ref. .github/ and program-file/ have no diff.
- Data: /home/claude/qalam/program-file/reports/TO-55-data/:
  - progress.md, build-1.txt, static-tsc.txt, static-eslint.txt, static-prettier.txt, static-vitest.txt, dist-check.txt and scope-check.txt;
  - R143-unit.txt, R143-course.json, R143-credit-model.json and R143-model.test.ts;
  - pins.md, specs/ (one log per slice), slices-summary.txt and slices.sh;
  - necessity-today-plain-skip.txt and necessity-answerOne-plain-skip.txt.

## Limits

- This is Chrome on Linux with stand-in voices and the specs' synthetic ink, not Edge on the Surface.
- Whether gamify's Keep writing pin meets a dictation depends on the seeded draw. Its skipItem change follows the same mechanism as the Today loops, whose necessity was shown.
- The R-143 credit model is a unit model through the real recordPart, loadProgress and writtenIn, not a browser walk of all 38 parts. The browser side is covered by gamify's badge dialog test, which checks the record by key.

## Not done

- No push and no PR, as ordered.
- TO-52's carried limits are unchanged by this merge and stay with TO-54: the in-item Try again pass only counts as written when it passes again at the end-of-part retry (R-141), and N-1 and N-2 (R-144).

## Concerns

- None blocking. The three auto-merged TO-52 skip loops are the kind of semantic conflict git does not flag. Any branch cut before TO-53 that adds a plain Skip click through Today, Keep writing, Listen and write, Listen and answer or All together will need skipItem at its own merge. That includes TO-54 if it was cut before f938324.
