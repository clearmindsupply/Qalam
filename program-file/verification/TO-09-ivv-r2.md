VERDICT: PASS WITH FINDINGS | TO-09 | round 2 | confidence: high

Deliverable: worktree /home/claude/wt/TO-09, branch wt/TO-09. Round 2 added commits 01abe5b (content) and 449792b (dist) on top of de3274c. Inputs:
- the seat report's "Polish round" section (reports/TO-09-report.md:122 to :151);
- Rulings R-28 and R-29;
- the PM's note that the two merge items (round 1 findings 8 and 9) are the PM's.

IV&V did not modify the worktree. The build went to /tmp, and Playwright output went to /tmp with `--output`. `git status --short --ignored` after all checks shows only the node_modules symlink. It is now listed as ignored, because the shared /home/claude/qalam/.git/info/exclude gained a `node_modules` line at 19:59. IV&V did not make that edit.

Scope: the round 1 findings, every line changed in de3274c..HEAD (4 files: alifbaa.ts, alkitaab1.ts, vocab-ak1a.ts, dist/index.html), a language review of the changed lines, the letters test and a dist rebuild check. IV&V also reran the Part One scorer spec, because the round adds writing items.

Summary:
- The seat fixed all six of its findings as written.
- R-28 closes the ruling finding, and the merge items moved to the PM.
- The changed Arabic is correct: CRITICAL 0, MAJOR 0, MINOR 0.
- Checks: vitest, tsc, eslint and prettier are clean, the dist rebuild is byte-identical, and M2 has 0 misses. The letters test passes, and no Alif Baa authored part now shows an untaught letter.
- Scorer specs: Letters and sounds passes. Part One times out at 180 s in the worktree under load 10 to 11 and passes on an out-of-tree copy with only the limit raised (R-22).
- One new MINOR, owned by the PM: on feat/full-course, the generated New words parts still show ab-u1's greetings in Arabic reading checks. That means R-28's "untaught letters in unit 1 reading items get removed" holds on this branch but not after merge.

## Round 1 findings

| # | Round 1 finding | Status | Evidence |
|---|---|---|---|
| 1 | Unit 1 writes letters without a ruling | CLOSED by R-28 | DECISIONS.md R-28 accepts unit 1 writing ا و ي. |
| 2 | ab-u1 reading items with untaught letters | RESOLVED on wt/TO-09 | Removed: the greeting `match` and `toEnglish` items in drag and together. Added: a joining match (alifbaa.ts:60 to :66) and a second `matchSounds` (:76). IV&V letters-read.ts: "ab-u1: 0 read items with untaught letters", and 0 in ab-u2 to ab-u10. Drag 5 items, together 5 (test minimum 4). After merge, see new finding N1. |
| 3 | ab-u1 goal claims more than the items show | RESOLVED | The goal (alifbaa.ts:34) now claims only what items show: writing and dictation of ا و ي, the transliteration match (:52 to :59), the joining match (:60 to :66) and the greeting dialogue (:37 to :43). The old "formally and informally" is gone. |
| 4 | ch1 "Answer as Mona: you study history" contradicts D9 | RESOLVED | alkitaab1.ts:231 reads "Answer as Mona: you study Arabic." with model `studyArabic` = أدرس العربية (:69), which matches D9 (:172). التاريخ is still in the lesson text through D8 and `studyAmericanHistory`, so M2 holds. |
| 5 | الحمص vowelled الحُمُّص | RESOLVED | vocab-ak1a.ts:47 is now voc الحِمِّص, tr al-ḥimmiṣ, en hummus. It is spoken and revealed in ch4 `likeHummus` and `eatHummusBread` as أُحِبّ الحِمِّص and آكُل الحِمِّص مَعَ الخُبْز. |
| 6 | يا glossed "hey" | RESOLVED | vocab-ak1a.ts:11 en is now "O (before a name, to call someone)". It shows in ab-u1 prompts as "Write yā: 'O (before a name, to call someone)'." |
| 7 | ch5 numbers 11 to 100 only partly visible | RESOLVED | New keys at vocab-ak1a.ts:62 to :64: إحدى عشرة, خمس عشرة, خمس وعشرون. New items: `winterEleven` (alkitaab1.ts:146, dictated :673), `autumnFifteen` (:147, copied :650), `todayTwentyFive` (:148, the listen-and-answer :687 to :690) and the "Match the temperatures" item (:658). The goal (:590) now says "give temperatures from eleven to fifty". The lesson now has a teen (11, 15) and a compound (25). |
| 8 | Cross-seat duplicate VOCAB keys | TRANSFERRED to PM | Not re-checked. feat/full-course carries ccb01c5 "chore: clear duplicate vocabulary keys across seat files". The new keys collide with no seat file, as checked by dupkeys.py over every worktree. TO-11's عشرة is a different key. |
| 9 | course.spec.ts hard-coded 27 / ab-u2 | TRANSFERRED to PM | Not re-checked. TO-07 is merged on feat/full-course (43af553 in the INT history). |

## Changed lines: language review

Every changed line was read, together with its rendered form (the dump is at /tmp/ivv-to09/r2/dump.txt).

- **Feminine numbers, agreeing with an implied درجة.**
  - Eleven: إِحْدى عَشْرَة.
  - Fifteen: خَمْسَ عَشْرَة, mabni on fatḥa. The pausal form عَشْرَة keeps the feminine sukun on ش.
  - Twenty-five: خَمْسٌ وَعِشْرُون. It is nominative as a predicate, and the gender-invariant tens follow.
  - Gender polarity is correct for a feminine counted noun. Leaving out the counted noun matches the chapter's existing دَرَجَةُ الحَرارَة ثَلاثُون. Transliterations iḥdā ʿashra, khamsa ʿashra and khamsun wa-ʿishrūn follow vocab.ts style.
- **The heard question.**
  - ما دَرَجَةُ الحَرارَةِ اليَوْم؟ (alkitaab1.ts:687): الحرارةِ is genitive in the idafa, and اليوم is the pausal form of an adverbial accusative. Correct.
  - English: "What is the temperature today?" Accepted answers: "The temperature today is twenty-five." and "Twenty-five."
- **New sentences.** Each is grammatical, each English rendering is accurate, and each writing item is 8 words or fewer (6, 6 and 5 words):
  - "The temperature in winter is eleven." (درجة الحرارة في الشتاء إحدى عشرة)
  - "The temperature in autumn is fifteen." (درجة الحرارة في الخريف خمس عشرة)
  - "The temperature today is twenty-five." (درجة الحرارة اليوم خمس وعشرون)
  - Fifteen in autumn agrees with D6, where autumn is mild.
- **New glosses.** "eleven (with a feminine word)" and the like follow the existing "this (for a feminine word)" pattern. The "O (before a name, to call someone)" gloss for يا is accurate.
- **The ab-u1 joining match** (alifbaa.ts:60 to :66). Both labels are accurate: "joined: yāʾ links to the alif after it" and "not joined: wāw and alif never link to the next letter". ي is a joining letter. و and ا never join the letter after them, so واو is three unjoined letters. MatchPairs.tsx handles any pair count, and its review key is distinct from the other matches.
- **The second `matchSounds`** (:76) lists ي ا و in a new order, so its review key (review.ts:39) differs from drag's. It is a deliberate repeat for the together round.
- **Goals.** ab-u1 :34 and ch5 :590 are plain, sentence case, and contain no em dash.

Errors found: CRITICAL 0, MAJOR 0, MINOR 0.

Observation, not a finding: to keep chapter 5 at 24 words (the TO's cap), شيئا and الصحراء left the `words` list. Both still appear in the lesson: شيئا in D7 and `somethingCold`, which is recalled from English; الصحراء in `desertFifty` and the drag match. So both lose their New words card. إحدى عشرة is not in `words` either, but the temperature match teaches it before it is dictated. M2 is unaffected.

## IP on the changed lines (MER-02-security 05)

- M1: the polish round lists no new source. The P7 statement stands (report line 94).
- M2: 0 misses in every ab and ak1 lesson (IV&V ivv.ts, the exact method).
- M3: no new names. alifbaa.ts and vocab-ak1a.ts have no hits. alkitaab1.ts still has 45 `mona` hits and 1 each of `muna` and منى, all Qalam's Mona. Tier A: 0.
- M4: the three new sentences of 5 or more words were searched in quotes, unvowelled. The results were generic weather pages, with no Al-Kitaab tie:
  - درجة الحرارة في الشتاء إحدى عشرة
  - درجة الحرارة في الخريف خمس عشرة
  - درجة الحرارة اليوم خمس وعشرون
- M5: the 5 changed or new entries are in house style.
- Result: Letters and sounds PASS; Al-Kitaab Part One PASS.

## Content changes against round 1 (de3274c to HEAD)

/tmp/ivv-to09/scripts/r2cmp.ts compared the round 1 and round 2 courses lesson by lesson. Lessons stay at 28.

Changed lessons:
- ab-u1: goal and parts. Drag went from 6 to 5 items and together from 6 to 5.
- ak1-c1: the listen part only (the `respond` item).
- ak1-c4: the listen part only. Its spoken الحمص changed through VOCAB.
- ak1-c5: goal, words and parts (written 9 to 10, drag 9 to 10, listen 8 to 9, together 11 to 12).

Changed VOCAB entries: يا (gloss), الحمص (voc and tr), and the three new number keys.

No other lesson changed. Every lesson outside ab-u* and ak1-c1..c5, chapters 6 to 13 included, still serializes identically to the base. Words are unchanged: ab-u1 12, c1 20, c2 22, c3 20, c4 24, c5 24.

FINDINGS

- [MINOR] N1 (PM / ENGINEERING) R-28's outcome does not survive merge with the New words part.
  - feat/full-course generates New words parts from each lesson's `words`, and letters modules keep every word that is in VOCAB (src/course/words.ts:84). Each part shows "Which word means ...?" and "Which word did you hear?" with four vowelled Arabic options, and closes with an Arabic match.
  - ab-u1's `words` still holds 10 greetings with untaught letters (alifbaa.ts:45). They are the distractor pool for يا and واو too.
  - IV&V generated the parts from a git archive of feat/full-course (/tmp/ivv-to09/scripts/wordsread.ts). ab-u1 shows 16 distinct Arabic reading strings with untaught letters, for example السَّلامُ عَلَيْكُم, مَرْحَبًا and شُكْرًا.
  - Units 2 to 7 show 2 to 7 such strings each, from words like تشرفنا and صباح الخير. Units 8 to 10 show none.
  - The authored parts on wt/TO-09 are clean, so this is not a seat defect.
  - Fix, one of:
    - (a) PM ruling: New words cards and checks may show untaught letters, because they are presented and heard, not written. R-28's sentence then applies to authored parts only.
    - (b) ENGINEERING: in words.ts, letters modules introduce and test only `words` keys whose letters are taught by that unit, and pick distractors under the same rule.
    - (c) Content: drop the greetings from ab-u1 `words`. This leaves 2 words, below the map's 8 to 12, and hides them from New words.
  - IV&V recommends (a), or (b) if Cal wants the letters module strict.

CHECKS RUN
- `cd /home/claude/wt/TO-09 && npx vitest run`: Test Files 11 passed (11), Tests 82 passed (82), exit 0. This includes "the letters module only asks for letters already taught" and the vowelling, structure, 8-word and listening tests.
- `npx tsc --noEmit -p .`: exit 0. `npx eslint src --max-warnings 0`: exit 0. `npx prettier --check src`: "All matched files use Prettier code style!"
- Dist rebuild: `npx vite build --outDir /tmp/ivv-to09/r2/dist --emptyOutDir` gives sha256 d6fa4ab71df4fc9c9648d07b96c596a842ba8d71a46806320d65a129a7a28c11. The worktree dist/index.html and `git show HEAD:dist/index.html` have the same hash, and `cmp` reports identical.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Letters and sounds" --output /tmp/ivv-to09/r2/pw-letters`: 1 passed (1.5 m), load 6.6 to 10.0, exit 0.
- The same with `-g "Al-Kitaab Part One"` in the worktree, from 20:30:51 to 20:34:07, load 8.4 to 11.3: "Test timeout of 180000ms exceeded", inside `page.evaluate`, exit 1.
- The same on /tmp/ivv-to09/r2/copy, a `git archive HEAD` copy, from 20:34:28 to 20:39:34, load 10.0 to 12.7. The only change from the worktree is course-writing.spec.ts:108, `180_000` to `1_800_000` (`diff -r`), and the dist is identical. Result: 1 passed (5.0 m), exit 0. The new written words إحدى, عشرة, خمس, وعشرون and العربية all pass the per-word scorer.
- `npx vite-node /tmp/ivv-to09/scripts/ivv.ts`, covering the inventory, VOCAB, M2, the untouched lessons and M3. Output is in /tmp/ivv-to09/r2/ivv-script.log.
- `/tmp/ivv-to09/scripts/letters-read.ts`: 0 untaught-letter read items in every Alif Baa unit.
- `/tmp/ivv-to09/scripts/r2cmp.ts`: the round 1 to round 2 comparison.
- `/tmp/ivv-to09/scripts/wordsread.ts`, run on a git archive of feat/full-course (48e249a): finding N1.
- `python3 -I /tmp/ivv-to09/scripts/dupkeys.py` and a grep of every worktree's vocab files for the new keys: no collisions.
- The changed src lines contain no U+2014, no U+2013 and no TODO, TBD, XXX, lorem or "[insert". Nor does the report's Polish round section.
- M4: 3 exact-phrase web searches, listed above.

LIMITS
- The Part One scorer spec again passed only with its limit raised. Under R-22, final acceptance of the 180 s limit is judged in CI or on a quiet machine. The round 1 LIMITS note on test capacity still stands, with 3 more Part One writing items now.
- Finding N1 was measured on feat/full-course as it stood at 48e249a, which holds the round 1 version of ab-u1. ab-u1's `words` list is the same in both rounds, so the New words parts will be the same after the polish round merges.
- Merge items 8 and 9 were not re-checked, per the PM.
- The scorer uses synthetic strokes. Real pen input was not tested. M4 cannot find a copied line with no web footprint (AR-7).
