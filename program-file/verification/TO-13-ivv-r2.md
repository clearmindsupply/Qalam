VERDICT: PASS | TO-13 | round 2 | confidence: high

Scope: the five MINOR findings in verification/TO-13-ivv.md, plus every changed line in the polish round. The round adds two commits on top of 8c94baa:
- f9d8984 content: Part Three lessons 6 to 10, IV&V polish round
- 6e6d429 content: rebuild dist after Part Three lessons 6 to 10 polish round

Worktree /home/claude/wt/TO-13, branch wt/TO-13, HEAD 6e6d429. The seat's account is the "Polish round" section of reports/TO-13-report.md.

IV&V did not modify the worktree. The build and scripts ran in a fresh `git archive HEAD` copy at /home/claude/scratch/ivv-TO-13/repo. The round 1 copy is kept at repo-r1 for comparison. `git -C /home/claude/wt/TO-13 status` was clean before and after the checks.

Summary: all five findings are resolved, and the changed lines are correct. The round changed only glosses, match-pair English and one `words` entry. Lesson Arabic, dialogue and exercise structure are byte-for-byte the same as round 1, and the scorer item set is unchanged. The build reproduces the committed dist. No new finding.

| Round 1 finding | Result | Evidence |
|----|--------|----------|
| MINOR 1: تسيطر gloss | RESOLVED | vocab-ak3b.ts:105 en is now 'it controls (feminine); they control (with a plural thing)'. This is accurate for تُسَيْطِر, the 3rd person feminine singular, which takes plural-of-things agreement. It matches the "(with a plural thing)" notation already used for كثيرة in TO-11. |
| MINOR 2: الأمازيغية gloss | RESOLVED | vocab-ak3b.ts:140 en is now 'Amazigh (the language)'. That fits its only use in this half, `amazighOfficial` (alkitaab3b.ts:78), where it is the noun subject. The cross-seat effect is a PM item below. |
| MINOR 3: colloquial placement and notation | RESOLVED | The PM chose option (a). The report now names all four places: D10 :168, the match :221-229, lesson 6 `words` :206-207, and VOCAB :44-45. IV&V's token scan on HEAD finds colloquial tokens only at ak3-l6 D10 and ak3-l6 drag[1]. Labels are now "(Egyptian colloquial)" and "(Syrian colloquial)" in VOCAB (:44-45) and in the match pairs (:223-224), so the two places read the same. "Syrian" agrees with D10's السُّورِيُّونَ and with S5's "Syrian and Egyptian Colloquial". |
| MINOR 4: بدأنا in lesson 10 words | RESOLVED | 'بدأنا' is removed from the lesson 10 `words` list. The diff removes only that line, at the old :825. Lesson 10 now has 27 words, which still meets AC 1. The VOCAB entry stays, and the word is still used by `beganPanels` and D7. |
| MINOR 5: report diptote line | RESOLVED | Report AC-3, lesson 10 list, now ends at "object of purpose". The مَناطِقِ item is gone, and polish fix 5 explains why. |

CHANGED LINES, LANGUAGE REVIEW (all 7 changed source lines read)
- alkitaab3b.ts:223-224, match pairs ['اتكتب', 'it was written (Egyptian colloquial)'] and ['انكتب', 'it was written (Syrian colloquial)']. The English is accurate: Egyptian it- (Form VIIt passive of Form I) and Syrian/Levantine in- (Form VII passive), as verified in round 1. The Arabic is unchanged.
- alkitaab3b.ts, lesson 10 `words`: one line removed (بدأنا). No Arabic text changed.
- vocab-ak3b.ts:44-45. Only the en field changed. voc اِتْكَتَب / اِنْكَتَب and tr itkatab / inkatab are unchanged and still correct.
- vocab-ak3b.ts:105, تسيطر. The en is correct (see MINOR 1). voc تُسَيْطِر and tr tusayṭir are unchanged.
- vocab-ak3b.ts:140, الأمازيغية. The en is correct for this half (see MINOR 2). voc and tr are unchanged.
- Glosses stay short and lowercase, in house notation, with no em dashes (count 0 in both files).

CHECKS RUN
- `cd /home/claude/wt/TO-13 && npx tsc --noEmit -p .` -> exit 0
- `npx eslint src --max-warnings 0` -> exit 0
- `npx prettier --check src` -> All matched files use Prettier code style!
- `npx vitest run` -> Test Files 1 failed | 10 passed (11); Tests 2 failed | 80 passed (82). Only the two expected failures: "have unique ids and numbers in order" (expected 6 to be 1) and "modules are numbered in study order" ([1,2,3,5] vs [1,2,3,4]). Log: /home/claude/scratch/ivv-TO-13/static-r2.log
- Dist rebuild: fresh copy at HEAD, `npm run build` -> exit 0, 546.89 kB. `cmp` against the worktree dist/index.html and against `git show HEAD:dist/index.html` -> identical. sha256 7459f310e1fa2daf103b4a8fd831a683f968728fc68adb9fa3e906c21eba1b82. The 8c94baa..HEAD dist diff carries exactly the new gloss strings: Egyptian colloquial x2, Syrian colloquial x2, "the language)" x1, "with a plural thing)" x1.
- `git diff 8c94baa HEAD -- src/` -> alkitaab3b.ts 2 changed + 1 removed line, vocab-ak3b.ts 4 changed lines, nothing else under src/.
- tools/items-cmp.ts compared the round 1 copy with the HEAD copy:
  - Scorer item set (mode|word over every `write` item, as `itemsOf` in course-writing.spec.ts builds it): 296 vs 296, 0 added, 0 removed.
  - With `words` lists and match-pair English masked, the lesson objects are identical (true).
  - The only `words` change is ak3-l10 removing بدأنا.
  So the round 1 R-22 scorer pass (5.6 min, raised limit only) still holds without a rerun: scorer inputs and scorer code are unchanged.
- tools/ivv.ts on HEAD:
  - Words 22/24/26/26/27; dialogue 12 lines in each lesson; parts 7/7/7/8 in each lesson.
  - M2 0 misses, 0 unknown keys, 0 base overrides, all 192 VOCAB_AK3B written forms present in the text.
  - M3 0 hits (2,199 Latin, 2,079 Arabic fields). Dashes 0.
  - Colloquial tokens only at l6 D10 and l6 drag[1].
- tools/dups.ts on HEAD:
  - 37 duplicate keys across other worktrees, which matches the report. The new key is يقال in TO-12's vocab-ak3a.ts, and it is the same in voc, tr and en.
  - Gloss differences: كثيرة (TO-11), عن (TO-12), الأمازيغية (TO-11 and INT).

PM ITEMS (not findings)
- الأمازيغية merge conflict. INT has already merged TO-11's entry, en 'Amazigh (after a feminine word)', and there it is used as an adjective in `amazighNewYear` (alkitaab2b.ts:77, رأس السنة الأمازيغية). This half's entry is now 'Amazigh (the language)', which is right for the noun use here but wrong for that adjective use. vocab.ts spreads VOCAB_AK3B last, so if both entries survive the merge, the AK3B gloss would silently replace the Part Two gloss. At merge, keep one entry with a gloss that fits both uses. Plain 'Amazigh' does this, and so does the seat's 'Amazigh (feminine)'.
- Not graded: the report's round 1 sections still show 28 words for ak3-l10 (FILES table, line 38, and the verbatim round 1 output, line 57). The polish section (lines 303, 323) gives the current 27, so no reader is misled. One cell to update if the PM wants the table current.
- Carried from round 1: يكتب is still in no Part Three `words` list (the seat proposes restoring it at merge). The 180 s per-module scorer budget is likely to be exceeded once both halves merge.

LIMITS
- The scorer spec was not rerun. Its inputs are proven identical (296/296 items), its code is unchanged, and round 1's raised-limit pass stands under R-22. Final acceptance on a quiet machine and in CI stays with the PM.
- The round 1 limits on AR-7 (no comparison with the books), on the generated New words part, and on the "Negation and Gender" reading are unchanged.

Count: CRITICAL 0, MAJOR 0, MINOR 0.
