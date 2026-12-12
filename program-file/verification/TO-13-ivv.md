VERDICT: PASS WITH FINDINGS | TO-13 | round 1 | confidence: high

Deliverable: worktree /home/claude/wt/TO-13, branch wt/TO-13, HEAD 8c94baa (66b257f content, 8c94baa dist) on base 4a5b407. Files reviewed: src/course/alkitaab3b.ts, src/course/vocab-ak3b.ts, and the wiring lines in src/course/vocab.ts and src/course/index.ts. Seat report: reports/TO-13-report.md. Standard: CONTENT-STANDARD.md; rulings R-03, R-13, R-17, R-21, R-22, R-23; IP rule MER-02-security 05; map MER-02-intel 04 (v2).

IV&V did not modify the worktree. Every write (build, browser runs, scripts) happened in a copy at /home/claude/scratch/ivv-TO-13/repo made with `git archive HEAD`. After all checks `git -C /home/claude/wt/TO-13 status` reports a clean tree at 8c94baa. (The `node_modules` line that showed as untracked at the start is now hidden by an entry in /home/claude/qalam/.git/info/exclude dated 19:59:30. IV&V did not write that file.)

Summary: the build reproduces the committed dist byte for byte. tsc, eslint and prettier are clean. vitest shows only the two expected failures. The Part Three scorer spec passes with only its time limit raised (R-22). The IP checks pass. Every grammar point in the map is used visibly and cited correctly. The six factual claims check out against independent sources. The religion, politics and citizenship lessons are neutral. Colloquial forms appear only in lesson 6. The Arabic is of high quality: across 60 dialogue lines, 145 exercise items and 192 VOCAB entries, IV&V found no CRITICAL or MAJOR language error. There are five MINOR findings.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | IV&V script tools/ivv.ts. Lessons ak3-l6 to ak3-l10 are numbered 6 to 10. Words: 22/24/26/26/28, with 0 keys missing from VOCAB. Dialogue: 12 lines in each lesson, Faris (m) and Lina (f). Parts written/drag/listen/together: 7/7/7/8 in each lesson. Writing sentences of 5 to 8 words per lesson: 4/5/5/9/7. The longest writing item is 8 words. |
| 2 | MET | M2 rerun by IV&V with the exact method (strip U+064B..U+065F, U+0670, U+0640; map إ أ آ ٱ to ا; text = dialogue voc + every Arabic string in parts): 0 misses in all five lessons. 0 overrides of base vocab.ts keys. All 192 VOCAB_AK3B written forms occur in this half's text. |
| 3 | MET | Every point in the map for lessons 6 to 9 has at least one cited dialogue line and one cited exercise line. Each report line number was checked against 66b257f and is correct. Case is visible where it matters (table below). Lesson 10 has no grammar on S5 and reviews lessons 6 to 9. |
| 3b | MET | Lesson 7 gives three attributed positions, and the host's guest declines to choose (D12 :341). Lesson 9 gives a shared principle, then two emphases and a middle view (D2, D4, D6). Lessons 8 and 10 weigh costs and benefits, and claims are attributed (يقال, بعض الخبراء). No religion, state, party or group is praised or blamed. |
| 4 | MET | `npx vitest run` in the worktree: Test Files 1 failed, 10 passed (11); Tests 2 failed, 80 passed (82). The two failures are the expected ones: "have unique ids and numbers in order" (expected 6 to be 1: lessons 1 to 5 are absent) and "modules are numbered in study order" ([1,2,3,5] vs [1,2,3,4]: MODULE_AK2 is absent). |
| 5 | MET (R-22) | The official spec at 180 s timed out in page.evaluate under load average 10 to 13 (3.2 min, recorded). A copy outside the worktree, identical except `test.setTimeout(1_800_000)` (diff shows only line 108): "everything in Al-Kitaab Part Three passes when written correctly" 1 passed (5.6m) under load average 12 to 22. No word failed, and the scorer and thresholds are untouched. |
| 6 | MET | Report SOURCES: no URL consulted, plus the exact P7 statement "No book text, book word list, or third-party copy of either was open while writing." M1 clean. |
| 7 | MET | U+2014 and U+2013 count 0 in alkitaab3b.ts and vocab-ak3b.ts. The vocab.ts and index.ts diffs add none. |
| build | MET | `npm run build` in the copy: exit 0. dist/index.html sha256 4c348418d7ad49d55fc0225e4e741c7c2912a7e5c6be36c168d75cd818658b66 matches the worktree file and the HEAD blob (`cmp` identical). |
| static | MET | `npx tsc --noEmit -p .` exit 0. `npx eslint src --max-warnings 0` exit 0. `npx prettier --check src`: "All matched files use Prettier code style!" |

IP result, Al-Kitaab Part Three lessons 6 to 10 (MER-02-security 05): PASS.
- M1 is clean (no URL, P7 present).
- M2 has 0 misses.
- M3 has 0 hits across 2,199 Latin and 2,079 Arabic fields, Tier A and B, with the whole-token Arabic pattern and the NFD-folded Latin variants. Speakers are Faris and Lina, one cast across the half (R-17, R-21).
- M4 has 0 tied hits in 15 queries.
- M5: 30 entries checked, 28 in house style, 2 gloss defects (MINOR 1 and 2), plus one notation question (MINOR 3).

FINDINGS

- [MINOR] Gloss misleads on person and number: vocab-ak3b.ts:105 `تسيطر: { ..., en: 'they control (feminine)' }`. تُسَيْطِر is third person feminine singular (or "you control"). It agrees with الشركات only because a plural of things takes feminine singular agreement. As written, the gloss reads like a feminine plural form (يُسَيْطِرْنَ).
  Fix: en 'it controls (feminine); they control (with a plural thing)'. This follows the file's own pattern for تنتشر and ترتفع.

- [MINOR] Gloss usage note is wrong for the word's only use: vocab-ak3b.ts:140 `الأمازيغية: { ..., en: 'Amazigh (after a feminine word)' }`. In `amazighOfficial` (alkitaab3b.ts:78) الأمازيغية لغة رسمية في المغرب, it stands alone as the noun subject. It does not follow a feminine word.
  Fix: en 'Amazigh (the language)'.

- [MINOR] Where colloquial forms appear is not stated in full, and their gloss notation is new. The report (LIMITS, "Grammar-name reading") places the colloquial forms in dialogue D10 (:168) and the drag match (:222-226), and says they are not writing items. IV&V confirms both places, and no other colloquial token occurs in any dialogue or exercise (token scan). The report does not say that both forms are also among lesson 6's taught `words` (alkitaab3b.ts:206-207) and are VOCAB entries (vocab-ak3b.ts:44-45). Once R-08's generated New words nodes land, they will be presented as new vocabulary in an MSA lesson. The labels "(Egyptian)" and "(Syrian)" appear nowhere else in vocab.ts, so under M5 they go back as a question.
  Fix: the PM decides one of two options. (a) Keep them as words, and add one line to the report listing `words` and VOCAB as a third place. (b) Remove 'اتكتب' and 'انكتب' from the lesson 6 `words` list and keep the VOCAB entries for the match. Lesson 6 then has 20 words, which still meets AC 1; M2 is unaffected. In both cases the seat confirms the dialect labels, or changes them to "(Egyptian colloquial)" and "(Levantine colloquial)".

- [MINOR] Word list counts an inflection of an earlier word as new: lesson 10 `words` includes 'بدأنا' (alkitaab3b.ts:825). Lesson 9 already teaches the base form 'بدأ' (:656), and the standard asks for "base forms where possible".
  Fix: drop 'بدأنا' from the lesson 10 `words`. That leaves 27. The VOCAB entry stays for `beganPanels` and the dialogue, and M2 is unaffected.

- [MINOR] Report accuracy: in AC 3, lesson 10's review list cites "diptotes: مَناطِقِ, the genitive in idafa in D3". A diptote in idafa takes kasra like any noun, so D3 does not show diptote behavior. No AC depends on it, because lesson 10 has no grammar on S5.
  Fix: drop the diptote item from the lesson 10 list, or cite a line where a diptote shows fatha for kasra or lacks tanwin. Lesson 8 D7 (:470) فَوائِدَ is one such line, though it is not in lesson 10.

Count: CRITICAL 0, MAJOR 0, MINOR 5.

GRAMMAR MAP (item 4). S5 was re-fetched by IV&V (press.georgetown.edu/book/Al-Kitaab-Part-Three-with-Website, Table of Contents). It prints exactly the items in the map. Line numbers refer to alkitaab3b.ts at 66b257f and were each opened.

| Lesson | Map item | Dialogue line (case visible) | Exercise line |
|---|---|---|---|
| 6 | The undeclinable | D6 :144 في مَدارِسَ كَثِيرَةٍ (genitive fatha, no tanwin, beside كَثِيرَةٍ) | drag toEnglish :232 في مَدارِسَ كَثِيرَةٍ |
| 6 | Subjunctive, remember and expand | D4 :137 لَنْ تَمُوتَ; D8 :156 أَنْ نُشَجِّعَ ... كَيْ يُحِبُّوا | :231 كي يحبوا with يحبون as distractor; toEnglish :270 لَنْ تَمُوتَ |
| 6 | Absolute object | D4 :137 تَغَيَّرَتْ تَغَيُّرًا كَبِيرًا; D9 :162 تَخْتَلِفُ اخْتِلافًا; D2 :125 أُحِبُّهُ حُبًّا | `languageChanged` :28, `dialectsDiffer` :29 (accusative baked into the citation forms تَغَيُّرًا, اِخْتِلافًا) |
| 6 | infaʿala / itfaʿala, Syrian and Egyptian | D10 :168 «اِتْكَتَب» ... «اِنْكَتَب» ... «كُتِبَ»; D11 :174 اِنْقَسَمَ (MSA form VII) | match :222-226; `listenersSplit` :32 |
| 7 | Negation and gender | D2 :291 لا شَكَّ; D12 :341 لا جَوابَ; D8 :322 لَيْسَتِ الصُّورَةُ | toEnglish :386 لا شَكَّ; toArabic :384, :385 with the opposite gender ليس/ليست and بسيط/بسيطة as distractors |
| 7 | Passive with the hollow verb | D7 :316 يُقالُ; D9 :328 يُخْتارُ; D10 :334 تُقامُ | toEnglish :387 تُقامُ; heard :395 يُخْتارُ, :400 يُقالُ; `turnoutHigh` :51 قيل |
| 8 | Quadriliteral verb | D4 :452 يُبَرْمِجُ; D5 :458 أَنْ تُسَيْطِرَ; D8 :476 تُرْجِمَتْ; D12 :495 أَنْ نُتَرْجِمَ | toEnglish :544 تُرْجِمَتْ; heard :560 يُسَيْطِرُ; match :540 |
| 9 | Object of purpose | D8 :629 رَغْبَةً في التَّعارُف; D12 :643 حِرْصًا عَلى الحَيّ | toEnglish :688 رَغْبَةً; :730 حِرْصًا; `taxesRespect` :79 |
| 9 | Verbs of initiation | D10 :636 بَدَأَ ... يَلْتَقُونَ، ثُمَّ أَخَذُوا يُنَظِّمُونَ; D12 :643 شَرَعَ النّاسُ يَتَعاوَنُونَ | toEnglish :690; heard :709; `peopleCooperate` :81, `youthOrganize` :76 |
| 9 | "The Form of '': Deepen and Expand" (name blank on S5) | none, correctly. Per the map, no claim is built on a blank name. | n/a |
| 10 | none on S5 | review: D3 :759 يُقالُ, D4 :765 أَنْ نُحافِظَ, D6 :777 انْتِشارًا, D7 :783 بَدَأْنا نُرَكِّبُ, D12 :808 حِرْصًا | `saveEveryDrop`, `solarSpreading`, `beganPanels`, `plantTrees` |

Lesson 7 reading: S5 prints "Negation and Gender". The seat reads it as لا النافية للجنس ("jins" rendered "gender"), and also teaches ليس and ليست agreeing in gender. Both readings are visibly used, so the criterion is met whichever the book intends.

FACTUAL CLAIMS (item 4). IV&V checked each claim against its own sources. All six are true as worded.
1. Egyptian it- passive and Levantine in- passive (D10 :168). Wikipedia "Egyptian Arabic" gives Form VIIt as the passive class of Form I (itnása "be forgotten", itbá:ʕ "be sold"). adrosverse.com/?p=14554 (Levantine) gives the Form I passive prefix in- and the example inkatab "was written". TRUE.
2. Amazigh is an official language in Morocco (`amazighOfficial` :78). Constitution of 2011, Art. 5 (constituteproject.org/constitution/Morocco_2011): "Tamazight constitutes an official language of the State". TRUE.
3. Very large solar plants in Morocco (D6 :777). en.wikipedia.org/wiki/Noor_I: "At 510 MW, it is the world's largest concentrated solar power (CSP) plant"; 582 MW planned in all. TRUE.
4. The region is among the poorest in water (D3 :759, attributed with يقال). World Bank blog "By the numbers: Facts about water crisis in the Arab world": "the world's driest region with 12 of the world's most water scarce countries". TRUE.
5. In many schools the sciences are taught in French or English (D6 :144). TIMSS 2015 Encyclopedia, Lebanon: from the third cycle "teaching is conducted in a foreign language (French or English)". Morocco framework law 51-17, art. 31 (axl.cefan.ulaval.ca): language alternation, with foreign languages especially in scientific and technical fields. TRUE as hedged ("in many schools").
6. Elections every four or five years in most of the countries (D10 :334). Morocco's House of Representatives: five-year terms (Wikipedia). Jordan: four-year terms (Wikipedia, Parliament of Jordan). Supported. See LIMITS.

NEUTRALITY (item 4)
- Lesson 7 is attributed throughout: "بعضهم يريد فصل الدين عن السياسة" (D4); "يرى آخرون أن الدين مصدر مهم للقيم والقوانين، وكثيرون في الوسط" (D6). The youth claim is reported with يقال and answered with a mixed picture (D7, D8). The guest closes with "عملي أن أصف المواقف، لا أن أختار بينها" (D12). Both positions are written back to back in the together part (:415-416). Generalizing "Islam" to "religion" keeps the lesson neutral.
- Lesson 9 states a common principle, equal rights before the law (D2, `noDifference`). This principle is in the constitutions of the region, and D4 marks it as the point of agreement. The lesson then presents two emphases (shared national identity; each group's language right) and a combined view (D6). The neighborhood story is about cooperation, and it names no group.
- Lessons 8 and 10 present fear, benefit and unequal gains (D5-D10, "سلاح ذو حدين"). Responsibility is attributed to "بعض الخبراء" (D10 :796).
- No sensitive line takes a side.

COLLOQUIAL FORMS (item 4). Only اتكتب and انكتب appear, in lesson 6 D10 (:168, quoted, beside MSA كُتِبَ) and the drag match (:222-226). They are not writing items: the scorer spec's item set holds neither (`itemsOf` collects `write` items only). They are also in lesson 6 `words` and VOCAB, which the report does not mention (MINOR 3). A token scan of all dialogue and exercise Arabic for common Egyptian and Levantine markers (مش, هيك, عشان, دلوقتي, بدي, ليش, شو, كتير, منيح, ازاي, فين, لسه, بس, كده) found nothing else.

ARABIC REVIEW (item 3)

Scope:
- all 60 dialogue lines (D1 to D12 in each of the five lessons);
- all 145 exercise items, about 92 distinct Arabic sentences, including every writing sentence, every toEnglish prompt and every heard line;
- all 192 VOCAB_AK3B entries.
Each was checked for:
- grammar, meaning agreement, case and mood endings, and verb forms;
- full vowelling;
- transliteration against the vowelled text;
- English accuracy;
- naturalness and register.

Method:
- Read each line in the source. Scripted aids are in /home/claude/scratch/ivv-TO-13/tools.
- A vowelling heuristic flags any consonant without a mark that is not word-final, not before a long vowel letter, and not the article. On dialogue and exercise lines it raised only false positives (mark order after shadda).
- Every sun letter after ال carries shadda. There is no tanwin fatha without its alif, and no tanwin placed on the alif.
- course.test.ts confirms every voc spells its key.

Points a demanding teacher checks, all correct:
- Diptote genitive مَدارِسَ beside triptote كَثِيرَةٍ (L6 D6). Diptote accusative فَوائِدَ after لكنّ, with the fronted predicate لِلْعَوْلَمَةِ (L8 D7).
- Triptote أفعال and فُعّال plurals with tanwin: آراءً (L7 D4), قُرّاءً جُدُدًا (L8 D8).
- إنّ after يقال and يقول (L6 D3, L7 D7).
- Number agreement: أَرْبَعِ سَنَواتٍ أَوْ خَمْس (L7 D10).
- Subjunctive: كَيْ يُحِبُّوا with the alif after the dropped nūn (L6 D8). وَلا نَكْتَفِيَ coordinated under أن (L8 D12).
- لا of the whole kind with its adjective in the accusative, لا جَوابَ واحِدًا (L7 D12, an accepted option for the adjective of an undeclined noun after لا).
- Linking kasra: لَيْسَتِ الصُّورَةُ, أَوِ الإِنْجِلِيزِيَّة, انْتَقَلَتِ المَصانِع.
- Hollow passives يُخْتارُ, تُقامُ, قِيلَ.
- Feminine singular agreement with plurals of things: تَخْتَلِفُ اللَّهَجاتُ, وَجَدَتْ for روايات, حُقُوقٌ وَواجِباتٌ مُتَساوِيَةٌ.
- The idiom سِلاحٌ ذُو حَدَّيْن.
- Pausal endings at sentence end, keeping house style for tanwin fatha (as alkitaab1.ts:838).
- Transliteration matches the vowelling throughout, including assimilation, wasl and pausal forms.
- English renderings are accurate. No register slips: the dialogue is educated broadcast MSA throughout.

Noted, not graded:
- L6 D10 ends on the quoted citation form كُتِبَ (final fatha). The colloquial forms beside it are pausal. As a quoted verb citation this is acceptable.
- L8 D9 مِنْها points back past وَالعَمَل to العولمة. Gender makes the reference unambiguous.
- آراء is vowelled آرَاء in VOCAB (vocab-ak3b.ts:54), with a redundant fatha before alif, and آراءً in the dialogue. Both are correct.

M4 EXACT-PHRASE SAMPLE. All 15 queries used the unvowelled text in quotes. The engine returned topical pages, not phrase matches, and none ties a line to Al-Kitaab.
- 10 longest dialogue lines:
  - ak3-l8 D10 "الفوائد لا توزع بالتساوي. بعض العمال خسروا أعمالهم عندما انتقلت المصانع": trade economics pages, no tie
  - ak3-l10 D6 "الطاقة الشمسية تنتشر انتشارا سريعا، وفي المغرب محطات شمسية كبيرة جدا": Al Jazeera and attaqa news on Moroccan solar, no tie
  - ak3-l9 D4 "في المبدأ نعم، وفي التفاصيل لا. بعضهم يركز على الهوية الوطنية المشتركة": Pew, Brookings, no tie
  - ak3-l9 D8 "في حينا جيران من مدن وأديان ولغات مختلفة، فشاركت رغبة في التعارف": Gulf News and community pages, no tie
  - ak3-l9 D6 "يركز آخرون على حق كل جماعة في لغتها، ويجمع كثيرون بين الرأيين": language-rights papers, no tie
  - ak3-l7 D12 "لا جواب واحدا هنا. عملي أن أصف المواقف، لا أن أختار بينها": moral-dilemma pages, no tie
  - ak3-l9 D12 "شرع الناس يتعاونون أكثر، وصاروا يحضرون اجتماعات البلدية حرصا على الحي": civic news, no tie
  - ak3-l10 D10 "يرى بعض الخبراء أن الحكومات والمصانع هي المسؤولة الأولى": pollution responsibility articles, no tie
  - ak3-l9 D2 "هي حقوق وواجبات متساوية لكل المواطنين، مهما كان دينهم أو لغتهم": Algerian e-learning and BYU toolkit pages, no tie
  - ak3-l7 D6 "يرى آخرون أن الدين مصدر مهم للقيم والقوانين، وكثيرون في الوسط": Pew and Al-Watan pages, no tie
- 5 sentences of 5 or more words. They were picked by a seeded draw (LCG, seed 13) from a pool of 34 (tools/m4.ts):
  - "أترجم مقالات من الفرنسية إلى العربية": translation journals, no tie. (It was first run with the word Al-Kitaab outside the quotes, then rerun plain: no tie either way.)
  - "تختلف اللهجات اختلافا كبيرا": dialect articles, no tie
  - "يجب أن نحافظ على كل قطرة ماء": water-saving pages, no tie
  - "يعمل أخي مبرمجا في شركة أجنبية": job forums, no tie
  - "يرى بعض الخبراء أن الحكومات هي المسؤولة الأولى": World Bank and governance pages, no tie
- One extra probe combined three idioms with "Al-Kitaab Part Three" and "quizlet". It returned general Al-Kitaab pages and a Brainscape deck titled "Alkitaab 3 Chapter 10". The match was on the book name only, with no phrase shown. IV&V did not open the deck (P6 forbidden class), and it is not a tied hit.

M5 GLOSS SPOT CHECK. 30 entries were checked against vocab.ts style:
الفصحى, العامية, اللهجات, مدارس, حروف, نشجع, يحبوا, تموت, تغيرا, اختلافا, انقسم, اتكتب, انكتب, حساس, استطلاع, آراء, فصل|separate, يقال, يختار|pass, تقام, سهلا, تسيطر, ترجمت|pass, نفسها, للعولمة, الأمازيغية, رغبة, حرصا, إعادة التدوير, المياه.
- 28 are short, lowercase and in house notation. "(after X)" exists in base, as in (after كان) and (after قال).
- تسيطر and الأمازيغية are wrong (MINOR 1, 2).
- "(Egyptian)" and "(Syrian)" are new notation (MINOR 3).
- The remaining 162 entries were also read, with no further defect.

CROSS-SEAT STATE (for the PM, not findings)
- Duplicate keys: IV&V's scan of every other worktree's vocab-*.ts (tools/dups.ts) reproduces the report's 36 keys and seat lists exactly. Only the two gloss differences the seat named exist: كثيرة vs TO-11, and عن vs TO-12. INT already holds 24 of them.
- index.ts: TO-12's MODULES line is identical to this seat's ([MODULE_AB, MODULE_1, MODULE_AK1, MODULE_AK3]). TO-10 and TO-11 carry MODULE_AK2. The merged line is trivial.
- TO-12 now has five lessons. None of this half's `words` repeat a TO-12 `words` key. Of the nine keys the seat held back for TO-12, seven are taught there. يكتب and القوانين are not in any TO-12 `words` list today, so يكتب is new nowhere in Part Three. The seat flagged this and offered to put it back; recheck at merge.
- Scorer budget: the whole-module test will hold both halves (the seat counts about 296 items per half). This half alone needed 5.6 min under load, and the 180 s limit failed under load, as the seat also recorded. After merge the per-module test is likely to exceed 180 s even in CI. This is a spec item for its owner and the PM, not a content defect (R-22).

CHECKS RUN
- `cd /home/claude/wt/TO-13 && npx tsc --noEmit -p .` -> exit 0
- `npx eslint src --max-warnings 0` -> exit 0
- `npx prettier --check src` -> All matched files use Prettier code style!
- `npx vitest run` -> Test Files 1 failed | 10 passed (11); Tests 2 failed | 80 passed (82); failures: "have unique ids and numbers in order" (expected 6 to be 1), "modules are numbered in study order" ([1,2,3,5] vs [1,2,3,4]). Log: /home/claude/scratch/ivv-TO-13/static.log
- Copy: `git -C /home/claude/wt/TO-13 archive HEAD | tar -x -C /home/claude/scratch/ivv-TO-13/repo` (node_modules symlinked), then `npm run build` -> exit 0, dist/index.html 546.83 kB; `cmp` with the worktree file and with `git show HEAD:dist/index.html` -> identical; sha256 4c348418...8b66 both.
- Official spec in the copy: `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Part Three" --workers=1` -> 1 failed, "Test timeout of 180000ms exceeded" in page.evaluate (3.2m; load 10.0 at start, 11.2 at end). Log: scorer-official.log
- R-22 copy: tests/e2e/course-writing-ivv.spec.ts = the spec with `test.setTimeout(180_000)` -> `test.setTimeout(1_800_000)` (`diff` shows only line 108). Same command -> 1 passed (5.6m), exit 0 (load 12 to 22). Log: scorer-ivv.log
- `npx vite-node ../tools/ivv.ts` (structure, M2, overrides, M3, dashes, vowelling heuristic, colloquial scan) -> see AC 1, 2, M3. Log: ivv-script.log
- tools/base-used.ts: 31 base keys used, and every writing and tile token is a VOCAB key. tools/dups.ts: cross-seat duplicates. tools/cross12.ts: TO-12 words overlap. tools/m4.ts: M4 sample. tools/count.ts: 60 dialogue lines, 145 items.
- Python scan of sun-letter shadda and tanwin-alif spelling over both files -> no defect.
- Web: 17 M4 queries (above); S5 re-fetch; fact sources: constituteproject.org Morocco 2011, en.wikipedia.org Noor_I, blogs.worldbank.org Arab-world water facts, worldbank.org 2023 MENA water press release (does not say "most water-scarce"; the blog does say "driest region"), timssandpirls.bc.edu TIMSS 2015 Lebanon, axl.cefan.ulaval.ca Morocco law 51-17, en.wikipedia.org Egyptian Arabic, adrosverse.com/?p=14554, en.wikipedia.org House of Representatives (Morocco), en.wikipedia.org Parliament of Jordan. elon.io Egyptian passive strategies was read; it mentions t- forms such as اتفتح but not katab.
- Seat checker reports/TO-13-m2-check.ts: its strip class `[ً-ٰٟـ]` covers U+064B..U+0670, which is slightly wider than the method (it also strips U+0660..U+066F, none of which occur here). Same result as IV&V's exact-method run. Not graded.
- `git -C /home/claude/wt/TO-13 status` at the end -> clean, HEAD 8c94baa.

LIMITS
- IV&V cannot compare the content with the books (AR-7). M4 is a sample, and the search engine did not enforce exact-phrase matching. A copied line with no web footprint would not be caught.
- AC 5 is met on the R-22 basis: the same test with only the limit raised. The 180 s run was not observed on a quiet machine or in CI. Final acceptance on a quiet machine and in CI stays with the PM (R-22).
- What lesson 7's "Negation and Gender" means is not confirmed beyond S5's English heading. Both readings are covered.
- This branch has no generated New words part (src/course/types.ts PARTS has four parts), so how the `words` lists, including the two colloquial forms, will be presented could not be observed.
- Fact 6 was checked for Morocco and Jordan only. "Most of them" was not checked country by country.
- Cross-seat observations reflect the other worktrees as of 20:10 to 20:15 and may change.
