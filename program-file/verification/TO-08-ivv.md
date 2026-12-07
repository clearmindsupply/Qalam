VERDICT: FAIL | TO-08 | round 1 | confidence: high

Deliverable: worktree /home/claude/wt/TO-08, branch wt/TO-08, HEAD 189e221 (commits dae0654 content, 0e03923 dist, 62666cb content, 189e221 dist), merge base 9bf5ef8 with feat/full-course. Changed files: src/course/alkitaab1.ts, src/course/vocab-ak1b.ts (new, 83 entries), src/course/vocab.ts (one import, one spread), dist/index.html. Seat report: reports/TO-08-report.md. Rulings applied: R-03, R-12 as revised (chapters 4, 6 and 11 on theme; 7 adds secondary school and exams; 10 the family home; 12 a hard decision), R-13, R-17, R-22. IV&V did not modify the worktree: after all checks `git status --porcelain --ignored` shows only the pre-existing untracked node_modules symlink and the ignored test-results/ folder Playwright writes, and dist/index.html still hashes 1566a93d...

Summary: build, unit tests, typecheck, lint, format, the M2 tie and the IP checks pass, and chapters 1 to 5 are untouched. Themes follow the revised R-12 in all eight chapters. The scorer passes all 416 Part One items, but the unmodified spec times out at its own 180 s limit on this loaded machine, so AC 5 stays CANNOT VERIFY until a quiet-machine or CI run (R-22). The verdict is FAIL on two MAJOR Arabic findings. Both are inherited from the baseline and kept by the seat: a demonstrative plus a definite noun translated as "This is the ...", which MSA writes with هو or هي. One of them is the seat's own flagged point 2. Nine MINOR findings follow.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | IV&V script /home/claude/ivv-to08/m2.ts: words 23/19/21/23/19/23/19/20 for ak1-c6..c13, 0 keys missing from VOCAB, 0 repeated in a list, 0 listed in two ch6-13 lessons, 0 listed as new words in any other lesson of any module. Duplicate definitions across vocab.ts + vocab-ak1b.ts by grep: 0. No VOCAB_AK1B key shadows a vocab.ts key. Every VOCAB_AK1B key is used in alkitaab1.ts. |
| 2 | MET | M2 rerun by IV&V with the exact method (strip U+064B..U+065F, U+0670, U+0640; map إ أ آ ٱ to ا; text = dialogue voc + every Arabic string in parts): 0 misses in all 8 lessons. Stricter variants: sentences only (no match or build tiles) 0 misses; whole token with one proclitic 0 misses. |
| 3 | MET | Theme and grammar table below, each point with a cited line. Ch8 "root and pattern" is shown by past/present and past/maSdar pairs, but the report cites a word (دراسة) that is not in the module (MINOR 6). Ch9 "bi- + present" is colloquial and not applicable to this MSA module. |
| 4 | MET | `npx vitest run`: Test Files 11 passed (11), Tests 82 passed (82). |
| 5 | CANNOT VERIFY | Unmodified spec, run 1: "Test timeout of 180000ms exceeded" in page.evaluate, 3.2m, load 11.9. Rerun with `--timeout=600000`: the same 180 s timeout, 3.2m, load 15.3. The CLI flag cannot help, because the spec calls `test.setTimeout(180_000)` inside the test (tests/e2e/course-writing.spec.ts:108). Scoring checked separately: in an IV&V copy outside the worktree, with only that limit raised to 900 s, "everything in Al-Kitaab Part One passes when written correctly" passed with 416 items in 4.1m at load 8 to 10. Per R-22, the timeout is not counted as a content failure. Closure needs the unmodified spec to pass on a quiet machine or in CI. |
| 6 | MET | Report SOURCES: no URLs opened; program files only; exact P7 statement present: "No book text, book word list, or third-party copy of either was open while writing." M1 clean. |
| 7 | MET | U+2014 and U+2013 count 0 in alkitaab1.ts and vocab-ak1b.ts. The one dash among the diff's added lines sits in a minified engine line of dist/index.html, not in seat text. Titles and goals are sentence case. |

Chapters 1 to 5 untouched: `diff <(sed -n 14,412p base) <(sed -n 14,412p new)` shows only the one-line offset (a blank line added at the top and the "// Chapters 6 to 13" marker moved). The helper, the chapter 1 to 5 sentences and the ch1 to ch5 lessons are byte-identical. The only other changes outside chapters 6 to 13 are the header comment (lines 8 to 11) and MODULE_AK1.summary (line 1422), which now name the new themes. That is in scope. module1.ts, alifbaa.ts, engine code and tests are unchanged (`git diff --name-only` lists 4 files).

IP result per module (MER-02-security 05), Al-Kitaab Part One chapters 6 to 13: PASS. M1 clean; M2 0 misses; M3 0 FAIL (33 Tier B hits in ch6-13, all Qalam's Mona as a speaker; no Tier A hit); M4 0 tied hits in 15 queries (one result could not be opened, see LIMITS); M5 83 of 83 entries in house style.

THEME AND GRAMMAR PER CHAPTER (map: MER-02-intel section 02 v2, with R-12 revised)

| Ch | Title | Theme in the lesson (line) | Map grammar, each with a cited line (src/course/alkitaab1.ts) | Result |
|----|-------|----------------------------|------------------------------------------------------------------|--------|
| 6 | Free time (kept) | hobbies :532-543; what a teaching assistant does :547-556 | dual: ساعَتَيْنِ :535, أختان :416, هما طالبان :417. maSdar: القِراءَةَ :535, الرَّسْمَ :541, الطبخ :425. why: لِماذا تَدْرُسِينَ :554, لِأَنِّي :560 | MET |
| 7 | The oldest and the youngest (kept) | final school year and الثانوية العامة :654-668; condolence phrase :680 | superlative: أَكْبَرُنا / أَصْغَرُ :648, أَهَمُّ امْتِحانٍ :661, أَعْلى الدَّرَجات :674, أَذْكى واحِدٍ :680. fronted predicate: عِنْدَهُ امْتِحاناتٌ :658, عِنْدَهُ امْتِحانُ :661, عندي امتحان :433 | MET |
| 8 | What I studied (kept) | majors, future job, dictionary :777-788; hobbies as review :790-795 | past: دَرَسْتُ / عَمِلْتُ :766, سافَرْتُ :772. negation: ما سافَرْتُ :776, ما سَبَحْتُ :793, ما قرأت :454. root and pattern: أَقْرَأُ :786 / قَرَأْتُ :793; السِّباحَة :790 / سَبَحْتُ :793; دَرَسْتُ :766 / تدرس :451 | MET (MINOR 6) |
| 9 | My day (kept) | daily routine :870-892 | present indicative: أَسْتَيْقِظُ :871, أَتَناوَلُ :876, أَعُودُ / أَنامُ :890. ordinals: دَرْسِي الأَوَّلُ :875, الدَّرْسِ الثّانِي :884, السّادِسَة / الثّامِنَة / التّاسِعَة :871-879 | MET |
| 10 | Where the family lives (was Bigger than) | rooms, kitchen, garden of the family home :967-979 | comparative: أَكْبَرُ مِنْ :970, أَوْسَعُ مِنْ / أَقْرَبُ إِلى :989. conditionals: لَوْ كانَ ... لَكُنْتُ :983, إِذا كانَ عِنْدِي وَقْت :996. subjunctive: أَنْ تَزُورَهُم :993, أفضل أن أسكن :477 | MET |
| 11 | Friends (kept) | friendship, a classmate, feeling shy :1100-1121 | qaala: قالَتْ لِي زَمِيلَتِي إِنَّهُ :1100, يقول صديقي :486. descriptive clause: ناسٍ لا يَعْرِفُهُم :1106, زميل يتكلم الفرنسية :495. verb patterns: يَتَكَلَّمُ (V) :1088, يَشْعُرُ (I) :1106 | MET |
| 12 | A big decision (was Next year) | scholarship, leaving job and family, a parent's opinion :1207-1236 | future: سَأُسافِرُ :1207, سَأَتْرُكُ :1221, سوف أعمل :499. negation: لَنْ أَتْرُكَها :1233, لَنْ تَنْدَمِي :1237. accusative: كانَ صَعْبًا :1214, السَّنَةَ القادِمَة :1207, سَنَتَيْن :1221. verb-subject agreement: ستبقى عائلتي :505 | MET |
| 13 | Why I stayed (kept) | staying abroad, missing home, the first hard years :1318-1346 | an/anna: أَظُنُّ أَنَّ :1324, أعتقد أن :519. inna after a verb of saying: تَقُولُ إِنَّها :1345. lam + jussive: أَلَمْ تَشْتَقْ :1328, لَمْ أَجِدْ :1331. moods: قررت أن أبقى :512 | MET |

FINDINGS

- [MAJOR] Ch9, "This is the first/second lesson" (inherited from 9bf5ef8, kept by the seat; the seat's flagged point 2). `firstLesson` (src/course/alkitaab1.ts:461) هذا الدرس الأول and `secondLesson` (:462) هذا الدرس الثاني are translated "This is the first lesson." In MSA, a demonstrative followed by a definite noun forms a phrase ("this first lesson"), or at best the sentence "this lesson is the first". The sentence "This is the first lesson" needs the pronoun of separation: هذا هو الدرس الأول. The seat's own defence ("grammatical as 'this lesson is the first'") concedes that the Arabic and the English differ. The pattern reaches learners through copy (:925), toArabic (:934), dictate (:953), and the respond prompt and model answer (:952).
  Fix: :461 `S('This is the first lesson.', 'هذا', 'هو', 'الدرس', 'الأول')`; :462 `S('This is the second lesson.', 'هذا', 'هو', 'الدرس', 'الثاني')`; :934 answer `['هذا', 'هو', 'الدرس', 'الأول']`; :952 heard voc 'هَلْ هٰذا هُوَ الدَّرْسُ الأَوَّل؟'. هو is an existing key (vocab.ts:199). Then rerun vitest, M2 and the Part One scorer spec.

- [MAJOR] Ch11 word bank, "This is the student who lives with me." (inherited, kept). :1168 builds هذه الطالبة التي تسكن معي, which reads "this student who lives with me", a phrase still waiting for its predicate. It is the same construction as the ch9 finding.
  Fix: :1168 `toArabic('This is the student who lives with me.', ['هذه', 'هي', 'الطالبة', 'التي', 'تسكن|she', 'معي'], ['الذي', 'يسكن'])`. هي is an existing key (vocab.ts:200). The respond item at :1180 may keep `studentWithMe` as its answer, because a noun phrase is a natural answer to مَنْ هٰذِهِ؟.

- [MINOR] Vocabulary, citation form: 'كرة القدم' (src/course/vocab-ak1b.ts:13) is voc كُرَةَ القَدَم, tr kurata l-qadam, which is the accusative. CONTENT-STANDARD 2 asks for the citation form. The form is right in its one sentence (`playSoccer` :423, after ألعب), and vocab.ts already keys context-bound forms (وقت الفراغ genitive :296, السنة القادمة accusative :387). But the New words lesson presents "kurata" as the name of the sport.
  Fix: keep voc and tr so the sentence audio stays right, and mark the form the way vocab.ts does for عملا and جميلا: en 'soccer (after a verb)'.

- [MINOR] English, ch7 D3 (:656): "I'm the oldest of mine." is not natural English.
  Fix: en "I'm the oldest of my brothers and sisters. My little brother is in his last year of school."

- [MINOR] Arabic style, ch7 D8 (:674-676): إِنْ شاءَ اللّٰهُ يَحْصُلُ reads as colloquial. In MSA, a hope about a future result takes the future.
  Fix: voc 'إِنْ شاءَ اللّٰهُ سَيَحْصُلُ عَلى أَعْلى الدَّرَجات!', tr 'in shāʾa llāhu sa-yaḥṣulu ʿalā aʿlā d-darajāt!', en "God willing, he'll get the highest grades!"

- [MINOR] Arabic style, ch10 (:1039), the seat's flagged point 3. Ruling: لَوْ كانَ ... لَكُنْتُ is the correct counterfactual, the case endings are right (حَدِيقَةٌ nominative, سَعِيدًا accusative), and the English tiles match. Masculine كانَ with the feminine subject حديقة is allowed because عندي separates them, but the feminine is preferred. The dialogue line :983 has بيت and is fine.
  Fix (optional polish): 'لَوْ كانَتْ عِنْدِي حَدِيقَةٌ لَكُنْتُ سَعِيدًا'.

- [MINOR] Exercise, ch11 (:1172): `toArabic('My friend talks a lot.', ['يتكلم', 'صديقي', 'كثيرا'], ...)` accepts only verb-first order. A learner who follows the English builds صديقي يتكلم كثيرا, which is also correct, and is marked wrong, because toArabic takes one answer (src/course/build.ts:97).
  Fix: answer `['صديقي', 'يتكلم', 'كثيرا']`. M2 is unchanged.

- [MINOR] Ch8 root and pattern, and report accuracy. Report line 59 says root and pattern is "visible in درس / تدرس / دراسة", but دراسة appears nowhere in src/course/alkitaab1.ts (grep). The lesson shows past/present and past/maSdar pairs (cited in the table), but no single verb in past, present and maSdar, which is how the map words the point ("studying a verb (past, present, maSdar)").
  Fix: add to VOCAB_AK1B `الدراسة: { voc: 'الدِّراسَة', tr: 'ad-dirāsa', en: 'studying, studies' }`, the same entry as TO-11's vocab-ak2b.ts:51, so the merge dedupe is trivial. Add `const studyImportant = S('Studying is important.', 'الدراسة', 'مهمة');` with a ch8 item that uses it, and a ch8 drag item `match(['درست', 'أدرس', 'الدراسة'])`. Add الدراسة to ch8 `words` if wanted (21 to 22 words), and correct report line 59.

- [MINOR] Scope, titleAr. TO-08 section 3 says to retitle with your own wording "(English `title`, Arabic `titleAr`, `goal`)" where the theme changes. Chapters 10 and 12 changed `title` and `goal`, but `titleAr` stays الدرس العاشر / الدرس الثاني عشر. The seat disclosed this and gave a reason: every chapter uses the lesson-number label.
  Fix: PM ruling. Recommended: keep the number label module-wide for consistency and record it as a ruling. No seat change is needed if the ruling is made.

- [MINOR] Arabic style, ch8 D4 (:776, kept line): ما سافَرْتُ ... أَبَدًا. The classical "never" for the past is قَطُّ. أبدًا with a negated past is common in modern MSA, so this is polish only.
  Fix (optional): voc 'أَنا ما سافَرْتُ إِلى أُورُوبّا قَطُّ!', tr 'anā mā sāfartu ilā ūrūbbā qaṭṭu!'.

- [MINOR] User-facing English, ch7 goal (:643): "start a sentence with where or who has something: عندي امتحان" is hard to follow. The phrase came from the old goal, and the seat rewrote that line.
  Fix: 'Say who is oldest, youngest, or most important with the superlative, talk about the final high school exam, and say what someone has with عند first: عندي امتحان.'

Count: CRITICAL 0, MAJOR 2, MINOR 9.

ARABIC REVIEW (item 3)

Scope: all 67 dialogue lines in chapters 6 to 13: 40 new or changed and 27 kept verbatim from 9bf5ef8 (script comparison). All 107 sentence builders from :414 to the end (about 96 S() constants plus the inline S() answers). All 22 Arabic respond and toEnglish prompts, and all 18 toArabic answers. All 83 VOCAB_AK1B entries for voc, tr and gloss. Each was checked for grammar, agreement, case endings in the vowelling, verb forms, full vowelling, transliteration against the vowelled text, and English accuracy and naturalness.

What holds up well, and why (checked, not assumed): سِتُّ غُرَف :977 (number 3 to 10 takes the opposite gender to غرفة). كَمْ أُخْتًا :629 and كَمْ غُرْفَةً :974 (accusative singular tamyiz). لِأَنَّ دَرَجاتِهِ :668 (sound feminine plural accusative in kasra). ما رَأْيُ أَبِيكِ :1227 (genitive of أب as one of the five nouns). أَلَمْ تَشْتَقْ :1328 (hollow verb shortened in the jussive). بَلى :1331 (yes to a negative question). مِصْرَ :1335 (diptote genitive in fatha). لَنْ تَنْدَمِي :1237 (subjunctive drops the nun). لٰكِنَّ شَقَّتِي :989 and لٰكِنَّ أَصْدِقائِي :1338 (accusative implied on the ي suffix). وَلَيْسَ عِنْدَهُ وَقْتُ فَراغٍ :547 (nominative noun of ليس). عِنْدَهُ امْتِحانُ الثّانَوِيَّةِ العامَّةِ :661 (nominative with a genitive idafa). Pausal forms at sentence ends follow the house convention. Transliteration matches the vowelling in all 67 lines; hamzat wasl elision is handled correctly (ʿindahu mtiḥānātun, mā raʾyu abīki).

Seat's three flagged points:
1. Ch7 cultural fact (الثانوية العامة grades decide university entry in Egypt): correct. Egyptian faculty admission (تنسيق) is set by minimum Thanaweya Amma scores. Maspero, 2022-08-25, lists phase-two minimums: "الحد الأدنى للقبول بكلية الاقتصاد والعلوم السياسية جامعة القاهرة، 354 درجة بنسبة 86.3%" (www.maspero.eg/egypt/2022/08/25/267857/). Note: الثانوية العامة is a series of exams, so "he has the thanawiyya exam tomorrow" (:661) reads as its first paper. That is acceptable.
2. Ch9 هذا الدرس الأول: not accepted for "This is the first lesson". See MAJOR 1.
3. Ch10 لو كان عندي ... لكنت: correct. See MINOR (ch10) for the optional كانت.

VOCAB_AK1B (83 entries): with harakat stripped, every voc equals its key (vitest "vowelled forms spell the same word as their key" passes). Every tr matches its voc. Every gloss is accurate for the lesson's use. The only finding is كرة القدم (MINOR above). Glosses checked for meaning: أذاكر udhākir "I study (for exams)", العشاء al-ʿashāʾ "dinner" (not العِشاء, the prayer), لو "if (for something not real)", الغربة "living far from home", زميل "classmate, colleague": all right.

IP CHECKS (item 2, MER-02-security 05)

M1 Source audit. Report SOURCES lists no URLs and four program files (MER-02-intel 02, TO-01-ivv finding 4, DECISIONS, MER-02-security 05). It states "No dictionary was consulted." The P7 statement is present verbatim. No forbidden source class. Clean.

M2 Word-list tie. See AC 2: 0 misses with the method's normalization and full lesson text. Script: /home/claude/ivv-to08/m2.ts.

M3 Name check. Script /home/claude/ivv-to08/m3.py, run on alkitaab1.ts and vocab-ak1b.ts with the method's Latin fold and whole-word list, and its Arabic whole-token pattern with one optional proclitic, a trailing alif, and the لل form for النوري.
- Results: Latin `mona` 33 hits in ch6-13 (every one a `line('Mona', ...)` speaker field), plus 17 `mona` and 1 `muna` in ch1-5 (baseline). Arabic منى 1 hit (ch1-5 baseline, :113). Tier A hits: 0.
- No ibrahim, ghassan or إبراهيم anywhere. Mona is in no engagement story; the ch12 story is a scholarship decision. Tier B rule passes.
- The only other named person in ch6-13 is Sami (سامي, Qalam's own cast). رحمها الله is the P8 formula; the key is already in vocab.ts:318 in the baseline, and the whole-token pattern does not match مها inside it.
Result: 0 FAIL.

M4 Exact-phrase web sample. 10 longest ch6-13 dialogue lines (D1 to D10) and 5 random exercise sentences of 5 or more words (R1 to R5), picked by /home/claude/ivv-to08/m4pick.ts with seed 20261206 from 32 candidates. Each was searched in quotes, unvowelled (WebSearch, 2026-12-06).

| # | Query (in quotes) | Result |
|---|-------------------|--------|
| D1 | أعود إلى البيت الساعة السابعة، وأتناول العشاء، ثم أنام الساعة الواحدة والنصف | Generic: patient.info sleep article, safahat.org novel chapter, Yaqeen, British Council, Al Jazeera, Dar al-Ifta. No Al-Kitaab tie. |
| D2 | يدرس الطلاب في الكلية، ويدرس هو أيضا. وأنت، لماذا تدرسين العربية؟ | MSU open textbook, Gothenburg interview, Arizona CERCLL, LibreTexts, and Arabic Without Walls (UC Davis) alifbaa_unit1 phrases page. IV&V opened the UC Davis page: it does not contain the line or a close variant (only short phrases such as أدرس), and it names no textbook. Generic. No tied hit. |
| D3 | في البداية كانت صعبة، لكني تعلمت الكثير. وأمي تقول إنها فخورة بي | English personal-essay pages (CUNY, Oxford, Malala). Generic. |
| D4 | نعم، عنده امتحان الثانوية العامة غدا. هو أهم امتحان في مصر | Egyptian news on the thanawiyya (akhbarelyom, elwatannews, elbalad, arabicpost). Generic. |
| D5 | كانت جدتي، رحمها الله، تقول إنه أذكى واحد في العائلة | Al Watan, Al Jazeera blog, Al Etihad, Arabic Post. Generic. |
| D6 | لا أتناول الفطور عادة، لذلك أنا جائع دائما في الدرس الثاني | English breakfast articles, SEP Mexico "I'm hungry". Generic. |
| D7 | تخصصي الآن الاقتصاد. أقرأ بالعربية وأستعمل القاموس كثيرا | University PDFs, for9a, studyshoot, businessenglishpod. Generic. |
| D8 | أنا أكبر إخوتي. أخي الصغير في السنة الأخيرة من المدرسة | diwanalarab, English sibling essays. Generic. |
| D9 | طبعا! إذا كان عندي وقت، أسافر إلى القاهرة في الصيف | Cairo travel guides (Lonely Planet, Scoop Empire, Enterprise). Generic. |
| D10 | ابن عمي معيد في الجامعة، وليس عنده وقت فراغ أبدا | Al Jazeera blog, Al Watan, Arabic Post, alukah, islamweb, and one Google Docs export (docs.google.com/document/d/1Sid4Gt_vAWZY9afkvxF6dRW6EwEvRja4-GLUmjAeLuM) that could not be opened (see LIMITS). Follow-up exact queries "ابن عمي معيد في الجامعة" (Okaz, Al Watan, Ahram, university PDFs) and "وليس عنده وقت فراغ أبدا" (Okaz, Goodreads, Al Watan, Al Bayan) did not return that document. No Al-Kitaab tie visible. |
| R1 | أحب السفر في وقت الفراغ (ak1-c6) | Asharq al-Awsat, Arabic Post, SheCodes pages. Generic. |
| R2 | أعرف الطالب الذي يدرس العربية (ak1-c11) | University of Oregon open intro Arabic text, Preply tutor pages, lingua.com, sublearn. Generic; none is Al-Kitaab. |
| R3 | إذا كان الجو جميلا نذهب إلى البحر (ak1-c10) | Met Office, Malta beach news, Irish Examiner. Generic. |
| R4 | أريد وظيفة جيدة في المستقبل (ak1-c8) | Al Jazeera careers, EF blog, Bayut, Sabbar. Generic. |
| R5 | القاهرة أكبر مدينة في مصر (ak1-c7) | Marefa, Mawdoo3, Wikipedia, OSM. Generic encyclopedic fact. |

Result: 0 tied hits.

M5 Gloss spot check. All 83 entries were read (more than the 30 required). Glosses are short, lowercase, and in the seat's own wording. Every parenthetical has a vocab.ts precedent: "(I)" as in أزور :355, "(after ...)" as in كان :356, "(with a feminine word)" as in الماضية :332, "(woman)" and "(feminine)", and "(I feel shy)" mirroring بالسعادة :370. New variants in the same style ("(Egypt)", "(with إلى)", "(in the past)", "(for exams)") introduce no new notation. No question goes back to the seat. 83 of 83 in house style.

CHECKS RUN (each from `cd /home/claude/wt/TO-08 && ...`)

- `npx vitest run` -> Test Files 11 passed (11); Tests 82 passed (82); 20.4 s.
- `npx tsc --noEmit -p .` -> exit 0, no output.
- `npx eslint src --max-warnings 0` -> exit 0, no output.
- `npx prettier --check src` -> "All matched files use Prettier code style!".
- `npm run build` -> vite 5.4.21, dist/index.html 522.75 kB, built in 4.43 s. sha256 before and after 1566a93dfb92644ebeaa02df2f29df8ba1444eafd6a96d9cde445c2e78a56554, equal to `git show HEAD:dist/index.html | sha256sum`; `git status --porcelain` unchanged. The build reproduces the committed dist.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Part One"` (run 1, 19:08 to 19:11, load 7.5 to 11.9) -> 1 failed, "Test timeout of 180000ms exceeded", page.evaluate at course-writing.spec.ts:32, 3.2m. Log /home/claude/ivv-to08/pw-run1.log.
- Same with `--timeout=600000` (run 2, 19:11 to 19:15, load 10.7 to 15.3) -> 1 failed, the same 180000 ms timeout, 3.2m: the in-test `test.setTimeout(180_000)` (:108) overrides the CLI value. Log /home/claude/ivv-to08/pw-run2.log.
- IV&V copy (/home/claude/ivv-to08/copy, a tar copy of the worktree with only :108 changed to 900_000, node_modules symlinked, the same committed dist) -> "✓ everything in Al-Kitaab Part One passes when written correctly (4.1m)", 1 passed, load 7.7 to 8.1. Log /home/claude/ivv-to08/pw-run3-copy.log.
- `npx vite-node /home/claude/ivv-to08/items.ts` -> Part One scored (mode, word) items 416 (matches the report). 167 ch6-13 write texts, longest 8 words, 0 over 8.
- `npx vite-node /home/claude/ivv-to08/m2.ts` -> per lesson as in AC 1 and 2; TOTAL M2 misses 0; VOCAB 415, VOCAB_AK1B 83.
- `python3 -I /home/claude/ivv-to08/m3.py <alkitaab1.ts> <vocab-ak1b.ts> 413` -> Tier A hits [].
- `npx vite-node /home/claude/ivv-to08/m4pick.ts` -> sample above.
- Chapters 1 to 5 diff and file list: see the paragraph above the IP result.
- Key overlap with other seats (comparison of vocab files): 8 shared keys with /home/claude/wt/TO-10/src/course/vocab-ak2a.ts and 9 with /home/claude/wt/TO-11/src/course/vocab-ak2b.ts, all with identical voc. Only the glosses differ (أجد, يتكلم, أشتاق, الغربة, عملا). 0 shared with TO-09's vocab-ak1a.ts. This confirms report LIMITS 2.

NOTES FOR THE PM (not counted as findings against the seat)

- AC 5 headroom. Part One now asks the scorer for 416 items in a single test with a fixed 180 s limit. IV&V measured 4.1 min at load 8 here; the seat measured 161 s at load 7. On an idle 2-core runner it may pass, but the margin is thin. A per-module timeout scaled by item count, or one test per lesson, is an ENGINEERING change outside TO-08.
- Merge. Spreads of VOCAB_AK1B, VOCAB_AK2A and VOCAB_AK2B override each other silently (no TypeScript error for duplicate keys across spreads). Keep one definition of each of the 17 shared keys, as the seat proposes. If MINOR 6 is fixed with الدراسة, use TO-11's identical entry.
- CLAUDE.md asks for a CHANGELOG Unreleased entry for learner-visible changes. TO-08's deliverable list excludes it; the seat drafted the text in its report (NOT DONE). README line 26 also names the old chapter 10 and 12 themes.

LIMITS

- AC 5 cannot be closed on this machine: the unmodified spec needs a quiet machine or CI (R-22). Scoring itself was verified in the IV&V copy.
- M4 D10: one search result, a Google Docs export, could not be opened. WebFetch failed at the googleusercontent redirect, and curl to docs.google.com was refused by the egress proxy (403). Its content and any tie to Al-Kitaab are unverified. Narrower exact queries of both halves of the line did not return it, and the line uses no wording from the published chapter title (معيد بكلية التجارة), so IV&V counts it as untied. The PM can open the link in a browser to close this.
- IV&V can only judge book originality through M3 and M4. Under P6, IV&V did not open the books or any word list to compare lines.
- The Arabic review is one reviewer's judgement against standard MSA usage. The two MAJOR findings rest on the standard هذا هو / هذه هي rule for "This is the ...".
