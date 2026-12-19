# TO-10 report / CONTENT / Al-Kitaab Part Two lessons 1 to 5

## STATUS

DONE. All seven acceptance criteria are met in worktree `/home/claude/wt/TO-10`, branch `wt/TO-10`. There are two commits on top of `9bf5ef8`: `49bc011` (content) and `cc65760` (dist rebuild). Nothing was pushed.

## FILES

- `src/course/alkitaab2a.ts`: `LESSONS_AK2A`, which holds lessons `ak2-l1` to `ak2-l5` (numbers 1 to 5).
- `src/course/vocab-ak2a.ts`: `VOCAB_AK2A`, with 149 new entries.
- `src/course/vocab.ts`: one import line, plus `...VOCAB_AK2A` spread at the end of `VOCAB`.
- `src/course/index.ts`: imports `MODULE_AK2` and puts it in `MODULES` after `MODULE_AK1`.
- `dist/index.html`: rebuilt and committed last.
- `/home/claude/qalam/program-file/reports/TO-10-m2-check.ts`: the M2 script. It is kept outside the repo, so IV&V can rerun it.

Cast: two recurring characters, Ziyad (m), a student who has just moved to Boston, and his cousin Salma (f), who is married and lives there. One-off names: Karim (Salma's brother, lesson 4) and Hadi (Ziyad's friend, lesson 5).

| Lesson | Title / titleAr | Dialogue lines | Words | Parts (written / drag / listen / together) | Writing items with 5 to 8 words |
|---|---|---|---|---|---|
| ak2-l1 | Finding a home / بيت في مدينة جديدة | 11 | 27 | 7 / 7 / 7 / 9 | 5 |
| ak2-l2 | From here and from there / من هنا ومن هناك | 11 | 24 | 7 / 7 / 7 / 7 | 7 |
| ak2-l3 | A day at the market / يوم في السوق | 12 | 27 | 7 / 7 / 7 / 8 | 6 |
| ak2-l4 | An invitation to a wedding / دعوة إلى عرس | 12 | 26 | 7 / 7 / 7 / 7 | 5 |
| ak2-l5 | A misunderstanding / سوء تفاهم | 11 | 26 | 7 / 7 / 7 / 8 | 5 |

The longest dialogue line is 12 words. Each part mixes `copy`, `trace`, `recall`, `match`, `toArabic`, `toEnglish`, `buildWord`, `dictate` and `respond`, and every "together" part reuses sentences from earlier lessons.

## EVIDENCE

1. **Structure.** I checked this with a vite-node stats script. It found five lessons numbered 1 to 5, 24 to 27 words each, all of them in VOCAB (0 missing). Each dialogue has 11 or 12 lines in two voices (2 genders per lesson). The four parts have 7 to 9 items each (table above). MODULES order is `1:ab 2:m1 3:ak1 4:ak2`.
2. **M2 word-list tie.** Command: `npx vite-node /home/claude/qalam/program-file/reports/TO-10-m2-check.ts`, run from the worktree. It strips harakat, shadda, sukun, dagger alif and tatweel, and maps إ أ آ to ا. The lesson text it checks is the dialogue plus the write texts, answers, audio, Arabic word bank answers and Arabic prompts. Match pairs and letter tiles are not counted. Output:
   ```
   ak2-l1: 27 words, 11 dialogue lines, misses: none
   ak2-l2: 24 words, 11 dialogue lines, misses: none
   ak2-l3: 27 words, 12 dialogue lines, misses: none
   ak2-l4: 26 words, 12 dialogue lines, misses: none
   ak2-l5: 26 words, 11 dialogue lines, misses: none
   TOTAL MISSES: 0
   ```
   Two keys carry a reading marker, and each has a comment next to it: `أم|or` (written أم) and `أصبحت|I` (written أصبحت). An M2 script should compare `written(key)`, the way Part One's `من|who` already requires.
3. **Grammar points from the intel map.** One example line per point; "Dn" means dialogue line n.
   - **L1.**
     - Place nouns: D8 وَفي الحَيِّ مَخْبَزٌ وَمَطْعَمٌ صَغِير. Also مطبخ (D4) and مكتبة (D7).
     - Definite idafa: D6 وَصاحِبُ البَيْتِ رَجُلٌ لَطِيف.
     - Indefinite idafa: D4 فِيها غُرْفَةُ نَوْمٍ واسِعَةٌ.
     - Nominal sentence describing a place: D3 الإِيجاراتُ في بُوسْطُنَ غالِيَةٌ جِدًّا. Also the written sentence في الشقة غرفة نوم ومطبخ كبير.
     - Verb patterns: اِنْتَقَلْتُ (VIII, D2), أَسْتَأْجِرَ (X, D2), شاهَدْتُ (III, D4), اسْتَقْرَرْنا (X, D9), تُساعِدِينَنِي (III, D10).
     - تمنّى: D3 أَتَمَنّى أَنْ تَجِدَ شَقَّةً مُرِيحَة.
   - **L2.**
     - Relative pronouns: D9 الطُّلّابُ الَّذِينَ أَعْرِفُهُمْ, and D10 النّادِي الَّذِي تَتَكَلَّمُ عَنْهُ.
     - Negation review: لم (D1 وَلَمْ أَعْرِفْ), لا (D7 كانَ لا يَسْمَحُ لِي), ليس (D10 لَيْسَ بَعِيدًا), لن (D11 لَنْ أَبْقى), ما (D6 ما زِلْتُ).
     - Comparison: مثل (D2 مِثْلِي), كـ (D7 كَأَصْدِقائِي), كما (D8 كَما يُفَكِّرُ أَبُوك).
     - "To remain": D6 ما زِلْتُ أَتَكَلَّمُ العَرَبِيَّةَ مَعَ أُمِّي, and D11 لَنْ أَبْقى وَحْدِي.
   - **L3.**
     - Form II: D5 تُفَضِّلُ الأَحْمَرَ.
     - Form IV: D11 وَأَحْضَرَ لِيَ البائِعُ, and D9 أَصْبَحْتُ.
     - Form V: D8 تَعَلَّمْتُ المُساوَمَةَ.
     - Colors: الأزرق, الأحمر, الأخضر (D4, D5), بيضاء (D12).
     - كان and her sisters: D2 كانَ الطَّرِيقُ طَوِيلًا, and D9 أَصْبَحْتُ خَبِيرَةً.
     - من الـ: D7 مِنَ الصَّعْبِ أَنْ أَدْفَعَ أَرْبَعِين. Also the together item من الممكن أن نذهب إلى السوق غدا.
     - "To arrive": D1 وَصَلْتَ مُتَأَخِّرًا.
     - "To buy": D3 أُرِيدُ أَنْ أَشْتَرِيَ هَدِيَّةً.
   - **L4.**
     - Nominative: D2 مَتى العُرْسُ, and D11 وَالعِيدُ قَرِيب.
     - Accusative: D3 يَوْمَ السَّبْتِ, D9 كُلَّ الأَقارِبِ, D12 حَياةً سَعِيدَة.
     - Genitive: D1 في شَهْرِ يُونْيُو, and D7 بِطاقاتِ الدَّعْوَةِ.
     - Pronoun suffixes: D3 أَدْعُوكَ, D5 أَمامَنا and عِنْدَنا, D7 وَنُرْسِلَها, D12 وَعَرُوسِهِ.
     - "To invite": D3 أَدْعُوكَ, and D9 دَعَوْنا.
     - "To put": D7 أَنْ نَضَعَ بِطاقاتِ الدَّعْوَةِ في الظُّرُوف.
   - **L5.**
     - Active participles: D1 أَنا حائِرٌ, D2 غاضِبٌ, D9 قادِمانِ, D11 مُتَأَكِّدٌ.
     - Dual: D1 رِسالَتَيْنِ, D8 هَلْ تَكَلَّمْتُما؟, D10 الصَّدِيقانِ الحَقِيقِيّانِ يَفْهَمانِ بَعْضَهُما.
     - Nominative noun: D7 الكَلامُ أَحْسَنُ مِنَ الرَّسائِل, and D5 تِلْكَ البِنْتُ أُخْتُه.
4. **Unit tests.** `npx vitest run`: 11 files and 82 tests passed, with no failures. The lesson numbering test passes with my lessons alone. Before that: `npx tsc --noEmit -p .` was clean, `npx eslint src --max-warnings 0` was clean, and `npx prettier --check src` reported "All matched files use Prettier code style!".
5. **Per-word scorer.** I ran `npm run build`, then `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Al-Kitaab Part Two"`. Result: "✓ everything in Al-Kitaab Part Two passes when written correctly (2.3m), 1 passed". It also passed on the first draft, and I did not change any sentence to make it pass.
6. **P7.** See the SOURCES section below.
7. **No em dashes.** `grep -c` for U+2014 returned 0 for both new files. The stats script also found no U+2014 or U+2013 anywhere in the lesson objects.

**Ruling R-17 (names).** I ran a whole-token search of speaker, voc, tr and en in every dialogue line, plus titles, goals, all parts and every VOCAB_AK2A entry (387 fields), with harakat stripped. The Arabic names searched were مها, خالد, نسرين, طارق, غسان, أبو العلا, النوري and إبراهيم, each also with a one-letter proclitic. The Latin forms searched were Maha, Khalid/Khaled, Nisreen/Nisrine, Tariq/Tarek, Ghassan, Ibrahim, Nouri/Nuri and Abu al-Ela. It found none. A self-test showed the scanner catches planted خالد and ومها and does not flag رحمها. Mona does not appear, and there is no engagement story.

## SOURCES

No web URLs were consulted. Topic, sequence, grammar names and level came only from the program file: MER-02-intel section 03, which rests on the Georgetown Press Part Two TOC (S3, grade A) and the syllabi S14 and S15 (grade B), dated 2026-12-06 per INTEL. I did not open any of those URLs myself. I checked words against my own knowledge of Arabic only; no dictionary site was opened.

No book text, book word list, or third-party copy of either was open while writing.

I applied the line test (P1 to P8) to every line. All of it is my own writing, none of it uses the books' characters or story, and every gloss is in my own words and appears in the lesson's own text. I do not recognize any line of 5 or more words as a line from the books.

## LIMITS

- **Duplicate keys with parallel seats.** These need PM action at merge. Each entry is identical or near-identical, so one copy can be deleted.
  - With TO-08 `vocab-ak1b.ts`: أجد, أصدقائي, أفضل, بعد, تعلمت, كثيرا, مبروك, يتكلم. These have the same vowelling, except بعد (mine بَعْدَ, theirs بَعْد).
  - With TO-11 `vocab-ak2b.ts`: العيد, بوسطن, خبر, رجل, طويلة, غالية, كثيرة, كل عام وأنت بخير, كم, ليس, معا, هدية, ولدت. These have the same vowelling, with only small gloss differences.
  - TO-11 defines أصبحت as أَصْبَحَتْ (she became). To avoid a real conflict, I renamed mine to `أصبحت|I` (أَصْبَحْتُ).
  - This scan was taken on 2026-12-06 from their uncommitted worktrees, so it may change.
- **Shared setting.** TO-11 also uses بوسطن, so the two halves may both be set in Boston. The PM may want to check that the stories fit together.
- **Exercise sentence vowelling.** Exercise sentences are spoken word by word in citation form, as in Part One. Case endings are fully shown only in the dialogue, the `toEnglish` prompts and the heard lines of `respond` items. That matters most for lesson 4, which teaches case endings.
- **Scope of checks.** I did not run the full `npm run check` or the full e2e suite. I ran only the steps CONTENT-STANDARD section 5 lists, with the course-writing spec limited to Part Two.
- **No New words parts yet.** TO-05 is not merged into this branch, so New words parts are not generated here. The `words` lists use base forms where possible.

## NOT DONE

- CHANGELOG.md has no entry. It is not in the TO deliverables and is a shared file, so I left it for the PM's D9 pass.
- Lessons 6 to 10 belong to TO-11.

## WORKTREE

`/home/claude/wt/TO-10`, branch `wt/TO-10`, commits `49bc011` and `cc65760`.

## Fix round 1

IV&V round 1 returned FAIL, with 2 major and 8 minor findings (record: `program-file/verification/TO-10-ivv.md`). I fixed both majors and seven of the minors in worktree `/home/claude/wt/TO-10`, branch `wt/TO-10`, using the record's replacement text. The eighth minor, the duplicate keys, is left for the PM at merge as the PM directed. New commits: `2e46319` (content) and `4cb4b4e` (dist rebuild). Nothing was pushed.

### Changes

- **MAJOR 1, lesson 3: من الـ + verbal noun.**
  - D7 is now مِنَ الصَّعْبِ دَفْعُ أَرْبَعِينَ دُولارًا. سَأَتَكَلَّمُ مَعَه. ("Paying forty dollars is hard for me. I'll talk to him.")
  - The exercise `possibleTomorrow` is now من الممكن الذهاب إلى السوق غدا ("Going to the market tomorrow is possible."). It is the first dictation in the together part.
  - New key الذهاب (الذَّهاب, adh-dhahāb, "going"), added to the lesson 3 words, which now number 28.
  - `hardToPay` (من الصعب أن أدفع هذا السعر) stays as the أن + verb contrast.
- **MAJOR 2, lesson 4: أب and أخ in idafa, with the case visible.**
  - The dialogue now has all three cases:
    - Accusative, D3: وَأَنا أَدْعُوكَ وَأَخاكَ بِاسْمِ العائِلَة.
    - Nominative, D9: وَأَبُو العَرُوسِ دَعا أَصْدِقاءَه.
    - Genitive, D12: أَتَمَنّى لِأَخِيكِ وَعَرُوسِهِ حَياةً سَعِيدَة.
  - Exercises:
    - New copy item `inviteYouAndBrother`: أدعوك وأخاك إلى العرس.
    - New dictation `brideFatherKind`: أبو العروس رجل لطيف, heard as أَبُو العَرُوس.
    - The word bank prompt is now أَتَمَنّى لِأَخِيكَ حَياةً سَعِيدَة.
  - New keys: أبو ("father of (before a noun)"), added to the lesson 4 words, which now number 27; العروس; and وأخاك.
- **Minor fixes:**
  - Lesson 2 D5 is now أَتَشْعُرِينَ ... أَمْ, and the heard line is أَأَنْتِ عَرَبِيَّةٌ أَمْ أَمْرِيكِيَّة؟.
  - Lesson 5 D10 is now الصَّدِيقانِ الحَقِيقِيّانِ يَتَفاهَمان.
  - `identityHard` is now سؤال الهوية صعب.
  - In the colors match, أبيض replaces بيضاء.
  - `inviteYouWedding` now says June.
  - The M2 script uses the exact method: it strips U+064B to U+065F, U+0670 and U+0640, maps ٱ too, and counts every Arabic string in the parts.
  - The lesson 1 together part now holds a Part One sentence (chapter 13, قررت أن أبقى هنا) in place of the lesson 1 dictation الأثاث جديد. Every together part now reuses earlier material, so the original report line is accurate.
  - Duplicate keys: left for the PM at merge, as directed.
- **Updated figures.**
  - Words: 27 / 24 / 28 / 27 / 26.
  - Parts (written / drag / listen / together): L4 is now 8 / 7 / 8 / 7; the other lessons are unchanged.
  - VOCAB_AK2A: 153 entries.
  - The longest dialogue line is still 12 words.

### Checks rerun

All commands were run with `cd /home/claude/wt/TO-10 && ...`.

- `npx tsc --noEmit -p .`: exit 0.
- `npx eslint src --max-warnings 0`: exit 0.
- `npx prettier --check src`: "All matched files use Prettier code style!"
- `npx vitest run`: 11 files and 82 tests passed.
- M2, with the exact method: `npx vite-node /home/claude/qalam/program-file/reports/TO-10-m2-check.ts`
  ```
  ak2-l1: 27 words, 11 dialogue lines, misses: none; sentences only: none
  ak2-l2: 24 words, 11 dialogue lines, misses: none; sentences only: none
  ak2-l3: 28 words, 12 dialogue lines, misses: none; sentences only: none
  ak2-l4: 27 words, 12 dialogue lines, misses: none; sentences only: none
  ak2-l5: 26 words, 11 dialogue lines, misses: none; sentences only: none
  TOTAL MISSES: 0 (sentences-only pass: 0)
  ```
- `npm run build`, then `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Al-Kitaab Part Two"`: 1 passed (2.3m). This covers the new written words الذهاب, وأخاك, أبو and العروس. A second rebuild leaves `dist/index.html` unchanged.
- R-17 name scan, rerun over 391 fields (speaker, voc, tr, en, titles, goals, parts and vocab): 0 hits, and Mona is absent.
- Em dashes (U+2014): 0 in both source files.

### Grammar points, one line per point (all five lessons, after the fixes)

"Dn" means dialogue line n; named items are exercises.

- **L1, finding a home.**
  - Place nouns: D8 وَفي الحَيِّ مَخْبَزٌ وَمَطْعَمٌ صَغِير.
  - Definite idafa: D6 وَصاحِبُ البَيْتِ رَجُلٌ لَطِيف.
  - Indefinite idafa: D4 فِيها غُرْفَةُ نَوْمٍ واسِعَةٌ وَمَطْبَخٌ كَبِير.
  - Nominal sentence describing a place: D3 الإِيجاراتُ في بُوسْطُنَ غالِيَةٌ جِدًّا.
  - Verb patterns: D2 اِنْتَقَلْتُ ... أَنْ أَسْتَأْجِرَ (forms VIII and X).
  - تمنّى: D3 أَتَمَنّى أَنْ تَجِدَ شَقَّةً مُرِيحَة.
- **L2, from here and from there.**
  - Relative pronouns: D9 الطُّلّابُ الَّذِينَ أَعْرِفُهُمْ في النّادِي العَرَبِيِّ.
  - Negation review: D10 لَيْسَ بَعِيدًا عَنْ بَيْتِي. Also لم in D1, لا in D7 and لن in D11.
  - Comparison particles: D8 كَما يُفَكِّرُ أَبُوك. Also مِثْلِي in D2 and كَأَصْدِقائِي in D7.
  - "To remain": D6 ما زِلْتُ أَتَكَلَّمُ العَرَبِيَّةَ مَعَ أُمِّي.
- **L3, a day at the market.**
  - Form II: D5 تُفَضِّلُ الأَحْمَرَ أَوِ الأَخْضَر.
  - Form IV: D11 وَأَحْضَرَ لِيَ البائِعُ كِيسًا جَمِيلًا.
  - Form V: D8 تَعَلَّمْتُ المُساوَمَةَ في سُوقٍ قَدِيمَةٍ.
  - Colors: D12 سَجّادَةً بَيْضاءَ.
  - كان and her sisters: D2 كانَ الطَّرِيقُ طَوِيلًا. Also D9 أَصْبَحْتُ خَبِيرَةً.
  - من الـ + verbal noun: D7 مِنَ الصَّعْبِ دَفْعُ أَرْبَعِينَ دُولارًا. Also the exercise من الممكن الذهاب إلى السوق غدا.
  - "To arrive": D1 وَصَلْتَ مُتَأَخِّرًا.
  - "To buy": D3 أُرِيدُ أَنْ أَشْتَرِيَ هَدِيَّةً لِأُمِّي.
- **L4, an invitation to a wedding.**
  - Nominative case: D2 مَتى العُرْسُ بِالضَّبْط؟
  - Accusative case: D12 حَياةً سَعِيدَة.
  - Genitive case: D1 في شَهْرِ يُونْيُو.
  - Pronoun suffixes: D7 وَنُرْسِلَها, and D5 أَمامَنا ... وَعِنْدَنا.
  - أب and أخ in idafa:
    - D9 وَأَبُو العَرُوسِ (nominative).
    - D3 أَدْعُوكَ وَأَخاكَ (accusative).
    - D12 لِأَخِيكِ (genitive).
    - Exercises: أبو العروس رجل لطيف, and أدعوك وأخاك إلى العرس.
  - "To invite": D9 دَعَوْنا كُلَّ الأَقارِب.
  - "To put": D7 أَنْ نَضَعَ بِطاقاتِ الدَّعْوَةِ في الظُّرُوف.
- **L5, a misunderstanding.**
  - Active participles: D9 هُوَ وَأُخْتُهُ قادِمانِ إِلى بَيْتِي. Also حائِرٌ (D1) and مُتَأَكِّدٌ (D11).
  - Dual forms: D10 الصَّدِيقانِ الحَقِيقِيّانِ يَتَفاهَمان. Also رِسالَتَيْنِ (D1) and تَكَلَّمْتُما (D8).
  - Nominative noun: D7 الكَلامُ أَحْسَنُ مِنَ الرَّسائِل.

### Notes

- **Translation of D5.** The lesson 2 D5 English still begins "And", as the record specified. The new Arabic أَتَشْعُرِينَ no longer has وَ, so the "And" is a discourse rendering, not a word in the line.
- **Sources.** No web URLs were consulted in this round. No book text, book word list, or third-party copy of either was open while writing.
