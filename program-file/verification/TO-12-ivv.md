VERDICT: PASS WITH FINDINGS | TO-12 | round 1 | confidence: high

Deliverable: worktree /home/claude/wt/TO-12, branch wt/TO-12, commits 9bd066e (content) and 8609a7b (dist) on merge base 4a5b407. Files: src/course/alkitaab3a.ts, src/course/vocab-ak3a.ts, plus one import line in vocab.ts and the MODULES line in index.ts. Seat report: reports/TO-12-report.md. IV&V did not modify the worktree. Builds and browser runs used copies outside it (/tmp/ivv-to12). After all checks, `git status` in the worktree reports "nothing to commit, working tree clean", and dist/index.html still hashes to 2f68deb4...33e3.

Summary: every acceptance criterion is met. Static checks, the build reproduction, the M2 tie, the IP checks and the Part Three scorer spec (R-22 copy) all pass. Every grammar point in the intel map is used visibly. The factual claims hold against independent sources. The Arabic has no CRITICAL and no MAJOR errors. Twelve MINOR items are open: six language and naturalness points, two factual-hedging and neutrality polish points, two vocabulary and merge points, one transliteration point, and one display point in the lesson goals.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | IV&V script /tmp/ivv-to12/scripts/ivv.ts. Lessons ak3-l1..l5, numbers 1..5. Words 26/26/27/24/22, all unique, 0 missing from VOCAB. Dialogue 12 lines in each lesson, Nabil (m) and Rana (f). Parts written/drag/listen/together 7/7/7/8, 7/7/7/8, 7/7/7/8, 7/7/7/8, 7/7/8/8. Writing items at most 7 words. Distinct writing sentences of 5 to 8 words: 6, 8, 7, 6, 10. |
| 2 | MET | M2 rerun by IV&V with the exact method (strip U+064B..U+065F, U+0670, U+0640; map إ أ آ ٱ to ا; text = every dialogue voc + every Arabic string anywhere in `parts`, by recursive walk): 0 misses in all five lessons. |
| 3 | MET | Every point on the map (section 04, v2) has a cited dialogue line and exercise line; table under GRAMMAR MAP. IV&V re-fetched the publisher page (S5) and it matches the map for lessons 1 to 5. |
| 3b | MET | Positions in L2 and L5 are attributed and paired; quotes under NEUTRALITY. One polish item (MINOR 10). |
| 4 | MET | `npx vitest run` in the worktree: Tests 1 failed, 81 passed (82). The only failure is "modules are numbered in study order", `expected [1, 2, 3, 5] to deeply equal [1, 2, 3, 4]`, the expected failure while Part Two is absent. An integration copy (/tmp/ivv-to12/int) with TO-10 (4cb4b4e) and TO-11 (a9e2903) Part Two files wired in: tsc exit 0, Tests 82 passed (82). |
| 5 | MET (R-22) | Official spec timed out once at load 16 to 20 on 2 cores ("Test timeout of 180000ms exceeded" in page.evaluate, 3.2m). The copy with only `test.setTimeout(180_000)` raised to 3_600_000 passed: 1 passed (4.6m), 330 write cases, every score at or above 60. Final acceptance on a quiet machine and in CI stays with the PM (R-22, AC-1). |
| 6 | MET | Report SOURCES: "No URL was consulted", plus the exact P7 statement. M1 clean. |
| 7 | MET | U+2014 and U+2013: 0 in alkitaab3a.ts and vocab-ak3a.ts; 0 in the vocab.ts and index.ts diffs. |

IP result per module (MER-02-security 05): Al-Kitaab Part Three lessons 1 to 5: PASS. M1 clean; M2 0 misses; M3 0 hits; M4 0 tied hits in 15 queries; M5 30 of 30 entries in house style (two polish points folded into MINOR 8).

FINDINGS

- [MINOR] Arabic, grammar and register: L3 D8 (src/course/alkitaab3a.ts:441) وَاللّهِ قِصَّةٌ مُخِيفَة! The report cites this line as the "و of oath" example. In MSA, an oath answered by a nominal sentence takes إنّ and the لام; the bare form is colloquial.
  Fix: voc 'وَاللّهِ إِنَّها لَقِصَّةٌ مُخِيفَة! وَكَيْفَ نَجَتْ مِنْه؟', tr 'wa-llāhi innahā la-qiṣṣatun mukhīfa! wa-kayfa najat minh?', en unchanged. No `words` key depends on this line.

- [MINOR] Arabic, naturalness: L3 D7 (:435) and `wentOutFullMoon` (:381) say وَالقَمَرُ كامِل. "Full moon" is بدر or القمر مكتمل in MSA; كامل here is a calque.
  Fix: D7 voc 'خَرَجَتْ وَالقَمَرُ مُكْتَمِل، وَظَلَّتْ تَمْشِي حَتّى وَصَلَتْ إِلى قَصْرِ الغُول.', tr 'kharajat wal-qamaru muktamil, wa-ẓallat tamshī ḥattā waṣalat ilā qaṣri l-ghūl.' `wentOutFullMoon` = S('She went out while the moon was full.', 'خرجت', 'والقمر', 'مكتمل'). In L3 `words` (:479) replace 'كامل' with 'مكتمل'. In vocab-ak3a.ts replace the كامل entry (:158) with مكتمل: { voc: 'مُكْتَمِل', tr: 'muktamil', en: 'full (of the moon)' }. The sentence is used only in a drag item, so the scorer is not affected. Rerun M2.

- [MINOR] Arabic, verb choice: L4 D5 (:604) يُوقِفُ الشَّخْصُ مالًا. For "to endow", the classical lexicons give وَقَفَ يَقِفُ. Al-Jawharī and al-Rāzī call أوقف in this sense لغة رديئة, and al-Fayyūmī attributes it to Tamīm and notes al-Aṣmaʿī rejected it (arabiclexicon.hawramani.com, entry وقف). Modern usage accepts أوقف, so this is MINOR, but a lesson about the waqf should model the standard verb.
  Fix: voc 'وَهٰذِهِ فِكْرَةُ الوَقْف: يَقِفُ الشَّخْصُ مالًا أَوْ بَيْتًا لِخِدْمَةِ النّاس.', tr 'wa-hādhihi fikratu l-waqf: yaqifu sh-shakhṣu mālan aw baytan li-khidmati n-nās.', en unchanged.

- [MINOR] Content logic: L5 D4 (:770) كَتَبَتْ لِي طالِبَةٌ: تَخَرَّجْتُ قَبْلَ سَنَتَيْن. A woman who graduated two years ago is no longer a student.
  Fix: voc 'كَتَبَتْ لِي شابَّةٌ: تَخَرَّجْتُ قَبْلَ سَنَتَيْنِ وَلَمْ أَجِدْ عَمَلًا حَتّى الآنْ.', tr 'katabat lī shābbatun: takharrajtu qabla sanatayni wa-lam ajid ʿamalan ḥattā l-ān.', en 'A young woman wrote to me: "I graduated two years ago and haven\'t found a job yet."'.

- [MINOR] English accuracy: L3 D11 (:459-461) renders وَكُتُبًا مُصَوَّرَة as "comic books". كتب مصورة are illustrated or picture books; comics are قصص مصورة.
  Fix: en 'In a few cafés. But the tales have become films, TV series and illustrated books.' (Arabic unchanged.)

- [MINOR] Arabic, naturalness: `mayTakeYears` (:32), used in the L1 drag (:158) and the L2 together dictation (:373), reads قد يكتب الكاتب رواية في سنوات. With no number or quantifier, في سنوات sounds unfinished.
  Fix: S('A writer may write a novel over several years.', 'قد', 'يكتب', 'الكاتب', 'رواية', 'في', 'عدة', 'سنوات') (7 words), and add VOCAB_AK3A عدة: { voc: 'عِدَّة', tr: 'ʿidda', en: 'several' } (no other vocab file defines it). The dictation makes عدة a written word, so rerun M2 and the Part Three scorer spec.

- [MINOR] Factual hedging, L4. The report (AC-3b) says the uncertain detail is hedged with يقال. That holds for D4 (:598), but not for the exercises:
  (a) `visitedOldest` (:555), a written copy (:679) and the toEnglish item (:692), states زرت أقدم جامعة في العالم as fact. Guinness and UNESCO support the title, but it is contested: al-Qarawiyyin was reorganized as a university only in 1963. The dialogue itself says مِنْ أَقْدَمِ (D2 :586).
  (b) `spentInheritance` (:558), dictated at :701, states أنفقت ميراثها كله عليها with no hedge.
  Wikipedia (University of al-Qarawiyyin) records that the foundation narrative "has been questioned by some modern historians", and that an inscription names Dawud ibn Idris with the date 877.
  Fix: (a) S('I visited one of the oldest universities in the world.', 'زرت', 'جامعة', 'من', 'أقدم', 'الجامعات', 'في', 'العالم'). All keys exist. Change the toEnglish item to 'زُرْتُ جامِعَةً مِنْ أَقْدَمِ الجامِعاتِ في العالَم' with tiles ['I', 'visited', 'one', 'of', 'the', 'oldest', 'universities', 'in', 'the', 'world'].
  (b) S('It is said she spent all her inheritance on it.', 'يقال', 'إنها', 'أنفقت', 'ميراثها', 'كله', 'عليها'), and add يقال: { voc: 'يُقال', tr: 'yuqāl', en: 'it is said' } (same as TO-13's entry; list it as a known duplicate) and إنها: { voc: 'إِنَّها', tr: 'innahā', en: 'that she (after قال)' }.
  D3 (:592) may stay as the standard account. Rerun M2 and the scorer spec.

- [MINOR] VOCAB form and glosses (vocab-ak3a.ts):
  - :254 'وسائل التواصل' has voc 'وَسائِلَ التَّواصُل', an accusative. It is an L5 `words` key, and the New words card shows and speaks e.voc (src/screens/LessonOverview.tsx:146-160). The IV&V screenshot TO-12-a-new-generation.png shows "وَسائِلَ" on the card. CONTENT-STANDARD 2 says the VOCAB voc is the citation form. Fix: voc 'وَسائِلُ التَّواصُل', tr 'wasāʾilu t-tawāṣul'.
  - :31 'بجائزة' has gloss 'a prize (after won)'. vocab.ts writes the governing word in Arabic ('nice (after كان)'). Fix: 'a prize (after فاز)'.
  - :282 'كرة القدم' (accusative voc) has gloss 'soccer', while TO-08 and INT have 'soccer (after a verb)' for the same voc. Fix: 'soccer (after a verb)', so the two copies agree at merge.

- [MINOR] Merge hazard and report accuracy: the clash list in the report (LIMITS, line 245) calls the الماضي difference a "small wording difference". It is a different sense. Here الماضي (vocab-ak3a.ts:88) is an L2 `words` key glossed 'the past'. TO-11 and INT vocab-ak2b.ts gloss it 'last (with a masculine word)'. Under the rule that "the second file drops its copies", Part Two lands first, so L2's New words card would read "last (with a masculine word)". The list also omits three differences that IV&V found: عشرين ('twenty (as an object or after a preposition)' in TO-11), عن ('from, about' in TO-13) and كرة القدم. It gives 60 clashes; IV&V counts 47 keys shared with other worktrees today, all with the same voc.
  Fix: at merge, keep one gloss that covers both senses, 'the past; last (with a masculine word)', in whichever file survives. Correct the report's list.

- [MINOR] Neutrality polish: L2 D8 (:266) هٰذا رَأْيٌ مُهِمّ. The host calls only the judge's view "important". The lawyer's view (D5) gets no such comment.
  Fix: voc 'رَأْيانِ مُخْتَلِفان. وَماذا عَنِ المَرْأَةِ في البَرْلَمان؟', tr 'raʾyāni mukhtalifān. wa-mādhā ʿani l-marʾati fī l-barlamān?', en 'Two different views. And what about women in parliament?'. M2 is unaffected (البرلمان stays).

- [MINOR] Transliteration: L4 D3 tr (:593) 'assasathā mraʾatun smuhā' drops the helping vowel that tanwin takes before hamzat al-waṣl.
  Fix: tr 'ṣaḥīḥ. assasathā mraʾatuni smuhā Fāṭimatu l-Fihriyyatu fī l-qarni t-tāsiʿi l-mīlādī.'

- [MINOR] Display: lesson goals that list Arabic words separated by commas are reordered by the Unicode bidi algorithm. The comma between two Arabic words joins them into one right-to-left run. In the IV&V screenshots, the L2 goal shows "such as القاضي ,محامٍ and الماضي" and the L5 goal shows "after لن ,أن and لم". The L3 goal (:400, "كان, صار and ظل") and the L4 goal (:576, "زار, قال, قام and استفاد") have the same pattern. Part One goals avoid it.
  Fix (put English between the Arabic items):
  - L2 (:225): '... and use case endings and defective nouns such as محامٍ (lawyer), القاضي (the judge) and الماضي (the past).'
  - L3 (:400): '... narrate with كان, then صار and ظل, ...'
  - L4 (:576): '... use hollow verbs such as زار (visit), قال (say), قام (carry out) and استفاد (benefit) in the past and the present.'
  - L5 (:748): '... and use the present tense after أن, after لن and after لم.'

Count: CRITICAL 0, MAJOR 0, MINOR 12.

ARABIC REVIEW (item 3)

Scope: all 60 dialogue lines (12 per lesson), read for grammar, agreement, case endings, verb forms, vowelling, transliteration, English and register. All 86 S() sentences, plus every respond prompt and toEnglish line (each lesson's together part reuses earlier sentences). All 259 VOCAB_AK3A entries: voc, tr and gloss read one by one. A scripted scan of every vowelled string in both files flagged no consonant without a mark, apart from the house spellings في and pausal finals (/tmp/ivv-to12/scripts/vowel.py).

Checked and correct (a sample of the harder points):
- Numbers and counted nouns: رِواياتِها الثَّلاثَ كُلَّها (L1 D2); ثَلاثَ رِواياتٍ وَعِشْرِينَ قِصَّةً as the implied object of كتبت (L1 D8); كَمْ كِتابًا (L1 D7).
- Improper idafa kept indefinite to agree with its noun: كاتِبَةٌ سَهْلَةُ الأُسْلُوبِ عَمِيقَةُ الأَفْكار (L1 D6).
- Elatives: أَحَبُّ الكُتّابِ إِلَيْها, أَصْغَرُ مِنِّي سِنًّا, أَكْثَرُ الكُتّابِ ... إِنْتاجًا, أشهر كاتبة.
- Defective nouns in every case: مُحامٍ (nom. indef.), الماضِي, القاضِي, المَقاهِي (def.), مُحامِيًا (acc.), بِقاضٍ, مَقاهٍ (gen. indef.).
- Diptotes: بِمُحامٍ آخَرَ (L2 D12), فاسَ (L4 D1), مُسْتَقْبَلًا أَفْضَل.
- Sound feminine plural accusative with kasra: الحِكاياتِ after لكنّ, مُسَلْسَلاتٍ, المُسْتَشْفَياتِ, حِكاياتِ جَدّاتِكُم.
- Subjunctive and jussive: أَنْ يُطَبِّقَ ... لا أَنْ يُغَيِّرَه, أن يهاجروا, أن يبقوا (yabqaw), لَمْ أَجِدْ, لم أكن.
- Imperatives with hamzat al-waṣl: اِحْكِي (fem., defective), اُكْتُبُوا, اِسْمَعُوا.
- Vocative أَيُّها المُسْتَمِعُونَ الكِرام and يا أَيُّها المُسْتَمِعُون.
- Agreement with non-human plurals: بعض القوانين ... تتغير, وَصَلَتْنا رَسائِلُ كَثِيرَةٌ, بعض الدول وضعت.
- Passive يُعالَجُونَ, يُقالُ. Connecting vowel يُقْلِقُهُمُ البَطالَةُ.
- Gender of address is right on every line (تَعْرِفِينَها يا رَنا, رَأْيُكِ, لَكَ, قُلْتَ إِنَّكَ, جِيلِك).
- Assimilated article spelled with shadda: اللَّيْلَةَ.

All 60 transliterations match their vowelled lines, except the helping vowel in L4 D3 (MINOR 11). All English lines are accurate, except "comic books" (MINOR 5). VOCAB: every voc matches its key with harakat stripped (by script). Glosses are accurate. The only form issues are those in MINOR 8.

Language errors: CRITICAL 0, MAJOR 0. MINOR items: oath line, full moon, يوقف, طالبة, comic books, في سنوات, transliteration. Each fix above keeps the lessons within their structure limits.

GRAMMAR MAP (item 4; MER-02-intel section 04 v2, confirmed against S5 by IV&V on 2026-12-06)

| Lesson | Point | Dialogue line | Exercise line |
|---|---|---|---|
| L1 | uses of qad and laqad | D2 :62 لَقَدْ قَرَأْتُ; D3 :68 قَدْ فازَتْ; D11 :106 قَدْ تَكُونُ | `wonPrize` :26 copy; `readTwice` :27 copy; `episodeLong` :39 dictate |
| L1 | unreal (improper) idafa | D6 :81 سَهْلَةُ الأُسْلُوبِ عَمِيقَةُ الأَفْكار | `easyStyle` :30 recall; `deepIdeas` :31 copy |
| L1 | superlative af'al | D4 :74 مِنْ أَشْهَرِ الرِّواياتِ; D2 أَجْمَلُها; D9 أَحَبُّ الكُتّابِ | `bestKnownWriter` :28 copy; `mahfouzKnown` :35 drag and dictate |
| L1 | distinction (tamyiz) | D6 :81 إِنْتاجًا; D7 :85 كَمْ كِتابًا; D8 :88 سِنًّا | `mostProductive` :29 drag; `youngerThanMe` :33 recall |
| L2 | case | D2 :235 عَدَدُ القاضِياتِ قَلِيلًا; D5 :253 أَنَّ بَعْضَ القَوانِينِ; D11 :284 الرَّأْيَيْن / المُسْتَمِعُونَ | `pastFewJudges` :197 copy; `askedListeners` :200 copy; `hearBothViews` :201 dictate |
| L2 | defective noun | D1 :229 مُحامٍ; D7 :260 دَوْرَ القاضِي; D12 :290 بِمُحامٍ آخَرَ وَبِقاضٍ | `fatherLawyer` :193 trace; `becomeLawyer` :194 recall; `calledRetiredJudge` :217 dictate |
| L3 | waaw | D3 :416 وَنَحْنُ في الفِراش; D7 :435 وَالقَمَرُ (و of circumstance); D8 :441 وَاللّهِ (oath; MINOR 1) | `whileInBed` :380 copy; `wentOutFullMoon` :381 drag |
| L3 | imperative | D4 :422 اِحْكِي; D12 :465 اُكْتُبُوا | `tellUsTale` :385 recall; `listenThisTale` :387 recall |
| L3 | (ya) ayyuha / ayyuha | D1 :404 أَيُّها المُسْتَمِعُونَ; D12 :465 يا أَيُّها | `listenersWrite` :386 drag and copy |
| L3 | kaana and its sisters, narration | D3 :416 كانَتْ ... تَحْكِي; D7 ظَلَّتْ; D9 :447 فَصارَتْ; D10 :453 ما زالَ; D11 :459 أَصْبَحَتْ | `grandmaTold` :379; `girlBecameHero` :382; `storytellerStill` :383; `talesBecameFilms` :388; `keptWalking` :390 |
| L4 | hollow verb | D1 :580 قُلْتَ ... زُرْتَ; D4 :598 يُقالُ; D9 :628 يَسْتَفِيدُونَ; D10 :634 تَقُومُ; D11 :640 صارَ ... يَزُورُهُ; D12 :646 أُرِيدُ / لَمْ أَكُنْ | `visitedOldest` :555; `didntKnow` :564; `touristsVisit` :563; `stillRole` :565; `saidMuseumOld` :569; match :717 |
| L4 | two items with blank names on S5 | no claim built (intel 06 rec. 4) | none |
| L5 | verb forms | I يَبْحَثُونَ :764; II يُفَكِّرُ :774; III يُهاجِر :777; IV يُقْلِقُهُمُ :758; V يَتَطَوَّعُ, VI التَّواصُلِ, X يَسْتَخْدِمُونَ :784; VII يَنْشَغِلُونَ :796; VIII يَنْتَظِرُونَ :803 | form match :848-857; `keepInTouch` :732 dictate; `volunteer` :731 copy |
| L5 | imperfect verbs (moods) | indicative D3 :764; subjunctive D6 :777 and D12 :803; jussive D4 :770 | `someEmigrate` :728; `othersStay` :729; `notFoundYet` :726; `wontLeave` :727; `manyLookForWork` :725; match :884 |

Every point is visible. Where a point turns on case, the vowelling shows it in the dialogue, and the written items were picked so that the spelling shows it (قليلا, محاميا, المستمعين, الرأيين, أفلاما, موجودا, يهاجروا).

FACT CHECK (item 4; IV&V's own sources, fetched 2026-12-06)

- Naguib Mahfouz, first Arab writer to win the Nobel Prize in Literature, 1988 (L1 D10, `wonNobel`): TRUE. nobelprize.org/prizes/literature/1988/summary/ names Mahfouz as the 1988 laureate. arabnews.com/node/1661451 calls him "the first writer with Arabic as his native tongue to win the Nobel Prize in Literature" (Oct. 13, 1988). en.wikipedia.org/wiki/1988_Nobel_Prize_in_Literature says "the first and only Arabic–Egyptian recipient" and cites a 1988 NYT headline, "Nobel Prize in Literature Awarded To an Arabic Writer for First Time".
- Al-Qarawiyyin in Fez, founded by Fatima al-Fihri in the ninth century, with her inheritance, one of the oldest universities (L4 D2-D4): TRUE as the standard account. en.wikipedia.org/wiki/University_of_al-Qarawiyyin: "founded as a mosque by Fatima al-Fihri in 857–859"; "Fatima vowed to spend her entire inheritance"; Guinness "oldest existing, and continually operating educational institution in the world"; UNESCO "oldest university in the world". The same page records the doubts: the narrative "has been questioned by some modern historians", an inscription names Dawud ibn Idris and dates the foundation to 877, and the university reorganization was in 1963. The dialogue's hedges (من أقدم, يقال) fit. Two exercises drop them (MINOR 7).
- Waqf funding schools, hospitals with free treatment, libraries and public fountains (L4 D5-D9): TRUE. en.wikipedia.org/wiki/Waqf lists madrasas, schools, libraries and drinking fountains as waqf beneficiaries, and says waqf trusts "funded the hospitals ... including the wages of doctors". en.wikipedia.org/wiki/Bimaristan: "The waqf documents instructed that nobody should be turned away"; of the al-Mansuri hospital in Cairo, "treatment was free".
- Cairo has many old sabils, and some institutions are now museums (`cairoFountains`, L4 D11): TRUE. cairoscene.com (Journeying through Cairo's Sabils) says Napoleon's surveyors counted "more than three hundred" in 1798; the Sabil of Muhammad Ali on al-Muizz Street "has been converted into the Egyptian Textile Museum"; and "Many have been converted into museums". aljazeera.net (2019, قصة السبيل في مصر) uses the plural الأسبلة for al-Muizz Street and describes the sabil as وقف خيري.
- Some states have parliamentary quota systems (L2 D9): TRUE. aceproject.org, Women Quotas in Iraq: at least one quarter of seats, under the 2004 interim constitution and CPA Order 96. idea.int, The Arab Quota Report: case studies under "Implementing Legislated Quotas for Women" (Djibouti, Sudan, Jordan, Morocco).
- The number of women judges varies by country (L2 D3, D9): TRUE. lebanon.un.org/en/107055-women-judiciary-arab-states: "strong disparities between and within Arab countries".
- In some universities women students outnumber men (`moreWomenStudents`): TRUE. al-fanarmedia.org (2015, Gulf gender gap): at Qatar University "women have always outnumbered men ... by roughly 70 percent"; at UAE Higher Colleges of Technology women are 65 to 70 percent.

NEUTRALITY (item 4)

- L2, women in work and law. The facts are stated without evaluation: D3 "في بَعْضِ الدُّوَلِ قاضِياتٌ كَثِيرات، وَفي دُوَلٍ أُخْرى عَدَدُهُنَّ قَلِيل"; D9 "النِّسْبَةُ تَخْتَلِفُ مِنْ بَلَدٍ إِلى بَلَد". The positions are attributed and paired: D5 the lawyer, "بَعْضَ القَوانِينِ يَجِبُ أَنْ تَتَغَيَّر، وَآخَرُونَ يَرَوْنَها مُناسِبَة"; D7 the judge, "دَوْرَ القاضِي أَنْ يُطَبِّقَ القانُون، لا أَنْ يُغَيِّرَه"; D10 "يَرى بَعْضُ النّاسِ أَنَّ الحِصَصَ عادِلَة، وَيَراها آخَرُونَ غَيْرَ عادِلَة". The hosts take no side: D11 "سَنَسْمَعُ الرَّأْيَيْن، وَالمُسْتَمِعُونَ يُقَرِّرُونَ بِأَنْفُسِهِم". Both quota views are taught as exercises (`someSeeFair`, `othersSeeUnfair`). `someLawsChange` appears only under "Answer with the lawyer's view". One polish item: D8 (MINOR 10).
- L5, emigration. D6 "بَعْضُهُمْ يُرِيدُ أَنْ يُهاجِر، وَبَعْضُهُمْ يُفَضِّلُ أَنْ يَبْقى قُرْبَ أَهْلِه", and both halves are taught (`someEmigrate`, `othersStay`). `wontLeave` (لن أترك بلدي) is a first-person example of لن, balanced by `someEmigrate`.
- L4, the waqf and religion-linked institutions: described as civic history, with no religious claim.
- L1 (literature) and L3 (folklore): no sensitive positions. The L3 tale (a clever girl outwits an ogre) is a generic folk motif told in original wording.

CHECKS RUN

All worktree commands were run as `cd /home/claude/wt/TO-12 && ...`.
- `npx tsc --noEmit -p .`: exit 0. `npx eslint src --max-warnings 0`: exit 0. `npx prettier --check src`: "All matched files use Prettier code style!", exit 0.
- `npx vitest run`: Test Files 1 failed, 10 passed (11); Tests 1 failed, 81 passed (82). The single failure is the expected module-numbering test (see AC 4).
- Build reproduction: `npx vite build --outDir /tmp/ivv-to12/dist --emptyOutDir` (output kept out of the worktree), 549.88 kB. sha256 2f68deb456f654c2dca514ceef9d98499a25c48bd7d81461c6bc6e06ef4f33e3. This is identical to the committed dist/index.html and to `git show HEAD:dist/index.html` (`cmp` reports identical).
- Scorer spec, official: in a `git archive HEAD` copy at /tmp/ivv-to12/repo with node_modules linked, `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Part Three"`. Result: 1 failed (3.2m), "Test timeout of 180000ms exceeded" in page.evaluate, no score assertion reached. Load average 16 to 20 on 2 cores, with other IV&V browser suites running.
- Scorer spec, R-22 copy: tests/e2e/ivv-course-writing.spec.ts in the same copy. `diff` against the original shows one changed line, 108 (`test.setTimeout(180_000)` to `test.setTimeout(3_600_000)`). It was run with `--timeout=3600000`, which the in-test setTimeout overrides anyway. Result: 1 passed (4.6m), load 11 to 14. The case count, computed with the spec's own itemsOf logic, is 330 write cases.
- Integration: /tmp/ivv-to12/int = HEAD plus TO-10's alkitaab2a.ts and vocab-ak2a.ts and TO-11's alkitaab2b.ts and vocab-ak2b.ts, with MODULES `[..., MODULE_AK1, MODULE_AK2, MODULE_AK3]`. tsc exit 0; vitest 11 files and 82 tests passed.
- Render check: /tmp/ivv-to12/scripts/shot.mjs against the committed dist, Chrome. The "Al-Kitaab Part Three" heading is visible. Lessons 1, 2 and 5 open as "Module 5, lesson N of 5", with 26, 26 and 22 New words cards, 12 dialogue lines and four parts. Page and console errors: none. Screenshots are in verification/img/TO-12/ (TO-12-course.png, TO-12-writers-and-their-books.png, TO-12-women-work-and-the-law.png, TO-12-a-new-generation.png).
- Wiring: vocab.ts adds one import and `...VOCAB_AK3A` as the last entry. index.ts adds the MODULE_AK3 import and puts MODULE_AK3 after MODULE_AK1. The order "after MODULE_AK2" in the TO is not possible on this branch; the report states the merged form. VOCAB_AK3A overrides no key of vocab.ts at 4a5b407 (compared against the base file imported from `git archive 4a5b407`). Every one of its 259 entries is referenced in alkitaab3a.ts.
- New-word overlap: no `words` key of ak3-l1..l5 is a `words` key in any other lesson file in this branch or in any other worktree (/home/claude/wt/*/src/course).
- Placeholder sweep (TODO, TBD, XXX, lorem, "[insert"): 0 in both files. Scope: the src diff touches only the four deliverable source files, plus dist.
- Commits: both use the `content:` prefix and end with the required Co-Authored-By and Claude-Session lines.
- Report figures recomputed and confirmed: 259 entries; the per-lesson table; the 12-word longest line; 6 to 10 distinct writing sentences; 330 scorer cases; dist hash. Not confirmed: the clash count and gloss-difference list (MINOR 9).
- M1: the report lists no URL. The P7 statement is verbatim. P8 is addressed. No forbidden source class. Clean.
- M2: see AC 2. Exact method, recursive walk over `parts`, 0 misses.
- M3: 1,942 string literals and comments in alkitaab3a.ts and vocab-ak3a.ts. Latin fold and whole-word search against all 21 variants; Arabic whole-token search with an optional proclitic, a trailing ا and للنوري, for مها، خالد، نسرين، طارق، غسان، أبو العلا، النوري، إبراهيم، منى. Hits: 0. Self-test: ومها hit, رحمها no hit, خالدًا hit, مِنِّي no hit. Speakers are Nabil and Rana in all five lessons (one cast, R-21). Tier B is not triggered.
- M4: the sample is the 10 longest dialogue lines plus 5 random writing sentences of 5 or more words (seeded LCG, seed 20261206, from a pool of 37; /tmp/ivv-to12/scripts/m4.ts). Each was searched unvowelled and in quotes with WebSearch. Where a line holds two sentences or an opening interjection, the main sentence or each sentence was quoted.
  1. L3 D5 "كان يا ما كان كانت في قرية بنت ذكية لا تخاف شيئا": al-jazirah.com, sayidaty.net, Wikipedia "The Wise Little Girl", arabcodeweek.alecso.org, huggingface african_tales, dawn.com. No exact line; no tie.
  2. L5 D10 "ما زالوا يحبون الرياضة لكنهم ينشغلون بالدراسة والعمل أكثر من جيلك": inspiresport.com, thescore.com, latinamericanpost.com, pwc.com, cityam.com. No tie.
  3. L4 D2 "زرت جامعة القرويين وهي من أقدم الجامعات في العالم": islamonline.net, aljazeera.net, marefa.org, ajnet.me, al3omk.com, for9a.com. Topical pages on al-Qarawiyyin; no exact line; no tie.
  4. L2 D9 "النسبة تختلف من بلد إلى بلد وبعض الدول وضعت نظام الحصص": arxiv, fao.org, worldbank.org, un.org, unfccc.int. No tie.
  5. L4 D1 "قلت إنك زرت فاس الأسبوع الماضي": alwatan.com.sa, hespress.com, wikivoyage, Wikipedia "Fes". No tie.
  6. L5 D4 "تخرجت قبل سنتين ولم أجد عملا حتى الآن": arabicpost.net, aljazeera.net blogs, linkedin.com, change.org. No tie.
  7. L4 D12 "أريد أن نقدم حلقة عن الوقف" + "لم أكن أعرف كل هذا": thetvdb.com, archive.org, cia.gov, mtafsir.net, moj.gov.sa. No tie.
  8. L2 D1 "موضوع حلقتنا اليوم المرأة والعمل" + "ضيفنا محام معروف": aljazeera.net (للنساء فقط), anghami.com, forums.alkafeel.net, alriyadh.com, akhbarelyom.com. No tie.
  9. L1 D6 "هي كاتبة سهلة الأسلوب عميقة الأفكار وأكثر الكتاب الشباب إنتاجا": omandaily.om, inkl.com, goodreads.com, vassar.edu. No tie.
  10. L4 D3 "أسستها امرأة اسمها فاطمة الفهرية في القرن التاسع الميلادي": Wikipedia "Fatima al-Fihri", ajnet.me, aljazeera.net, arabicpost.net, eremnews.com. Topical; no exact line; no tie.
  11. "زرت أقدم جامعة في العالم": for9a.com, arabicpost.net, ajnet.me, studyshoot.com, atlasobscura.com. No tie.
  12. "يرى بعض الناس أن الحصص عادلة": psychologicalscience.org, econ.st, justice-everywhere.org, egade.tec.mx. No tie.
  13. "يقول النقاد إن أسلوبها جميل": writing.codidact.com, bookriot.com, Wikipedia "Writing style", coursera.org. No tie.
  14. "بعض الشباب يريدون أن يهاجروا": news.gallup.com, sayidaty.net, themedialine.org, thepienews.com, un.org. No tie.
  15. "كثير من الشباب يبحثون عن عمل": al-fanarmedia.org, blogs.worldbank.org, islamonline.net, social.desa.un.org, voanews.com, pbs.org. No tie.
  Tied hits: 0.
- M5: 30 entries reviewed for the record: رواية, روائية, الكتاب|writers, لقد, قد, أشهر, إنتاجا, سنا, ملخص, حتى الآن, النقاد, عشرين, المرأة, قاضية, محام, المحامي, الحصص, يراها, غير, الرأيين, حكاية, الحكواتي, أيها, احكي, ونحن, الوقف, أسبلة, يعالجون, وسائل التواصل, ينشغلون. All 259 were read. Glosses are short and lowercase, except proper nouns and the vocative "O". No dictionary notation: no part-of-speech abbreviations and no slashes. The qualifiers "(as an object)", "(as a predicate)" and "(after a comparison)" extend the "(after ...)" and "(feminine)" pattern that vocab.ts already uses, and "(as an object)" is already in TO-11. So no question goes back to the seat. The two polish points ('a prize (after won)', and the accusative citation voc of وسائل التواصل) are in MINOR 8.
- Source audit (protocol step 4): IV&V fetched S5, the publisher Part Three page (Table of Contents tab), and read only the lesson 1 to 5 grammar headings. They match the intel map, including the blank names in lesson 4. The fact sources listed under FACT CHECK were opened and quoted. One supporting fetch was not retrievable (worldhistory.org, client error); claims rest on the fetched pages only.

LIMITS

- AC 5 is judged under R-22. The unmodified spec timed out at its 180 s limit at load 16 to 20. The raised-timeout copy passed in 4.6 min at load 11 to 14. A quiet-machine or CI run was not possible here. Risk for the PM, not graded against TO-12: this half alone took 4.6 min under load, so the merged Part Three test (about 660 cases once TO-13 lands) may exceed 180 s in CI. The seat's suggestion (one test per lesson, or a timeout scaled to item count) belongs to engineering.
- M4: the search tool did not appear to enforce exact-phrase matching. Results were topical, and none showed a sampled line. AR-7 applies: IV&V cannot compare against the books, so a copied line with no web footprint could slip through. Deck sites behind logins cannot be searched.
- The al-Qarawiyyin founding narrative is contested in the scholarship. IV&V judged it acceptable as the standard account, with hedges (MINOR 7). It did not research the historiography further.
- Sentence audio is per word in citation form (house design, disclosed by the seat). In the case lesson (L2), case endings are heard only in the dialogue, the toEnglish prompts and the respond heard lines. This is an engine and design matter, not graded.
- The bidi reordering (MINOR 12) was seen in the L2 and L5 screenshots. L3 and L4 have the same string pattern and were not screenshotted.
- The clash scan used other seats' worktrees as of 2026-12-06 20:10 local time, and they may change.
- `npm run check` and the full e2e suite were not run; TO-12 names vitest and the Part Three spec.
- CHANGELOG.md has no entry. It is not a TO-12 deliverable, and it is open for the PM under Charter AC-12. The hard-coded row count in tests/e2e/course.spec.ts (report NOT DONE) was not run here.
- Housekeeping: the shared /home/claude/qalam/.git/info/exclude gained a `node_modules` line at 19:59:30, during this review. IV&V did not edit it. Its effect is that the worktree's node_modules symlink no longer shows as untracked.
