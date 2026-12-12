# TO-09 report / CONTENT / Alif Baa unit 1 and Part One chapters 1 to 5

## STATUS

DONE, with one open item on criterion 5. All the content is in place in worktree `/home/claude/wt/TO-09`, branch `wt/TO-09`, as two commits on top of `4a5b407`: `9b937a9` (content) and `de3274c` (dist rebuild). Nothing was pushed.

The open item: the unmodified `course-writing.spec.ts -g "Al-Kitaab Part One"` hits its own 180 s test timeout on this shared machine (load average 7 to 12 on 2 cores). The cause is time, not a failing word. A probe that runs the same scorer code over all 412 Part One items, with a longer timeout, found 0 failures in 216 s. TO-08 reported the same timeout.

## FILES

- `src/course/alifbaa.ts`
  - New lesson `ab-u1`, number 1, "Sounds, script, ا و ي", titleAr الوحدة الأولى. Karim and Huda, 7 dialogue lines, 12 words, `letters: ['ا', 'و', 'ي']`.
  - Units 2 to 10 renumbered 2 to 10. Ids are unchanged.
  - `ab-u2` is now titled "ب ت ث", with `letters: ['ب', 'ت', 'ث']` and a new goal (see LIMITS 1). Its exercises and dialogue are unchanged.
  - `ab-u4` gains `copy(W('إذا'))`.
  - Module `follows` now reads "units 1 to 10". The header comment explains unit 1.
- `src/course/alkitaab1.ts`
  - Chapters 1 to 5 only: the sentence constants for those chapters and the lessons `ch1` to `ch5`.
  - The ids, numbers, titles and titleAr are unchanged, including chapter 4's title "Food and drink".
  - Chapters 6 to 13 and the shared long-sentence constants at the top of the file are untouched.
- `src/course/vocab-ak1a.ts`: `VOCAB_AK1A`, 49 entries (2 for Alif Baa unit 1, 47 for chapters 1 to 5, of which 2 are supporting forms used only in sentences: `باردا`, `المدينة`).
- `src/course/vocab.ts`: one import line and `...VOCAB_AK1A,` at the end of `VOCAB`, the same shape as TO-10's line, so the merge is a two-line union.
- `dist/index.html`: rebuilt and committed last. A second rebuild leaves no diff.
- `/home/claude/qalam/program-file/reports/TO-09-m2-check.ts`: the M2 script. It lives outside the repo so IV&V can rerun it.

| Lesson | Words (before, now) | Dialogue lines | Parts (written / drag / listen / together) | New topic vocabulary |
|---|---|---|---|---|
| ab-u1 | new, 12 | 7 | 7 / 6 / 5 / 6 | greetings (formal and everyday), my name, how are you, يا, واو |
| ak1-c1 | 12, 20 | 9 | 9 / 8 / 7 / 11 | what you study, history, Moroccan (m, f), her name, my classmate, street |
| ak1-c2 | 15, 22 | 10 | 9 / 8 / 7 / 9 | housework (I clean, I wash, the clothes), they work, you (plural), engineers, brothers and sisters |
| ak1-c3 | 11, 20 | 9 | 9 / 8 / 8 / 11 | children, daughters, aunts, students (f), married, his wife, he has, five |
| ak1-c4 | 15, 24 | 9 | 9 / 9 / 7 / 11 | lunch, rice, chicken, hummus, I cook, you eat (f), his name, I know him, I remember |
| ak1-c5 | 11, 24 | 8 | 9 / 9 / 8 / 11 | spring, autumn, season, mild, snow, rain, desert, fifty, ذلك, تلك, صيفا, شتاء, something |

Grammar shown per chapter (MER-02-intel section 02):
- ch1: gender and nisba (مغربي and مغربية), interrogatives (ماذا, من, أين), and the definite article (التاريخ الأمريكي).
- ch2: subject pronouns (أنتم added), plural verbs (يعملون, يسكنون), and noun plurals (مهندسون, إخوة).
- ch3: broken and feminine plurals (أولاد, بنات, عمات, طالبات), idafa (بنات عمي, بيت عمتي), and possessive suffixes (زوجته, عنده).
- ch4: the present tense across persons (آكل, تأكلين, يأكل, نحب), negation with لا (لا يأكل الأرز, لا أتذكر اسمه), an object pronoun (أعرفه), and nominal and verbal sentences (سامي لا يطبخ).
- ch5: definite and indefinite predicates (هذه مدينة جميلة against هذه المدينة جميلة), this and that (ذلك, تلك), tens to fifty, and tanwīn al-fatḥ adverbs (صيفا, شتاء, شيئا باردا).

Cast: Omar and Mona (Part One), and Karim and Huda (Alif Baa). Layla and Sami are named but do not speak; both are Qalam's own cast.

## EVIDENCE

All commands were run from `/home/claude/wt/TO-09`.

1. **ab-u1 exists, numbers run 1 to 10, and the letters test passes.**
   - A vite-node inventory script printed: `Alif Baa: 1=ab-u1 2=ab-u2 3=ab-u3 4=ab-u4 5=ab-u5 6=ab-u6 7=ab-u7 8=ab-u8 9=ab-u9 10=ab-u10`.
   - `npx vitest run` passes `course.test.ts`, which includes "the letters module only asks for letters already taught" and "have unique ids and numbers in order".
   - Every Alif Baa titleAr ordinal now equals its number, so TO-05's pending check ("a lesson number is the number in its Arabic title") switches on and passes after merge.
2. **Chapters 1 to 5 each list 18 or more words, all in VOCAB, with no duplicate keys.**
   - The inventory script found 20, 22, 20, 24 and 24 words; 0 not in VOCAB; 0 repeated within a lesson.
   - Dialogues have 8 to 10 lines in two voices.
   - On this branch no key is defined twice. Against the other seats' files (grep of key definitions in vocab.ts, TO-08 vocab-ak1b.ts, TO-10 vocab-ak2a.ts and TO-11 vocab-ak2b.ts) there is one known duplicate: `الربيع` is also in TO-11's vocab-ak2b.ts. My entry is identical (`'الرَّبِيع'`, `ar-rabīʿ`, `spring`), so the PM can delete either line at merge.
3. **M2 tie, zero misses for the lessons I touched.**
   - Command: `npx vite-node /home/claude/qalam/program-file/reports/TO-09-m2-check.ts`.
   - M2 counts every Arabic string in the lesson, as MER-02-security section 05 defines it. STRICT is my own extra bar: it leaves out match pairs and build-a-word, so a word must appear in a dialogue line or a sentence.
   - Output for the seven lessons in scope:
   ```
   * ab-u1 (#1): 12 words, 7 lines, M2 misses: none; strict: none
   * ab-u4 (#4): 14 words, 4 lines, M2 misses: none; strict: بريد
   * ak1-c1 (#1): 20 words, 9 lines, M2 misses: none; strict: none
   * ak1-c2 (#2): 22 words, 10 lines, M2 misses: none; strict: none
   * ak1-c3 (#3): 20 words, 9 lines, M2 misses: none; strict: none
   * ak1-c4 (#4): 24 words, 9 lines, M2 misses: none; strict: none
   * ak1-c5 (#5): 24 words, 8 lines, M2 misses: none; strict: none
   M2 MISSES IN SCOPE (*): 0
   STRICT MISSES IN SCOPE (*): 1
   ```
   - The baseline run, before my changes, gave M2 misses `إذا` (ab-u4) and `ماذا` (ak1-c1), the two named in the TO. Both are fixed.
     - إذا is now copied in unit 4. Every letter it uses has been taught by then.
     - ماذا is now in chapter 1's dialogue and in its writing and listening items.
   - The one strict miss, ab-u4 `بريد`, predates this TO. It appears only in a build-a-word, which M2 counts.
4. **`npx vitest run`:** 11 files, 82 tests passed. `npx tsc --noEmit -p .`, `npx eslint src --max-warnings 0` and `npx prettier --check src` are all clean.
5. **course-writing.spec.ts.** I ran `npm run build` first.
   - **Letters and sounds:** `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Letters and sounds"` passed, 1 test in 2.6 min, at load 12.5.
     - The first run failed on `trace ا` with "no ink": the synthetic pen leaves no ink when it traces a lone alif at pad size.
     - Following the standard ("change the sentence, not the scorer"), unit 1 now copies and recalls alif but does not trace it. A code comment says why.
   - **Al-Kitaab Part One:** the same command with `-g "Al-Kitaab Part One"` failed twice with "Test timeout of 180000ms exceeded" inside `page.evaluate`, at load 11.7 and 12.
     - The module now has 412 scored items. It had 349 before this TO.
     - A temporary probe spec ran the identical `scoreAll` code over every writing item of all 13 chapters (412 items), in chunks of 40, with a 30 min limit. Result: `PROBE items: 412 / PROBE seconds: 216 / PROBE FAILS (0)`.
     - A probe of ab-u1 plus chapters 1 to 5 alone gave 224 items and 0 fails.
     - The probe file was deleted and never committed.
6. **P7.** Sources and statement are below.
7. **No em dashes.** `git diff src | grep "^+" | grep -c` with the U+2014 character returns 0, and the same count on vocab-ak1a.ts returns 0. There are no en dashes either.

I also ran the Tier A name check, M3 style: whole-token Arabic pattern and Latin fold on alifbaa.ts, alkitaab1.ts and vocab-ak1a.ts. It finds no Tier A name. Its only hits are Qalam's existing Mona (منى / Munā), who was already there.

## SOURCES

No URL was consulted. Topic, sequence and grammar came only from the program file: MER-02-intel sections 01 and 02, MER-02-security section 05, CHARTER, DECISIONS (R-03, R-12 revised, R-13, R-17), CONTENT-STANDARD and TO-09. Words, glosses, vowelling and sentences are my own, checked against my own knowledge of MSA and against existing Qalam entries for transliteration style.

No book text, book word list, or third-party copy of either was open while writing.

## LIMITS

1. **Alif Baa unit 1 writes the long vowels.**
   - The intel map says the book's unit 1 is an overview that teaches no letter by name, and it recommended a listen-only lesson. The TO asked instead for a letters lesson built like units 2 to 10, and the lesson structure requires it to write. `course.test.ts` needs at least 4 items in every part, and every listening item must be a write item.
   - So unit 1 introduces ا و ي as the long vowels, with their sounds and their transliteration ā ū ī. These are unit 1's pronunciation and transliteration points. Unit 1 writes them and the two real words they spell, يا and واو. Its greetings are recognized, not written.
   - Unit 2 therefore introduces ب ت ث (title "ب ت ث"). The book also places alif, waaw and yaa in unit 2.
   - The letter order is unchanged. Only the unit boundary moved by one unit for three letters.
   - If the PM prefers unit 2 to keep its old title and letters, restore the old title, goal and letters of `u2` in alifbaa.ts (lines 80 to 83). The letters test still passes, because a letter listed twice is harmless.
2. **Lone alif trace.** The scorer harness cannot trace a single ا (no ink). Real pen input was not tested. ENGINEERING may want to look. The content works around it.
3. **Part One scorer spec time.** About 412 items in one test now, and more after TO-08's chapters 6 to 13 merge. On an idle CI runner it may fit in 180 s, but there is less room than before. A fix belongs in the test: a timeout scaled to the item count, or one test per lesson. That is outside my TO.
4. **course.spec.ts on this branch.** Two existing e2e tests encode the old course shape: `.lesson-row` count 27 (now 28) and "Start" opening `ab-u2` (now `ab-u1`). Both fail on `wt/TO-09` alone (checked).
   - TO-07's uncommitted rewrite of course.spec.ts (in /home/claude/wt/TO-07) replaces both with data-driven checks (`MODULES`, `ALL_LESSONS[0]`), so take TO-07's version at merge.
   - If TO-07 does not land, change 27 to 28 and `ab-u2` to `ab-u1`.
   - I did not edit it, to avoid a conflict with TO-07's file.
5. **Pausal citation forms.** Writing items join each word's citation form (for example `أدرس التاريخ`). This is the existing convention of alkitaab1.ts. Dialogue lines carry full case endings.
6. **Supporting keys.** Two of my VOCAB keys, `باردا` and `المدينة`, are in no `words` list. They exist so that sentences can be written word by word, like `كبيرة` and `شيكاغو` in vocab.ts.

## NOT DONE

- CHANGELOG.md: no entry. It is not in my file list; it is D9 for the PM. Suggested line: "Alif Baa unit 1 (sounds, script, and the long vowels), and Part One chapters 1 to 5 now teach 20 to 24 words each."
- tests/e2e/course.spec.ts: not changed (LIMITS 4).

## WORKTREE

`/home/claude/wt/TO-09`, branch `wt/TO-09`, commits `9b937a9` and `de3274c` on base `4a5b407`.

## Polish round

Source: verification/TO-09-ivv.md (PASS WITH FINDINGS, 9 MINOR), Rulings R-28 and R-29. Commits `01abe5b` (content) and `449792b` (dist) on `wt/TO-09`, on top of `de3274c`. The PM keeps the two merge items (duplicate keys; course.spec.ts).

Fixes, in the record's order:
- **Untaught letters in ab-u1 reading items.** The greeting match and word-bank items in drag and together are gone. Drag gains a match of يا and واو to how their letters join; together gains a second sound match of ا و ي. Every greeting key stays in the lesson through the dialogue, so M2 holds. A read-item check (match pairs, word-bank tiles and Arabic prompts against the letters taught so far) now reports `ab-u1: read items with untaught letters: none`.
- **ab-u1 goal.** It now reads: "Hear and write the three long vowels, alif, wāw, and yāʾ, match them to ā, ū, and ī in transliteration, see that yāʾ joins the alif after it in يا while wāw and alif never join the next letter, and greet someone and give your name." Each claim has an item: dictation and writing, the sound and transliteration matches, the new joining match, and the dialogue.
- **ch1 respond.** "Answer as Mona: you study Arabic." with the model answer أدرس العربية, matching D9. `studyHistory` is removed; التاريخ stays in D8 and in the five-word sentence.
- **الحمص.** voc `الحِمِّص`, tr `al-ḥimmiṣ`, gloss unchanged (`hummus`).
- **يا.** Gloss `O (before a name, to call someone)`.
- **ch5 numbers 11 to 100.** New VOCAB_AK1A keys, all with feminine agreement because they stand for درجة:
  - `إحدى عشرة` (eleven)
  - `خمس عشرة` (fifteen)
  - `خمس وعشرون` (twenty-five)
  New items:
  - copy "The temperature in autumn is fifteen." (درجة الحرارة في الخريف خمس عشرة)
  - dictate "The temperature in winter is eleven."
  - a listen-and-answer for "What is the temperature today?" (model: درجة الحرارة اليوم خمس وعشرون)
  - a match of the temperatures 11, 15, 25 and 50
  The goal now says "give temperatures from eleven to fifty". Fifteen and twenty-five join the word list in place of شيئا and الصحراء, which stay in the chapter's sentences (still 24 words). None of the three keys exists in any other seat's file. TO-11 has `عشرة` (ten), a different key.

Checks after the fixes, from `/home/claude/wt/TO-09`:
- `npx vitest run`: 11 files, 82 tests passed.
- `npx tsc --noEmit -p .`, `npx eslint src --max-warnings 0` and `npx prettier --check src`: clean.
- M2 (`npx vite-node /home/claude/qalam/program-file/reports/TO-09-m2-check.ts`): `M2 MISSES IN SCOPE (*): 0`. Words: ab-u1 12, c1 20, c2 22, c3 20, c4 24, c5 24.
- Scorer:
  - `course-writing.spec.ts -g "Letters and sounds"`: 1 passed (1.9 min, load 11.4).
  - A temporary probe with the spec's scoring code over ab-u1, ak1-c1, ak1-c4 and ak1-c5: 160 items, 0 fails. It covers the new words إحدى, عشرة, خمس, وعشرون and العربية. The probe file was deleted and never committed.
- `npm run build`: dist committed, and a second rebuild leaves no diff.
- No em dashes in the changed lines.
