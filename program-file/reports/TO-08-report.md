# TO-08 report / CONTENT / Part One chapters 6 to 13          v1
Program PATH | Seat CONTENT (opus) | 2026-12-06

## STATUS

DONE, with one open item on criterion 5. Every word the module asks learners to write passes the per-word scorer (416 of 416, zero failures). But the unmodified spec `course-writing.spec.ts -g "Al-Kitaab Part One"` hits its own 180 s test timeout on this shared machine. The load average was 8 to 12.6 because the other seats are running at the same time. The original content, before this task, also needed 182 s at the same load, so the timeout comes from machine load rather than from the content. Please rerun it once on an idle machine or in CI (see LIMITS, item 1).

## FILES

Worktree `/home/claude/wt/TO-08`, branch `wt/TO-08` (from `feat/full-course` at 9bf5ef8). Four commits:

- dae0654 `content: expand Al-Kitaab Part One chapters 6 to 13 to 19 to 23 words each`
- 0e03923 `chore: rebuild dist for Part One chapters 6 to 13`
- 62666cb `content: vowel بعد as بَعْدَ, like مَعَ`
- 189e221 `chore: rebuild dist`

Changed files:
- `src/course/alkitaab1.ts`: chapters 6 to 13 only. The other changes are the header comment and `MODULE_AK1.summary`, which now name the new themes. Chapters 1 to 5 are untouched.
- `src/course/vocab-ak1b.ts` (new): exports `VOCAB_AK1B` with 83 entries.
- `src/course/vocab.ts`: one import line and one `...VOCAB_AK1B` spread at the end of `VOCAB`. No existing entry was changed.
- `dist/index.html`: rebuilt last. A rebuild after the final commit leaves the tree clean.

The M2 script is outside the repo, at `/home/claude/to08-work/m2.ts`. A stricter whole-word variant is at `/home/claude/to08-work/tok.ts`. Run either from the worktree with `npx vite-node <path>`.

## Change made because of the PM correction (R-12 revised)

The correction arrived before any file was written, so nothing had to be restored.
- Chapter 6 keeps the title "Free time" and all of its hobby material. Its theme was not changed to work and school roles, and its hobbies were not moved to chapter 8. Additions: more hobbies (drawing, cooking, films, soccer), the dual with ساعتين, and a two-line thread on what a teaching assistant (معيد) does.
- Chapter 7 keeps its title, the superlative, and the family material. Its new core is school exams and the final high school exam (الثانوية العامة). Family and loss is one light line (رحمها الله).
- Chapter 8 stays studies and future plans. Hobbies appear only as review: one dialogue line and one review item.
- Chapter 11 keeps the title "Friends". Feeling shy enriches it.
- Chapters 10 and 12 are aligned to the family home and a hard decision, as before.
- titleAr: every chapter keeps the "الدرس ..." label used by chapters 1 to 5. Only the English titles of chapters 10 and 12 changed, and a topic title in Arabic on just those two would be inconsistent across the module. If the PM wants Arabic topic titles, it is a one-line change per lesson, and TO-09 should match it for chapters 1 to 5.

## EVIDENCE

**1. Each chapter lists 18 or more words, all in VOCAB, with no duplicate keys.** Command: `npx vite-node /home/claude/to08-work/m2.ts` (output under criterion 2). Word counts: 23, 19, 21, 23, 19, 23, 19, 20. Each list has 0 words missing from VOCAB and 0 repeated inside the list. Duplicate definitions, checked with grep: `cat src/course/vocab.ts src/course/vocab-ak1b.ts | grep -oP "^\s{2}('[^']+'|[^\s:'/]+):\s*\{" | ... | sort | uniq -d | wc -l` printed `0`. The script also reports 332 keys in vocab.ts, 83 in vocab-ak1b.ts, and 415 in VOCAB. No key from chapters 6 to 13 is listed as a new word in any other lesson of any module.

**2. M2 word-list tie: zero misses.** The check strips harakat, shadda, sukun, the dagger alif and tatweel, maps إ أ آ to ا, then tests each key as a substring of the lesson's text. A second column counts sentences only: dialogue, written items, word bank answers and Arabic prompts, but not match tiles or build tiles. Output:
```
ak1-c6 "Free time": 23 words, dialogue 7 lines, parts written 8, drag 8, listen 7, together 8 | M2 misses: 0 | sentence-only misses: 0 | not in VOCAB: 0 | repeated in list: 0
ak1-c7 "The oldest and the youngest": 19 words, dialogue 9 lines, parts written 8, drag 7, listen 6, together 8 | M2 misses: 0 | sentence-only misses: 0 | not in VOCAB: 0 | repeated in list: 0
ak1-c8 "What I studied": 21 words, dialogue 9 lines, parts written 8, drag 8, listen 6, together 8 | M2 misses: 0 | sentence-only misses: 0 | not in VOCAB: 0 | repeated in list: 0
ak1-c9 "My day": 23 words, dialogue 9 lines, parts written 8, drag 7, listen 6, together 7 | M2 misses: 0 | sentence-only misses: 0 | not in VOCAB: 0 | repeated in list: 0
ak1-c10 "Where the family lives": 19 words, dialogue 8 lines, parts written 8, drag 8, listen 6, together 8 | M2 misses: 0 | sentence-only misses: 0 | not in VOCAB: 0 | repeated in list: 0
ak1-c11 "Friends": 23 words, dialogue 8 lines, parts written 8, drag 8, listen 6, together 8 | M2 misses: 0 | sentence-only misses: 0 | not in VOCAB: 0 | repeated in list: 0
ak1-c12 "A big decision": 19 words, dialogue 9 lines, parts written 8, drag 7, listen 6, together 8 | M2 misses: 0 | sentence-only misses: 0 | not in VOCAB: 0 | repeated in list: 0
ak1-c13 "Why I stayed": 20 words, dialogue 8 lines, parts written 8, drag 7, listen 6, together 8 | M2 misses: 0 | sentence-only misses: 0 | not in VOCAB: 0 | repeated in list: 0
TOTAL M2 misses: 0; sentence-only misses: 0
```
Stricter check (`tok.ts`): every key also appears as a whole word, alone or with a joined و, ب, ل or ف, in the dialogue or sentences of all 8 lessons. Three words had passed only in inflected forms (درجاته, مهمة, الأصدقاء), so I added sentences that use the base forms.

**3. Themes match the published themes (intel map section 02, as corrected by TO-01 IV&V finding 4).** Each dialogue is 7 to 9 lines with two voices.

| Ch | Title (goal in the file) | Theme taught | Grammar visible in the lesson (example) |
|---|---|---|---|
| 6 | Free time | hobbies and free time; what a teaching assistant does | dual: أَقْرَأُ ساعَتَيْنِ كُلَّ يَوْم, عندي أختان, هما طالبان. Verbal nouns: القِراءَة, الرَّسْم, الطبخ, السباحة. Why: لِماذا تَدْرُسِينَ العَرَبِيَّة؟ لِأَنِّي ... |
| 7 | The oldest and the youngest | siblings and family, school exams, the final high school exam; one condolence phrase | superlative: هُوَ أَهَمُّ امْتِحانٍ في مِصْر, أَعْلى الدَّرَجات, أَذْكى واحِدٍ. Fronted predicate: عِنْدَهُ امْتِحاناتٌ كَثِيرَة, عندي درجات جيدة |
| 8 | What I studied | studies, majors, future plans, using a dictionary; hobbies as review | past tense: دَرَسْتُ, عَمِلْتُ, قَرَأْتُ. Negation with ما: ما سَبَحْتُ مُنْذُ شَهْر, ما قرأت الكتاب. Root and pattern: one verb shown in the past, the present and the verbal noun (دَرَسْتُ / تدرس / الدراسة; match item added in fix round 1, see below) |
| 9 | My day | daily routine, time of day, meals | present indicative: أَعُودُ, أَنامُ, أَتَناوَلُ. Ordinals: الدَّرْسِ الثّانِي, الساعة السابعة والنصف |
| 10 | Where the family lives (was "Bigger than") | the family home: rooms, kitchen, garden, bathroom, house compared with apartment | comparative: البَيْتُ أَوْسَعُ مِنْ شَقَّتِي, أَقْرَبُ إِلى. Conditionals: لَوْ كانَ عِنْدِي بَيْتٌ بِحَدِيقَة، لَكُنْتُ ..., إِذا كانَ عِنْدِي وَقْت. Subjunctive: أفضل أن أسكن, تُرِيدُ أَنْ تَزُورَهُم |
| 11 | Friends | friends, classmates, friendship; feeling shy | qaala: قالَتْ لِي زَمِيلَتِي إِنَّهُ ..., قال صديقي, يقول صديقي. Descriptive clause: مَعَ ناسٍ لا يَعْرِفُهُم, عندي زميل يتكلم الفرنسية. Relative clauses with الذي and التي. Verb patterns: يَتَكَلَّمُ, يَشْعُرُ |
| 12 | A big decision (was "Next year") | a hard decision: scholarship, leaving work and family, a parent's worry and opinion | future and negation: سَأَتْرُكُ عَمَلِي, سَوْفَ أعمل, وَلَنْ أَتْرُكَها. Accusative noun: سَنَتَيْن, السَّنَةَ القادِمَة, كانَ صَعْبًا. Verb and subject agreement: ستبقى عائلتي في كاليفورنيا |
| 13 | Why I stayed | why someone stayed abroad, missing home, living far from home | an and anna: أَظُنُّ أَنَّ الحَياةَ ..., أعتقد أن الحياة هنا سهلة, قررت أن أبقى. Inna after a verb of saying: تَقُولُ إِنَّها فَخُورَةٌ بِي. Lam with the jussive: لَمْ أَجِدْ, لم أرجع |

**4. `npx vitest run` passes.** `Test Files 11 passed (11)`, `Tests 82 passed (82)`. `npx tsc --noEmit -p .` printed nothing, `npx eslint src --max-warnings 0` printed nothing, and `npx prettier --check src` reported "All matched files use Prettier code style!".

**5. course-writing.spec for Al-Kitaab Part One: OPEN on time, PASS on scoring.**
- `npm run build`, then `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Al-Kitaab Part One"`. I ran it four times. Each run failed with "Test timeout of 180000ms exceeded" inside `page.evaluate`, at load averages of 6.8 to 12.6 on 2 cores.
- To test scoring separately from time, I made a temporary copy of the spec, identical except for a longer time limit and timing logs. I deleted it afterwards and never committed it. Result: `TIMING Al-Kitaab Part One: 416 items in 161 s`, `FAILS 0`, `1 passed`, at load average 6.9.
- The same copy run on the original content (git stash): `349 items in 182 s`, `FAILS 0`, at load average 10.97. That is over the limit with no change from this task.
- The number of (mode, word) items Part One asks the scorer to check went from 349 to 416 (+19%). Since that copy run, I changed only a word bank answer and one vowelled form (بعد), so the set of written words is unchanged.

**6. P7 statement and sources.** See SOURCES.

**7. No em dashes in user-facing text.** `grep -c "—" src/course/alkitaab1.ts src/course/vocab-ak1b.ts` printed 0 and 0. No en dashes either. Titles, goals and prompts are in sentence case.

## SOURCES

This seat opened no web pages and no URLs. Theme, grammar and level came only from these program files, which cite their own public sources:
- `program-file/baseline/MER-02-intel.md` section 02: the Part One map and its sources S2 (Georgetown Press Part One TOC, grade A) and S13 (UF syllabus, grade B).
- `program-file/verification/TO-01-ivv.md` finding 4: the S2 culture headings for chapters 4, 6, 7 and 11.
- `program-file/DECISIONS.md`: R-03, R-12 as revised at 19:40, and R-13.
- `program-file/baseline/MER-02-security.md` section 05 (rules P1 to P8 and the line test).

No dictionary was consulted. Glosses are my own wording, in vocab.ts style.

P7 statement: No book text, book word list, or third-party copy of either was open while writing.

Line test: I wrote every dialogue line, sentence and gloss myself. The cast is Omar, Mona and Sami, Qalam's own characters, with none of the books' characters and no story from the books (M3: no مها or خالد tokens). Fixed phrases follow P8: إن شاء الله, رحمها الله, مبروك. I avoided wording the published titles would suggest: I did not write "المستقبل في التجارة" or "أصعب قرار في حياتي", I did not use "بيت العائلة" as a title, and no character is a "teaching assistant at the College of Commerce".

## LIMITS

1. **Test time headroom.** Part One is now 416 scored items in one Playwright test that has a fixed 180 s limit. That took 161 s at load 7 here. CI runners are idle, so it should pass there, but the headroom is smaller than before. If CI is close to the limit, the fix is in the test (a per-module timeout scaled by item count, or one test per lesson). That is an ENGINEERING change, which my task order does not allow me to make.
2. **Key overlap with the Part Two seats running in parallel.** These 17 of my keys are also defined in TO-10's `vocab-ak2a.ts` or TO-11's `vocab-ak2b.ts`, as of 19:00: أجد, أصدقائي, أفضل, بعد, تعلمت, كثيرا, مبروك, يتكلم (TO-10) and أشاهد, أشتاق, أقرأ, الغربة, المطبخ, الناس, عملا, قرأت, مهم (TO-11). Every pair has the same vowelled form; after my last commit that includes بعد = بَعْدَ. Only small gloss wording differs. At merge, keep one definition of each. Part One comes first in study order, so the copy in vocab-ak1b.ts is the natural one to keep. Then delete the duplicates from the Part Two files. No lesson needs to change.
3. **Arabic review.** I checked the grammar, vowelling and translations myself only. Three points deserve a native-speaker look at IV&V:
   - Chapter 7: the cultural fact that الثانوية العامة grades decide university entry in Egypt.
   - Chapter 9 (existing item): هذا الدرس الأول for "This is the first lesson". It is grammatical as "this lesson is the first", so I kept it.
   - Chapter 10: لو كان عندي ... لكنت in a word bank prompt.
4. **Review queue.** Exercises I rewrote or replaced have new `itemKey`s. Any review entries the learner had for the old items silently drop out of the queue, which is the existing behaviour for removed items.
5. **Pre-existing, outside my range.** Nine keys are listed as new words in two lessons in Alif Baa, Module 1 and chapter 5, for example هذه in ab-u10 and ak1-c5. This is for TO-09's attention.

## NOT DONE

- CHANGELOG.md and README.md were not in my deliverable list, so I left them for the PM. Suggested Unreleased entry: "Al-Kitaab Part One chapters 6 to 13 now teach 19 to 23 new words each, with longer conversations: more hobbies and what a teaching assistant does, school exams with the superlative, majors and plans, the evening routine, the family home with لو, friends and feeling shy, and a hard decision. Chapter 10 is now Where the family lives and chapter 12 A big decision." README line 26 should name "the family home" for chapter 10 and "a hard decision" for chapter 12.
- No unit test was added. The M2 and whole-word checks are scripts outside the repo, as the content standard allows.
- titleAr was left as lesson-number labels (see the correction section).

Worktree: `/home/claude/wt/TO-08`, branch `wt/TO-08`. Not pushed, no PR opened.

## Fix round 1 (IV&V verification/TO-08-ivv.md, FAIL round 1: 2 major, 9 minor)

Commits b963083 (content) and e09ba7f (dist). After a rebuild the tree is clean.

MAJOR, both fixed. A demonstrative followed by a definite noun is a phrase, so "This is the ..." now uses the pronoun of separation, with the existing keys هو and هي:
- Chapter 9: `firstLesson` is now هذا هو الدرس الأول and `secondLesson` is هذا هو الدرس الثاني. This covers every use: copy, dictate, the respond model answer, and the toArabic answer `['هذا', 'هو', 'الدرس', 'الأول']`. The heard question is now هَلْ هٰذا هُوَ الدَّرْسُ الأَوَّل؟
- Chapter 11: the toArabic answer is now `['هذه', 'هي', 'الطالبة', 'التي', 'تسكن|she', 'معي']`. The respond item at مَنْ هٰذِهِ؟ keeps the noun phrase as its answer, as the IV&V record allows.
- I searched chapters 6 to 13 for any other هذا or هذه followed by an ال noun and translated "This is". There are none. مَنْ هٰذا الشّابُّ ... (chapter 11, line 1) is a correct question with the phrase as its subject. هذا أصعب امتحان, هذا صديقي, هذا أحسن and هذه فرصة كبيرة are full sentences.

MINOR:
1. كرة القدم: the vowelled form is unchanged (accusative, as used after ألعب); the gloss is now "soccer (after a verb)". Fixed.
2. Chapter 7 dialogue line 3: the English now reads "I'm the oldest of my brothers and sisters. My little brother is in his last year of school." Fixed.
3. Chapter 7 dialogue line 8: إِنْ شاءَ اللّٰهُ سَيَحْصُلُ عَلى أَعْلى الدَّرَجات!, transliterated sa-yaḥṣulu, in English "God willing, he'll get the highest grades!" Fixed.
4. Chapter 10 word bank prompt: لَوْ كانَتْ عِنْدِي حَدِيقَةٌ لَكُنْتُ سَعِيدًا. Fixed.
5. Chapter 11: the "My friend talks a lot" answer is now in subject-first order, `['صديقي', 'يتكلم', 'كثيرا']`. Fixed.
6. Chapter 8 root and pattern: added الدراسة to VOCAB_AK1B. The entry is identical to TO-11's, so the merge dedupe is trivial; there are now 84 entries. Also added `studyImportant` (الدراسة مهمة, dictated in Listen) and `match(['درست', 'أدرس', 'الدراسة'])` in Drag and drop. That match replaces the toArabic item for "I traveled to France", so the part still has 8 items; فرنسا remains in the dialogue. الدراسة is in the chapter 8 word list, which now has 22 words. The report's grammar table above is corrected. Fixed.
7. titleAr: left as the lesson-number label, as the IV&V record recommends. This needs a PM ruling, and no seat change is needed if that ruling is made.
8. Chapter 8 dialogue line 4: ما سافَرْتُ إِلى أُورُوبّا قَطّ! I wrote it in pausal form, transliterated qaṭṭ, instead of the suggested قَطُّ / qaṭṭu, to follow the house rule of pausal forms at the end of a sentence. Fixed.
9. Chapter 7 goal: now "Say who is oldest, youngest, or most important with the superlative, talk about the final high school exam, and say what someone has with عند first: عندي امتحان." Fixed.

Checks after the fixes, each run from the worktree:
- `npx tsc --noEmit -p .` and `npx eslint src --max-warnings 0`: clean.
- `npx prettier --check src`: "All matched files use Prettier code style!".
- `npx vitest run`: 11 test files passed, 82 tests passed.
- `npx vite-node /home/claude/to08-work/m2.ts`: TOTAL M2 misses 0, sentence-only misses 0. Word counts per chapter: 23, 19, 22, 23, 19, 23, 19, 20. Keys defined twice: 0.
- `tok.ts`: every word appears as a whole word in all 8 lessons.
- Em dashes: 0.
- `npm run build`: the rebuilt dist was committed, and a later rebuild leaves the tree clean.
- Scorer: Part One now has 418 (mode, word) items, up from 416. As instructed, I left the official spec alone (AC-5 belongs to a separate test change). I checked the newly written words with a throwaway spec that was never committed and was deleted afterwards. Every score is above the pass mark of 60: copy|هو 98, recall|هو 98, trace|هو 100, copy|هي 100, recall|الدراسة 96, recall|مهمة 100, copy|الدرس 94, recall|الأول 98.

Effect on the merge: the shared keys with TO-11 are now 10, because الدراسة is identical in both files. All 18 shared keys (8 with TO-10 and 10 with TO-11) have the same vowelled form, so keeping one copy of each is enough.
