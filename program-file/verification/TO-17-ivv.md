VERDICT: PASS WITH FINDINGS | TO-17 v1, amended by R-33 | round 1 | confidence: high

Deliverable: worktree /home/claude/wt/TO-17, branch wt/TO-17, head ba56d49 ("test: give the New words walkthrough room for ten pen-written words") over 9ebcf05 ("feat: pen-first New words ...") on d20027d. Read against TO-17, R-08, R-22, R-30, R-32, R-33, the seat report and reports/TO-17-pen-share.csv. The worktree was not modified: `git status --porcelain` empty before and after, head unchanged, builds written to /tmp, Playwright output sent to /tmp. Nothing on origin contains ba56d49.

Every acceptance criterion is met. Six MINOR findings. Two concern the "answers per VOCAB" reading, one a Practice side effect the report does not disclose, one UI copy, one the clamp rule as ordered, and one the effect on test build 1 progress, which needs a PM call before build 2 ships.

| AC | Result | Evidence |
|----|--------|----------|
| 1 Every New words group ends with recall items for its words | MET | words.ts:414. Independent audit (my script, not the seat's tests): 172 nodes, 917 words, 917 copies, 917 recalls, 0 skipped, 0 structure problems. Seat test words.test.ts "every New words group ends with one recall item per word". |
| 2 Letters modules obey R-30 | MET | words.ts:333 `writable` (lesson filter plus the letters test's exact character rule). Audit: 0 untaught characters in any write text or answer in Letters and sounds, checked against the cumulative `letters` sets. Note: the synthetic ab-u2 case in words.test.ts drops شكرا in `lessonWords` before `writable` is reached, so no test shows the skip in wordsParts changing output, and the more-than-8-words branch has no test. No real word reaches either branch. |
| 3 tsc, eslint, prettier, vitest | MET | `tsc --noEmit -p .` exit 0; `eslint .` exit 0; `prettier --check .` "All matched files use Prettier code style!"; `vitest run` 15 files, 132 passed. |
| 4 words.spec passes | MET | 6 of 6 passed, `--workers=1`, load 2.1, 1.8 min. The pen walkthrough took 1.6 min. |
| 5 course-writing.spec per lesson | MET | Letters and sounds 10 of 10 (1.2 min, load 2.1); Part One 13 of 13 (6.3 min, load 7 to 9, R-22 not needed); Part Two 10 of 10 (4.2 min, load 2 to 5.7). |
| 6 recordPart clamp tested | MET | progress.ts:46 `best = min(max(firstTry, prev.best), total)`; progress.test.ts:21 covers shrink, grow and full. See F5 for what the ordered rule does with changed content. |
| R-33 at most 6 words a node | MET | words.ts:25 `WORDS_PER_PART = 6`; audit max 6; max lesson 28 words, 9 nodes (ak2-l1); path.test.ts:51 guards at most 9 nodes. |
| R-33 intro then copy, one check per word, match, recall of every word | MET | words.ts:403-414. Audit confirms the order in all 172 nodes. Copy items carry no alternates. The first check never opens on the last copied word. |
| Determinism | MET | Every shuffle in words.ts is seeded (lines 230, 248, 408); `sameMeaning` caches from VOCAB order only. Hash of all generated parts, two separate processes: a491df60...d53c both times, and identical twice within a process. |
| Dist reproducible | MET | `vite build` twice to /tmp: `cmp` identical, and identical to the committed dist/index.html (sha256 5747f3a8...87b7). |
| Constraints | MET | No content, vocab, scorer or threshold file in the diff. Prompts sentence case, no em or en dash in any added line. `feat:` commit with the standard trailers. CHANGELOG has an Unreleased entry. Not pushed. |

FINDINGS

- [MINOR] F1. Two new words in one node accept each other, so one of them never has to be written. ak2-l9 words-4 holds أصبح and صار, both glossed "he became" (vocab-ak2b.ts:152, :154). The node ends with two identical prompts in a row, "Write the word for: he became", for أصبح with answers=صار, then for صار with answers=أصبح. A learner who writes أصبح twice passes both. R-32's aim, write the node's new words from memory, fails for one word here.
  Fix: in `sameMeaning` (words.ts:346), never offer as an alternate a word that is in the same New words group. Pass the group in from wordsParts. Add a unit test that no recall item's `answers` names a word of its own group.

- [MINOR] F2. A different verb form is accepted for the one spoken. يقلق and تقلق share the gloss "(it) worries (someone)" (vocab-ak3a.ts:241-242), so ak3-l5 words-1 plays يُقْلِق and accepts تقلق. The prefix ي versus ت is the grammar point, and the audio names the form. TO-17 forbade wording changes, so the seat could not fix the gloss.
  Fix: a content order changes the two glosses (for example "(he, it) worries (someone)" and "(she, it) worries (someone)"). That also removes the alternate. Until then, exclude this pair.

- [MINOR] F3. Practice drills changed, and the report discloses only part of it. Copy and recall items carry `en`, so `writables()` (drills.ts:82) now pulls every New words word into Trace, Copy, Recall and Listen and write. Each pool grew from 657 to 1483 items, and the drill cards now show the larger count. Neither the report nor the CHANGELOG says so. The Word quiz pool fell from 1811 to 915 (one variant per word); the report does say that. In the Recall drill, 9 prompts now ask for two different expected words each, up from 1 before: "Write in Arabic: “bread”" (خبز, الخبز), tea, bed (سرير, الفراش), breakfast, hungry (man), history, cities, he became, schools. `asMode` (drills.ts:90) drops `answers`, so writing the other correct word is marked wrong. That is 18 of 1483 items, so a whole-course Recall round hits one now and then.
  Fix: R-33 already sends Practice scope to TO-18, so a Ruling should settle whether New words items belong in Practice. If they stay, carry `answers` through `asMode` and add a CHANGELOG line. If not, skip generated `words-*` parts in `writables()`.

- [MINOR] F4. WORDS_NOTE does not follow the house voice (words.ts:27). It is one 20-word sentence with three comma-joined actions, and the middle action has its own comma list: "Meet each new word and copy it, pick the right meaning, word, or sound, then write each word from memory." It reads as a run-on. The other part notes run 7 to 12 words (types.ts:13-16). Changing the note was necessary, because the old one no longer described the part. It passes on sentence case and has no dashes.
  Fix: "Meet and copy each new word, check it, then write it from memory."

- [MINOR] F5. The ordered clamp can record a best score that was never earned. The rule keeps an old best from different content and caps it at the new total. ab-u10 words-1 held 8 words (17 graded) in test build 1 and now holds 4 (13 graded). If a build 1 record of 17 of 17 is replayed with 5 of 13 right, it is stored as "Best: 13 of 13 first try" (LessonOverview.tsx:191). A stale record is also shown unchanged ("Best: 17 of 17") until the part is replayed. The seat built exactly what TO-17 ordered, so this finding is against the rule, not the seat.
  Fix: `best = prev && prev.total === total ? Math.max(firstTry, prev.best) : firstTry`. A changed total means a changed part, so the old best does not carry over. Update progress.test.ts:21 to match.

- [MINOR] F6. Test build 1 progress no longer matches the parts (PM decision needed before build 2). The consequence is stated plainly under "Saved progress from test build 1" below. The report also understates the review loss. It says entries "for the removed second checks drop out". In fact 1219 of the 1811 New words check keys in build 1 no longer exist, including many first checks whose variant changed. Rated MINOR, not MAJOR, because TO-17 did not order a migration, the seat raised the issue, no data is deleted, and an exact one-line remedy exists.
  Fix (choose one by Ruling): (a) On load, drop any `words-*` progress record whose stored `total` differs from the part's current graded count. All 135 build 1 records differ (0 collisions), so this clears exactly the stale ones and nothing else. Map a review key `choose|<v>|<key>` that no longer exists to the word's current check `choose|*|<key>`, so missed words keep their review dates. (b) Accept the drift and tell Cal in the build 2 notes to redo New words.

THE PM'S SPECIFIC QUESTIONS

Pen share, recomputed. I bundled my own counter (/tmp/ivv17/scripts/pen.ts) against the head and against `git archive d20027d`. Definitions: items = every exercise in every part; graded = items that are not intro cards; pen = `write` items; taps = graded non-write items before the lesson's first write item.

| Lesson | Before: items, pen, share (graded), taps | After: items, pen, share (graded), taps |
|---|---|---|
| ab-u4 | 58, 19, 32.8 % (39.6 %), 22 | 68, 39, 57.4 % (67.2 %), 0 |
| m1-l1 | 49, 16, 32.7 % (39.0 %), 17 | 58, 32, 55.2 % (64.0 %), 0 |
| ak1-c1 | 98, 23, 23.5 % (29.5 %), 43 | 119, 63, 52.9 % (63.6 %), 0 |
| ak2-l1 | 115, 21, 18.3 % (23.9 %), 58 | 143, 75, 52.4 % (64.7 %), 0 |
| ak3-l10 | 114, 19, 16.7 % (21.8 %), 58 | 142, 73, 51.4 % (63.5 %), 0 |

All five match the seat's CSV. I then compared every row: 403 of 403 rows match on all six columns, and the module min, median, max and overall figures in the report match mine. Context for the PM: half the pen items in a New words node are copies with the model on screen. A 6-word node has 6 recall items in 25 (24 percent written from memory), and "0 taps before the first stroke" holds by construction, since the first copy follows the first card.

recordPart clamp. MET as ordered (progress.ts:46, test progress.test.ts:21). backup.ts:103 already clamps on import. The rule only runs when a part is finished again; stored records are not touched on load. Its weakness is F5.

The two unrequested UI copy changes.
1. WORDS_NOTE (words.ts:27). It was needed, because the old note ("Meet the new words and hear them, then pick ...") no longer described the part. It fails the house voice of short declarative sentences (F4). It passes on plain words, sentence case and no dashes.
2. The intro card button "Write it" (IntroCard.tsx:10, Runner.tsx:20). It was needed: under the old rule (`last` = next item is not a card) the button would read "Start the check" before a copy item, which is not a check. It is short, imperative and sentence case, in line with "Next" and "Start the check". It passes. The next screen is headed "Copy", so "Copy it" would name that screen exactly. That is optional and not a finding.

Saved progress from test build 1 (test build 1 = d20027d, LEDGER line 181). The consequence, plainly:
- Every New words node Cal finished in build 1 still shows done. None of them included the new copy or recall work. 117 of those 135 ids now hold different words. Some words he studied now sit in nodes marked not done. Some words he never studied sit in nodes marked done. Example: if only ak1-c1 New words 2 was done in build 1, the path now shows done for a node holding مصرية and أمريكي, which he never saw there, while جامعة, الجامعة, من and ماذا, which he did study, sit in not-done nodes.
- 37 lessons gain a New words node that did not exist in build 1 (words-2 to words-5), shown as not started. A lesson he completed is no longer complete. "Up next" and "Pick up where you left off" (screens/path.ts:71) jump back to the first such gap in course order. Simulation: with all of Letters and sounds, First conversations and Part One chapters 1 to 3 done in build 1, Up next becomes ab-u3 New words 2, and 7 completed lessons show an undone part.
- The lesson page shows the build 1 "Best: X of Y first try" (the old part's count) until the part is replayed. After a replay, the clamp can record an unearned perfect best (F5).
- Review: 1219 of 1811 build 1 New words check keys no longer exist. Their entries stay in storage but are skipped (review.ts:123 `dueKeys` filters on the current index), so scheduled reviews of words Cal missed in build 1 New words silently stop for about two thirds of them.
- Nothing is deleted, and Save my progress still exports everything.

The "answers per VOCAB" reading. The seat accepts, on recall only, any other VOCAB word with an identical English gloss (words.ts:346, :375). This covers 19 recall items: 8 article pairs (فطور and الفطور, شاي and الشاي, and so on) and 11 other pairs (سنة and عام, أصبح and صار, سرير and الفراش, جوعان and جائع, يقلق and تقلق, الشمسية and شمسية, and others). Judgment: right in principle for an English-only cue, but not right as built for a learner. The item also plays the target word as it opens (R-32), so with a working voice the cue names one word. Accepting another word then lets a learner pass without writing the word they heard. Two cases break the item outright (F1, F2). The article pairs are lenient but harmless, except that accepting شاي for a heard الشّاي skips the silent lam of a sun letter, which is the spelling point a dictation tests. Recommended rule: accept only the word that is spoken; never accept a word from the same group or a different conjugation; and accept article pairs only if the PM wants leniency for an English-only cue (no Arabic voice installed). The narrower reading of the TO is also plausible: text and voice come from the word's own VOCAB entry, with marked keys voiced from `entry(key).voc`. Under that reading, no cross-entry alternates were intended.

CHECKS RUN (cd /home/claude/wt/TO-17; outputs in /tmp/ivv17)
- `npx tsc --noEmit -p .` exit 0 (6.1 s); `npx eslint .` exit 0; `npx prettier --check .` exit 0; `npx vitest run` exit 0, 15 files, 132 tests.
- `npx vite build --outDir /tmp/ivv17/b1` and `/b2`: both exit 0; `cmp b1 b2` identical; `cmp b1 dist/index.html` identical; sha256 5747f3a884bece51...b2687b7 for all three.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/words.spec.ts --workers=1 --output /tmp/ivv17/pw-words`: 6 passed (1.8 min), load 2.1 to 2.5.
- course-writing.spec.ts `--grep "Letters and sounds:"` 10 passed (1.2 min); `--grep "Al-Kitaab Part Two:"` 10 passed (4.2 min, 20.6 to 34.8 s each); `--grep "Al-Kitaab Part One:"` 13 passed (6.3 min, load 7 to 9). Each was run alone, `--workers=1`.
- Independent scripts bundled with esbuild against the worktree src and a `git archive d20027d` copy: pen.ts (403-row CSV comparison, 0 mismatches), audit.ts (structure, R-30 characters, alternates, shared glosses, determinism hash), drills.ts (pool sizes and ambiguous Recall prompts, before and after), parts-dump.ts plus progress-sim.ts (build 1 progress against the new layout, using the real `nextNode` and `isDone`), keys.ts (review keys before and after), node.ts (ak2-l9 words-4 and ak3-l5 words-1 item lists).
- Sweeps over added lines (dist excluded): no em or en dash, no TODO, TBD, XXX, lorem or "[insert". No content, vocab or scorer file changed. `git branch -r --contains ba56d49` empty.

LIMITS
- I did not check on the Surface or in Edge. All browser runs used the system Chrome against the committed dist.
- I did not rerun First conversations or Part Three course-writing, or the course, path, speech, dragdrop, writing and freewrite specs. The brief did not require them; the seat reports them green.
- I did not run full `npm run check` as one command. Its parts were run separately, and the build ran as `vite build` to /tmp so dist was not touched.
- I did not test alternate answers in the browser. They are judged from the generated items and the WriteExercise contract (types.ts:22). The Recall drill rejection in F3 follows from `asMode` dropping `answers`, read in code, not exercised on screen.
- The build 1 progress effects come from simulation on the real path and review code with synthetic progress, not from Cal's actual saved file.
