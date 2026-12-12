VERDICT: FAIL | TO-11 | round 1 | confidence: high

Deliverable: worktree /home/claude/wt/TO-11, branch wt/TO-11 at 1fd8599 (commits 486643c content, 98ba39f dist, d624af1 content, 1fd8599 dist), merge base 9bf5ef8 with feat/full-course (feat/full-course is now 69518f4; 4a5b407 and 69518f4 change only program-file/, no file under src/ or tests/). Seat report: reports/TO-11-report.md. IV&V did not modify any tracked file in the worktree: `git status --porcelain` after all checks shows only the pre-existing untracked node_modules symlink, and dist/index.html keeps sha256 6ea4fa8e...57ff.

Summary: the build reproduces the committed dist, the unit tests pass except the expected numbering test, the Part Two scorer spec passes once its load timeout is lifted (R-22), and the IP checks M1 to M5 pass. The Arabic is clean of CRITICAL and MAJOR language errors. One grammar point from the map is only half used: lesson 7 has no passive in the pattern فُعِّلَ (form II), which the publisher's table of contents names beside فُعِلَ. So AC 3 is NOT MET and the verdict is FAIL. Ten MINOR items are listed.

| AC | Result  | Evidence |
|----|---------|----------|
| 1  | MET     | IV&V script /tmp/ivv-to11/check.ts: module order ab, m1, ak1, ak2; LESSONS_AK2B ids ak2-l6..ak2-l10, numbers 6..10. Words 25/26/22/24/25, 0 keys missing from VOCAB, no key repeated in a list or across the five lessons. Dialogue 11/11/11/12/12 lines, speakers Yusuf (m) and Nadia (f) in every lesson, longest line 12 words. Parts written/drag/listen/together 7/7/7/8, 7/7/7/8, 7/7/7/8, 7/7/6/8, 7/7/7/8 (all 6 or more). Distinct writing sentences of 5 to 8 words per lesson: 8/4/7/7/8; longest writing item 7 words. |
| 2  | MET     | M2 rerun by IV&V with the exact method normalization (strip U+064B..U+065F, U+0670, U+0640; map إ أ آ ٱ to ا; text = dialogue voc plus every Arabic string in parts, including match pairs, tiles and build words): 0 misses in all five lessons. |
| 3  | NOT MET | Lessons 6, 8, 9 and 10 use every map point (cited lines below). Lesson 7 uses the past and present passive of form I (وُلِدَ D4, كُتِبَتْ D8, يُقْرَأُ D9) and the quadriliteral تُرْجِمَ (D10), but no passive in the pattern فُعِّلَ anywhere in the lesson (MAJOR 1). |
| 4  | MET     | `npx vitest run`: Test Files 1 failed, 10 passed; Tests 1 failed, 81 passed (82). The one failure is "course lessons > have unique ids and numbers in order": expected 6 to be 1 (course.test.ts:60), the numbering failure the TO expects. |
| 5  | MET     | Under R-22. The spec in the worktree timed out twice under load (load average 9 to 11 on 2 cores) at its own hard-coded `test.setTimeout(180_000)` (course-writing.spec.ts:108), which the CLI `--timeout=600000` cannot override. IV&V then ran the same spec from a `git archive wt/TO-11` snapshot in /tmp/ivv-to11/snap, with the committed dist (same sha256) and only that one constant raised to 600_000: "everything in Al-Kitaab Part Two passes when written correctly", 1 passed (3.2m), exit 0. |
| 6  | MET     | Report SOURCES: "No URL was consulted", plus the P7 statement verbatim at report line 145: "No book text, book word list, or third-party copy of either was open while writing." M1 clean. |
| 7  | MET     | U+2014 and U+2013 count 0 in src/course/alkitaab2b.ts, src/course/vocab-ak2b.ts and the whole src diff. The one U+2014 in the report (line 122) is the quoted grep pattern. |

IP result per module (MER-02-security 05): Al-Kitaab Part Two lessons 6 to 10: PASS. M1 clean; M2 0 misses; M3 0 hits (0 FAIL) in 2,788 fields; M4 0 tied hits in 15 required queries plus 2 extra; M5 30 of 30 entries in house style.

FINDINGS

- [MAJOR] Lesson 7 does not use the form II passive. The intel map lists "passive verbs (two forms)". The publisher's Part Two table of contents (S3, fetched by IV&V, headings only) names the two forms as the passive patterns فُعِلَ and فُعِّلَ. The seat read "two forms" as past and present (report AC-3, lesson 7). Every passive in lesson 7 is form I (وُلِدَ alkitaab2b.ts:307, كُتِبَتْ :321, يُقْرَأُ :325, and the S() keys ولد|pass, كتب|pass, يقرأ|pass) or the quadriliteral تُرْجِمَ (:328, ترجم|pass). No فُعِّلَ verb appears in the lesson. (يُدَرَّسُ and تُدَرَّسُ appear only in lesson 10.)
  Fix:
  (a) L7 D2 (:298-303): voc 'رائِعَة! نُظِّمَتِ الرِّحْلَةُ جَيِّدًا، وَزُرْنا أَرْبَعَ مُدُنٍ في عَشَرَةِ أَيّام.', tr 'rāʾiʿa! nuẓẓimati r-riḥlatu jayyidan, wa-zurnā arbaʿa mudunin fī ʿasharati ayyām.', en 'Wonderful! The trip was well organized, and we visited four cities in ten days.' (10 words; زرنا, أربع, مدن, عشرة, أيام stay in the line).
  (b) Add to VOCAB_AK2B: 'نظمت|pass': { voc: 'نُظِّمَتْ', tr: 'nuẓẓimat', en: 'it was organized (feminine)' } and جيدا: { voc: 'جَيِّدًا', tr: 'jayyidan', en: 'well' }. Neither key exists in vocab.ts or any other seat's vocab file (grep).
  (c) Add const tripOrganized = S('The trip was well organized.', 'نظمت|pass', 'الرحلة', 'جيدا') and put recall(tripOrganized) in the L7 written part (7 to 8 items). Add 'نظمت|pass' to L7 words (26 to 27).
  Then rerun M2, vitest and the Part Two scorer spec (the two new written words must pass), and cite D2 and tripOrganized under lesson 7 in the report as "passive, form II (فُعِّلَ)".

- [MINOR] Arabic, meaning: L8 D7 (:456) المَعْمُولُ مَعْرُوفٌ في العِيدَيْن. In Arabic, العيدان most often means the two Muslim Eids (al-Fitr and al-Adha), not Eid and Easter, so a native reader can misread the line. The English "known at both holidays" is also stiff.
  Fix: voc 'نَعَم، المَعْمُولُ مَعْرُوفٌ في العِيدِ وَفي الفِصْح. وَهُمْ يُشارِكُونَنا في كُلِّ احْتِفال.', tr 'naʿam, al-maʿmūlu maʿrūfun fī l-ʿīdi wa-fī l-fiṣḥ. wa-hum yushārikūnanā fī kulli ḥtifāl.', en 'Yes, maamoul is known at both Eid and Easter. And they join us in every celebration.' (11 words; معروف and احتفال stay in the line.)

- [MINOR] Arabic, naturalness: L7 D6 (:314) وَزارَ عَشَراتِ البِلاد. In MSA البلاد usually means "the country"; "dozens of countries" is عشرات البلدان.
  Fix: voc 'سافَرَ نَحْوَ ثَلاثِينَ عامًا، وَزارَ عَشَراتِ البُلْدان.', tr 'sāfara naḥwa thalāthīna ʿāman, wa-zāra ʿasharāti l-buldān.', en unchanged. بلاد is not a words key, so M2 is unchanged.

- [MINOR] Arabic, naturalness: L10 D7 (:749) لٰكِنَّ القاعَةَ ما زالَتْ مُهِمَّة ("the lecture hall is still important") uses the room for in-person study.
  Fix: voc 'صَحِيح، لٰكِنَّ الحُضُورَ في القاعَةِ ما زالَ مُهِمًّا. مَتى تَنْتَهِي دِراسَتُك؟', tr 'ṣaḥīḥ, lākinna l-ḥuḍūra fī l-qāʿati mā zāla muhimman. matā tantahī dirāsatuk?', en 'True, but being there in the lecture hall still matters. When do your studies end?' (11 words; القاعة stays in the line.)

- [MINOR] Translation consistency: the L9 drag toEnglish (:669) prompt رَئِيسُ تَحْرِيرِ الجَرِيدَةِ مَشْغُول has the answer "The editor of the newspaper is busy". This drops "in chief", while the gloss (vocab-ak2b.ts:158) and editorBusy (:103) say "editor in chief".
  Fix: answer ['The', 'editor', 'in', 'chief', 'of', 'the', 'newspaper', 'is', 'busy'], distractors unchanged.

- [MINOR] VOCAB citation form: 'منتصف الليل' (vocab-ak2b.ts:181) is vowelled مُنْتَصَفِ اللَّيْل (genitive), while the other idafa keys use the nominative citation form (جَوازُ سَفَر, رَئِيسُ التَّحْرِير, عِيدُ الفِصْح). The genitive is right in its only uses, after حتى (D8 and libraryMidnight), so keep the voc.
  Fix: gloss 'midnight (after حتى)', following the house pattern of 'political (after ليس)'.

- [MINOR] Gloss precision (vocab-ak2b.ts:46, :32): عشرين is glossed 'twenty (after a verb or a preposition)', but after a verb as a subject the form is عشرون. عاما is glossed 'years (after a number)', but after 3 to 10 the plural أعوام is used, so a learner could write ثلاثة عامًا.
  Fix: عشرين en 'twenty (as an object or after a preposition)'; عاما en 'years (after 11 to 99)'.

- [MINOR] TO wording: the L10 English title (:707) "University in a changing world" repeats the wording of the published title's translation (MER-02-intel 03, "Education and universities in a changing world"). The TO asks for titles "in your own words". The titleAr الجامعة اليوم is original.
  Fix: title 'University today'.

- [MINOR] Content and report accuracy: report line 40 says "lesson 6 reviews Part One". The ak2-l6 together part (:268-281) holds only lesson 6 material, while the app labels the part "A mixed round with earlier lessons" (screenshot TO-11-leaving-home.png).
  Fix: add a ninth together item that uses Part One material and existing keys, for example recall(S('I study Arabic at the university.', 'أدرس', 'العربية', 'في', 'الجامعة')). Or correct the report line to "lessons 7 to 10 review the lesson before".

- [MINOR] Evidence and merge. (1) The seat's M2 script (/home/claude/scratch/TO-11/m2.ts:9) strips only U+064B..U+0652, U+0670 and U+0640, does not map ٱ, and leaves match pairs and build words out of the lesson text. The method needs U+064B..U+065F and ٱ, and counts every Arabic string in parts. The result does not change (IV&V rerun: 0 misses).
  Fix: `.replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا')`, and count every Arabic string in parts.
  (2) Charter AC-3, no key defined twice: IV&V confirms the seat's 22 duplicates (13 with TO-10 vocab-ak2a.ts, 9 with TO-08 vocab-ak1b.ts), all with the same voc and tr. Glosses now differ for 7, not 6: TO-10's fix round changed طويلة to 'tall, long (feminine)'. The 7 are كثيرة, كم, خبر, طويلة, الغربة, أشتاق and عملا. A 23rd duplicate, الربيع (same entry), is in TO-09's uncommitted vocab-ak1a.ts.
  Fix (at merge): the second file to land deletes its copies. Keep 'tall, long (feminine)' for طويلة. Rerun the duplicate scan with vocab-ak1a.ts included.

Count: CRITICAL 0, MAJOR 1, MINOR 10.

ARABIC REVIEW (item 3)

Scope:
- All 57 dialogue lines: L6 D1-D11, L7 D1-D11, L8 D1-D11, L9 D1-D12, L10 D1-D12.
- Every exercise item in the five lessons: 182 items, 99 distinct writing sentences and answers, 22 word-bank items, 13 respond heard lines, 10 match sets, 5 build items.
- All 207 VOCAB_AK2B entries, each for voc, tr and gloss. The unit test confirms that bare voc equals the written key for every entry.
- Each line was checked for grammar, agreement, case endings, verb form, full vowelling, transliteration against the vowelled text, and English accuracy and naturalness.

Checked and correct (the harder points):
- Year in words: عامَ أَلْفٍ وَتِسْعِمِئَةٍ وَخَمْسَةٍ وَسِتِّين (L6 D2), with عامَ as an adverb and genitive throughout.
- Number polarity: أَرْبَعَ مُدُنٍ and عَشَرَةِ أَيّام (L7 D2), ثَلاثُ سَنَواتٍ as subject (L6 D11), ثَلاثِينَ عامًا after نحوَ (L7 D6), ستّ ساعات, عشر ساعات, ثلاث لغات, ثلاثة أيام.
- Geminate verbs: أَحْبَبْتُ, اسْتَمْرَرْتُ (with wasl after لكنّي: lākinnī stamrartu), مَرَّتْ, قَرَّرْتُ.
- Diptotes: بُوسْطُنَ in the accusative (L6 D8) and the genitive (L10 D8); الجَرائِدَ (L9 D3).
- Double object with a pronoun: أَعْطَتْهُ شَرِكَةٌ ... عَمَلًا جَيِّدًا (L6 D4).
- Passives: وُلِدَ ابْنُ بَطُّوطَة with ابن spelled with alif (name-initial), كُتِبَتْ agreeing with رحلات, the masculine تُرْجِمَ for الكتاب, يُقْرَأُ, يُدَرَّسُ, and قُبِلْتُ.
- Hamza seat: سَأَقْرَؤُهُ, يَقْرَؤُونَ.
- Weak verbs: لا تَنْسَ (jussive), رَواها, دَعانا, لَعَلِّي أَبْقى, تُعْطِي, سَنَرى.
- Kaana's sisters: أَما زالَ النّاسُ, أَصْبَحَ مُعْظَمُ القُرّاءِ يَقْرَؤُونَ, صارَتِ ... مَفْتُوحَةً, أَلَيْسَتِ ... غالِيَةً.
- ذو: ذاتُ تارِيخٍ (nominative after إنّها جامعةٌ) and لِلطُّلّابِ ذَوِي المُعَدَّلاتِ (genitive plural, definite by idafa). بَلى answers a negative question correctly.
- Form III and VI: تُساعِدِينَها, يُشارِكُونَنا, نَتَبادَلُهُ, نَتَناوَلُ.
- Five nouns: أَخُوكَ (heard line, L9).
- Gender of address is right on every line for both speakers.
- Pausal endings at commas and the tanwin fatha kept at sentence end follow Part One house style (alkitaab1.ts:636, 917).

All 57 transliterations match their vowelled lines, and every English line is accurate except as listed. VOCAB: no spelling or vowelling error. Gloss items are listed above.

Language errors found: CRITICAL 0, MAJOR 0, MINOR 6. They are العيدين, عشرات البلاد, القاعة ما زالت مهمة, the editor translation, the منتصف الليل citation form, and the عشرين/عاما glosses. Charter AC-8 spot check (30 or more sentences, no CRITICAL): met.

THEME AND GRAMMAR PER LESSON (item 4)

L6 Leaving home / لماذا يهاجر الناس. Theme: migration, its causes (work, unemployment, war, poverty, study) and its experience (homesickness, language). Matches the map's "reasons for migration; migration challenges".
- geminate verbs: D8 أَحْبَبْتُ بُوسْطُنَ مِنَ اليَوْمِ الأَوَّل; D10 اسْتَمْرَرْتُ; D11 مَرَّتْ
- past and present review: D1 أَكْتُبُ بَحْثًا ... لِماذا هاجَرَ جَدُّنا
- hundreds, thousands and dates: D2 هاجَرَ عامَ أَلْفٍ وَتِسْعِمِئَةٍ وَخَمْسَةٍ وَسِتِّين; hundredsOfStudents يهاجر مئات الطلاب كل عام; thousandsEveryYear; hundredBooks
- accusative noun: D4 كانَتِ البَطالَةُ عالِيَةً ... عَمَلًا جَيِّدًا; uncleTwentyYears عشرين عاما
- to give: D4 أَعْطَتْهُ; D6 أَعْطَتْنِي الجامِعَةُ مِنْحَةً
- to choose: D3 لِماذا اخْتارَ كَنَدا؟; D5 لِماذا اخْتَرْتَ بُوسْطُن؟
Neutral: causes are stated, not argued. The 1965 move is given without politics.

L7 On the road / رحلات بعيدة. Theme: travel and Ibn Battuta (map: Islamic heritage, Ibn Battuta). The facts were verified by IV&V: born in Tangier; about 30 years of travel; dictated in Fez to Ibn Juzayy; translated widely.
- passive, form I past and present: D4 هُناكَ وُلِدَ ابْنُ بَطُّوطَة; D9 وَهَلْ يُقْرَأُ الكِتابُ اليَوْم؟
- passive, form II (فُعِّلَ): NOT USED (MAJOR 1)
- feminine plurals: D10 إِلى لُغاتٍ كَثِيرَة; D7 رِحْلاتِه; tripTenHours
- numbers with nouns: D2 زُرْنا أَرْبَعَ مُدُنٍ في عَشَرَةِ أَيّام; D6 ثَلاثِينَ عامًا

L8 Holidays and feasts / أيام العيد. Theme: Ramadan greeting (D1 رَمَضانُ كَرِيم), iftar, Eid, Easter, and the Amazigh new year (map: Ramadan greetings, the Amazigh New Year). The map's heading on Coptic fasting is not covered; the lesson covers a Christian holiday through Easter instead. That is allowed.
- passive participle: D7 المَعْمُولُ مَعْرُوفٌ; D10 كانَ مَصْنُوعًا في البَيْت
- active participle with present meaning: D2 أَنا صائِم ... أَنا ذاهِبٌ إِلى إِفْطارٍ
- form III: D4 هَلْ تُساعِدِينَها في الطَّبْخ؟; D7 يُشارِكُونَنا
- form VI: D3 نَتَناوَلُ الإِفْطارَ; D5 وَنَتَبادَلُهُ مَعَ الجِيران
Neutral: Muslim, Christian and Amazigh customs are described side by side, with no claims about doctrine. The facts were verified by IV&V: Yennayer falls on 12 to 14 January, and maamoul is made for Eid and for Easter.

L9 In the news / أخبار اليوم. Theme: newspapers, news sites, reporters, editors and headlines. The lesson avoids political news (D8).
- و and ي in verb roots: D5 كَيْفَ تَصِلُ الأَخْبارُ; D6 وَصَلَ خَبَرٌ مُهِمٌّ; D8 صارَتِ; D12 وَلا تَنْسَ
- kaana's sisters, expanded: D3 أَما زالَ النّاسُ يَقْرَؤُونَ; D4 أَصْبَحَ مُعْظَمُ القُرّاءِ يَقْرَؤُونَ; D8 لَيْسَ خَبَرًا سِياسِيًّا ... صارَتِ المَكْتَبَةُ العامَّةُ مَفْتُوحَةً
- idafa, expanded: D2 في قِسْمِ أَخْبارِ المَدِينَة; D10 رَئِيسَ تَحْرِيرِ الجَرِيدَةِ
- meanings of ما: D1 ما عَمَلُكِ هُناك؟ (question); D11 ما قَرَأْتُهُ بَعْد (negation) and سَأَقْرَأُ ما كَتَبْتِ (relative); D9 ما أَجْمَلَ هٰذا الخَبَر! (exclamation)

L10 University in a changing world / الجامعة اليوم. Theme: admission, programs, online study, tuition and scholarships. It touches higher education in Arab countries through Cairo University.
- ذو: D2 جامِعَةٌ ذاتُ تارِيخٍ طَوِيل; D10 لِلطُّلّابِ ذَوِي المُعَدَّلاتِ العالِيَة; professorExperience
- defective verbs: D7 مَتى تَنْتَهِي دِراسَتُك؟; D8 أَبْقى; D10 تُعْطِي (root ع ط و); examsEnded
- إنّ and its sisters: D2 إِنَّها; D7 and D10 لٰكِنَّ; D8 وَلَعَلِّي أَبْقى; D11 لَيْتَنِي أَدْرُسُ مَعَكَ; D6 أَنَّ
- passive, past and present: D1 قُبِلْتُ في بَرْنامَجِ الماجِسْتِير; D3 يُدَرَّسُ بِالعَرَبِيَّةِ
- to see: D4 هَلْ رَأَيْتِ الحَرَمَ الجامِعِيَّ; D6 أَرى أَنَّ الطُّلّابَ; D12 سَنَرى; seeProfessor

Cast: Yusuf and Nadia in all five lessons, as R-21 rules. No Tier A or Tier B name appears.

CHECKS RUN

All worktree commands were run as `cd /home/claude/wt/TO-11 && ...`. The log is /tmp/ivv-to11/checks.log.
- `npx vitest run`: 1 failed (the expected numbering test), 81 passed (82); 11 files.
- `npx tsc --noEmit -p .`: exit 0. `npx eslint src --max-warnings 0`: exit 0. `npx prettier --check src`: "All matched files use Prettier code style!", exit 0.
- `npm run build`: exit 0, dist/index.html 544.23 kB. The sha256 was 6ea4fa8e5dc624cd94fca86d662ce2b2848fc3170860c227d7612a8b48d557ff before and after, so the committed dist is current and reproducible. `git status` shows no change.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Part Two"`:
  - Run 1 failed on the spec's own test timeout (180000 ms) at scoreAll's page.evaluate.
  - Rerun with `--timeout=600000 --output=/tmp/ivv-to11/pw-results`: same failure after 3.2m. The spec's own `test.setTimeout(180_000)` overrides the CLI value.
  - Run 3, from the git-archive snapshot with only that constant set to 600_000 (diff checked): 1 passed (3.2m), exit 0. Under R-22 the two timeouts do not count as failures.
- Render check (/tmp/ivv-to11/shot.mjs, against the worktree's committed dist):
  - The "Al-Kitaab Part Two" heading is visible, and one row shows for each of the five lessons.
  - Lessons 6 and 10 open with their dialogue, New words cards and four parts.
  - 0 page or console errors.
  - Screenshots are in verification/img/TO-11/: TO-11-course.png, TO-11-leaving-home.png, TO-11-university-in-a-changing-world.png.
- Wiring diff:
  - vocab.ts has one import plus `...VOCAB_AK2B,` at the end of VOCAB.
  - index.ts adds the MODULE_AK2 import and puts MODULE_AK2 after MODULE_AK1.
  - VOCAB_AK2B overrides no key of vocab.ts at 9bf5ef8, and every one of its 207 keys is used in alkitaab2b.ts.
- Scope: the diff touches only the five deliverable files. Placeholder sweep (TODO, TBD, XXX, lorem, "[insert") of the src diff: none. The commits use the `content:` prefix and carry both required trailers.
- M1: report SOURCES lists no URL. The P7 statement is present verbatim. No forbidden source class. Clean.
- M2: IV&V script with the exact method, 0 misses for ak2-l6 to l10. For information, these words are missing from the dialogue alone:
  - L6: 13 words, including يهاجر, أسباب and مئات
  - L7: 8 words
  - L8: 5 words
  - L9: 6 words
  - L10: 6 words
  All of them appear in the lessons' own exercise sentences, which P2 allows.
- M3 (/tmp/ivv-to11/m3.ts): 2,788 fields were searched: speaker, voc, tr and en of every dialogue line; title, titleAr and goal; every string in parts; and every key, voc, tr and en in VOCAB_AK2B.
  - Latin: folded, whole word, all 21 variants.
  - Arabic: whole token with an optional proclitic, a trailing ا, and للنوري. ى was not folded.
  - Hits: 0. منى/Mona: 0; إبراهيم/Ibrahim: 0. The Tier B rule is not triggered.
  - Pattern self-test: ومها, خالدًا, للنوري, بطارق, Khālid, Ṭāriq and "abu el-ila" hit; رحمها and مني do not.
  - Ibn Battuta is a historical person, not a book character. The lines state general facts and do not retell a book text.
- M4: the sample was the 10 longest dialogue lines plus 5 random writing sentences of 5 or more words (seeded LCG, seed 20261206, from a pool of 31). Each was searched unvowelled, in quotes, with WebSearch.
  1. "نعم، في يناير. دعانا إلى عشاء، وكل الطعام كان مصنوعا في البيت": threemanycooks.com, substack, usc.edu, arkansasonline.com, examiner.co.uk. No exact line; no tie.
  2. "هاجر عام ألف وتسعمئة وخمسة وستين، لأنه لم يجد عملا في القرية": pressherald.com, ahram.org.eg, foxnews.com, timesofisrael.com, gulf-times.com (refugee stories). No exact line; no tie.
  3. "في البداية، نعم. لكني استمررت في الدراسة، والآن أتكلم بسهولة": hellotalk.com, udacity.com, omniglot.com, jw.org. No exact line; no tie.
  4. "نعم، أنا صائم. واليوم أنا ذاهب إلى إفطار في المركز الإسلامي": blog.duolingo.com (Ramadan vocabulary posts), livelearn.ca, scu.edu, macnet.ca. No exact line; no tie.
  5. "ليس خبرا سياسيا. صارت المكتبة العامة مفتوحة حتى منتصف الليل": nbcchicago.com, omandaily.om, inquirer.net, jordantimes.com. No exact line; no tie.
  6. "تغير التعليم كثيرا. أرى أن الطلاب الآن يتعلمون عن بعد أكثر": alwatan.com.sa, okaz.com.sa, topuniversities.com, weforum.org. No exact line; no tie.
  7. "نعم، المعمول معروف في العيدين. وهم يشاركوننا في كل احتفال": npr.org, noonpost.com, Wikipedia "Mamoul", aljazeera.net, karamfoundation.org. No exact line; no tie.
  8. "يا يوسف، أكتب بحثا عن الهجرة. لماذا هاجر جدنا إلى عمان": omandaily.om, aljazeera.net blogs, alraimedia.com, alwatan.com.sa. No exact line; no tie.
  9. "بلى، لكن الجامعة تعطي منحا للطلاب ذوي المعدلات العالية": birzeit.edu, psut.edu.jo, uaeu.ac.ae, aucegypt.edu (scholarship pages). No exact line; no tie.
  10. "أحببت بوسطن من اليوم الأول، لكني أشتاق إلى أهلي كثيرا": bostonandabroad blog, hult.edu, oge.mit.edu, bu.edu. No exact line; no tie.
  11. "يحتفل الناس بالعيد ثلاثة أيام": omandaily.om, aljazeera.com, time.com, abc7news.com. No exact line; no tie.
  12. "يرى أبي أن التعليم مهم جدا": eddirasa.com, alwatan.com.sa, baruch.cuny.edu, goodreads.com. No exact line; no tie.
  13. "عاش عمي في كندا عشرين عاما": scholastic.ca, rudaw.net, unhcr.org. No exact line; no tie.
  14. "أريد أن أدرس الدكتوراه في بوسطن": youapply.com, bu.edu, findaphd.com, ef.com. No exact line; no tie.
  15. "رأس السنة الأمازيغية في يناير": Wikipedia "Yennayer", arabic.cnn.com, aljazeera.net, marefa.org. No exact line; no tie.
  Extra, for the Ibn Battuta lines, since the book has an Ibn Battuta culture section:
  16. "رواها لكاتب في فاس، وكتبت في كتاب واحد": okaz.com.sa, hespress.com, goodreads.com. No exact line; no tie.
  17. "سافر نحو ثلاثين عاما، وزار عشرات البلاد": gulfnews.com, history.com, explorersweb.com, alaraby.co.uk. No exact line; no tie.
  Tied hits: 0.
- M5: 30 entries (every seventh entry of VOCAB_AK2B, starting at index 3): أسباب, ترك, ألف, اخترت, يجد, هناك, الطلاب, أيام, عشر, ترجم|pass, تذكرة, بطوطة, يصوم, رأس السنة, أساعد, الكعك, الفجر, ثلاثة, تدريب, موقع, التلفزيون, أصبح, مفتوحة, منتصف الليل, الدكتوراه, خبرة, تدرس|pass, تنتهي, طويلة, سهل.
  - All are short and lowercase, except "I" and proper nouns, in vocab.ts style.
  - A scan of all 207 entries finds no POS abbreviation, slash, colon or equals sign.
  - The semicolons in 'I see; I think' and 'countries; a country' follow vocab.ts ('no; not', vocab.ts:67).
  - No question goes back to the seat. Two gloss items are listed as MINOR above.
- Source audit (opened by IV&V, all allowed sources):
  - S3, the publisher's Part Two TOC: press.georgetown.edu/files/materials/9781647121914_AK2-3e-TOC.pdf. Only the grammar headings for lessons 6 to 10 were read. Lesson 7's single grammar heading names the passive in the two patterns فُعِلَ and فُعِّلَ, which drives MAJOR 1. The lesson 6, 8, 9 and 10 headings agree with the map.
  - Wikipedia "Mamoul": maamoul is made for Easter and before Eid.
  - Wikipedia "Yennayer": 12 January, observed 12 to 14 January.
  - Wikipedia "Ibn Battuta": born in Tangier; traveled 1325 to 1354, about 30 years; dictated to Ibn Juzayy; translated.
  - UC Berkeley ORIAS, "Writing the Rihla: 1355": dictated in Fez to Ibn Juzayy.
- Report figures recomputed and confirmed:
  - 207 VOCAB_AK2B entries.
  - The per-lesson table: words, dialogue lines and part counts.
  - The 12-word maximum dialogue line.
  - The 22 disclosed duplicate keys.
  - The report's "six glosses differ" was true when written; see MINOR 10.

LIMITS

- M4: the search tool did not appear to enforce exact-phrase matching. Results were topical, and none showed the line. This lowers the power of the exact-match test, but there is still no positive evidence of copying. Deck sites behind logins cannot be searched.
- S3 was read through a summarizer from a PDF with garbled text extraction. The lesson 7 heading was read as فُعِلَ and فُعِّلَ, with the diacritics split by the extraction. The reading is unambiguous, and IV&V grades the finding on it with high confidence.
- AC 5 passed only with the spec's hard-coded 180 s timeout lifted. Even on the loaded machine, the Part Two module took 3.2m, just over that cap; the seat reports 2.5m on a quieter run. Per R-22, final acceptance is in CI. The PM should note that the Part Two case may approach the spec's cap once lessons 1 to 5 merge. The spec is not a TO-11 file.
- IV&V's first spec run recreated the gitignored test-results/ folder in the worktree. No tracked file changed. Later runs wrote to /tmp.
- The lesson header reads "Module 4, lesson 6 of 5" because the worktree module holds only lessons 6 to 10. This clears when TO-10's half merges. It is not graded.
- Exercise audio is built per word in citation form by the shared S() helper (house design, disclosed in the seat's LIMITS). So written sentences are heard without case endings (for example مِنْ اليَوْم). This is an engine matter for the PM, not graded here.
- `npm run check` and the full e2e suite were not run. TO-11 names vitest and the Part Two spec, and Charter AC-1 belongs to the integration gate.
- CHANGELOG.md has no entry. It is not a TO-11 deliverable; the seat deferred it to the PM, and it stays open under Charter AC-12.
- The duplicate-key scan used the other seats' worktrees as of 2026-12-06 (TO-10 at 4cb4b4e, TO-08 at 189e221, and TO-09 uncommitted), and the result may change.
