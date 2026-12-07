# TO-16 report / INTEGRATION / one green branch

Program PATH | Seat INTEGRATION (opus) | 2026-12-06 | worktree /home/claude/wt/INT, branch wt/INT. Not pushed.

## STATUS

DONE WITH LIMITS. Stage 1 and stage 2 merged. Head 3922a20 is green: tsc, eslint, prettier, vitest (126 of 126), reproducible dist, every e2e spec except course-writing (68 of 68), and course-writing one module at a time (50 of 50: every lesson's writing items pass the scorer). All on a quiet host, no reruns. Limits are below.

Merged (every one an ancestor of HEAD, checked with `git merge-base --is-ancestor`): wt/TO-07 at 3d16ff1 then 9c9bbd8; wt/TO-14 at 3295488; wt/TO-06 at 28e8ebf then ee64de8; wt/TO-15 at 1ebffa8; wt/TO-13 at 6e6d429; wt/TO-12 at 9402d39; wt/TO-09 at 449792b; wt/TO-05 at 3680c3c then 8323ad3 (its base merge 91a7830 was already on the branch).

## Stage 1 (TO-07, TO-14, TO-06; fixes a to c)

### FILES

| Commit | What |
|---|---|
| 43af553 | chore: merge the course path view (TO-07). Home.tsx takes CoursePath; styles.css keeps both appended blocks (New words and Settings, then path); CHANGELOG keeps both lines; course.spec.ts top card test keeps TO-07's derived URL plus TO-05's intro heading with a derived card count; path.ts reads `unitLabel` through the course's `unitLabelOf` (TO-07 fallback dropped) and spots New words parts with `isWordsPartId`; path.test.ts checks every module's label against `m.unitLabel`. dist rebuilt. |
| 2f92d94 | fix (a): match pairs and built words carry `say` from `entry(key).voc` (src/exercises/types.ts, src/course/build.ts, MatchPairs.tsx, LetterBuilder.tsx), so 'كتب\|pass' in ak2-l7 words-3 is spoken vowelled; the speech test reads the field. (b) and (c): course.test.ts walks every part of ak1-c1 with the New words count derived; words.test.ts derives each lesson's New words labels from ceil(words / WORDS_PER_PART) for every lesson and requires both one-part and many-part lessons. course.spec.ts takes line and part row counts from the data. dist rebuilt. |
| dec4af9 | chore: merge the context folder (TO-14). Docs only; dist unchanged. |
| cabbf64 | chore: merge the Windows installer (TO-06). dist rebuilt (package.json feeds the source fingerprint). |
| 0248707 | docs: CHANGELOG Unreleased is one 0.2.0 list (Added, Changed, Fixed; features new in this release described as they ship); README module list, Course tab described as the path, layout names tools/ and context/; CLAUDE.md Workflow gets the R-26 Surface sync line. |
| de4adb4 | test: words.spec.ts takes ak1-c1's part rows and "Next" label from partsOf (the chapter now has three New words parts); path.spec.ts keyboard walk gets 400 ms a node, at least 90 s, since it visits every node in the course (what it checks is unchanged). |

### EVIDENCE (stage 1, on de4adb4)

1. tsc exit 0; eslint exit 0; prettier "All matched files use Prettier code style!"; vitest "Test Files 15 passed (15) / Tests 120 passed (120)" (the base had the 3 failures a to c).
2. Two builds: sha256 e93c87adfb92f89c7d15149f4eb189e8581dc7f93e386f112ceff7a4b56600ec both times, equal to the committed file.
3. E2e (all specs but course-writing, 67 tests, 1 worker, load average 9 to 12): 63 passed, 4 failed. words.spec "New words: an intro card..." failed on a hard-coded row list; fixed in de4adb4, passed alone (25.1 s). path.spec keyboard walk hit its fixed 90 s cap; passed alone (52.4 s), cap now scales. course.spec "a full sentence is written one word at a time" (pen) timed out at 90 s, alone too; with the cap lifted (temporary uncommitted copy at 400 s) it passed in 2.8 min. freewrite.spec "a check sends a well-formed request" timed out at 30 s, alone too; with `--timeout=300000` it passed in 47.1 s. Both are R-22 load timeouts; on the quiet host in stage 2 both pass inside their caps.

## Stage 2 (TO-15, TO-13, TO-12, TO-09, TO-07 r2, TO-05 r2 and r3, R-30, TO-06 r3)

### FILES

| Commit | What |
|---|---|
| c51c0e9 | chore: merge the per-lesson course writing spec (TO-15). Test only; dist unchanged. |
| bf0ccf9 | chore: merge Part Three lessons 6 to 10 (TO-13). MODULE_AK3 added to `BOOKS` after MODULE_AK2 (TO-13's direct MODULES edit dropped); VOCAB_AK3B spread in last. tools/dedupe.py removed 24 duplicate keys from vocab-ak3b.ts; all 24 pairs had the same voc. |
| 425e643 | chore: merge Part Three lessons 1 to 5 (TO-12). VOCAB_AK3A spread in before VOCAB_AK3B. dedupe.py removed 48 duplicates (35 from vocab-ak3a.ts, 13 from vocab-ak3b.ts); all had the same voc. PM gloss calls on the kept entries: فصل "season, chapter" (vocab-ak1a), الأمازيغية "Amazigh" (vocab-ak2b), الماضي "last; the past" (vocab-ak2b), عن "from, about" (vocab-ak3a). The lesson numbering test is whole again. |
| 5bf0870 | chore: merge the Alif Baa unit 1 and Part One polish round (TO-09). No source conflicts, no duplicates. |
| 5aa4021 | chore: merge the course path fix round (TO-07, 9c9bbd8). path.test.ts takes TO-07's chip test over mine (it checks every module id). |
| 08db5e9 | chore: merge the New words polish round (TO-05, 3680c3c). words.spec.ts keeps derived part rows and adds TO-05's row count check. arabicText.ts removed by TO-05. |
| 798abd0 | feat: R-30. src/course/words.ts: `taughtLetters` (cumulative `letters` up to the lesson, the letters test's rule), `readable`; `lessonWords` keeps, in letters modules, only VOCAB words written in taught letters that can get three wrong options under the same limit; distractor tiers and example sentences follow the filter; conversation modules unchanged (a JSON dump of every lesson's New words parts from a `git archive` of 08db5e9 against HEAD differs only in ab-u1 to ab-u7; all 38 conversation lessons are identical, so their review keys hold). words.test.ts: AC-2 allows no New words part for a letters lesson only when none of its words qualifies; new tests for the filter by unit and that no New words intro, option, ask or match in Letters and sounds shows an untaught letter (both fail with the filter disabled, checked). course.spec.ts top card test handles a first lesson with no New words. README and CHANGELOG lines. Result: ab-u1 has no New words part and opens on Write; ab-u2 to ab-u10 keep 1 or 2 parts. |
| 0d3e379 | chore: merge the installer polish round (TO-06, ee64de8). dist unchanged. `go vet` clean and `go test ./...` ok in tools/windows. |
| a047e6b | docs: Part Three (module 5, 10 lessons) in README and the CHANGELOG (five modules). |
| 3922a20 | chore: merge the New words polish round 2 (TO-05, 8323ad3). No source conflicts. dist rebuilt last. |

### EVIDENCE (stage 2, on 3922a20 unless stated)

1. `npx tsc --noEmit` exit 0; `npx eslint .` exit 0; `npx prettier --check .` "All matched files use Prettier code style!".
2. `npx vitest run`: "Test Files 15 passed (15) / Tests 126 passed (126)".
3. Two `npm run build` runs: sha256 27f67845e6d5e3195727c21a77ca97802847e29e7c7f2fc0bbe47a2c20a98b24 both times; `git status` clean, so equal to the committed dist.
4. E2e, `CHROME_PATH=/usr/bin/google-chrome npx playwright test` on course, path, words, dragdrop, freewrite, scorer, speech, writing specs: "68 passed (4.1m)", exit 0, load average about 2. No reruns. (On a047e6b, before the last merge: 68 passed in 4.8 min. On bf0ccf9, loaded host: 65 passed, the 2 R-22 timeouts above.)
5. course-writing.spec on 3922a20, one module at a time (`-g "<module>:"`), each exit 0, no lesson failed and no reruns: Al-Kitaab Part Two "10 passed (2.7m)"; Letters and sounds "10 passed (59.8s)"; First conversations "5 passed (38.3s)"; Al-Kitaab Part One "13 passed (3.6m)"; Al-Kitaab Part Three "10 passed (3.2m)"; the two extra checks ("dots a little off their spot", "a different word does not pass") "2 passed (15.5s)". Total 50 of 50, 21:20 to 21:32. (Part Three also passed 10 of 10 on a047e6b, 2.9 min.)
6. Duplicate keys: `python3 -I program-file/tools/dups.py` reports "0 duplicates" after each dedupe; vocab.test.ts duplicate scan passes.

## LIMITS

- E2e judged on this host; AC-1 still needs CI. Stage 1 timeouts were load (R-22); on the quiet host every non-writing spec passed inside its cap.
- R-30 check of "three wrong options exist" is a greedy pass over the taught pool; the seeded distractor pick could in theory fail where the greedy pass succeeds. It does not on today's content (every lesson builds; unit tests would throw otherwise), but a content change to a small early unit could surface it as a build-time error, not a silent gap.
- context/ (TO-14) still describes TO-05, TO-06 and TO-07 as unmerged and cites LEDGER for the Surface rule instead of R-26; IV&V carried this to the release refresh, so the files are as merged.
- README "Practice the mechanics" still says sample sets sit below the course on the home screen, which CHANGELOG says is no longer true. Outside the module list; not changed.
- الأمازيغية, الماضي and عن glosses were set at PM direction to cover every sense the course uses; no other content wording changed.

## NOT DONE

- Not pushed (TO constraint). No release cut (PM).
- Nothing else in the TO. TO-05, TO-06 and TO-07 have no uncleared commits past what is merged at report time.
