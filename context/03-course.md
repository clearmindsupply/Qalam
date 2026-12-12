# 03 Course

As of test build 4, `feat/full-course` at 83b1301. Every count here is recomputed from `MODULES` in src/course/index.ts with `npx vite-node` (commands and output in program-file/reports/TO-26-report.md). Part One's file names are as of `wt/FLOW`, where TO-36 split alkitaab1.ts by chapter with the course data unchanged (program-file/reports/TO-36-report.md, Q-14).

## Modules

`MODULES` holds 5 modules, 48 units (lessons) and 403 parts, with 4273 graded items (every item except New words cards and Write about it).

| #   | Id    | Title                | Unit label | Units | Ids                   | Words per unit | New words parts | Write about it | Parts | Graded items | File                                       |
| --- | ----- | -------------------- | ---------- | ----- | --------------------- | -------------- | --------------- | -------------- | ----- | ------------ | ------------------------------------------ |
| 1   | `ab`  | Letters and sounds   | Unit       | 10    | `ab-u1` to `ab-u10`   | 7 to 15        | 18 (0 to 3)     | 0              | 58    | 508          | alifbaa.ts                                 |
| 2   | `m1`  | First conversations  | Lesson     | 5     | `m1-l1` to `m1-l5`    | 6 to 11        | 9 (1 to 2)      | 5              | 34    | 269          | module1.ts                                 |
| 3   | `ak1` | Al-Kitaab Part One   | Chapter    | 13    | `ak1-c1` to `ak1-c13` | 19 to 24       | 52 (4 each)     | 13             | 117   | 1304         | alkitaab1.ts, alkitaab1a.ts, alkitaab1b.ts |
| 4   | `ak2` | Al-Kitaab Part Two   | Lesson     | 10    | `ak2-l1` to `ak2-l10` | 22 to 28       | 48 (4 to 5)     | 10             | 98    | 1105         | alkitaab2.ts, alkitaab2a.ts, alkitaab2b.ts |
| 5   | `ak3` | Al-Kitaab Part Three | Lesson     | 10    | `ak3-l1` to `ak3-l10` | 22 to 27       | 46 (4 to 5)     | 10             | 96    | 1087         | alkitaab3.ts, alkitaab3a.ts, alkitaab3b.ts |

Files are under src/course/. `VOCAB` has 1180 entries: vocab.ts plus vocab-ak1a, ak1b, ak2a, ak2b, ak3a and ak3b, spread into it with no key defined twice (src/course/vocab.test.ts).

- **Parts per unit.** New words parts first (`words-1`, `words-2`, ...), then Write (`written`), Drag and drop (`drag`), Listen and write (`listen`), All together (`together`), then Write about it (`compose`) in conversation modules (src/course/types.ts, `PARTS`; `partsOf` in index.ts). Letters units have 4 to 7 parts, First conversations 6 to 7, Part One 9, Part Two and Three 9 to 10. Fourteen units reach the 10-part limit (R-39): eight in Part Two and six in Part Three.
- **Unit 1.** `ab-u1` writes ا و ي (R-28) and has no New words part, because no word in it is written only in taught letters (R-30).
- **Totals.** 173 New words parts and 38 Write about it parts.
- **Units.** Letters and sounds: Sounds, script, ا و ي; ب ت ث; ج ح خ; Hamza, numbers, د ذ ر ز; Shadda, س ش ص ض; ة ط ظ ع غ; ف ق ك ل; م ن ه, more hamza; The definite article; ى, dagger alif, tanwīn. Part Two: Finding a home; From here and from there; A day at the market; An invitation to a wedding; A misunderstanding; Leaving home; On the road; Holidays and feasts; In the news; University today. Part Three: Writers and their books; Women, work and the law; Old tales today; Endowments and public institutions; A new generation; Arabic today and tomorrow; Religion and public life; A smaller world; Citizens and neighbors; A greener future. Part One: Who you are, where you live; On my own; My father's family; Food and drink; Hot summers, cold winters; Free time; The oldest and the youngest; What I studied; My day; Where the family lives; Friends; A big decision; Why I stayed. Every Part One `titleAr` is the lesson-number label (R-25).
- **Casts.** Karim and Huda (Letters and sounds); Sami, Layla and Adam (First conversations); Omar and Mona (Part One); Salma and Ziyad in Part Two lessons 1 to 5, Yusuf and Nadia in 6 to 10 (R-21); Nabil and Rana in Part Three lessons 1 to 5, Faris and Lina in 6 to 10 (the `dialogue` speakers).
- **Dialogues.** 4 to 7 lines in Letters and sounds, 5 to 8 in First conversations, 7 to 10 in Part One, 11 to 12 in Part Two, 12 in Part Three.

## Practice pools

Nine drills (src/course/drills.ts, `DRILLS`). Drawing from the whole course: Trace, Copy, Write from memory and Listen and write 1483 items each; Listen and answer 161; Word quiz 915 (one per review key); Build a sentence 226; Match pairs 302; Build a word 67. Free write with Claude is the tenth button on the Practice tab.

## Duolingo mapping

- Module = book, unit = chapter, and a Duolingo lesson = one part of a unit. No locked nodes (R-04).
- New words parts hold at most 6 words (`WORDS_PER_PART`, R-33 amending R-08), split in order as evenly as possible; two words with the same English never share a part (R-44 F1; src/course/words.ts).
- New words is pen-first: each word's card is followed at once by a copy item, then one check per word (meaning, Arabic, or heard, in turn), a match of up to four pairs, and every word written from memory (R-32, R-33). Cards are not graded and never go to review.
- In Letters and sounds, New words use only words written in letters taught by that unit, wrong options included (R-30).
- Write about it asks for 3 or 4 sentences of the learner's own, from the lesson's goal and 3 or 4 cues from its own sentences; the learner marks each "I wrote this" or "Not yet"; nothing goes to review (src/course/compose.ts).
- The path shows done, next and not started; there is no "started" state (R-27). One row per unit, up to 10 nodes, each hit area at least 56 px (R-39, R-57).

## How a lesson is authored

A lesson is one `CourseLesson` (src/course/types.ts): `id`, `number`, `title`, `titleAr`, `goal`, `dialogue`, `words`, optional `letters`, and the four written `parts`. Authors never write New words or Write about it; code builds both. Model new lessons on Part One: src/course/alkitaab1a.ts (chapters 1 to 5) and alkitaab1b.ts (chapters 6 to 13), which alkitaab1.ts joins into the module (program-file/CONTENT-STANDARD.md, section 1).

- **Ids are permanent.** Progress is keyed by lesson id and part. Review is keyed by `itemKey`, so changing an item's text drops it from review; a New words check is keyed `choose|<variant>|<vocab key>` (src/course/review.ts).
- **VOCAB keys.** A key is the word as written, without vowel marks or punctuation. A key ending in `|f` is the form said to a woman; another tag such as `من|who` separates words written alike. Each entry has `voc` (vowelled citation form), `tr`, and `en` (a short lowercase meaning) (src/course/vocab.ts).
- **Sentences.** `S(en, ...keys)` builds a sentence from VOCAB keys so written and vowelled forms match word for word. Before the article, a sentence takes the joining vowel (مِنَ القاهِرَة), never a sukun (R-45 O-1, R-50; course.test.ts).
- **Builders** (src/course/build.ts): `trace`, `copy`, `recall`, `dictate`, `respond`, `match`, `toArabic`, `toEnglish`, `buildWord`; letter items in letters.ts.
- **Dialogue.** Two speakers of different gender, every line fully vowelled, with `tr` and `en`; case endings inside a sentence, pausal form at the end (CONTENT-STANDARD.md, sections 1 and 2).
- **Writing items.** One sentence of at most 8 words, each word checked on its own and each a VOCAB key; every conversation lesson has a sentence of 5 or more words; the letters module asks only for taught letters (course.test.ts).
- **Scorer fit.** Every word a learner writes must pass the per-word scorer test. If a word fails, change the sentence, never the scorer (CONTENT-STANDARD.md, section 5).
- **Sizes.** Part One chapters at least 18 words (CHARTER.md, scope 2 and AC-3), on the published chapter themes (R-12 revised); Part Two and Three 20 to 28 words, dialogues of 8 to 12 lines (CONTENT-STANDARD.md, section 1).
- **New vocabulary.** A content seat adds entries in its own `vocab-<seat>.ts`, never redefining a key (CONTENT-STANDARD.md, section 4).

## Content IP rule (P1 to P8)

Al-Kitaab guides topic, sequence, grammar focus and level only (R-03). The full rule is program-file/baseline/MER-02-security.md, section 05; it binds every content seat (R-13).

- **P1 Text.** No sentence, dialogue line, reading, listening script or exercise item from the books, verbatim or lightly changed.
- **P2 Word lists.** Never open a book vocabulary list while choosing words. Every `words` key appears in that lesson's own text.
- **P3 Glosses.** English meanings in Qalam's own short, lowercase wording.
- **P4 Characters.** Never the books' characters or family names (Tier A). Qalam's Mona is never paired with an Ibrahim or a Ghassan or written into an engagement story (R-17).
- **P5 Exercises.** Only Qalam's exercise kinds, instructions and examples.
- **P6 Sources.** Publisher pages, public tables of contents, syllabi and general references only; no scans, PDFs, flashcard decks or chapter word lists.
- **P7 Record.** Each content report lists every URL and states: "No book text, book word list, or third-party copy of either was open while writing."
- **P8 Stock phrases.** Greetings are fine; an original line of 5 or more words that matches a book line is rewritten.

IV&V checks each module with M1 to M5: source audit, scripted word-list tie, scripted name check, exact-phrase web sample, gloss spot check (MER-02-security.md, section 05). The M2 tie scripts are program-file/reports/TO-09, TO-10, TO-12 and TO-13 `-m2-check.ts`.

## Tests that guard content

- src/course/course.test.ts: vowelled forms spell their keys and carry marks; entries have `tr` and `en`; unique ids in order; dialogues fully vowelled in two voices; no sukun before the article; every item speakable; a 5-word sentence per conversation lesson; at most 8 words per writing item; listening items reveal; word banks buildable; matches distinct; taught letters only.
- src/course/words.test.ts: New words grouping, pen-first order, R-30 and R-44 rules, at most 10 parts a lesson, deterministic options, no look-alike options, review keys.
- src/course/vocab.test.ts: no key defined twice across vocab files. src/course/compose.test.ts: Write about it closes every conversation lesson, cues only the lesson's own sentences, is not graded. src/course/drills.test.ts: every drill has material, Recall accepts either word a cue names, scopes draw only from their lessons.
- tests/e2e/course-writing.spec.ts: one test per lesson with writing items of its own, checking that every word it asks for scores 60 or more in each mode it is asked in, plus a dot-shift test and a different-word-fails test.
