# TO-17 report: pen-first New words (R-32, amended by R-33 mid-run)

Seat 02 ENGINEERING. Program PATH. Task Order TO-17 v1 plus the PM's R-33 amendment.
Worktree `/home/claude/wt/TO-17`, branch `wt/TO-17`, 2 commits on top of d20027d: 9ebcf05 (feat), ba56d49 (test timeout, comment, dist; head). Nothing pushed, no PR, no agents dispatched.

## STATUS

DONE. Every criterion of the TO and the R-33 amendment is built and tested. tsc, eslint, prettier, and vitest (132 tests) are green. words.spec passes (5 of 6 in the last loaded run plus the sixth 3 of 3 alone, see LIMITS). course-writing.spec passes per lesson for every module: Letters and sounds, First conversations, Part One, Part Two, and Part Three, 48 lesson tests plus the two scorer sanity tests. No word failed the per-word scorer, no word was skipped, and the scorer and its thresholds are untouched.

## WHAT A NEW WORDS NODE IS NOW

Per group of at most 6 words (WORDS_PER_PART 8 to 6, R-33), deterministic (seeded from lesson and part id):

1. For each word in lesson order: its intro card, then at once a copy item: `{ kind: 'write', mode: 'copy', text: written(key), prompt: 'Copy the word for: <English>', say: entry(key).voc, en }`. The model shows on the pad (copy mode). Only the word itself counts.
2. One choose check per word, in a seeded shuffled order that never opens on the word just copied, variants rotating meaning, arabic, heard.
3. The match of up to four pairs (unchanged rule).
4. One recall item per word in lesson order: `{ mode: 'recall', text: written(key), prompt: 'Write the word for: <English>', audio: entry(key).voc, say: entry(key).voc, en }`, plus `answers` (see DECISIONS MADE, 1).

A 6-word node is 25 items: 6 cards, 6 copies, 6 checks, 1 match, 6 recalls (19 graded, 12 pen). Marked keys (كيف حالك|f) take text from `written(key)` and voice from their own `entry(key).voc`. Letters modules (R-30): copy and recall only for words that `writable(key, taught)` allows, which is the lesson filter plus the letters test's exact character rule (every character taught so far, or a space) and the 8-word limit. In practice every New words word qualifies, so nothing is skipped anywhere in the course (917 words, 917 copies, 917 recalls). The intro card's button reads "Write it" when a writing item follows it (it read "Start the check").

recordPart now stores `best = min(max(firstTry, prev.best), total)`, so a shrunken part never shows a best above its total.

## FILES

Changed (all in `/home/claude/wt/TO-17`):
- `src/course/words.ts`: WORDS_PER_PART 6, new structure, `copyOf`, `recallOf`, `writable`, `sameMeaning`, `MAX_WRITE_WORDS`, WORDS_NOTE, header comment
- `src/course/words.test.ts`: grouping at 6, the full node structure over every lesson, a describe block "pen work in every New words part (R-32, R-33)" (recall per word, copy per word, prompts, marked keys, same-meaning answers, letters rule), R-30 letter check extended to write items, pinned snapshot, part-id test moved to m1-l5 (one part now)
- `src/course/progress.ts`, `src/course/progress.test.ts`: the clamp and its test
- `src/course/course.test.ts`: m1-l1 now has two New words parts; title check for a one-part lesson added
- `src/course/types.ts`: comment only
- `src/exercises/IntroCard.tsx`, `src/exercises/Runner.tsx`: button label from what comes next (Next, Write it, Start the check)
- `tests/e2e/words.spec.ts`: the walkthrough writes every copy and recall item of ak1-c1 New words 1 with `writeOnPad` and passes it; `toCheck` skips writing items; keyboard test reaches its check past the copy
- `README.md`, `CHANGELOG.md` (Unreleased: New words entry rewritten; Fixed: the best-count clamp), `dist/index.html`

Program file: `/home/claude/qalam/program-file/reports/TO-17-pen-share.csv` (per node and per lesson, before and after).

## EVIDENCE

| # | Criterion | Result |
|---|---|---|
| 1 | Every New words group ends with recall items for its words | words.test.ts "every New words group ends with one recall item per word, cued by its English and its sound (R-32)": over all 172 nodes, the items after the last non-write item are exactly the group's words in order, each deep-equal to `recallOf(key, taught)`; course total 917 = sum of `lessonWords`. The structure test also pins intro then copy per word, one check per word, the match, then recall, and pen share of graded items at least 0.5 per node. |
| 2 | Letters modules obey R-30 | "letters modules copy and recall only words in taught letters that the letters test allows (R-30)": every text and answer char in the cumulative taught set; unit 2 synthetic lesson with شكرا gives copy and recall for باب بيت ثوب only; `writable('شكرا')` false at unit 2, true at unit 7. The existing "no New words item in Letters and sounds shows a letter not yet taught" now also checks write text, say, audio, and answers. |
| 3 | tsc, eslint, prettier, vitest | `npx tsc --noEmit -p .`, `npx eslint .`, `npx prettier --check .` clean; `npx vitest run` 15 files, 132 tests passed. |
| 4 | words.spec | `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/words.spec.ts --workers=1`: all 6 passed at load 1.7 (2.0 min). Last run at load 7 to 10: walkthrough passed in 3.8 min, the backup test failed once and passed 3 of 3 alone (LIMITS). |
| 5 | course-writing.spec per lesson | All pass, `--workers=1`, load 1.4 to 3.3. Times below. |
| 6 | recordPart clamp | progress.test.ts "keeps the best within the total when a part shrinks or grows": 12 of 14 then 3 of 8 stores best 8 of 8; then 5 of 16 keeps 8 of 16. |

Also run green on this code: course.spec, path.spec (including "9 nodes on one line at 1440"), speech, dragdrop, writing, freewrite specs (43 tests, then course and path again, 24 tests).

course-writing.spec times (one test per lesson):
- Letters and sounds: 2.8, 5.3, 6.3, 7.7, 8.7, 7.2, 8.3, 10.4, 9.1, 5.4 s
- First conversations: 6.7, 7.6, 6.3, 5.7, 3.3 s
- Part One: 17.1, 15.3, 13.0, 15.3, 17.7, 15.6, 14.3, 13.9, 16.4, 12.2, 15.0, 12.3, 10.8 s (3.2 min)
- Part Two: 21.8, 22.0, 22.4, 20.3, 22.7, 26.8, 21.5, 22.1, 25.0, 26.0 s (3.9 min)
- Part Three: 44.0, 35.6, 38.4, 51.7, 43.2, 27.8, 24.2, 28.0, 35.3, 24.7 s (load rising to 3+)

Distinct (mode, word) scorer items per module, before to after: ab 162 to 251, m1 86 to 104, ak1 488 to 696, ak2 517 to 772, ak3 598 to 840. Every one passes.

## PEN SHARE, BEFORE (d20027d) AND AFTER (ba56d49)

Pen share = writing items over all items, intro cards included (over graded items in brackets). "Taps before first stroke" = graded non-writing items a learner answers before the lesson's first writing item.

Per New words node: before 0 percent in all 135 nodes. After, 172 nodes: 46 to 48 percent of items (62 to 63 percent of graded) in every module; a pen item is never more than one card away from the next.

Per lesson, by module (min / median / max, overall):

| Module | Before | After |
|---|---|---|
| Letters and sounds | 19 / 30 / 73 %, 31 % (38 %) | 52 / 57 / 73 %, 56 % (66 %) |
| First conversations | 27 / 32 / 38 %, 31 % (37 %) | 54 / 55 / 57 %, 55 % (64 %) |
| Part One | 19 / 22 / 26 %, 22 % (28 %) | 52 / 53 / 55 %, 53 % (65 %) |
| Part Two | 17 / 18 / 20 %, 18 % (24 %) | 52 / 52 / 53 %, 52 % (64 %) |
| Part Three | 17 / 18 / 21 %, 18 % (24 %) | 51 / 52 / 54 %, 52 % (64 %) |

Taps before first stroke, median (max) per module: before ab 22 (32), m1 20 (24), ak1 47 (51), ak2 55 (60), ak3 56 (58); after 0 in every lesson. Example, ak2-l1: 21 of 115 items (18 percent) with 58 taps before the first stroke, now 75 of 143 (52 percent) with 0. Every lesson and node is in the CSV.

## DECISIONS MADE

1. "answers per VOCAB": the recall item's own answer comes from VOCAB (`written(key)`, `entry(key).voc`), and other VOCAB words with the identical English also count, since the cue is English only. Same letters limit applies. 19 recall items carry one (for example فطور/الفطور, أصبح/صار in the same ak2-l9 node, سنة/عام, سرير/الفراش). Copy items accept only the shown word.
2. Check order: one check per word in a seeded shuffle (the old final-round rule, never opening on the last copied word), variants j mod 3. Each word now gets one choose check instead of two, so the Word quiz pool has one variant per word (still over 100 items; its tests pass).
3. UI text: WORDS_NOTE now reads "Meet each new word and copy it, pick the right meaning, word, or sound, then write each word from memory." The intro button says "Write it" before a writing item. No lesson content was changed.

## LIMITS

- The words walkthrough writes 10 words with the CDP pen: about 80 s on a quiet host, 3.8 min at load 7 to 10, 3.0 min timeout at load 12 (twice, before the cap was raised to 300 s). R-22 applies; judge it on a quiet machine or in CI.
- "progress saves to a file and loads back" (untouched by this TO) failed once at load 10: after clearing storage and reloading, the old progress was still there. It passed 3 of 3 run alone right after. Looks like a storage race under load, not this change.
- Full `npm run check` was not run as one command; its parts were run separately as listed above.

## CONCERNS FOR THE PM

- Saved progress from test build 1 keys parts by id. With 6 words a part, words-1 to words-3 now hold different words than when Cal finished them, and they still show done; words-4 and words-5 are new. The clamp keeps any best within the new total. Review entries for the removed second checks drop out through the existing `isKnownItem` filter.
- Lessons now reach the path's 9-node limit (5 New words parts plus 4) at 25 to 30 words. A lesson with more than 30 New words words would need 10 nodes. The largest today has 28.
- New words nodes are longer: 25 items for 6 words, 12 of them pen. Pen share per lesson is now about 52 to 57 percent. TO-18's writing tasks will raise it further.
