# TO-12 report / CONTENT / Al-Kitaab Part Three lessons 1 to 5

## STATUS

COMPLETE, with one browser-test limit under R-22. Five lessons are written, and acceptance criteria 1, 2, 3, 3b, 6 and 7 are met.

- AC 4 (vitest) has one failing test in this worktree. It is the expected module-numbering test, which fails because Part Two (module 4) is not in this branch. An integration copy with TO-10's and TO-11's Part Two files added passes 82 of 82.
- AC 5 (course-writing spec) timed out three times at its 180 s test limit. The load average was 9 to 18 on 2 cores. A temporary copy of the same spec, with only the timeout raised, scored all 330 written words: 0 failed, minimum score 92 (pass mark 60). That copy was deleted afterwards.

Worktree: `/home/claude/wt/TO-12`, branch `wt/TO-12`. It has two commits on top of `4a5b407` and nothing is pushed.

| Commit | Message |
|---|---|
| 9bd066e | content: Al-Kitaab Part Three lessons 1 to 5 |
| 8609a7b | content: rebuild dist for Al-Kitaab Part Three lessons 1 to 5 |

## FILES

- `src/course/alkitaab3a.ts`: `LESSONS_AK3A` holds `ak3-l1` to `ak3-l5`, numbered 1 to 5.
- `src/course/vocab-ak3a.ts`: `VOCAB_AK3A` has 259 entries. It redefines no base key, and every entry is used.
- `src/course/vocab.ts`: one import line, plus `...VOCAB_AK3A,` as the last entry of `VOCAB`.
- `src/course/index.ts`: one `MODULE_AK3` import, and `MODULE_AK3` after `MODULE_AK1` in `MODULES`. The diff is byte-identical to TO-13's, so the two halves merge cleanly. Once Part Two lands, the line becomes `[..., MODULE_AK1, MODULE_AK2, MODULE_AK3]`.
- `dist/index.html`: rebuilt and committed last. A fresh build matches it (`git diff --exit-code dist/index.html` is clean; sha256 2f68deb4...33e3).
- `program-file/reports/TO-12-m2-check.ts`: the M2 and structure script. Run it from the worktree with `npx vite-node`.

### Lessons

Cast: Nabil (m) and Rana (f), two colleagues who make a weekly culture program on the radio. They are the speakers in all five dialogues. No name is from the P4 table.

| Id | Title / titleAr | Theme (own words) | Words | Dialogue | written/drag/listen/together |
|---|---|---|---|---|---|
| ak3-l1 | Writers and their books / الأدب وأهله | a young novelist, prizes, style, Naguib Mahfouz | 26 | 12 | 7/7/7/8 |
| ak3-l2 | Women, work and the law / المرأة بين العمل والقانون | women judges and lawyers, family law, parliament quotas | 26 | 12 | 7/7/7/8 |
| ak3-l3 | Old tales today / حكايات قديمة في زمن جديد | an original folk tale, the hakawati, tales on screen | 27 | 12 | 7/7/7/8 |
| ak3-l4 | Endowments and public institutions / الوقف ومؤسسات المجتمع | waqf, al-Qarawiyyin, hospitals, schools, public fountains | 24 | 12 | 7/7/7/8 |
| ak3-l5 | A new generation / جيل جديد | unemployment, housing, emigration, free time, hopes | 22 | 12 | 7/7/8/8 |

- **Together parts.** Each one mixes in earlier material: lesson 1 reviews Part One (هوايتي القراءة, درست الأدب), and lessons 2 to 5 review the lessons before them.
- **Writing sentences.** Each lesson has 6 to 10 distinct writing sentences of 5 to 8 words. The longest dialogue line is 12 words.

## EVIDENCE

**AC-1. Five lessons, numbers 1 to 5, each with at least 20 words in VOCAB, at least 8 two-voice dialogue lines, and four parts of at least 6 items.** MET.
- Command: `cd /home/claude/wt/TO-12 && npx vite-node /home/claude/qalam/program-file/reports/TO-12-m2-check.ts`
- Result: the output under AC-2.
- Every `words` key resolves in VOCAB (unknown=0).
- The unit test "conversation lines are fully vowelled and use two voices" passes.

**AC-2. M2 word-list tie: zero misses.** MET. The script uses the exact MER-02-security 05 method:
- It strips U+064B to U+065F, U+0670 and U+0640, and maps إ أ آ ٱ to ا.
- The lesson text is every dialogue voc plus every Arabic string in the parts.
- It also reports a stricter "sentenceOnly" count that leaves out match pairs, tiles and build letters. That count is 0 too.

Output, verbatim:

```
ak3-l1 #1 words=26 dialogue=12 speakers=Nabil/m,Rana/f longestLine=10 written=7 drag=7 listen=7 together=8 writing5to8=6 misses=0 sentenceOnlyMisses=0 unknown=0 repeatedAcrossLessons=0 baseKeysInWords=0
ak3-l2 #2 words=26 dialogue=12 speakers=Rana/f,Nabil/m longestLine=11 written=7 drag=7 listen=7 together=8 writing5to8=8 misses=0 sentenceOnlyMisses=0 unknown=0 repeatedAcrossLessons=0 baseKeysInWords=0
ak3-l3 #3 words=27 dialogue=12 speakers=Rana/f,Nabil/m longestLine=12 written=7 drag=7 listen=7 together=8 writing5to8=7 misses=0 sentenceOnlyMisses=0 unknown=0 repeatedAcrossLessons=0 baseKeysInWords=0
ak3-l4 #4 words=24 dialogue=12 speakers=Rana/f,Nabil/m longestLine=11 written=7 drag=7 listen=7 together=8 writing5to8=6 misses=0 sentenceOnlyMisses=0 unknown=0 repeatedAcrossLessons=0 baseKeysInWords=0
ak3-l5 #5 words=22 dialogue=12 speakers=Nabil/m,Rana/f longestLine=11 written=7 drag=7 listen=8 together=8 writing5to8=10 misses=0 sentenceOnlyMisses=0 unknown=0 repeatedAcrossLessons=0 baseKeysInWords=0
VOCAB_AK3A entries=259 redefines-base=0
TOTAL misses/unknown/repeats: 0
```

A second script (`/home/claude/scratch/TO-12/taught.ts`) checks for repeats with other seats:
- It loads TO-08, TO-09, TO-10 and TO-11 lessons. None of my `words` is already a new word in their lessons.
  - Five were found and taken out of my lists during writing: فصل, سهلة, أترك, يشارك and سنتين.
- None of my `words` is a new word in TO-13's lessons 6 to 10 as of this report.

**AC-3. Every grammar point in the intel map (section 04, v2, per lesson from S5) is used visibly.** MET.
- Dialogue lines are quoted vowelled.
- Exercise lines are S() sentences, written unvowelled as learners write them. Where the case shows in the spelling, the exercise was chosen so that it does.

Lesson 1: uses of قد and لقد; the unreal (descriptive) idafa and the superlative أفعل; distinction (tamyiz)
- قد and لقد. Dialogue: D2 "نَعَم، لَقَدْ قَرَأْتُ رِواياتِها الثَّلاثَ كُلَّها." Also D3 "قَدْ فازَتْ" (past) and D11 "قَدْ تَكُونُ الحَلْقَةُ طَوِيلَة" (present, "may"). Exercises: written copy لقد فازت روايتها بجائزة كبيرة, written copy قد قرأت هذه الرواية مرتين, and listen dictate قد تكون الحلقة طويلة.
- Unreal idafa. Dialogue: D6 "هِيَ كاتِبَةٌ سَهْلَةُ الأُسْلُوبِ عَمِيقَةُ الأَفْكار". The case shows: كاتبةٌ has tanwin, and the adjective head سهلةُ has none before its definite complement. Exercises: written recall الرواية سهلة الأسلوب and written copy هي كاتبة عميقة الأفكار.
- Superlative أفعل. Dialogue: D4 "وَهِيَ مِنْ أَشْهَرِ الرِّواياتِ العَرَبِيَّةِ هٰذا العَام", D2 "أَجْمَلُها" and D9 "أَحَبُّ الكُتّابِ". Exercises: written copy هي أشهر كاتبة في بلدها and drag نجيب محفوظ من أشهر الكتاب العرب.
- Tamyiz, in the accusative. Dialogue: D6 "أَكْثَرُ الكُتّابِ الشَّبابِ إِنْتاجًا", D7 "كَمْ كِتابًا كَتَبَتْ" and D8 "عِشْرِينَ قِصَّةً ... أَصْغَرُ مِنِّي سِنًّا". Exercises: drag هو أكثر الكتاب إنتاجا and written recall هي أصغر مني سنا. The alif of the accusative shows in the written word.

Lesson 2: case; the defective noun
- Case. Dialogue: D2 "في الماضِي كانَ عَدَدُ القاضِياتِ قَلِيلًا جِدًّا" (nominative and accusative after كان), D5 "يَرى أَنَّ بَعْضَ القَوانِينِ ..." (accusative after أنّ), D10 "وَيَراها آخَرُونَ غَيْرَ عادِلَة", and D11 "سَنَسْمَعُ الرَّأْيَيْن، وَالمُسْتَمِعُونَ يُقَرِّرُونَ". Exercises, where the case shows in the spelling:
  - together copy سألنا المستمعين عن رأيهم, against listen dictate المستمعون يقررون بأنفسهم
  - together dictate سنسمع الرأيين في الحلقة (dual accusative)
  - written copy في الماضي كان عدد القاضيات قليلا
- Defective noun, in all three cases. Dialogue:
  - D1 "ضَيْفُنا مُحامٍ مَعْرُوف" (indefinite nominative)
  - D2 "في الماضِي" and D7 "دَوْرَ القاضِي" (definite genitive)
  - D4 "يَقُولُ المُحامِي" (definite nominative)
  - D12 "بِمُحامٍ آخَرَ وَبِقاضٍ مُتَقاعِدٍ" (indefinite genitive)
  
  Exercises:
  - written trace أبي محام (ي dropped)
  - written recall أريد أن أصبح محاميا (accusative, ي kept)
  - listen dictate اتصلت بقاض متقاعد
  - written recall تكلمت مع المحامي
  - together match المحامي / القاضي / الماضي / محام

Lesson 3: waaw; the imperative; (يا) أيها; كان and its sisters and narration
- و. Circumstantial و: D3 "كانَتْ جَدَّتِي تَحْكِي لَنا حِكايَةً كُلَّ لَيْلَةٍ وَنَحْنُ في الفِراش" and D7 "خَرَجَتْ وَالقَمَرُ كامِل". The و of oath: D8 "وَاللّهِ قِصَّةٌ مُخِيفَة!". Exercises: written copy حكت الحكاية ونحن في الفراش and drag خرجت والقمر كامل.
- Imperative. Dialogue: D4 "إِذَن، اِحْكِي لِلْمُسْتَمِعِينَ حِكايَةً" and D12 "اُكْتُبُوا لَنا حِكاياتِ جَدّاتِكُم!". Exercises: together recall احكي لنا حكاية من فضلك and written recall اسمعوا هذه الحكاية.
- (يا) أيها. Without يا: D1 "مَساءُ الخَيْرِ أَيُّها المُسْتَمِعُونَ الكِرام". With يا: D12 "وَأَنْتُمْ يا أَيُّها المُسْتَمِعُون". Exercise: drag and together copy أيها المستمعون اكتبوا لنا حكاياتكم.
- كان and its sisters in narration. Dialogue:
  - D3 "كانَتْ جَدَّتِي تَحْكِي" (habitual past)
  - D5 "كانَ يا ما كانْ، كانَتْ في قَرْيَةٍ بِنْتٌ ذَكِيَّةٌ"
  - D7 "ظَلَّتْ تَمْشِي"
  - D9 "فَصارَتْ بَطَلَةَ القَرْيَة"
  - D10 "ما زالَ مَوْجُودًا"
  - D11 "أَصْبَحَتْ أَفْلامًا"
  
  Exercises:
  - written copy كانت جدتي تحكي لنا حكاية كل ليلة
  - written copy صارت البنت بطلة القرية
  - written recall ما زال الحكواتي موجودا
  - written copy أصبحت الحكايات الشعبية أفلاما ومسلسلات
  - listen dictate ظلت تمشي حتى الصباح

Lesson 4: the hollow verb. Two items are named blank on S5, and per intel section 06 no grammar claim is built on them.
- Hollow verb, with the middle letter changing across forms. Dialogue:
  - D1 "قُلْتَ إِنَّكَ زُرْتَ فاسَ"
  - D4 "يُقالُ"
  - D9 "يَسْتَفِيدُونَ"
  - D10 "ما زالَتْ ... تَقُومُ"
  - D11 "يَقُومُ ... صارَ ... يَزُورُهُ"
  - D12 "أُرِيدُ ... لَمْ أَكُنْ"
  
  Exercises:
  - written copy زرت أقدم جامعة في العالم
  - written copy لم أكن أعرف كل هذا (jussive, و dropped)
  - drag and listen يزور السياح المتحف كل يوم
  - listen ما زالت هذه المؤسسات تقوم بدورها
  - together copy قلت إن المتحف قديم
  - together match زرت / يزور / قلت / أكن

Lesson 5: verb forms; imperfect verbs
- Verb forms I to X. Dialogue:

  | Form | Verbs (dialogue line) |
  |---|---|
  | I | يَبْحَثُونَ (D3) |
  | II | يُفَكِّرُ (D5), يُفَضِّلُ (D6) |
  | III | يُهاجِر (D6), يُشارِكُوا (D12) |
  | IV | يُقْلِقُهُمُ (D2), يُرِيدُ (D6) |
  | V | يَتَطَوَّعُ (D8) |
  | VI | التَّواصُل (D8) |
  | VII | يَنْشَغِلُونَ (D10) |
  | VIII | يَنْتَظِرُونَ (D12) |
  | X | يَسْتَخْدِمُونَ (D8) |

  Exercises:
  - drag match "Match each verb to its form" (يفكر II, يهاجر III, يتطوع V, ينشغلون VII, يستخدم X)
  - listen dictate أتواصل مع عائلتي كل يوم (VI)
  - written copy أتطوع مع أصدقائي في جمعية خيرية (V)
- Imperfect verbs in their moods. Dialogue:
  - indicative: D3 "يَبْحَثُونَ عَنْ عَمَلٍ وَلا يَجِدُونَه"
  - subjunctive: D6 "أَنْ يُهاجِر ... أَنْ يَبْقى" and D12 "أَنْ يُشارِكُوا"
  - jussive: D4 "وَلَمْ أَجِدْ عَمَلًا"
  
  Exercises:
  - written copy بعض الشباب يريدون أن يهاجروا (the dropped ن shows in the spelling)
  - listen dictate آخرون يفضلون أن يبقوا قرب أهلهم
  - written copy لم أجد عملا حتى الآن
  - written recall لن أترك بلدي
  - written copy كثير من الشباب يبحثون عن عمل (indicative)
  - together match لم / لن / أن / لا

**AC-3b. Sensitive topics are treated neutrally.** MET. Lesson 2 covers women's issues and lesson 5 covers emigration. The lines that present positions:
- L2 D3: "في بَعْضِ الدُّوَلِ قاضِياتٌ كَثِيرات، وَفي دُوَلٍ أُخْرى عَدَدُهُنَّ قَلِيل." This is a fact, with no evaluation.
- L2 D5: "يَرى أَنَّ بَعْضَ القَوانِينِ يَجِبُ أَنْ تَتَغَيَّر، وَآخَرُونَ يَرَوْنَها مُناسِبَة." Two views, both attributed.
- L2 D7: "تَقُولُ إِنَّ دَوْرَ القاضِي أَنْ يُطَبِّقَ القانُون، لا أَنْ يُغَيِّرَه." The judge's view, attributed.
- L2 D9: "النِّسْبَةُ تَخْتَلِفُ مِنْ بَلَدٍ إِلى بَلَد، وَبَعْضُ الدُّوَلِ وَضَعَتْ نِظامَ الحِصَص." A fact.
- L2 D10: "يَرى بَعْضُ النّاسِ أَنَّ الحِصَصَ عادِلَة، وَيَراها آخَرُونَ غَيْرَ عادِلَة." Two views.
- L2 D11: "لِذٰلِكَ سَنَسْمَعُ الرَّأْيَيْن، وَالمُسْتَمِعُونَ يُقَرِّرُونَ بِأَنْفُسِهِم." The hosts take no side.
- L2 exercises: يرى بعض الناس أن الحصص عادلة and يراها آخرون غير عادلة are both taught. بعض القوانين يجب أن تتغير appears only under the prompt "Answer with the lawyer's view".
- L5 D6: "بَعْضُهُمْ يُرِيدُ أَنْ يُهاجِر، وَبَعْضُهُمْ يُفَضِّلُ أَنْ يَبْقى قُرْبَ أَهْلِه." Its exercise pair, بعض الشباب يريدون أن يهاجروا and آخرون يفضلون أن يبقوا قرب أهلهم, is taught in written, drag and listen.
- L4 describes the waqf as a historical civic institution. The one uncertain detail is hedged: D4 "يُقالُ إِنَّها أَنْفَقَتْ مِيراثَها ...".

**AC-4. `npx vitest run` passes.** MET in integration, with one expected failure in the worktree.
- Static checks: `npx tsc --noEmit -p .` exit 0; `npx eslint src --max-warnings 0` exit 0; `npx prettier --check src`: "All matched files use Prettier code style!"
- Worktree: `cd /home/claude/wt/TO-12 && npx vitest run` gives `Tests 1 failed | 81 passed (82)`.
  - The only failure is "modules are numbered in study order": `expected [ 1, 2, 3, 5 ] to deeply equal [ 1, 2, 3, 4 ]`.
  - MODULE_AK3 is number 5, and module 4 (Part Two) is not in this branch.
- Integration: I made a throwaway copy outside the repo at /tmp/to12-int and deleted it afterwards.
  - It contained `git archive HEAD` of wt/TO-12, plus TO-10's alkitaab2a.ts and vocab-ak2a.ts and TO-11's alkitaab2b.ts and vocab-ak2b.ts.
  - Its MODULES were `[..., MODULE_AK1, MODULE_AK2, MODULE_AK3]`.
  - Result: `tsc` clean; `npx vitest run` gives `Test Files 11 passed (11)`, `Tests 82 passed (82)`.

**AC-5. course-writing.spec passes for Al-Kitaab Part Three.** MET on the scores; the official runs timed out (R-22).

Setup: `npm run build`, then `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Part Three"`. All runs were in the TO-12 worktree:

| Run | Load average (2 cores) | Result |
|---|---|---|
| Official 1 | 16.5 | "Test timeout of 180000ms exceeded" in page.evaluate (3m19s) |
| Official 2 | 17.6 to 18.0 | Same timeout (3m22s) |
| Temporary copy | 17.8 down to 8.9 | 1 passed (6.4m) |
| Official 3 | 8.8 to 13.6 | Same timeout (3m17s) |

- The error context confirms the timeout. No score assertion failed.
- The temporary copy was `tests/e2e/tmp-to12-writing.spec.ts`, never committed and deleted afterwards. It used the same itemsOf, scoreAll, drawing code and pass mark, with the timeout raised to 30 min, filtered to ak3, and scored in chunks of 60.
- Its result: `TEMP-TO12 cases=330 failing=0 min=92.0`.
- No word needed changing. The scorer and its thresholds are untouched.

**AC-6. P7 statement and source list.** See SOURCES.

**AC-7. No em dashes.** MET. `grep -c "—\|–" src/course/alkitaab3a.ts src/course/vocab-ak3a.ts` gives 0 and 0, and the vocab.ts and index.ts diffs have 0.

**M3 name check (R-17).** PASS. Script: `/home/claude/scratch/TO-12/names.ts`.
- It searched all 1,926 string literals in both files with the section 05 method:
  - Latin: fold, then whole-word match against all 21 variants.
  - Arabic: normalize, then whole-token match with an optional proclitic, a trailing ا, and للنوري.
- Self-test: ومها hit, رحمها no hit, خالدًا hit, مني no hit.
- Result: `fields searched: 1926; hits: 0`. No مها or خالد, no Mona, no Ibrahim.

## SOURCES

No URL was consulted. I made no web searches or fetches during this TO.

I used only:
- **Program file:** CONTENT-STANDARD.md; CHARTER.md; DECISIONS.md (R-03, R-07, R-13, R-17, R-21, R-22); baseline/MER-02-intel.md section 04 (Part Three map: titles and per-lesson grammar from the Georgetown University Press Part Three page, recorded there as S5, grade A, and the derived topic areas); baseline/MER-02-security.md section 05; verification/TO-10-ivv.md; reports/TO-11-report.md. There is no TO-11 IV&V file yet.
- **Repo code:** read-only Part Two files in /home/claude/wt/TO-10 and /home/claude/wt/TO-11 for style, and the other seats' vocab files for the duplicate check.
- **General knowledge:** Arabic wording, vowelling and the facts below come from my own knowledge of MSA and general history.

Facts stated, for IV&V to verify:
- Naguib Mahfouz was the first Arab writer to win the Nobel Prize in Literature (1988).
- Al-Qarawiyyin in Fez is one of the oldest universities in the world. It was founded by Fatima al-Fihri in the ninth century CE (859). That she spent her inheritance on it is a commonly told account, and the line hedges it with يقال.
- Waqf endowments funded schools, hospitals with free treatment, libraries, and public water fountains (sabils). Cairo has many old sabils, and some such buildings are now museums.
- Some Arab states have parliamentary quota systems.
- The number of women judges varies widely by country.
- In some universities, women students outnumber men.

P7 statement: "No book text, book word list, or third-party copy of either was open while writing."

P8: I recognize no line of 5 or more words as matching the books. كان يا ما كان, ما شاء الله, والله, مساء الخير and أهلا بكم are stock phrases. The folk tale in lesson 3 (a clever girl who tricks an ogre) is my own, not a retelling of a known text.

## LIMITS

- **Browser timeouts (R-22).** See AC-5. One Part Three half is 330 written-word cases in a single 180 s test. Once TO-13's half merges, the Part Three module will be about twice that in one test, and the merged Part Two will be similar. That may exceed 180 s even on a quiet machine. The spec belongs to the PM or engineering, so I did not change it. Suggested fix: one test per lesson, or a timeout scaled to the item count.
- **Expected numbering failure** in this worktree. See AC-4. It clears when Part Two merges.
- **Vocabulary keys shared with other seats.** This file has to build on its own, so it defines keys that other branches also define. All 60 clashes have the same `voc`.
  - Part One and Part Two seats: قرأت, كتبت, سهلة, فصل, طويلة, كثيرة, كثيرا, عشرين, حتى, بعض, يرى, الناس, الطلاب, الماضي, أصبحت, جدتي, القرية, ما زال, شيئا, المكتبة, المدرسة, قديمة, أجد, عمل, عملا, أترك, بلدي, يهاجر, البطالة, أصدقائي, يفكر, ألعب, كرة القدم, المستقبل, يجب.
  - TO-13 vocab-ak3b.ts, in progress: أكثر, يكتب, سنوات, القانون, آخرون, تختلف, المستمعون, حقوق, عن, كانت, قرية, الشباب, and some of the keys above.
  - Gloss differences only:
    - فصل: TO-09 "season", mine "season, chapter", which covers both.
    - طويلة, كثيرة, الماضي, أجد and عملا have small wording differences.
  - At merge the second file drops its copies.
  - My lessons come before TO-13's, so the shared keys that are new words here (أكثر, القانون, آخرون, تختلف, المستمعون, حقوق, قرية, الشباب) should stay out of TO-13's `words`. Today TO-13's word lists do not overlap mine. Rerun `/home/claude/scratch/TO-12/ak3b.ts` and `taught.ts` after any change.
- **Tagged keys.** `الكتاب|writers` is written like الكتاب "the book". `أصبح|I` avoids TO-11's أَصْبَحَ, and `وصلت|she` avoids TO-10's وَصَلْتُ. These keys never appear in match or build items, because speech for those items looks up the plain key.
- **Sentence audio.** It is spoken word by word in citation form (house design). Case endings are audible in the dialogue, the toEnglish prompts and the heard lines. For lesson 2 (case), the written items were chosen so the case shows in the spelling: المستمعون/المستمعين, محام/محاميا, الرأيين, قليلا.
- **Pausal style.** Sentence-final الآن is written الآنْ, and كان يا ما كانْ is written with a sukun. The unit test needs a mark on every word of 3 or more letters, and a sukun is accurate for the pause.
- **Lesson 4.** The two grammar items left blank on S5 carry no grammar claim. The lesson covers the hollow verb only.

## NOT DONE

- CHANGELOG.md is not updated. It is not a TO-12 deliverable, and the Charter (D9) gives it to the PM. Suggested entry: "Al-Kitaab Part Three lessons 1 to 5: literature and writers, women in work and law, folk tales today, endowments and public institutions, and young people."
- tests/e2e/course.spec.ts has a hard-coded lesson-row count that this module raises by 5. I left it alone because it is not my file.
- Nothing is pushed, no PR is open, and no agents were dispatched.

## Polish round

Ruling R-29. Source: verification/TO-12-ivv.md (PASS WITH FINDINGS, 12 MINOR). Each fix follows the record's text. The commits are on `wt/TO-12`:

| Commit | Message |
|---|---|
| 74031cd | content: Part Three lessons 1 to 5, IV&V polish round |
| 9402d39 | content: rebuild dist after Part Three lessons 1 to 5 polish round |

Nothing is pushed.

| # | Finding | Fix |
|---|---|---|
| 1 | L3 D8 oath without إنّ and the lam | voc "وَاللّهِ إِنَّها لَقِصَّةٌ مُخِيفَة! وَكَيْفَ نَجَتْ مِنْه؟", tr "wa-llāhi innahā la-qiṣṣatun mukhīfa! ...". The new line is the dialogue citation for the و of oath. |
| 2 | "Full moon" as كامل | L3 D7 now reads "خَرَجَتْ وَالقَمَرُ مُكْتَمِل ..." (tr "muktamil"). `wentOutFullMoon` is خرجت والقمر مكتمل. In L3 `words`, كامل is replaced by مكتمل. In VOCAB_AK3A, the كامل entry is replaced by مكتمل { مُكْتَمِل, muktamil, "full (of the moon)" }. |
| 3 | يُوقِفُ for "to endow" | L4 D5 voc يَقِفُ الشَّخْصُ مالًا, tr "yaqifu sh-shakhṣu mālan". |
| 4 | A graduate called طالبة | L5 D4 voc "كَتَبَتْ لِي شابَّةٌ: ...", tr "shābbatun", en "A young woman wrote to me: ...". |
| 5 | "comic books" | L3 D11 en "... films, TV series and illustrated books." |
| 6 | في سنوات sounds unfinished | `mayTakeYears` is now قد يكتب الكاتب رواية في عدة سنوات (7 words). New VOCAB_AK3A entry عدة { عِدَّة, ʿidda, "several" }. |
| 7 | L4 exercises state contested facts with no hedge | (a) `visitedOldest` is now زرت جامعة من أقدم الجامعات في العالم (7 words). The toEnglish item is "زُرْتُ جامِعَةً مِنْ أَقْدَمِ الجامِعاتِ في العالَم", with tiles "I visited one of the oldest universities in the world". This is the new L4 exercise citation for the hollow verb. (b) `spentInheritance` is now يقال إنها أنفقت ميراثها كله عليها. New entries: يقال { يُقال, yuqāl, "it is said" }, the same voc as TO-13's and so a known duplicate, and إنها { إِنَّها, innahā, "that she (after قال)" }. |
| 8 | VOCAB forms and glosses | وسائل التواصل voc is now the nominative citation form وَسائِلُ التَّواصُل (tr "wasāʾilu t-tawāṣul"). The بجائزة gloss is "a prize (after فاز)". The كرة القدم gloss is "soccer (after a verb)", which matches TO-08. |
| 9 | Merge hazard: the الماضي gloss and the clash list | Skipped on the PM's instruction, since the PM handles merges. The record's merge note stands: keep the gloss "the past; last (with a masculine word)". The LIMITS clash list above was not re-audited; IV&V counts 47 shared keys. |
| 10 | Neutrality: "هٰذا رَأْيٌ مُهِمّ" praises only the judge's view | L2 D8 voc "رَأْيانِ مُخْتَلِفان. وَماذا عَنِ المَرْأَةِ في البَرْلَمان؟", tr "raʾyāni mukhtalifān. ...", en "Two different views. And what about women in parliament?" |
| 11 | Missing helping vowel in a transliteration | L4 D3 tr "assasathā mraʾatuni smuhā ...". |
| 12 | Bidi reordering in goals | L2 "... such as محامٍ (lawyer), القاضي (the judge) and الماضي (the past)". L3 "narrate with كان, then صار and ظل". L4 "زار (visit), قال (say), قام (carry out) and استفاد (benefit)". L5 "after أن, after لن and after لم". |

Checks after the fixes (worktree `/home/claude/wt/TO-12`):
- **Static checks.** `npx tsc --noEmit -p .` exit 0. `npx eslint src --max-warnings 0` exit 0. `npx prettier --check src`: "All matched files use Prettier code style!"
- **Unit tests.** `npx vitest run`: Tests 1 failed, 81 passed (82). The only failure is the expected "modules are numbered in study order" (`[1, 2, 3, 5]`), because Part Two is absent from this branch.
- **M2 tie.** `npx vite-node /home/claude/qalam/program-file/reports/TO-12-m2-check.ts`: misses=0 and sentenceOnlyMisses=0 in all five lessons. Words are 26/26/27/24/22. VOCAB_AK3A has 262 entries, redefines no base key, and has no unused entry. The vowel scan is clean. No `words` key is already a new word in TO-08 to TO-11, and no shared key differs in voc.
- **Scorer.** The official spec still times out at 180 s under load (R-22). I ran a temporary copy with only the timeout raised, then deleted it. Result: `cases=334 failing=0 min=92.0`, 1 passed (4.6m) at load average 12. The new written words scored عدة 100, يقال 100, إنها 100 and الجامعات 99. مكتمل is not a writing item, since it appears only in a drag item.
- **Build.** `npm run build` was rebuilt and committed last. A fresh build matches the committed file (sha256 81a3ed0a...63df).
