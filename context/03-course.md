# 03 Course

As of 2026-12-06. Counts are from `MODULES` on `feat/full-course` (69518f4), which has the same lessons as `origin/main` (b2bc183).

## Modules on main

| #   | Module id | Title               | Lessons                                                         | Focus        | File                    |
| --- | --------- | ------------------- | --------------------------------------------------------------- | ------------ | ----------------------- |
| 1   | `ab`      | Letters and sounds  | 9: `ab-u2` to `ab-u10`, Alif Baa units 2 to 10, numbered 1 to 9 | letters      | src/course/alifbaa.ts   |
| 2   | `m1`      | First conversations | 5: `m1-l1` to `m1-l5`                                           | conversation | src/course/module1.ts   |
| 3   | `ak1`     | Al-Kitaab Part One  | 13: `ak1-c1` to `ak1-c13`                                       | conversation | src/course/alkitaab1.ts |

- Every lesson has four parts: `written` (Write), `drag` (Drag and drop), `listen` (Listen and write), `together` (All together) (src/course/types.ts, `PARTS`).
- Word lists on main: Alif Baa units 7 to 15 words, First conversations 6 to 11, Part One chapters 9 to 15 (the `words` arrays in each file). `VOCAB` has 332 entries.
- Casts: Karim and Huda in Alif Baa (alifbaa.ts, `line`), Sami, Layla, and Adam in First conversations (module1.ts), Omar and Mona in Part One (alkitaab1.ts, `line`).
- The letters module writes letters and words; conversation modules write full sentences (src/course/types.ts, `focus`).

## Planned and in progress (unmerged)

- Alif Baa unit 1, `ab-u1`, as the first letters lesson; units renumbered 1 to 10, ids unchanged (TO-09). Unit 1 exists in the book and is the only gap (program-file/baseline/MER-02-intel.md, section 01).
- Part One chapters 1 to 5 (TO-09) and 6 to 13 (TO-08) raised to 18 or more words each and aligned with the published chapter themes (DECISIONS.md R-12 revised).
- Part Two, `ak2`, module 4, lessons `ak2-l1` to `ak2-l10` (src/course/alkitaab2.ts shell; lessons in TO-10 and TO-11). Working titles in the worktrees: Finding a home, From here and from there, A day at the market, An invitation to a wedding, A misunderstanding, Leaving home, On the road, Holidays and feasts, In the news, University today.
- Part Three, `ak3`, module 5, lessons `ak3-l1` to `ak3-l10` (src/course/alkitaab3.ts shell; TO-12 and TO-13). Topics: literature, social questions, folklore, civic institutions, youth, the Arabic language, religion and public life, globalization, citizenship, and the environment (alkitaab3.ts, `summary`).
- A generated New words part first in every lesson (TO-05).

## Duolingo mapping

- Module = book, unit = chapter, and a Duolingo lesson = one part of a chapter: New words, Write, Drag and drop, Listen and write, All together. No locked nodes (DECISIONS.md R-04).
- New words nodes hold at most 8 words each, with ids `words-1`, `words-2`, and so on, so a 24-word chapter gets three short New words lessons before Write (R-08).
- New words parts are built by code from the lesson's `words`: intro cards two at a time, each pair followed by choose checks (meaning, Arabic, heard), a final choose round on the whole group, then one match. Authors only list `words` (program-file/task-orders/TO-05.md, 3b). In progress.
- Unit label per module: Alif Baa "Unit", First conversations "Lesson", Part One "Chapter", Part Two and Three "Lesson" (task-orders/TO-04.md, amendment v2).
- The Course tab becomes a path: module banners, unit rows, one node per part with done, next, and not started states (CHARTER.md scope 6; TO-07). In progress.

## How a lesson is authored

A lesson is one `CourseLesson` (src/course/types.ts): `id`, `number`, `title`, `titleAr`, `goal`, `dialogue`, `words`, optional `letters`, and `parts`. Model new lessons on src/course/alkitaab1.ts (program-file/CONTENT-STANDARD.md, section 1).

- **Ids are permanent.** Progress is keyed by lesson id and part, so ids never change (src/course/progress.ts; TO-08 and TO-09 constraints). Review is keyed by the item's content (`itemKey` in src/course/review.ts), so changing an item's text drops it from the review queue.
- **VOCAB keys.** A key is the word or phrase as written, with no vowel marks or punctuation. A key ending in `|f` is the form said to a woman. Another tag, such as `من|who`, separates words written alike. `written(key)` drops the tag. Each entry has `voc` (fully vowelled citation form), `tr` (transliteration), and `en` (a short lowercase meaning) (src/course/vocab.ts).
- **Sentences.** `S(en, ...keys)` builds a sentence from VOCAB keys, so its written and vowelled forms always match word for word (src/course/build.ts).
- **Builders** (src/course/build.ts): `trace`, `copy`, `recall` (write); `dictate` (hear a sentence, write it); `respond` (hear a question, write an answer; the first answer is the model, others also count); `match`; `toArabic` and `toEnglish` (word bank); `buildWord` (letters into a word). Letter items are in src/course/letters.ts.
- **Dialogue.** Two speakers of different `gender`, every line fully vowelled in `voc`, with `tr` and `en`. Case endings inside a sentence, pausal form at the end (CONTENT-STANDARD.md, sections 1 and 2).
- **Writing items.** One sentence of at most 8 words, written one word at a time. Each word is a VOCAB key so it has its own vowelled form. Every conversation lesson has at least one sentence of 5 or more words. The letters module only asks for letters already taught (src/course/course.test.ts; CONTENT-STANDARD.md, section 1).
- **Scorer fit.** Every word a learner is asked to write must pass the per-word scorer test. If a word fails, change the sentence, never the scorer or its thresholds (CONTENT-STANDARD.md, section 5, step 4).
- **New vocabulary in PATH.** Each content seat adds entries in its own `src/course/vocab-<seat>.ts`, spread into `VOCAB` with one import line, and never redefines an existing key (CONTENT-STANDARD.md, section 4). On main all entries are in vocab.ts.
- **PATH sizes.** Part One chapters 18 or more words; Part Two and Three lessons 20 to 28 words, dialogues of 8 to 12 lines, 6 to 9 items per part (CONTENT-STANDARD.md, section 1; TO-10).

## Content IP rule (P1 to P8)

Al-Kitaab guides topic, sequence, grammar focus, and level only (R-03). The full rule is in program-file/baseline/MER-02-security.md, section 05, and binds every content seat (R-13).

- **P1 Text.** No sentence, dialogue line, reading, listening script, or exercise item from the books, verbatim or lightly changed, including the authentic texts they reprint.
- **P2 Word lists.** Never open a book vocabulary list while choosing words. Every `words` key must appear in that lesson's own text.
- **P3 Glosses.** English meanings in Qalam's own short, lowercase wording.
- **P4 Characters.** Never the books' characters or family names (Tier A: مها, خالد, نسرين, طارق, غسان, أبو العلا, النوري). Qalam's Mona may stay but is never paired with an Ibrahim or a Ghassan or written into an engagement story (R-17).
- **P5 Exercises.** Only Qalam's exercise kinds, with Qalam's own instructions and examples.
- **P6 Sources.** Publisher pages, public tables of contents, syllabi, reviews, and general references are allowed. Scans, PDFs, flashcard decks, chapter-labelled word lists, and sites that reproduce the books are not.
- **P7 Record.** Each content report lists every URL and states: "No book text, book word list, or third-party copy of either was open while writing."
- **P8 Stock phrases.** Greetings and formulaic phrases are fine. An original line of 5 or more words that matches a book line is rewritten.

IV&V checks each module with M1 (source audit), M2 (scripted word-list tie), M3 (scripted name check), M4 (exact-phrase web sample), and M5 (gloss spot check) (MER-02-security.md, section 05).

## Tests that guard content

- src/course/course.test.ts: vowelled forms spell their keys and carry marks; every entry has `tr` and `en`; unique ids and numbers in order; at least 4 dialogue lines in two voices, fully vowelled; at least 4 items per part; every Arabic item speakable from a vowelled form; a 5-word sentence in every conversation lesson; at most 8 words per writing item; each written word has its own vowelled form; listening items play vowelled audio and reveal it; word bank answers can be built from the tiles; match pairs are distinct; parts and lessons walk in order; the letters module asks only for taught letters.
- src/course/drills.test.ts: every drill has material in the course and in each module that teaches it.
- tests/e2e/course-writing.spec.ts: every word each module asks for passes the scorer (60 or more) in each mode; dots a little off their spot are not called misplaced; a different course word fails.
- tests/e2e/course.spec.ts and speech.spec.ts: the lesson page, listening items, progress, review, and what is spoken.
- M2 tie scripts used by PATH seats, outside `npm run check`: program-file/reports/TO-09-m2-check.ts and TO-10-m2-check.ts.
- In progress: TO-05 adds a test that no VOCAB key is defined twice across vocab files, and tests for New words parts.
