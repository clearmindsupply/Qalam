VERDICT: PASS WITH FINDINGS | TO-09 | round 1 | confidence: high

Deliverable: worktree /home/claude/wt/TO-09, branch wt/TO-09 (commits 9b937a9 content, de3274c dist), merge base 4a5b407. feat/full-course is now 69518f4, which changes no file under src/ or tests/. Seat report: reports/TO-09-report.md. IV&V did not modify the worktree. The build went to /tmp, and Playwright output went to /tmp with `--output`. `git status --short --ignored` after all checks shows only the pre-existing untracked node_modules symlink.

Summary: every acceptance criterion is met. vitest, tsc, eslint and prettier are clean. The build reproduces the committed dist byte for byte. The Letters and sounds scorer spec passes. The Part One scorer spec hits its own 180 s limit in the worktree under load 13 to 18, and passes on an out-of-tree copy with only that limit raised (R-22). Both modules pass IP (M1 to M5). The language review finds no CRITICAL and no MAJOR error. Nine MINOR findings are open: four on Arabic and grammar coverage, three on unit 1 against the map (one of them asks the PM for a ruling), and two merge items for the PM.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | IV&V script /tmp/ivv-to09/scripts/ivv.ts: "Letters and sounds: 1=ab-u1 2=ab-u2 ... 10=ab-u10". ab-u1 is the first lesson (src/course/alifbaa.ts:29, :454). Ids are unchanged. ab-u2 to ab-u10 changed only `number`, plus title, goal and letters on ab-u2 and one added item on ab-u4. `npx vitest run` passes "the letters module only asks for letters already taught" (course.test.ts:194). |
| 2 | MET | Words: ak1-c1 20, c2 22, c3 20, c4 24, c5 24. 0 keys missing from VOCAB, 0 repeated within a lesson. VOCAB_AK1A has 49 entries and none overlaps vocab.ts on this branch. Overlaps with other seats' files are a merge item (finding 8). |
| 3 | MET | M2 rerun by IV&V with the exact method. The text is dialogue voc plus every Arabic string in parts. Normalization strips U+064B to U+065F, U+0670 and U+0640, and maps إ أ آ ٱ to ا. Result: 0 misses in ab-u1, ab-u2, ab-u4 and ak1-c1 to c5, and 0 in every other ab and ak1 lesson. On the base (git archive of feat/full-course) the same script finds exactly the two misses the TO names: ab-u4 إذا and ak1-c1 ماذا. |
| 4 | MET | `npx vitest run`: 11 files, 82 tests passed (27.3 s). |
| 5 | MET (R-22) | Letters and sounds: 1 passed (2.2 m) in the worktree. Al-Kitaab Part One in the worktree: "Test timeout of 180000ms exceeded" inside `page.evaluate` after 3.2 m, load 13.1 to 18.1. The copy at /tmp/ivv-to09/copy is a git archive of wt/TO-09 with the committed dist. Its only change is course-writing.spec.ts:108, `180_000` to `1_800_000` (diff recorded). It passed, 1 passed (8.2 m), load 12.4 to 18.7, with 0 words below 60. |
| 6 | MET | Report SOURCES: "No URL was consulted." The exact P7 statement is at report line 94. M1 clean. |
| 7 | MET | U+2014 and U+2013 each count 0 in the added src lines, in vocab-ak1a.ts and in the report. |

Other checks against CONTENT-STANDARD and the TO:

| Check | Result | Evidence |
|-------|--------|----------|
| tsc, eslint, prettier | MET | `npx tsc --noEmit -p .` exit 0. `npx eslint src --max-warnings 0` exit 0. `npx prettier --check src`: "All matched files use Prettier code style!" |
| Build reproduces dist | MET | `npx vite build --outDir /tmp/ivv-to09/dist` gives sha256 093d2042...ad404f6. The committed dist/index.html and `git show wt/TO-09:dist/index.html` give the same hash, and `cmp` reports identical. |
| Chapters 6 to 13 untouched | MET | Every diff hunk in alkitaab1.ts ends before line 410 of the base file. Base ch6 starts at line 475. The shared long sentences (lines 22 to 49) are not in the diff. Runtime: all 27 base lessons outside ab-u* and ak1-c1..c5 serialize identically to the base, including m1-l1..l5 and ak1-c6..c13. No base VOCAB value changed. |
| Dialogue, parts, writing items | MET | Dialogue lines: c1 9, c2 10, c3 9, c4 9, c5 8, ab-u1 7, each with two genders. Parts (written/drag/listen/together): ab-u1 7/6/5/6, c1 9/8/7/11, c2 9/8/7/9, c3 9/8/8/11, c4 9/9/7/11, c5 9/9/8/11. vitest covers the 8-word cap, per-word vowelled forms, listening audio and reveal, and the 5-word sentence rule. |
| TO-named M2 fixes | MET | ab-u4 `copy(W('إذا'))` at alifbaa.ts:154. Every letter of إذا is taught by u4 (alifbaa.ts:138). ak1-c1 ماذا appears in D7 (alkitaab1.ts:160), D8 (:163) and `whatStudyF` (:68). |
| Chapter 4 theme (R-12 revised) | MET | Title "Food and drink" kept. Arab food: الفلافل, الحمص. Daily-activity verbs: أطبخ, أتذكر, أعرفه. Names: D6 to D7 (alkitaab1.ts:484, :490). |
| Cast (R-17, P4) | MET | Karim and Huda in ab-u1, Omar and Mona in ch1 to 5. Layla and Sami are named but do not speak. No Ibrahim or Ghassan. The one marriage line (ch3 D8) is about Omar's uncle, not Mona. |

IP result per module (MER-02-security 05):
- Letters and sounds (ab-u1, ab-u2, ab-u4 changed): PASS. M1 clean, M2 0 misses, M3 0 hits, M4 0 tied hits in 3 queries, M5 pass.
- Al-Kitaab Part One (ch1 to 5 changed): PASS. M1 clean, M2 0 misses, M3 0 FAIL, M4 0 tied hits in 16 queries, M5 pass.

## M1 to M5, as written

- M1. The report lists no URL and gives the exact P7 statement. No forbidden source class. Clean.
- M2. See AC 3. 0 unexplained misses. As an extra check (not part of M2), IV&V looked for each key as a whole token in a dialogue line or writing sentence. In scope, ak1-c1 جامعة appears only in a match item, and ak1-c4 تشرب only in a heard prompt and a word-bank tile. Both keys predate this TO and pass M2.
- M3. Scripted over the full text of alifbaa.ts, alkitaab1.ts and vocab-ak1a.ts, a superset of the listed fields. The Latin fold and `\b` search used all 21 variants. The Arabic search used the whole-token pattern with an optional proclitic and trailing ا, and the للنوري form.
  - alifbaa.ts: no hits. vocab-ak1a.ts: no hits.
  - alkitaab1.ts: `mona` 45 hits on 44 lines, `muna` 1 (line 154, "Munā"), منى 1 (line 154). All are Qalam's Mona, a speaker with Omar. The baseline had 34 `mona` hits; the 11 new ones are her new lines and "Answer as Mona" prompts.
  - Tier A: 0. Tier B: no Ibrahim or Ghassan anywhere, and no engagement story. No FAIL.
- M4. Each query was searched in quotes, unvowelled, with punctuation dropped.
  - Part One, the 10 longest of the 17 new dialogue lines. Results were generic or unrelated, with no Al-Kitaab tie:
    1. نعم شكرا أشرب الماء البارد صيفا والشاي شتاء: health articles on cold water.
    2. أدرس التاريخ الأمريكي وأنت ماذا تدرسين: English US-history pages.
    3. أدرس العربية أستاذتي مغربية اسمها ليلى: Preply and Superprof tutor profiles.
    4. نحن ننظف البيت معا وأنا أغسل الملابس: chores vocabulary and laundry pages.
    5. أنا أطبخ الأرز والدجاج سامي لا يطبخ: recipe pages.
    6. نعم زوجته أستاذة وعنده خمسة أولاد: unrelated news and fatwa pages.
    7. صحيح والجو في الربيع والخريف معتدل: encyclopedia season pages.
    8. ما شاء الله عائلتك كبيرة جدا: generic family-phrase blogs.
    9. اسمه سامي أعرفه هو يسكن معي: celebrity pages.
    10. من هذا الطالب لا أتذكر اسمه: unrelated articles.
  - Part One, sentences of 5 or more words. This TO adds exactly five, so all five were searched. Results were generic: أدرس التاريخ الأمريكي في الجامعة; أولاد عمي يسكنون في بيت جدي; آكل الغداء في مطعم كل يوم; درجة الحرارة في الربيع عشرون; درجة الحرارة في الصحراء خمسون.
  - Extra query, because the S2 culture heading for chapter 5 is about offering drinks: تشرب شيئا باردا. Results were health articles.
  - Letters and sounds. ab-u1 has no sentence of 5 or more words, and four of its seven lines are P8 stock phrases. The three composed lines were searched:
    - اسمي هدى مرحبا يا كريم: Goodreads profiles.
    - أنا كريم ما اسمك: celebrity news.
    - "كيف حالك يا هدى" "بخير شكرا وأنت": generic phrase blogs, plus one Arabic Without Walls page (UC Davis, Alif Baa unit 3 highlights). IV&V fetched that page. It contains neither phrase, so the hit is on the stock phrase كيف حالك. Not tied.
  - 0 tied hits.
- M5. IV&V checked all 49 VOCAB_AK1A entries. Glosses are short, lowercase, and in vocab.ts style: "(man)" and "(woman)", "(after a noun with al-)", "aunts (father's sisters)". Arabic inside a gloss, "(after شيئا)", follows the existing "nice (after كان)". No new notation goes back to the seat as a question. One gloss is a language finding (finding 6).

## Arabic language review

Scope:
- All 24 new or changed dialogue lines: ab-u1 D1 to D7; ch1 D7 to D9; ch2 D7 to D10; ch3 D7 to D9; ch4 D6 to D9; ch5 D6 to D8.
- Every exercise in ab-u1 and ch1 to 5: 174 write and word-bank items, plus 27 match and build items. This includes all 44 new sentences (41 constants and 3 inline `respond` alternates).
- All 49 new VOCAB entries.
- The dump is at /tmp/ivv-to09/dump.txt.

Dialogue checks:
- Grammar and agreement are correct throughout. Examples:
  - طُلّابٍ مِصْرِيِّين after مع (ch2 D7).
  - خَمْسَةُ أَوْلاد, number polarity with a masculine plural (ch3 D8).
  - الماءَ البارِدَ صَيْفًا وَالشّايَ شِتاءً (ch5 D8).
  - في الرَّبِيعِ وَالخَرِيفِ (ch5 D6).
  - التّارِيخَ الأَمْرِيكِيّ (ch1 D8).
  - الأَرُزَّ وَالدَّجاج (ch4 D9).
- Case endings: every line is fully vowelled, with case endings inside sentences. A pause is taken at the end of a sentence and at a comma, as the base file does (for example the base line أَبِي مُهَنْدِس، at alkitaab1.ts:261).
- Transliteration matches the vocab.ts style. Sun letters are assimilated (at-tārīkh, ad-dajāj, aṣ-ṣaḥrāʾ). Wasl is shown (mā smuki, lā atadhakkaru smah). Pausal -uh endings are used (ʿindah, zawjatuh).

Demonstratives. There is no "This is the ..." error. Every demonstrative in scope was checked:
- هٰذِهِ المَدِينَة جَمِيلَة is translated "This city is beautiful." (alkitaab1.ts:135). Correct.
- ذلك البيت قديم and تلك الجامعة كبيرة are translated "That house is old" and "That university is big" (:136, :137). Correct.
- مَنْ هٰذا الطّالِب؟ is translated "Who is this student?" (ch4 D6). Correct.
- هذه بنت خالي is translated "This is my cousin (my uncle's daughter)." (:106). This is correct. A noun made definite by idafa after a demonstrative is a predicate, so no هي is needed. Only a noun with al- after the demonstrative reads as "this ...".
- هذه مدينة جميلة and هذا بيت جميل are indefinite and translated "This is a ..." Correct.

Convention, not graded: exercise sentences speak and reveal the joined citation forms of their keys (build.ts `vocOf`). So مِنْ stands before the article in `knowHimUni` (alkitaab1.ts:125, revealed as أَعْرِفُه مِنْ الجامِعَة), where connected speech has مِنَ. The same pattern is already in m1-l4, ak1-c8 and ak1-c10, and the seat disclosed the convention (LIMITS 5). It is a program-level choice for the PM, not a TO-09 defect.

Errors found: CRITICAL 0, MAJOR 0, MINOR 4 (findings 4 to 7).

## Unit 1 against the map, and the ا و ي choice

The map (MER-02-intel 01) agrees with S1. IV&V fetched the Georgetown Press Alif Baa TOC, 9781647121853_AB3e-TOC.pdf. Unit 1 prints:
- The Arabic Alphabet, Special Characteristics of Arabic Script, Pronunciation of Arabic, Formal and Spoken Arabic, A Transliteration System.
- Greetings and Introductions, in Egyptian and Levantine Colloquial.
- No letter by name. Unit 2 is the first to list alif, baa, taa, thaa, waaw and yaa.

Coverage in ab-u1:

| Map point | In ab-u1 | Evidence |
|---|---|---|
| Greetings and introductions | yes (MSA) | D1 to D7 (alifbaa.ts:37 to 43); match items :62, :71 |
| Pronunciation | yes, for the three long vowels | `matchSounds(['ا','و','ي'])` :51 |
| Transliteration | yes, ā ū ī | match :52 to :59 |
| Script features (right to left, joining) | goal text only | goal :34. The builds يا and واو show a joining and a non-joining letter, but no item points this out (finding 3). |
| Formal and spoken Arabic | no | Nothing in the lesson. "formally and informally" in the goal means السلام عليكم against مرحبا, both MSA (finding 3). |
| Colloquial greetings | no | Excluded by CONTENT-STANDARD 2 ("Modern Standard Arabic"). Acceptable. |
| The alphabet as a whole | no | The lesson teaches three letters only. |

Judgment on ا و ي: the seat's choice is sound and should be kept as built.
- The TO asked for unit 1 "like units 2 to 10 (letters lesson, `letters`, Karim and Huda)".
- course.test.ts requires at least 4 items in every part (:67) and a write item for every listening item (:141). So unit 1 has to write something.
- ا و ي are the only letters that serve unit 1's own pronunciation and transliteration points. They keep the textbook letter order (ا و ي, then ب ت ث, then ج ح خ, through ى in u10). They also keep every later unit's letters test true.
- The cost is that unit 1 now teaches letters the book teaches in unit 2, and ab-u2 lost "Long vowels" from its title, goal and `letters` (:80 to :83).
- MER-02-intel 01 says writing in unit 1 "is an exception the Charter must rule on", and DECISIONS has no such ruling (finding 1).
- The module's "Follows the letter order of Alif Baa, units 1 to 10" (:452) stays true for letter order.

Letter order and the letters test: unit letters run [ا و ي], [ب ت ث], [ج ح خ], [ء أ إ د ذ ر ز, digits], [س ش ص ض], [ة ط ظ ع غ], [ف ق ك ل], [م ن ه ئ ؤ آ], [], [ى], which matches the map. The letters test passes. It checks write and build items only. A read-only check by IV&V (/tmp/ivv-to09/scripts/letters-read.ts) finds that ab-u1 is the only unit whose match and word-bank items show untaught letters: 10 strings (finding 2). Units 2 to 10 show none.

## Grammar points (S2, fetched by IV&V; the same as MER-02-intel 02)

Every point is visible. One point is only partly visible (finding 7).

| Ch | Point | Cited line |
|---|---|---|
| 1 | gender | أَنا أَمْرِيكِيَّة D3 (alkitaab1.ts:156); زميلتي مغربية (:71) |
| 1 | nisba adjectives | أُسْتاذَتِي مَغْرِبِيَّة D9 (:169); هو مغربي (:72) |
| 1 | interrogatives | مَنْ D1 (:154), أَيْنَ D4 (:157), مَاذا D7 (:160) |
| 1 | definite article | أَدْرُسُ التّارِيخَ الأَمْرِيكِيّ D8 (:163) |
| 2 | subject pronouns | نَحْنُ نُنَظِّفُ D9 (:268); أنتم طلاب (:87) |
| 2 | plural verb conjugation | هم يعملون في الجامعة (:85); نُنَظِّفُ D9 (:268) |
| 2 | noun plurals | طُلّابٍ مِصْرِيِّين D7 (:264); هم مهندسون (:86) |
| 3 | broken plurals | خَمْسَةُ أَوْلاد D8 (:383) |
| 3 | feminine plurals | بنات عمي طالبات (:103); عندي عمات في القاهرة (:104) |
| 3 | idafa | بَيْتِ جَدِّي (:376); بيت عمتي كبير (:105) |
| 3 | possessive pronouns | زَوْجَتُهُ D8 (:383); عائِلَتُكَ D9 (:387) |
| 4 | present tense and verb forms | أَطْبُخُ (form I) D9 (:497); أُحِبُّ (IV) (:478); أَتَذَكَّرُ (V) D6 (:484) |
| 4 | negating the present | لا أَتَذَكَّرُ D6 (:484); سامِي لا يَطْبُخ D9 (:497) |
| 4 | object pronouns | أَعْرِفُه D7 (:490) |
| 4 | nominal and verbal sentences | اِسْمُهُ سامِي D7 (:490) against أَطْبُخُ الأَرُزَّ D9 (:497) |
| 5 | definite and indefinite | هذه مدينة جميلة (:130) against هذه المدينة جميلة (:135) |
| 5 | this and that | هٰذِهِ D5 (:595); ذلك البيت قديم (:136); تلك الجامعة كبيرة (:137) |
| 5 | numbers 11 to 100 | partly: only 20, 30, 40 (D2 :590) and 50 (:142); no teen and no compound (finding 7) |
| 5 | tanwīn al-fatḥ adverbs | صَيْفًا ... شِتاءً D8 (:608); الجو حار صيفا (:138) |

FINDINGS

- [MINOR] (PM ruling) Unit 1 writes letters, and MER-02-intel 01 says that needs a Charter ruling.
  - ab-u1 writes ا و ي (alifbaa.ts:35).
  - ab-u2 changed beyond "renumber": its title went from "Long vowels and ب ت ث" to "ب ت ث", and its goal and `letters` changed too (alifbaa.ts:80 to :83).
  - No ruling in DECISIONS covers this.
  - Fix: the PM records a ruling that accepts unit 1 as built. IV&V recommends keeping it, as judged above. If the PM prefers unit 2 to keep the book's six letters, restore its old title, goal and letters. The letters test stays true either way.
- [MINOR] ab-u1 shows untaught letters in reading items. No other Alif Baa unit does. The items are:
  - match السلام عليكم, مرحبا, شكرا, بخير (alifbaa.ts:62);
  - word-bank prompt كَيْفَ حالُكِ؟ (:63);
  - match وعليكم السلام, الحمد لله, اسمي, وأنت (:71);
  - word-bank prompt اِسْمِي هُدى (:72).
  The letters test passes because it checks only write and build items.
  - Fix, either (a) or (b). (a) Replace the four items with items that use only ا و ي, for example `matchSounds`, a second transliteration match, or `buildWord`. Drag and together keep 4 items each, and every greeting key stays in the lesson text through D1 to D7, so M2 holds. (b) Have the PM accept greeting recognition in unit 1 in the same ruling as finding 1. Unit 1's map points include greetings, and u2 and u3 already list untaught greetings in `words`.
- [MINOR] ab-u1 does not cover two S1 unit 1 headings, and its goal claims more than the items show.
  - The goal says "see that the script runs right to left and joins its letters" and "Greet someone, formally and informally" (alifbaa.ts:34).
  - No item names right-to-left order or joining.
  - "Formal and Spoken Arabic" is absent: السلام عليكم and مرحبا are both MSA.
  - Fix: either reword the goal to what the lesson does, for example "Hear and write the three long vowels, alif, wāw, and yāʾ, see how yāʾ joins alif in يا, and greet someone and give your name", or add one item that makes joining visible (for example a match of يا and واو to "joined" and "not joined"). The PM may record in the finding 1 ruling that colloquial greetings and the formal and spoken topic are out of scope under CONTENT-STANDARD 2.
- [MINOR] Consistency, ch1 listen `respond` (alkitaab1.ts:228). It reads "Answer as Mona: you study history." with the model answer أدرس التاريخ. In D9 (:169) Mona says she studies Arabic, and Omar is the one studying history (D8 :163).
  - Fix: use S('I study Arabic.', 'أدرس', 'العربية') as the model answer and the prompt "Answer as Mona: you study Arabic." The key العربية exists (vocab.ts:65). Keep `studyHistory` as a second accepted answer only if the prompt drops "as Mona". The TO's M2 is unaffected, because التاريخ stays in D8.
- [MINOR] Vowelling, VOCAB الحمص (vocab-ak1a.ts:47). voc الحُمُّص, al-ḥummuṣ, is the everyday colloquial pronunciation. The classical dictionaries give الحِمِّص (Basran) or الحِمَّص (Kufan) [Lane, Lisān al-ʿArab, Ṣiḥāḥ, via arabiclexicon.hawramani.com]. It is spoken and revealed in `likeHummus` and `eatHummusBread` (alkitaab1.ts:119 to :120, :560).
  - Fix: voc 'الحِمِّص', tr 'al-ḥimmiṣ', en 'hummus'. Alternatively, keep ḥummuṣ and make the gloss 'hummus (everyday pronunciation)'.
- [MINOR] Gloss, VOCAB يا (vocab-ak1a.ts:11). "hey (before a name)" makes the neutral, polite vocative sound casual. يا is used in يا أستاذ and يا هدى alike. The gloss shows in ab-u1 prompts such as "Trace 'hey (before a name)' (yā)".
  - Fix: en 'O (before a name, to call someone)'.
- [MINOR] Grammar coverage, ch5 "numbers 11 to 100" (S2). The lesson uses only 20, 30, 40 and 50 (alkitaab1.ts:590, :141, :142; match :653), with no teen and no compound number.
  - Fix: add one writing or listening item with a compound number. For example S('The temperature today is twenty-five.', 'درجة الحرارة', 'اليوم', 'خمس', 'وعشرون'), with new VOCAB_AK1A keys خمس { voc: 'خَمْس', tr: 'khams', en: 'five (with a feminine word)' } and وعشرون { voc: 'وَعِشْرُون', tr: 'wa-ʿishrūn', en: 'and twenty' }. Neither key exists in any vocab file. Then rerun vitest and the Part One scorer spec.
- [MINOR] (PM, at merge) Other seats define some of the same VOCAB keys.
  - الربيع: TO-11, vocab-ak2b.ts:140, committed, identical.
  - شيئا: TO-12, vocab-ak3a.ts:154, uncommitted working file, identical.
  - فصل: TO-12, vocab-ak3a.ts:60, uncommitted. Its gloss is 'season, chapter', against TO-09's 'season'.
  - ذلك: TO-13, vocab-ak3b.ts:82, uncommitted, identical.
  - The seat's report names only الربيع. In the VOCAB object, the later spread silently wins.
  - Fix: at merge, keep one definition per key. For فصل, keep one gloss. 'season, chapter' covers both uses.
- [MINOR] (PM, at merge) tests/e2e/course.spec.ts:17 expects 27 lesson rows, and :32 expects Start to open ab-u2. The course now has 28 lessons and starts at ab-u1, so these two tests fail on wt/TO-09 alone. The seat disclosed this. IV&V confirmed it by inspection but did not run the spec.
  - TO-07's committed course.spec.ts (wt/TO-07, :35, `ALL_LESSONS[0]`) replaces both checks.
  - Fix: merge TO-07 with or before TO-09. Otherwise change 27 to 28 and ab-u2 to ab-u1. Charter AC-1 depends on this.

Scope sweep:
- No extra work beyond the u2 retitle (finding 1).
- No placeholder text (TODO, TBD, XXX, lorem, "[insert").
- No edits outside the five deliverable files.
- The CHANGELOG entry is not in the TO's file list. The seat proposes a line for the PM under D9.
- Fabrication sweep: every key used in a sentence resolves in VOCAB (vitest). No new dependency.

CHECKS RUN
- `cd /home/claude/wt/TO-09 && npx vitest run`: Test Files 11 passed (11), Tests 82 passed (82), exit 0.
- `npx tsc --noEmit -p .`: exit 0.
- `npx eslint src --max-warnings 0`: exit 0.
- `npx prettier --check src`: "All matched files use Prettier code style!", exit 0.
- `npx vite build --outDir /tmp/ivv-to09/dist --emptyOutDir`: built in 7.97 s. sha256 093d20425a3771c8b4dbc7532ce2daa42545b84341f2e734356e90f80ad404f6 for the build, the worktree dist and `git show wt/TO-09:dist/index.html` alike. `cmp`: identical.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Letters and sounds" --output /tmp/ivv-to09/pw-letters`: 1 passed (2.2 m), exit 0.
- The same with `-g "Al-Kitaab Part One" --output /tmp/ivv-to09/pw-ak1`, in the worktree, from 19:33:41 to 19:36:59, load 13.1 to 18.1: "Test timeout of 180000ms exceeded. Error: page.evaluate", 1 failed (3.2 m), exit 1.
- The same on /tmp/ivv-to09/copy, from 19:37:13 to 19:45:40, load 12.4 to 18.7. The copy is `git archive wt/TO-09`. `diff -r` against the worktree shows only course-writing.spec.ts:108 changed, `test.setTimeout(180_000)` to `test.setTimeout(1_800_000)`, and the dist is identical. Result: 1 passed (8.2 m), exit 0.
- `npx vite-node /tmp/ivv-to09/scripts/ivv.ts`, covering the inventory, words and VOCAB, key overlap with the base, M2, the token check, untouched lessons against the base, and M3. Output is in /tmp/ivv-to09/ivv-script.log.
- `/tmp/ivv-to09/scripts/m2base.ts` on the base: misses ab-u4 إذا and ak1-c1 ماذا only.
- `/tmp/ivv-to09/scripts/letters-read.ts`: ab-u1 has 10 read items with untaught letters, ab-u2 to ab-u10 have 0.
- `/tmp/ivv-to09/scripts/dump.ts`: a full dump of the six lessons for the language review.
- `/tmp/ivv-to09/scripts/junct.ts`: lists every مِنْ/هَلْ/مَنْ/لٰكِنْ before the article in spoken strings.
- `python3 -I /tmp/ivv-to09/scripts/dupkeys.py`: key overlap with vocab.ts (none) and with the other seats' vocab files.
- M4: 19 exact-phrase web searches, listed above.
- Sources opened by IV&V:
  - S1, Alif Baa TOC: press.georgetown.edu/files/materials/9781647121853_AB3e-TOC.pdf, fetched twice.
  - S2, Part One TOC: press.georgetown.edu/files/materials/9781647121877_AK1-3e-TOC.pdf.
  - arabicwithoutwalls.ucdavis.edu/alifbaa_unit3/ab3_highlights, the M4 hit check.
  - arabiclexicon.hawramani.com/حمص, the vowelling of حمص.

LIMITS
- The Part One scorer spec did not pass within its own 180 s limit on this machine (load 13 to 18 on 2 cores). It passed only with the limit raised, so AC 5 is met under R-22. Whether 180 s holds on a quiet machine or in CI was not tested. The module now has about 412 scored items, 349 before this TO, and TO-08's chapters 6 to 13 will add more. IV&V agrees with the seat (LIMITS 3) that the test needs a per-lesson split or a timeout scaled to the item count. That is ENGINEERING scope. Final acceptance is judged in CI per R-22.
- The scorer runs on synthetic pen strokes. Real pen input on the Surface was not tested. The seat's note that a lone traced alif leaves no ink in the harness was not reproduced; the lesson does not trace alif.
- Search results and fetched pages were read through a summarizer. M4 cannot find a copied line that has no web footprint (AR-7).
- course.spec.ts was not run. Finding 9 rests on the hard-coded values and the lesson count.
- Other seats' vocab files were read from their worktrees as they stood at 19:40. TO-12 and TO-13 are uncommitted and may change.
