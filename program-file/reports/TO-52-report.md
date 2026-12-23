# TO-52 report: Progress, Today, celebrations and settings (the cold run's non-pen findings)

STATUS: DONE WITH LIMITS. Items A to G are fixed and each fix is pinned by a test that fails on df97194 and passes on head 7bd95ff. H: no pen-pass finding was assigned to this order (R-140 sends 19 to 27 to TO-53 and TO-54). The limits are listed below. The main ones: progress saved before this build still counts every writing item as written, as the order allows, and a word passed only on its in-item Try again is counted only when it passes again.

Branch wt/TO-52, 8 commits on df97194, not pushed:

| Commit | Item |
|---|---|
| 8b9c94a | F: settings race |
| 5ec3073 | G: 13, 14, 15, 16, 18 |
| 3fc0f57 | E: opening audio waits for a celebration page |
| 6774997 | B: no praise or XP when nothing was answered |
| 267f10f | A: only items written with the pen and passed count as written |
| 39af193 | C and D: Today's cards before checks; Today kept for the day, with a done card |
| 5f62f9d | test: xp.spec 390 drawer form (follows G14) |
| 7bd95ff | test: gamify streak rounds start from Practice (follows B) |

The host restarted at about 10:57 UTC during the last commit. 7bd95ff is the commit of the change that was left uncommitted then, and every run after it is on 7bd95ff.

## Items

**A (item 1, misjudges).** The Runner now records the writing items that end passed (on the first appearance or on the end-of-part retry), by their place in the set. A course part's record keeps them in `wrote`. Replays add to the list; a part whose total changed starts again. Stored records and loaded files validate the list (`cleanWrote`). These badges and stats changed:
- The 8 letter badges, and so All 28 letters. Each letter of the group must be passed as a letter on its own in the unit's Write part. A unit test checks that every group can be earned that way. The rule now reads "Write each of these letters with the pen in the Write part of Unit N."
- Sentences written. It counts only sentence items in `wrote`, plus Keep writing's sentences, which were already counted only when passed.
- Keep writing. Its summary ("Keep writing: N written"), the 10/25/50/100 written notes and `keep.items` (the Keep writing badge) count only passed items. Right first try is still out of every item that ended.
- Write about it (the badge's "written about"). A lesson counts only when at least one sentence is marked "I wrote this".

Checked and left as they are, because none is a "written" stat: Words learned, First words, Units complete, Perfect parts, the module badges, and day stats `pen`, which already counts only right first tries. For saved progress, the CHANGELOG says:
- Badge levels already earned stay.
- A part finished before this build counts every writing item as written, because which items were skipped cannot be told. A replay never lowers that count.
- `keep.items` keeps its old value.
- The one count that changes is Write about it marked all "Not yet". The saved `best` of 0 shows plainly that nothing there was marked written.

**B (item 12).** The Runner counts the answers an exercise reports; a Skip is not an answer. When a set with graded items has none, `finishXp` gives 0, and the summary shows no praise word, underline, confetti or first-try tile. It shows "Every item was skipped, so there is no XP this time." Keep writing's summary does the same. One answer, right or wrong, brings the praise and the +5 back. Parts are still recorded as finished.

**C (item 5).** Of the order's two options, I chose to show each word's card before its check, as New words does: both cards, then both checks. The other option, asking only about words already shown on a card, would leave most learners with no Today new words at all, because a word whose New words part is finished is never offered as new.

A card counts as an item, as it does on the counter, so Today stays at "up to 12 items" and the README promise holds. The README now reads: "up to 12 items ... 2 new words, each shown on its card before it is checked. While there is little to draw from ... it is shorter."

The cost: with two new words, Today writes two fewer items (5 instead of 7 in the test case). The pen-half rule counts cards as non-pen items, so a Review heavy in tap items keeps fewer of them (4 down to 2 in the test case).

**D (item 7).** The day's session is drawn the first time Today is shown on a day and stored (`course/todayStore.ts`, key `qalam.today.v1`). The record holds the item keys, the counts, the card wording and a done flag. Home and the Today route both use it, so the counts and the items stay the same all day. Finishing Today marks it done; the card then says "Today: done", "Done for today." with the same counts, and offers Practice again. An item that can no longer be found, or a stored value that is not sound, draws the day again.

**E (item 6).** The three opening paths (Listen and write, a word card, a heard check) all go through `afterClosing` in speech.ts. The celebration host now holds them while a badge, level, streak or unit page is open (`holdOpenings`). A held opening plays once, 300 ms after the page closes, unless its item has gone. WritingExercise.tsx is untouched.

The cold run reached this state by moving to a part while a page was open, which Edge back and forward also do. The footer buttons already play the pages before they navigate.

**F (item 9).** Cause found: a race between two windows. `updateSettings` wrote the window's whole copy of the settings, read once when it opened, and no window listened for another's saves. A Qalam window opened while Check words as I write was off put it back off with any later change, such as a pen-style chip or the daily goal. That change now applies only its own setting over what is stored, and a storage event refreshes each window.

Also checked, none of which turns the setting off: the defaults, `cleanSettings` with bad values, version 1 and 2 backup loads, Reset to defaults, and every `updateSettings` caller (each passes only its own setting).

I cannot prove this race is what happened in the cold run. Its settings run started with the switch already off, after 40 minutes of lost data. Not changed: the switch's whole row is a label, so a tap on its title or note also toggles it.

**G.**
- 13: slips end a quote that carries its own full stop, question mark or exclamation mark with nothing after it (`oneStop`, applied to every row and to the match note).
- 14: at 760 px and under, the goal pill shows "0/60" or "247 XP" on Home and in the compact bar. Titled bars (Achievements, Settings and the others) keep the ring alone, because at 390 Achievements measured 413 px of content in 362 px.
- 15: Test connection's errors no longer say "in Settings" ("Check the key above.").
- 16: Match cards that give a sound or a transliteration are not spoken. Meanings still are (`exercises/match.ts`).
- 18: the letters-module line now reads "New words come in a later unit." docs/features.md no longer names R-113 or points to the CHANGELOG.

**H.** No pen-pass finding was assigned to TO-52 (R-140).

**I.** CHANGELOG under Unreleased, Fixed has one entry per item, plus the saved-progress entry. README sections Today and Across the app, and docs/features.md sections Today, Gamify, Celebrations and Speech, are updated.

## Evidence per criterion

The full log is reports/TO-52-data/evidence.md. For the df97194 runs, new tests were copied into a git-archive extract of df97194 in /tmp, which was lost in the restart; the results are in the log.

1. **Each fix pinned by a test that fails on df97194:**
   - F: settings.test.ts (3 new cases fail on df97194) and storage.spec "a second window ..." (autoCheck false on df97194).
   - G13: explain.test.ts (5 fail on df97194, double stop). G15: storage.spec 401 test. G16: speech.spec sound cards ("th as in think" spoken on df97194). G14: two gamify.spec 390 tests. G18: today.test.ts (4 fail on df97194).
   - E: speech.test.ts (4) and celebrate.spec "an item that opens under a level page" (أَلِف spoken under Level 3 on df97194).
   - B: celebrations.test.ts, xp.spec "a part with every item skipped" and gamify Keep writing.
   - A: gamify.spec "skipping every item of Write earns no letters badge" (the badge page opens on df97194), gamify Keep writing "0 written" (24 on df97194), and stored.test.ts.
   - C: today.test.ts (11 fail on df97194) and today.spec new-words test (no cards on df97194).
   - D: todayStore.test.ts and today.spec "after Today is done the card says so" (no is-done on df97194).
   - All pass on head.
2. **No skipped item counted as written; CHANGELOG says what changes for saved progress:** A above. gamify.spec shows the record `wrote: []` and no badge after skipping, and `wrote` holds all 7 places after writing every item. The CHANGELOG's "Progress you already have" entry covers saved progress.
3. **Screenshots at 1368x912 and 390x844:** 26 PNGs in reports/TO-52-data/shots/, indexed in shots/INDEX.md: B, A, C, D, G13, G14, G15, G18. E, F and G16 change nothing on screen.
4. **Static checks, specs and dist:**
   - On 7bd95ff, tsc, eslint ., prettier --check ., vitest (64 files, 838 tests) and the build are green (static-7bd95ff.txt).
   - Specs at --workers=1 (TO-52-data/specs/): speech 10, xp 17, today 7 and celebrate 10 on 5f62f9d (same src/ and dist as head); gamify 8, path 15, course 19 and words 13 (two shards) on 7bd95ff. All passed. Load was 1.4 to 6.0 with other seats running, and I generated no synthetic load.
   - Two failures were met on the way and fixed in tests: xp 390 drawer and the gamify streak race (evidence steps 21 and 22). No timing failure remains.
   - dist equals a fresh build at all 6 commits that touch src/; the other 2 commits touch no src/ (dist-check.txt).

## Files

- Code: src/core/settings.ts, stored.ts, backup.ts; src/course/badges.ts, progress.ts, rewards.ts, stats.ts, today.ts, todayStore.ts (new); src/exercises/run.ts, Runner.tsx, KeepRunner.tsx, CompleteScreen.tsx, explain.ts, match.ts (new), MatchPairs.tsx; src/audio/speech.ts; src/ai/claude.ts; src/screens/Celebrate.tsx, Home.tsx, Settings.tsx, StatsBar.tsx; src/styles.css; src/App.tsx; dist/index.html.
- Tests: the unit tests next to those files; tests/e2e helpers.ts (answerOne, writeAllWithPen), celebrate, gamify, speech, storage, today and xp specs.
- Docs: CHANGELOG.md, README.md, docs/features.md.
- Data: reports/TO-52-data/: evidence.md, progress.md, dist-check.txt, static-7bd95ff.txt, specs/, shots/.

## Limits

- Progress saved before this build counts every writing item as written, so a profile like the cold run's keeps the counts and badges that skipping earned. The order allows this ("not taken back unless plainly wrong"), and nothing saved shows which items were skipped. `keep.items` keeps its skip-inflated value for the same reason.
- A writing item passed only on the in-item Try again counts as written only if it passes again at the end-of-part retry. WritingExercise.tsx reports only the first answer, and that file belongs to TO-53. This undercounts; it never overcounts.
- Today with two new words has two fewer writing items, and a Review heavy in tap items gives up more of them. Because Today is kept for the day, a session drawn in the morning stays all day: a new-word check may name a word the learner has since met, and a learner with no progress at first draw keeps a unit 1 session that day.
- The 390 goal number is not shown in titled bars (Achievements, Settings, Lesson overview, Pen check, Free write), for lack of room.
- Test changes the reviewer should know about:
  - Tests that finished parts by skipping, and needed the +5, the praise or the letters badge, now answer one item (`answerOne`) or write with the pen (`writeAllWithPen`).
  - The reduced-motion badge test now plays Units complete.
  - Four explain.test.ts assertions that pinned the double full stop now pin one.
  - today.test.ts and today.spec.ts expectations follow the cards.
  - xp.spec's 390 drawer test for a 120 goal accepts either form (the long one now fits).

## Not done

- H: nothing was assigned.
- No push and no PR, as ordered. The PM merges wt/TO-52.
- The /tmp tools (screenshot and base-run scripts) were lost with the restart; their steps are described in shots/INDEX.md and evidence.md.

## Concerns

- TO-53 resumed at the same time and edits WritingExercise.tsx. My A and B counts depend on its onDone/onAnswer contract (onDone(true) only for a first-check pass of that appearance; onAnswer only for a learner's check). If TO-53 changes that contract, A and B need a look at merge time.
- CHANGELOG.md, README.md and docs/features.md are likely touched by TO-53 too, so expect merge conflicts in the Fixed list and in the Today and Speech sections.

## FIX ROUND 1 (R-143, verification/TO-52-ivv.md)

STATUS: DONE. All seven findings are fixed on wt/TO-52, 3 commits on 7bd95ff. Head is ba1c095, not pushed.

| Commit | What |
|---|---|
| 5cecbd9 | F-1 to F-7 |
| 802cb2d | test: the badge dialog test reads the written record by key |
| ba1c095 | F-7: a skipped Today's summary is headed "Today: every item skipped" |

Data is in reports/TO-52-data/fr1/: evidence.md, specs/, static-*.txt, pins-on-7bd95ff.txt and shots/.

- **F-3 (written items by key).** A part's record now lists its written items by review key (`itemKey`), not by place. App maps the Runner's places to keys when a part finishes. A build that reorders a part, as TO-53 puts Trace first in 38 Write parts, still credits the same items. An item whose mode or text changed is not credited, and never stands in for another item.
  - What happens to records saved by 7bd95ff-era code: none exist outside tests, since 7bd95ff never shipped. Its lists of places are now read as nothing written (`cleanWrote`: a list that is present but not sound counts nothing). A record with no list at all is still one saved before this build, and counts every writing item.
  - Pinned in badges.test.ts by a part reversed in order, a mode change and a list of places; stored.test.ts and backup.test.ts cover the list itself.
  - At the TO-53 merge, re-run badges.test, today and gamify against TO-53's order, as R-143 says.
- **F-1 (Keep writing's positive count).** gamify.spec now writes one word with the pen after the skips and expects "Keep writing: 1 written" and keep.items 1. It fails under IV&V's mutation M6 (checked, then reverted).
- **F-4 (exact pins).**
  - xp.spec pins "41 of 120 XP" exactly where the long form fits, and "41/120 XP" exactly with the drawer face held to 96 px. The short form cannot be reached in a real lesson bar at 360 to 390: with the goal number on the pill, the drawer is about 170 px wide at all three widths I measured. So the 96 px hold stands in for a narrower bar.
  - today.test.ts and today.spec.ts pin the exact review count: 4 of the 5 due, since the card's place sets one tap item aside.
- **F-5.** The README says "From this version on, badges and counts of what you write ... not what you skip. Parts you finished before this version still count as they did, since Qalam did not keep then which items were skipped."
- **F-6.** The CHANGELOG gives Keep writing only the praise part. The +5 bonus applies to parts, rounds and Today.
- **F-2.** New Known limits line: every copy of Qalam opened from disk in one Edge profile shares one storage. An older copy that finishes a part saves progress without the written record, and every writing item of the finished parts then counts again. features.md says the same.
- **F-7.** A Today session with nothing answered is not marked done; `markTodayDone` runs only when `run.answered > 0`.
  - Its summary is headed "Today: every item skipped", not "Today complete", and says "Every item was skipped, so there is no XP this time, and Today is not done yet."
  - The card keeps "Today", the same counts and Start today, after a reload too.
  - Parts and rounds keep "<title> complete", because a skipped part is still recorded as finished.
  - Pinned in today.spec, which fails on 7bd95ff. The "done" test now answers one item first.
- **IV&V's B observation.** The Runner keeps the answer count in state, so a skipped summary never renders أحسنت, not even for one frame. There is no separate pin.
- **Checks.**
  - tsc, eslint ., prettier --check ., vitest (64 files, 841 tests) and the build are green on ba1c095.
  - dist equals a fresh build at 5cecbd9 and ba1c095; 802cb2d changes no src/.
  - Specs at --workers=1, load 4.6 to 10.8 with no synthetic load:
    - On ba1c095: today 8, xp 17, gamify 8, celebrate 10.
    - On 802cb2d: speech 10, course 19, path 15, words 13 (two shards, the first 6.3 min), storage 8. Its src/ differs from ba1c095 only in Today's skipped heading.
  - All pass. One gamify failure on 5cecbd9 (the dialog test still expected places) was fixed in 802cb2d.
- **Concerns.**
  - The ba1c095 heading change touches Runner.tsx and App.tsx, both outside TO-53's files. TO-53 may still meet CHANGELOG, README and features.md conflicts at merge, as R-141 expects.
  - With keys, an item TO-53 changes in mode (copy to trace) loses its credit on records saved before the reorder. That is an undercount, never an overcount.
