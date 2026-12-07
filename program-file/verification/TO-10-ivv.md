VERDICT: FAIL | TO-10 | round 1 | confidence: high

Deliverable: worktree /home/claude/wt/TO-10, branch wt/TO-10 (commits 49bc011 content, cc65760 dist), merge base 9bf5ef8 with feat/full-course (feat/full-course is now 4a5b407, which changes no file under src/ or tests/). Seat report: reports/TO-10-report.md. IV&V did not modify the worktree; `git status` after all checks shows only the pre-existing untracked node_modules symlink.

Summary: the build, tests, scorer spec, structure, M2 tie and IP checks all pass. Two grammar points from the intel map are not used in their lessons (lesson 3 "من الـ ... + verbal noun", lesson 4 "أب and أخ in idafa"), so AC 3 is NOT MET. The Arabic is clean of CRITICAL and MAJOR language errors; eight MINOR items are listed.

| AC | Result  | Evidence |
|----|---------|----------|
| 1  | MET     | IV&V script /tmp/ivv-to10/check.ts: lessons ak2-l1..l5, numbers 1..5, module order ab, m1, ak1, ak2. Words 27/24/27/26/26, 0 keys missing from VOCAB. Dialogue 11/11/12/12/11 lines, speakers Ziyad (m) and Salma (f) in every lesson. Parts written/drag/listen/together 7/7/7/9, 7/7/7/7, 7/7/7/8, 7/7/7/7, 7/7/7/8. Longest dialogue line 12 words. Each lesson has 5 to 7 distinct writing sentences of 5 to 8 words. |
| 2  | MET     | M2 rerun by IV&V with the exact method normalization (strip U+064B..U+065F, U+0670, U+0640; map إ أ آ ٱ to ا; text = dialogue voc + every Arabic string in parts): 0 misses in all five lessons. Seat script deviates from the method but reaches the same result (MINOR 6). |
| 3  | NOT MET | Lessons 1, 2 and 5 use every map point. Lesson 3 never uses "من الـ ... + verbal noun" (MAJOR 1). Lesson 4 never uses "أب and أخ in idafa", and the report cites no line for it (MAJOR 2). |
| 4  | MET     | `npx vitest run`: 11 files, 82 tests passed. |
| 5  | MET     | `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Part Two"`: 1 passed (2.6m), "everything in Al-Kitaab Part Two passes when written correctly". |
| 6  | MET     | Report SOURCES: "No web URLs were consulted", plus the exact P7 statement "No book text, book word list, or third-party copy of either was open while writing." M1 clean. |
| 7  | MET     | U+2014 and U+2013 count 0 in src/course/alkitaab2a.ts, src/course/vocab-ak2a.ts and the src diff. The one U+2014 in the report (line 77) is the quoted grep pattern, not prose. |

IP result per module (MER-02-security 05): Al-Kitaab Part Two lessons 1 to 5: PASS. M1 clean; M2 0 misses; M3 0 FAIL (1 Latin hit, a false positive, reviewed below); M4 0 tied hits in 15 queries; M5 30 of 30 entries in house style.

FINDINGS

- [MAJOR] Lesson 3 does not use the map's grammar point "min al- + verbal noun". The publisher TOC (S3, fetched by IV&V) prints it as "من الــ ... + المصدر". Every من الـ line in the lesson uses أن + verb instead of a verbal noun: D7 (src/course/alkitaab2a.ts:412) مِنَ الصَّعْبِ أَنْ أَدْفَعَ أَرْبَعِين, `hardToPay` (:354) and `possibleTomorrow` (:352). No line has من الـ + adjective + masdar. The report's AC 3 citation drops the "+ verbal noun" part.
  Fix: (a) change D7 to voc 'مِنَ الصَّعْبِ دَفْعُ أَرْبَعِينَ دُولارًا. سَأَتَكَلَّمُ مَعَه.', tr 'mina ṣ-ṣaʿbi dafʿu arbaʿīna dūlāran. sa-atakallamu maʿah.', en "Paying forty dollars is hard for me. I'll talk to him." (b) Change `possibleTomorrow` to S('Going to the market tomorrow is possible.', 'من الممكن', 'الذهاب', 'إلى', 'السوق', 'غدا'). Add VOCAB_AK2A key الذهاب: { voc: 'الذَّهاب', tr: 'adh-dhahāb', en: 'going' }; the key exists in no vocab file. Keep `hardToPay` as the أن + verb contrast; it keeps أدفع in the lesson text for M2. Then rerun M2, vitest and the Part Two scorer spec, and cite D7 in the report.

- [MAJOR] Lesson 4 does not use the map's grammar point "abb and akh in idafa". The TOC prints it as "أب" و "أخ" في الإضافة. The only forms in the lesson are أَخِي (D1 :549, `brotherMarryJune` :524), whose ي suffix hides the case. No أبو/أخو, أبا/أخا, or أبي/أخي before a noun or a non-ي suffix appears, and the report cites no example line for this point.
  Fix: put the three case forms in the L4 dialogue, keeping every line at 12 words or fewer and every current `words` key in the lesson text:
  - D3 (:556), accusative: 'يَوْمَ السَّبْتِ، العِشْرِينَ مِنْ يُونْيُو. وَأَنا أَدْعُوكَ وَأَخاكَ بِاسْمِ العائِلَة.' / tr 'yawma s-sabti, al-ʿishrīna min yūnyū. wa-anā adʿūka wa-akhāka bi-smi l-ʿāʾila.' / en "Saturday, the twentieth of June. And I'm inviting you and your brother on behalf of the family."
  - D9 (:582), nominative: 'في قاعَةٍ كَبِيرَةٍ قُرْبَ البَحْر. دَعَوْنا كُلَّ الأَقارِب، وَأَبُو العَرُوسِ دَعا أَصْدِقاءَه.' / tr 'fī qāʿatin kabīratin qurba l-baḥr. daʿawnā kulla l-aqārib, wa-abū l-ʿarūsi daʿā aṣdiqāʾah.' / en "In a big hall near the sea. We invited all the relatives, and the bride's father invited his friends."
  - D12 (:600), genitive: 'وَأَنْتِ بِخَيْر! أَتَمَنّى لِأَخِيكِ وَعَرُوسِهِ حَياةً سَعِيدَة.' / tr 'wa-anti bi-khayr! atamannā li-akhīki wa-ʿarūsihi ḥayātan saʿīda.' / en "Same to you! I wish your brother and his bride a happy life."
  Then cite the three lines in the report under L4.

- [MINOR] Arabic, grammar style: هل ... أم. Classical usage pairs the أم of choice with the hamza; after هل it is read as a break ("or rather"). The lines are L2 D5 (:240) وَهَلْ تَشْعُرِينَ أَنَّكِ عَرَبِيَّةٌ أَمْ أَمْرِيكِيَّة؟ and the heard line of the L2 together `respond` (:338) هَلْ أَنْتِ عَرَبِيَّةٌ أَمْ أَمْرِيكِيَّة؟.
  Fix: D5 voc 'أَتَشْعُرِينَ أَنَّكِ عَرَبِيَّةٌ أَمْ أَمْرِيكِيَّة؟', tr 'a-tashʿurīna annaki ʿarabiyyatun am amrīkiyya?', en unchanged. Heard line 'أَأَنْتِ عَرَبِيَّةٌ أَمْ أَمْرِيكِيَّة؟'. The writing item `arabOrAmerican` (:192) may stay: هل ... أم is accepted in modern MSA, and a hamza form would need a new key.

- [MINOR] Arabic, naturalness: L5 D10 (:751) الصَّدِيقانِ الحَقِيقِيّانِ يَفْهَمانِ بَعْضَهُما is a calque of "understand each other". Read strictly, بعضهما as object means "understand part of the two of them".
  Fix: voc 'رائِع! الصَّدِيقانِ الحَقِيقِيّانِ يَتَفاهَمان.', tr 'rāʾiʿ! aṣ-ṣadīqāni l-ḥaqīqiyyāni yatafāhamān.', en "Wonderful! True friends understand each other." The dual is kept, and the line ties to تفاهم in the title. يفهمان stays in the lesson text through `twoUnderstand` (:694), so M2 still holds.

- [MINOR] Arabic, naturalness: `identityHard` (:197) الهوية سؤال صعب reads "identity is a hard question". Identity is a topic, not a question.
  Fix: S('The question of identity is hard.', 'سؤال', 'الهوية', 'صعب'). All three keys exist, and M2 is unchanged.

- [MINOR] Exercise consistency: the L3 colors match (:483-492) mixes definite masculine (الأحمر, الأزرق), indefinite masculine (أخضر, أسود) and one feminine form (بيضاء = "white").
  Fix: replace ['بيضاء', 'white'] with ['أبيض', 'white'], using the base key أَبْيَض. بيضاء stays in D12 and `sellerBroughtRug`, so M2 holds.

- [MINOR] Exercise consistency: `inviteYouWedding` (:525) says the wedding is in May ("I invite you to the wedding in May."), while the dialogue and `weddingInJune` put it in June.
  Fix: S('I invite you to the wedding in June. (to a man)', 'أدعوك', 'إلى', 'العرس', 'في', 'شهر', 'يونيو'). مايو stays in D7 and `sendInvitationMay`.

- [MINOR] Evidence: the seat's M2 script (reports/TO-10-m2-check.ts:12-13) strips only U+064B..U+0652 plus U+0670 and U+0640. The method requires U+064B..U+065F. The script also does not map ٱ, and it leaves match pairs and tiles out of the lesson text. The result does not change: the IV&V rerun with the exact method found 0 misses.
  Fix: use `.replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا')`, and count every Arabic string in `parts`, as the method defines the lesson text.

- [MINOR] Report accuracy: report line 26 says "every 'together' part reuses sentences from earlier lessons". The ak2-l1 together part (:169-183) holds only lesson 1 material, while the app labels the part "A mixed round with earlier lessons".
  Fix: add one Part One sentence to the ak2-l1 together part, or reword the report line to "lessons 2 to 5".

- [MINOR] Merge, Charter AC-3 ("no key is defined twice across vocab files"): the seat disclosed 8 keys duplicated with TO-08 vocab-ak1b.ts and 13 with TO-11 vocab-ak2b.ts. IV&V confirmed the list. All of them have the same voc except بعد (here بَعْدَ at vocab-ak2a.ts:35, TO-08 بَعْد). The glosses for طويلة differ: "tall, long (feminine)" here, "long (feminine)" in TO-11. Lesson 5 uses طويلة for "tall" in a match (:801).
  Fix (at merge): the second file to land deletes its copies. Keep بَعْدَ, which matches base مَعَ. Keep the طويلة gloss "tall, long (feminine)". The أصبحت|I rename already avoids TO-11's أَصْبَحَتْ.

Count: CRITICAL 0, MAJOR 2, MINOR 8.

ARABIC REVIEW (item 3)

Scope: all 57 dialogue lines (L1 D1-D11, L2 D1-D11, L3 D1-D12, L4 D1-D12, L5 D1-D11), and every exercise item in the five lessons (144 items, about 110 distinct Arabic sentences, of which 49 are distinct writing sentences). Each was checked for grammar (agreement, case, verb form), full vowelling, transliteration against the vowelled text, English accuracy, and naturalness. All 149 VOCAB_AK2A entries were checked: with harakat stripped, every voc equals its written key (script), and every gloss was read.

Checked and correct (sample of the harder points):
- Diptotes: بُوسْطُنَ (L1 D3), شالٌ أَحْمَرُ (L3 D6), سَجّادَةً بَيْضاءَ (L3 D12).
- Numbers: عَشْرَ سَنَوات after كان (L2 D4), أَرْبَعُونَ دُولارًا after لكنّ (L3 D6), أَرْبَعِين and ثَلاثِينَ دُولارًا as objects (L3 D7, D11), عمري عشرون سنة.
- Geminate verbs: اسْتَقْرَرْنا, ظَنَنْتُ, لَمْ يَرُدّ.
- Feminine second person: تُساعِدِينَنِي, تُرِيدِينَ أَنْ تَشْتَرِي.
- Subjunctive in coordination: نَضَعَ ... وَنُرْسِلَها.
- لِيَ before the article (L3 D11).
- Dual agreement for a mixed pair: هُوَ وَأُخْتُهُ قادِمانِ.
- Sentence as adjective: بِنْتٍ طَوِيلَةٍ شَعْرُها أَسْوَد.
- Five nouns in L2: أَبُوك (L2 D8).
- Fronted predicate for places: فِيها غُرْفَةُ نَوْمٍ ..., وَفي الحَيِّ مَخْبَزٌ.
- Gender of address is right on every line of both speakers.
- Pausal forms at commas follow Part One house style (alkitaab1.ts:176).
All 57 transliterations match their vowelled lines, and all English lines are accurate. VOCAB: no spelling mismatch, no wrong gloss.

Language errors found: CRITICAL 0, MAJOR 0, MINOR 3 (هل ... أم, بعضهما, identityHard). Two more MINOR items are exercise consistency (colors match, May/June). Charter AC-8 spot check (30 or more sentences, no CRITICAL): met.

THEME AND SENSITIVITY (item 4)

- L1 Finding a home: renting, rooms, neighborhood, landlord, settling after marriage. Map points: place nouns مطبخ مكتبة مخبز مطعم; definite idafa صاحب البيت, مكتبة الجامعة; indefinite idafa غرفة نوم; nominal sentences with a fronted predicate (D4, D8); verb patterns III, VIII, X; تمنّى (D3, D10). All present.
- L2 From here and from there: Arab-American identity, origin, a father's curfew (youth freedom). Map points: relatives الذين/الذي (D9, D10); negation لا لم لن ليس ما زال; مثل, كـ, كما (D2, D7, D8); "to remain" ما زلت and لن أبقى. All present. Neutral: being Arab and American is presented as normal, and the father's rule is described without judgment.
- L3 A day at the market: gift shopping, colors, prices, bargaining, an old market in Beirut. Forms II, IV, V, colors, كان and أصبح, "to arrive", "to buy" are present. من الـ + verbal noun is missing (MAJOR 1).
- L4 An invitation to a wedding: invitation, months, preparations, holiday greeting. Case endings, genitive, pronoun suffixes including ـهِ after kasra (وَعَرُوسِهِ), "to invite" and "to put" are present. أب/أخ in idafa is missing (MAJOR 2). Neutral: العيد is named, a standard greeting is used, and no religious claim is made.
- L5 A misunderstanding: messages versus talking, opinions, describing a person (tall, black hair). Active participles, dual, and nominative are present. The girlfriend misunderstanding is light and neutral.

CHECKS RUN

All commands were run as `cd /home/claude/wt/TO-10 && ...`.
- `npx vitest run`: Test Files 11 passed, Tests 82 passed.
- `npx tsc --noEmit -p .`: exit 0. `npx eslint src --max-warnings 0`: exit 0. `npx prettier --check src`: "All matched files use Prettier code style!", exit 0.
- `npm run build`: exit 0, dist/index.html 539.76 kB. sha256 before and after: c682fa31...c9f9a, identical, so the committed dist is current and reproducible.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Part Two"`: 1 passed (2.7m), exit 0.
- Render check with a Playwright script (/tmp/ivv-to10/shot.mjs) against the committed dist: the "Al-Kitaab Part Two" heading is visible, lessons 1 and 5 open with dialogue, new words and four parts ("Module 4, lesson 1 of 5"), and there are 0 page or console errors. Screenshots are in verification/img/TO-10/ (TO-10-course.png, TO-10-finding-a-home.png, TO-10-a-misunderstanding.png).
- Wiring diff: vocab.ts has one import plus `...VOCAB_AK2A` at the end of VOCAB; index.ts adds MODULE_AK2 after MODULE_AK1. VOCAB_AK2A overrides no base key (compared against vocab.ts at 9bf5ef8), and it has no unused key.
- Placeholder sweep of the src diff (TODO, TBD, XXX, lorem, "[insert"): none. Scope: the diff touches only the five deliverable files. CHANGELOG is not touched (see LIMITS).
- Commit messages: Conventional prefixes and the required trailers are present.
- M1: report SOURCES lists no URL. The P7 statement is present verbatim. No forbidden source class. Clean.
- M2: IV&V script, exact method. 0 misses for ak2-l1..l5. Dialogue-only misses, for information: L1 أجد, L2 الهوية, L3 أفضل and من الممكن. All four appear in the lessons' own exercise sentences, which P2 allows.
- M3: 2,427 fields (speaker, voc, tr, en, title, titleAr, goal, every parts string, every VOCAB_AK2A key/voc/tr/en). Latin fold plus whole word against all 21 variants; Arabic whole token with optional proclitic, trailing ا, and للنوري. One hit: `tariq` in vocab[الطريق].tr "aṭ-ṭarīq", which is the common noun "the road", not a name, and passes P4 review. Arabic hits: 0. منى/Mona: 0; Ibrahim: 0; Tier B not triggered. Pattern self-test: ومها hit, رحمها no hit, خالدًا hit, مني no hit. Cast: Ziyad and Salma (recurring), Karim (Qalam cast) and Hadi (one-offs). None is in the P4 table.
- M4: sample = the 10 longest dialogue lines plus 5 random sentences of 5 or more words (seeded LCG, seed 20261206, from a pool of 29). Each was searched unvowelled, in quotes, with WebSearch. Results:
  1. "وأنا ولدت في بيروت، وجئت إلى أمريكا عندما كان عمري عشر سنوات": thecannononline.com, wearenotnumbers.org, catholicnewsagency.com, thenationalnews.com, guernicamag.com (immigration stories). No exact line; no Al-Kitaab tie.
  2. "لكن أبي كان لا يسمح لي أن أخرج ليلا كأصدقائي": aboutislam.net, dawn.com, childline.org.uk, vice.com (parenting pages). No exact line; no tie.
  3. "نريد أن نضع بطاقات الدعوة في الظروف، ونرسلها في شهر مايو": canva.com, balagh.com, Wikipedia "Wedding invitation", vistaprint.com. No exact line; no tie.
  4. "أرسلت رسالتين إلى صديقي هادي، ولم يرد": alukah.net, goodreads.com, arabicpost.net, forums.alkafeel.net. No exact line; no tie.
  5. "سألني زميلي في الجامعة من أين أنا، ولم أعرف ماذا أقول": dukechronicle.com, pittnews.com, thehoya.com, psychologytoday.com. No exact line; no tie.
  6. "شاهدت شقة في حي هادئ. فيها غرفة نوم واسعة ومطبخ كبير": ar.airbnb.com, sa.aqar.fm, opensooq.com, bayut (listings). No exact line; no tie.
  7. "انتقلت قبل أسبوع، وأريد أن أستأجر شقة قريبة من الجامعة": rentcafe.com, lboro.ac.uk, bayut.eg, aqarmap.com.eg. No exact line; no tie.
  8. "أتمنى أن تجد شقة مريحة. الإيجارات في بوسطن غالية جدا": ar.airbnb.com, bumc.bu.edu, hsph.harvard.edu, csmonitor.com. No exact line; no tie.
  9. "هناك شال أحمر عند ذلك البائع، لكن سعره أربعون دولارا": ebay.com, azafashions.com, walmart.com (product pages). No exact line; no tie.
  10. "أتمنى أن أستقر هنا أيضا. هل تساعدينني في نقل الأثاث": sa.aqar.fm, blog.hireahelper.com, thenationalnews.com, usahello.org. No exact line; no tie.
  11. "أتكلم العربية عندما أزور عائلتي": mena.rollingstone.com, blogs.transparent.com/arabic, ted.com, sbs.com.au. No exact line; no tie.
  12. "من الصعب أن أدفع هذا السعر": entrepreneur.com, buzzfeed.com, thesalesblog.com. No exact line; no tie.
  13. "في رأيي الكلام أحسن من الرسائل": okaz.com.sa, alwatan.com.sa, goodreads.com, aljazeera.net. No exact line; no tie.
  14. "أتمنى أن أجد شقة قريبة من الجامعة": arabicpost.net, meet.nyu.edu, dub.uu.nl, torontomu.ca. No exact line; no tie.
  15. "أبي لا يسمح لي أن أخرج ليلا": mobtada.com, aljazeera.net blogs, aboutislam.net, thedailystar.net. No exact line; no tie.
  Tied hits: 0.
- M5: 30 entries (every fifth VOCAB_AK2A entry): انتقلت, أتمنى, شاهدت, واسعة, مكتبة, بعد, أصل, عندما, معا, ليلا, كما, بعيدا, مزدحمة, عيد ميلاد, الشال, من الصعب, قديمة, بيضاء, سيتزوج, الدعوة, عندنا, نرسل, بدلة, حائر, يرد, شعر, رأيي, الكلام, الصديقان, بيتي. All are short, lowercase except "I" and proper nouns, and in vocab.ts style. No dictionary notation (no POS abbreviations, slashes, or semicolons, checked over all 149 entries). The parenthetical qualifiers ("(we)", "(the color)", "(two people)", "(not a question)") belong to the qualifier pattern vocab.ts already uses ("(I)", "(to a man)", "(after ...)", "(feminine)"), so no question goes back to the seat.
- Source audit: S3, the publisher Part Two TOC (press.georgetown.edu/files/materials/9781647121914_AK2-3e-TOC.pdf), an allowed P6 source, was fetched to settle the lesson 1 to 5 grammar headings behind MAJOR 1 and 2. Lesson 3 prints "من الــ ... + المصدر"; lesson 4 prints "أب" و "أخ" في الإضافة. Only headings were read.
- Duplicate-key scan against the uncommitted TO-08 and TO-11 worktrees: it matches the seat's LIMITS list (MINOR, merge).
- Report figures recomputed and confirmed: 149 VOCAB_AK2A entries, the per-lesson table, 12-word maximum line, and distinct 5 to 8 word writing sentences per lesson (5, 7, 6, 5, 5).

LIMITS

- M4: the search tool did not appear to enforce exact-phrase matching. Results were topical, and none showed the line. This lowers the power of the exact-match test; there is still no positive evidence of copying. Course-specific sites behind logins (deck sites) cannot be searched.
- S3 was read through a summarizer from a PDF whose text extraction is garbled. The two headings quoted above agree with the intel map, which comes from the same source.
- Exercise audio is built per word in citation form by the shared S() helper (house design, disclosed in the seat's LIMITS). In lesson 4, which teaches case endings, learners hear case endings only in the dialogue, the toEnglish prompts and the respond heard lines. This is an engine and design matter for the PM, not graded here.
- `npm run check` and the full e2e suite were not run. TO-10 names the vitest and the Part Two spec, and Charter AC-1 belongs to the integration gate.
- CHANGELOG.md has no entry. It is not a TO-10 deliverable, and the seat deferred it to the PM. It is open under Charter AC-12 for the PM.
- The duplicate-key scan used other seats' uncommitted worktrees as of 2026-12-06 and may change.
- Naturalness of Egyptian/Gulf month names (يونيو, مايو) for Lebanese characters, who would more often say حزيران and أيار, was noted. It is not graded, since both are standard MSA.
