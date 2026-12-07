# TO-13 report / CONTENT / Al-Kitaab Part Three lessons 6 to 10

## STATUS

COMPLETE. Five lessons written, ak3-l6 to ak3-l10. M2 has zero misses. Every writing item passes the per-word scorer.

There are two unit-test failures, and neither comes from this seat's content:
- "have unique ids and numbers in order" fails as the TO expects, because lessons 1 to 5 are in TO-12's file.
- "modules are numbered in study order" fails because MODULE_AK2 (number 4) is not in MODULES in this worktree. See LIMITS.

Under load the official Part Three scorer spec timed out at its 180 s limit twice, which R-22 allows. The load average was 10 to 16 on 2 cores. The same check, run per lesson with a longer timeout, passed 5 of 5 with no word failing.

Worktree: `/home/claude/wt/TO-13`, branch `wt/TO-13`. Two commits on top of `4a5b407`, not pushed:

| Commit | Message |
|---|---|
| 66b257f | content: Al-Kitaab Part Three lessons 6 to 10 |
| 8c94baa | content: rebuild dist for Al-Kitaab Part Three lessons 6 to 10 |

## FILES

- `src/course/alkitaab3b.ts`: `LESSONS_AK3B` holds five lessons, `ak3-l6` to `ak3-l10`, numbered 6 to 10.
- `src/course/vocab-ak3b.ts`: `VOCAB_AK3B` has 192 entries and one `import type` line from vocab.ts.
- `src/course/vocab.ts`: adds one import line and `...VOCAB_AK3B,` as the last entry of `VOCAB`.
- `src/course/index.ts`: adds the `MODULE_AK3` import. `MODULE_AK3` goes after `MODULE_AK1` in `MODULES`, which is where it sits after `MODULE_AK2` once Part Two merges.
- `dist/index.html`: rebuilt and committed last. A second `npm run build` leaves it unchanged (`git diff --exit-code` is clean).

The checker is `program-file/reports/TO-13-m2-check.ts`, also kept at `/home/claude/scratch/TO-13/check.ts`. It covers M2, structure, base-key overrides, unused keys and the duplicate scan. Run it from the worktree with `npx vite-node /home/claude/scratch/TO-13/check.ts`. It needs `/home/claude/scratch/TO-13/base-vocab.ts`, which is `git show 4a5b407:src/course/vocab.ts`.

### Lessons

| Id | Title / titleAr | Theme (published title) | Words | Dialogue | Parts (written/drag/listen/together) |
|---|---|---|---|---|---|
| ak3-l6 | Arabic today and tomorrow / العربية اليوم وغدا | Arabic Language: Present Challenges and Future Prospects | 22 | 12 lines | 7/7/7/8 |
| ak3-l7 | Religion and public life / الدين في الحياة العامة | Islam and Politics: Visions and Positions | 24 | 12 lines | 7/7/7/8 |
| ak3-l8 | A smaller world / العولمة في حياتنا | Globalization and its effects on culture and societies | 26 | 12 lines | 7/7/7/8 |
| ak3-l9 | Citizens and neighbors / المواطنة والتنوع | Citizenship, Pluralism and Social Cohesion | 26 | 12 lines | 7/7/7/8 |
| ak3-l10 | A greener future / من أجل بيئة أنظف | Environmental and Sustainable Development Issues | 28 | 12 lines | 7/7/7/8 |

The cast is new and stays the same across this half (R-21):
- Faris (m) hosts a weekly radio talk program in Rabat.
- Lina (f) is a researcher and his guest for a five-part series. Each lesson is one episode.

Each `together` part ends with a review sentence from the lesson before it. Lesson 6 reviews Part One (أتكلم العربية قليلا).

## EVIDENCE

**AC-1. Five lessons, numbers 6 to 10, each with at least 20 words in VOCAB, a dialogue of at least 8 two-voice lines, and four parts of at least 6 items.** MET.

Command: `cd /home/claude/wt/TO-13 && npx vite-node /home/claude/scratch/TO-13/check.ts`. Output, verbatim except that the duplicate list is cut (it is under LIMITS):

```
ak3-l6 #6 words=22 dialogue=12 (longest 11 words; Faris/m, Lina/f) written=7 drag=7 listen=7 together=8 long-sentences=4 misses=0 unknown=0 words-from-base=0
ak3-l7 #7 words=24 dialogue=12 (longest 12 words; Faris/m, Lina/f) written=7 drag=7 listen=7 together=8 long-sentences=5 misses=0 unknown=0 words-from-base=0
ak3-l8 #8 words=26 dialogue=12 (longest 12 words; Faris/m, Lina/f) written=7 drag=7 listen=7 together=8 long-sentences=5 misses=0 unknown=0 words-from-base=0
ak3-l9 #9 words=26 dialogue=12 (longest 12 words; Faris/m, Lina/f) written=7 drag=7 listen=7 together=8 long-sentences=9 misses=0 unknown=0 words-from-base=0
ak3-l10 #10 words=28 dialogue=12 (longest 12 words; Faris/m, Lina/f) written=7 drag=7 listen=7 together=8 long-sentences=7 misses=0 unknown=0 words-from-base=0
VOCAB_AK3B entries: 192; overrides of base vocab.ts: 0; unused: 0
TOTAL M2 misses + unknown keys: 0
```

- "long-sentences" counts distinct writing sentences of 5 to 8 words. Every lesson has at least 4.
- No `words` key comes from base vocab.ts. No key is listed in two of my lessons. No key duplicates another seat's key (see LIMITS).

**AC-2. M2 word-list tie: zero misses.** MET. The output above shows `misses=0` for all five lessons and `TOTAL M2 misses + unknown keys: 0`.

The method follows MER-02-security 05:
- It strips U+064B to U+065F, U+0670 and U+0640, and maps إ أ آ ٱ to ا.
- The lesson text is every dialogue `voc` plus every Arabic string anywhere in the lesson's parts.

**AC-3. Every grammar point listed for the lesson in the intel map (section 04, v2) is used visibly.** MET. Line numbers refer to `src/course/alkitaab3b.ts` at 66b257f.
- "D" lines are dialogue lines, fully vowelled.
- Exercise lines that show case are toEnglish prompts or heard lines (vowelled).
- Writing sentences are listed by their constant name and are spoken in citation form (house design).

Lesson 6. The map lists: the undeclinable; the subjunctive (remember and expand); the absolute object; the forms infaʿala and itfaʿala in Syrian and Egyptian colloquial.
- Undeclinable (diptote):
  - D6 (:144) has "في مَدارِسَ كَثِيرَةٍ يَدْرُسُ الأَطْفالُ العُلُومَ ...". Here مَدارِسَ is genitive after في with a fatha and no tanwin, beside its adjective كَثِيرَةٍ, which has kasra tanwin.
  - Exercise: the drag toEnglish prompt (:232) 'يَتَعَلَّمُ الأَطْفالُ في مَدارِسَ كَثِيرَةٍ لُغَتَيْن', and the writing sentence `childrenManySchools` (:26) يتعلم الأطفال العربية في مدارس كثيرة.
- Subjunctive:
  - D4 (:137) "لا، لَنْ تَمُوتَ الفُصْحى".
  - D8 (:156) "يَجِبُ أَنْ نُشَجِّعَ الأَطْفالَ عَلى القِراءَةِ كَيْ يُحِبُّوا الفُصْحى". This shows أنْ and كي, with fatha and with the dropped nūn.
  - Exercises: `encourageReading` (:25) يجب أن نشجع الأطفال على القراءة, and the drag toArabic "so that they love standard Arabic" (:231). Its answer is كي يحبوا الفصحى, with the indicative يحبون as a distractor. Also the trace and dictation of لن تموت الفصحى.
- Absolute object:
  - D4 (:137) "تَغَيَّرَتْ تَغَيُّرًا كَبِيرًا", D9 (:162) "هَلْ تَخْتَلِفُ اخْتِلافًا كَبِيرًا؟" and D2 (:125) "أُحِبُّهُ حُبًّا شَدِيدًا".
  - Exercises: `languageChanged` (:28) تغيرت اللغة تغيرا كبيرا and `dialectsDiffer` (:29) تختلف اللهجات اختلافا كبيرا.
- infaʿala and itfaʿala:
  - D10 (:168) "يَقُولُ المِصْرِيُّونَ «اِتْكَتَب»، وَالسُّورِيُّونَ «اِنْكَتَب»، وَفي الفُصْحى «كُتِبَ»".
  - D11 (:174) uses the standard form VII verb in context: "اِنْقَسَمَ المُسْتَمِعُونَ إِلى قِسْمَيْن".
  - Exercises: the drag match (:222-226) pairs اتكتب, انكتب, انقسم and تغيرت with their meanings and where each form is used. `listenersSplit` (:32) انقسم المستمعون إلى قسمين is recalled in written (:217) and built in the together part (:262).

Lesson 7. The map lists: "negation and gender"; passive voice with the hollow verb.
- I read "negation and gender" as the summarizer's rendering of لا النافية للجنس, the لا that denies a whole kind. Because the wording is unclear, the lesson also teaches ليس and ليست agreeing in gender with their subject, so either reading is covered.
- لا of the whole kind:
  - D2 (:291) "وَلا شَكَّ أَنَّهُ مِنْ أَهَمِّ مَواضِيعِ النِّقاشِ اليَوْم" and D12 (:341) "لا جَوابَ واحِدًا هُنا". The noun takes fatha with no tanwin.
  - Exercises: the drag toEnglish prompt (:386) 'لا شَكَّ أَنَّ المَوْضُوعَ حَسّاس', and `noDoubt` (:53) لا شك في ذلك (copy and dictation).
- Gender with negation:
  - D8 (:322) "لَيْسَتِ الصُّورَةُ بَسِيطَة".
  - Exercises: `pictureNotSimple` (:54) ليست الصورة بسيطة and `topicNotEasy` (:55) ليس الموضوع سهلا. The drag toArabic items (:384, :385) use the other gender's ليس/ليست and بسيط/بسيطة as distractors.
- Passive of hollow verbs:
  - D7 (:316) "يُقالُ إِنَّ الشَّبابَ ...", D9 (:328) "كَيْفَ يُخْتارُ النُّوّابُ", and D10 (:334) "وَتُقامُ الانْتِخاباتُ كُلَّ أَرْبَعِ سَنَوات".
  - Exercises: the drag toEnglish prompt (:387) 'تُقامُ الانْتِخاباتُ كُلَّ خَمْسِ سَنَوات', and the heard lines 'كَيْفَ يُخْتارُ النُّوّاب؟' (:395) and 'مَاذا يُقالُ عَنِ الشَّباب؟' (:400).
  - Writing sentences: `saidYouthPolitics` (:39) يقال إن ..., `electionsFourYears` (:48) تقام ..., `mpsChosen` (:52) يختار النواب بالانتخاب, and `turnoutHigh` (:51) قيل إن المشاركة كانت عالية.

Lesson 8. The map lists: the quadriliteral verb.
- Dialogue:
  - D4 (:452) "أَخِي يُبَرْمِجُ تَطْبِيقاتٍ".
  - D5 (:458) "أَنْ تُسَيْطِرَ الشَّرِكاتُ الكُبْرى", which is quadriliteral and subjunctive.
  - D8 (:476) "تُرْجِمَتْ رِواياتٌ عَرَبِيَّةٌ كَثِيرَةٌ", which is a quadriliteral passive.
  - D12 (:495) "أَنْ نُتَرْجِمَ ثَقافَتَنا".
  - The noun العَوْلَمَة (D1, :434) is the verbal noun of a quadriliteral verb.
- Exercises:
  - The drag toEnglish prompt (:544) 'تُرْجِمَتْ رِواياتٌ عَرَبِيَّةٌ كَثِيرَةٌ إِلى لُغاتٍ أُخْرى', and the heard line 'مَنْ يُسَيْطِرُ عَلى السُّوق؟' (:560).
  - The verb match ترجم, سيطر, برمج (:540).
  - Writing sentences: `companiesControl` (:62) تسيطر الشركات الكبرى على السوق, `novelsTranslated` (:65), `translateArticles` (:63) أترجم مقالات ..., `programsApps` (:69) يبرمج أخي تطبيقات, and `brotherProgrammer` with مبرمجا.

Lesson 9. The map lists: the object of purpose; verbs of initiation. The third item's form name is blank on S5, so per section 06 no grammar claim is built on it.
- Object of purpose:
  - D8 (:629) "فَشارَكْتُ رَغْبَةً في التَّعارُف" and D12 (:643) "حِرْصًا عَلى الحَيّ".
  - Exercises: the drag toEnglish prompt (:688) 'شارَكْتُ في المُبادَرَةِ رَغْبَةً في التَّعارُف' and the together toEnglish prompt (:730) 'نَحْضُرُ الاجْتِماعاتِ حِرْصًا عَلى الحَيّ'.
  - Writing sentences: `tookPartToKnow` (:75), `taxesRespect` (:79) ندفع الضرائب احتراما للقانون, and `attendMeetings` (:94).
- Verbs of initiation:
  - D10 (:636) "بَدَأَ الجِيرانُ يَلْتَقُونَ كُلَّ شَهْر، ثُمَّ أَخَذُوا يُنَظِّمُونَ أَنْشِطَةً" and D12 (:643) "شَرَعَ النّاسُ يَتَعاوَنُونَ أَكْثَر".
  - Exercises: the drag toEnglish prompt (:690) 'بَدَأَ الجِيرانُ يَلْتَقُونَ كُلَّ شَهْر', and the heard line 'مَاذا بَدَأَ الجِيرانُ يَفْعَلُون؟' (:709).
  - Writing sentences: `neighborsBegan` (:74), `peopleCooperate` (:81) شرع الناس يتعاونون أكثر, and `youthOrganize` (:76) أخذ الشباب ينظمون أنشطة للأطفال.

Lesson 10. The map lists no grammar for lesson 10, so the lesson reviews lessons 6 to 9 on the new topic:
- passive of a hollow verb: D3 (:759) يُقالُ
- subjunctive: D4 (:765) أَنْ نُحافِظَ, and `saveEveryDrop`
- absolute object: D6 (:777) تَنْتَشِرُ انْتِشارًا سَرِيعًا, and `solarSpreading`
- verbs of initiation: D7 (:783) بَدَأْنا نُرَكِّبُ and D8 (:789) أَخَذْتُ أَفْصِلُ, and `beganPanels`
- object of purpose: D12 (:808) حِرْصًا عَلى أَرْضٍ, and `plantTrees`

**AC-3b. Neutral treatment of sensitive topics.** MET. These are the lines that present positions.

Lesson 7 (religion and politics). Three positions, attributed to survey respondents. Lina refuses to pick one.
- D4 (:303): "وَجَدْنا آراءً مُخْتَلِفَة. بَعْضُهُمْ يُرِيدُ فَصْلَ الدِّينِ عَنِ السِّياسَة." ("We found different views. Some want religion kept separate from politics.")
- D6 (:310): "يَرى آخَرُونَ أَنَّ الدِّينَ مَصْدَرٌ مُهِمٌّ لِلْقِيَمِ وَالقَوانِين، وَكَثِيرُونَ في الوَسَط." ("Others see religion as an important source of values and laws, and many are somewhere in between.")
- D8 (:322): "لَيْسَتِ الصُّورَةُ بَسِيطَة. بَعْضُهُمْ لا يُصَوِّت، لٰكِنَّهُمْ يَتَطَوَّعُونَ في أَحْيائِهِم." This answers the claim that youth are not interested, without endorsing or rejecting it.
- D12 (:341): "لا جَوابَ واحِدًا هُنا. عَمَلِي أَنْ أَصِفَ المَواقِف، لا أَنْ أَخْتارَ بَيْنَها." ("My job is to describe the positions, not to choose between them.")
- Exercises: both positions are written back to back in the together part (:415-416): `separateReligion` بعضهم يريد فصل الدين عن السياسة, then `religionSource` يرى آخرون أن الدين مصدر للقيم. `describePositions` (:56) is عملي أن أصف المواقف.
- No religion, state or party is praised or criticized. The only factual claims are that views differ, and that elections are held every four or five years in most of the countries surveyed.

Lesson 9 (citizenship and pluralism). A shared definition, then three emphases.
- D2 (:603): "هِيَ حُقُوقٌ وَواجِباتٌ مُتَساوِيَةٌ لِكُلِّ المُواطِنِين، مَهْما كانَ دِينُهُمْ أَوْ لُغَتُهُم." This is the general definition of citizenship, and D4 marks it as the point of agreement.
- D4 (:610): "في المَبْدَأِ نَعَم، وَفي التَّفاصِيلِ لا. بَعْضُهُمْ يُرَكِّزُ عَلى الهُوِيَّةِ الوَطَنِيَّةِ المُشْتَرَكَة."
- D6 (:617): "يُرَكِّزُ آخَرُونَ عَلى حَقِّ كُلِّ جَماعَةٍ في لُغَتِها، وَيَجْمَعُ كَثِيرُونَ بَيْنَ الرَّأْيَيْن."
- Exercises: the together part writes both emphases back to back: `sharedIdentity` (:82), then `eachGroupLanguage` (:83).
- One fact: `amazighOfficial` (:78) الأمازيغية لغة رسمية في المغرب.
- The legal principle `noDifference` (:77) لا فرق بين المواطنين أمام القانون is the "principle" both sides accept in D4.
- The neighborhood story is about cooperation, not about any group.

Lessons 8 and 10 also give more than one side:
- Lesson 8 states the fear of cultural sameness (D5, D6), the benefits (D7, D8), and unequal gains and job losses (D10), and ends with "سِلاحٌ ذُو حَدَّيْن".
- Lesson 10 attributes the claim about responsibility to "some experts" (D10, :796).

**AC-4. `npx vitest run` passes except the expected numbering failure.** MET, with one more failure that comes from the worktree layout (explained below). Result: `Test Files 1 failed | 10 passed (11)`, `Tests 2 failed | 80 passed (82)`.

1. "course lessons > have unique ids and numbers in order": `expected 6 to be 1`. This is the expected failure. Lesson 6 sits at index 0 of MODULE_AK3 until TO-12's lessons 1 to 5 are in front of it.
2. "course lessons > modules are numbered in study order": `expected [ 1, 2, 3, 5 ] to deeply equal [ 1, 2, 3, 4 ]`.
   - MODULE_AK3 is number 5, but MODULE_AK2 (number 4) is not in MODULES in this worktree.
   - I first added MODULE_AK2 too, but its lessons are empty here, so "practice drills > every drill has material ... in each module" failed with `ak2 trace: expected 0 to be greater than 0`.
   - I kept only the MODULE_AK3 line. Both failures clear once Part Two and TO-12 are merged.

Static checks:
- `npx tsc --noEmit -p .`: clean.
- `npx eslint src --max-warnings 0`: clean.
- `npx prettier --check src`: "All matched files use Prettier code style!"

All other content tests pass, including vowelling of every dialogue and exercise string, word-by-word vowelled forms, the 8-word limit, listening reveals, word-bank tiles, and distinct match pairs.

**AC-5. course-writing.spec passes for Al-Kitaab Part Three.** MET under R-22 (see the timing notes).

The run steps and results:
1. `npm run build`, then `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Part Three"`. Result: timeout at the spec's own 180 s limit in `page.evaluate`. The load average was about 16 on 2 cores, with other seats' Chrome, eslint and tsc running.
2. The identical check, split per lesson, passed 5 of 5:
   - I made a temporary, uncommitted copy of the spec, `tests/e2e/zz-to13-scratch.spec.ts`, and deleted it afterwards.
   - It had the same `itemsOf`, `scoreAll` and threshold (60), with one test per lesson and a 1,200 s timeout.
   - Command: `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/zz-to13-scratch.spec.ts -g "TO13 scratch" --workers=1`. Result: `5 passed (8.3m)`: ak3-l6 1.7m, l7 1.6m, l8 1.6m, l9 1.7m, l10 1.6m.
3. The official spec was rerun alone on the committed build 8c94baa, with `--workers=1`. Result: timeout again at 180 s (`1 failed`, wall time 3m19s). The load average was 10 to 15 throughout. Log: `/home/claude/scratch/TO-13/official-run.log`.

No sentence needed changing for the scorer. The scorer and its thresholds were not touched.

Item count, for scale (script: `/home/claude/scratch/TO-13/items.ts`):
- This half asks for 296 distinct mode and word items (average 5.1 letters).
- TO-11's Part Two half asks for 293 (average 4.7 letters), and that module passed in 2.5 to 2.7 min when it held only that half.
- So this module should fit 180 s on a quiet machine only narrowly.

Once both halves of a module merge (about 590 items), the single per-module test will very likely pass 180 s even on a quiet machine. This affects Part Two as well, and the item is raised for the PM under LIMITS.

**AC-6. P7 statement and source list.** See SOURCES.

**AC-7. No em dashes.** MET.
- Command: `grep -c $'\u2014\|\u2013' src/course/alkitaab3b.ts src/course/vocab-ak3b.ts`. Result: 0 and 0.
- The vocab.ts and index.ts diffs add none.

**R-17 and M3 name search.** MET.
- Method: a whole-token search per MER-02-security 05 M3 over both files.
  - Latin: NFD fold, then the 21 variants.
  - Arabic: M2 normalization, one optional proclitic و ف ب ل ك, and an optional final ا, for مها، خالد، نسرين، طارق، غسان، إبراهيم، منى، أبو العلا، النوري.
- Result: `name hits 0`.
- The speakers are Faris and Lina. Neither is in the P4 table, and there is no engagement story.

## SOURCES

No URL was consulted. I made no web searches or fetches during this TO.

I used only the program file and the repo:
- CONTENT-STANDARD.md
- CHARTER.md (section 5)
- DECISIONS.md (R-03, R-07, R-13, R-17, R-21, R-22)
- baseline/MER-02-intel.md section 04 (Part Three titles and per-lesson grammar, from the Georgetown University Press Part Three page, recorded there as S5, grade A)
- baseline/MER-02-security.md section 05
- verification/TO-10-ivv.md (TO-11-ivv.md does not exist yet)
- the TO-11 report, for its format
- read-only, as style models: alkitaab1.ts, build.ts, vocab.ts, types.ts and course.test.ts, plus the uncommitted Part Two files in /home/claude/wt/TO-10 and /home/claude/wt/TO-11
- the vocab files of other seats, for the duplicate scan

Arabic wording, vowelling and facts come from my general knowledge of MSA. These facts are for IV&V to verify:
1. Egyptian Arabic forms the passive with it- (اِتْكَتَب) and Levantine/Syrian with in- (اِنْكَتَب).
2. Amazigh is an official language in Morocco (since the 2011 constitution).
3. Morocco has very large solar power plants (the Noor complex at Ouarzazate).
4. The Middle East and North Africa is among the most water-scarce regions in the world.
5. In many Arab schools the sciences are taught in French or English.
6. In most Arab countries with elected parliaments, terms are four or five years.

P7 statement: "No book text, book word list, or third-party copy of either was open while writing."

P8: I recognize no line of 5 or more words as matching the books. Every dialogue line, sentence and gloss was written for these lessons and passes the line test. The cast and story (a radio series) are my own. The book's Part Three storyline (Maha and Khalid) is not used.

## LIMITS

**Duplicate keys with other seats (PM merge item).** My worktree has to compile alone, so vocab-ak3b.ts defines 36 keys that other seats' uncommitted vocab files also define. The scan ran against the worktrees as of 19:50.
- TO-08: الناس, مهمة, عملي.
- TO-09: ذلك.
- TO-10: الحي, سنة, الهوية, معا, كثيرة, ليس, السوق, شهر, بسيط, يجب.
- TO-11: الناس, بعض, كثيرة, عالية, أربع, لغة, المغرب, الجيران, الأمازيغية, معا, أصبح, ليس, بسرعة, يرى.
- TO-12: أكثر, يكتب, سنوات, كثيرة, القانون, آخرون, تختلف, المستمعون, حقوق, عن, بعض, يرى, الناس, يجب, كانت, قرية, الشباب.

All of them have the same voc and tr as the other file. Two glosses differ:
- كثيرة: mine is "many (feminine)", the same as TO-10 and TO-12. TO-11 has "many (with a plural thing)".
- عن: mine is "from, about", because lesson 7 uses it for "separate from". TO-12 has "about".

At merge, keep one entry per key. For عن, "from, about" covers both uses.

**Words that TO-12 teaches are left out of my word lists.** TO-12 is mid-run: its vocab-ak3a.ts exists, but its lessons do not yet. Nine keys that TO-12 defines in its lesson 1 to 5 sections are therefore removed from my `words` lists, so they are not taught as new twice in one module: يكتب, تختلف, المستمعون, الشباب, القوانين, آخرون, قرية, حقوق, القانون. They stay in my lesson text and in VOCAB.
- If TO-12's final lessons do not list one of them, that word becomes new nowhere, and it could go back into my lists (lesson 6 has room for 6 more, lesson 7 for 4, lesson 8 for 2, lesson 9 for 2).
- Rerun the scan with the checker above.

**Module wiring.** index.ts adds only MODULE_AK3, after MODULE_AK1, because MODULE_AK2 is not in MODULES here (see AC-4). At merge the line becomes `[MODULE_AB, MODULE_1, MODULE_AK1, MODULE_AK2, MODULE_AK3]`, which is a trivial conflict with TO-10/TO-11's line.

**Browser-test timing (R-22).** The official per-module test has a 180 s budget. This half of Part Three has 296 distinct mode and word items, and each lesson took about 1.6 to 1.7 min alone on this loaded machine. On a busy 2-core box the module test can therefore exceed 180 s even when every word passes. The 180 s figure is close even for one half: Part Two's half, with 293 items, took 2.5 to 2.7 min against this half's 296.
- PM item: after merge, each full module (about 590 items for Part Two and for Part Three) is scored inside one test, so the 180 s budget in `tests/e2e/course-writing.spec.ts` will probably be exceeded even in CI.
- The fix belongs to the spec's owner, for example one test per lesson as in my scratch run, or a larger per-module timeout. It does not belong to the content.

**Grammar-name reading.** Lesson 7's "negation and gender" is read as لا النافية للجنس, and ليس/ليست gender agreement is taught too, so both readings are covered (AC-3). Lesson 6's "infaʿala and itfaʿala in Syrian and Egyptian colloquial" is shown as a quoted comparison in one dialogue line (D10), which is the first use of « » in course text. It is also shown through a match item, and a standard form VII verb appears in context. Colloquial forms are not set as writing items.

**Tagged keys.** `يختار|pass`, `ترجمت|pass` and `فصل|separate` are tagged to keep them apart from active or other readings. As the TO-11 report notes, tagged keys cannot go in match or build items, because speech for those looks up the plain key. I removed a `كتب|pass` match pair for this reason, and the standard كُتِبَ stays in dialogue D10.

**Sentence audio is pausal.** As in Parts One and Two, S() sentences are spoken word by word in citation form. Case endings (diptote fatha, subjunctive, absolute object tanwin, لا شَكَّ) show in dialogue, toEnglish prompts and heard lines.
- Some subjunctive and accusative forms are in the citation entries themselves, so the writing audio shows them too: نُشَجِّعَ, نُحافِظَ, تَمُوتَ, أَصِفَ, تَغَيُّرًا, اِحْتِرامًا, رَغْبَةً, حِرْصًا.

**Facts.** The six general-knowledge facts listed under SOURCES were not checked against a web source in this TO, by choice: no URL was opened. IV&V may wish to confirm them.

## NOT DONE

- CHANGELOG.md is not updated. It is not a TO deliverable, and the Charter gives it to the PM. Suggested entry: "Al-Kitaab Part Three lessons 6 to 10: the Arabic language today, religion and public life, globalization, citizenship, and the environment."
- course.spec.ts may have a hard-coded lesson-row count that changes with a new module, as TO-11 found. I did not run or edit it; it belongs to another seat or the PM.
- The full browser suite and `npm run check` were not run. The TO names vitest and the Part Three writing spec, and the machine is shared.
- Nothing pushed, no PR opened, no agents dispatched.

## Polish round

This round follows R-29 and fixes the five MINOR findings in verification/TO-13-ivv.md. It adds two commits on top of 8c94baa, not pushed:

| Commit | Message |
|---|---|
| f9d8984 | content: Part Three lessons 6 to 10, IV&V polish round |
| 6e6d429 | content: rebuild dist after Part Three lessons 6 to 10 polish round |

### Fixes

1. **تسيطر gloss** (vocab-ak3b.ts:105). The gloss is now "it controls (feminine); they control (with a plural thing)". This follows the pattern used for تنتشر and ترتفع.

2. **الأمازيغية gloss** (vocab-ak3b.ts:140). The gloss is now "Amazigh (the language)", which fits its only use, الأمازيغية لغة رسمية في المغرب.
   - This makes it differ from TO-11's copy of the key, which keeps "Amazigh (after a feminine word)".
   - At merge, keep one entry per key. Mine fits this lesson; TO-11's fits its "رأس السنة الأمازيغية".
   - A neutral merged gloss would be "Amazigh (feminine)".

3. **Colloquial forms: where they appear, and their notation.** The PM chose option (a), a full statement plus consistent notation, so the two forms stay as lesson 6 words. The colloquial forms اتكتب and انكتب appear in exactly four places, all in lesson 6:
   - Dialogue D10 (alkitaab3b.ts:168), quoted with « » beside standard كُتِبَ: "يَقُولُ المِصْرِيُّونَ «اِتْكَتَب»، وَالسُّورِيُّونَ «اِنْكَتَب»، وَفي الفُصْحى «كُتِبَ»".
   - The lesson 6 drag match (alkitaab3b.ts:221-229), which pairs them with انقسم and تغيرت.
   - The lesson 6 `words` list (alkitaab3b.ts:206-207). Once R-08's generated New words nodes land, they will be shown as new vocabulary, with the dialect named in the gloss.
   - VOCAB_AK3B (vocab-ak3b.ts:44-45).

   They are not writing items. No other dialogue line or exercise uses any colloquial form; IV&V's marker scan and the scorer item set both confirm this.

   Notation: the old labels "(Egyptian)" and "(Syrian)" are now "(Egyptian colloquial)" and "(Syrian colloquial)", in both VOCAB and the match pairs, so the two places read the same.
   - "Syrian" is kept rather than "Levantine" because the dialogue line says السُّورِيُّونَ and the S5 grammar item names Syrian colloquial.
   - The form is shared across the Levant, so "Levantine colloquial" would also be accurate. It is a one-word change if the PM prefers it.
   - Unmarked glosses stay standard Arabic, as everywhere else in the course.

4. **بدأنا counted as new in lesson 10.** It is removed from the lesson 10 `words` list, because lesson 9 teaches the base form بدأ. Lesson 10 now has 27 words. The VOCAB entry stays for `beganPanels` and dialogue D7.

5. **Report diptote line.** The item "diptotes: مَناطِقِ, the genitive in idafa in D3" is removed from lesson 10's review list in AC-3. A diptote in idafa takes kasra like any noun, so that line did not show diptote behavior. Lesson 10 has no grammar on S5, so no criterion changes. The diptote evidence for the course stays where it is: lesson 6 D6 (مَدارِسَ, :144) and lesson 8 D7 (فَوائِدَ, :470).

### Checks after the fixes

All commands ran from `/home/claude/wt/TO-13`.
- `npx tsc --noEmit -p .`: exit 0.
- `npx eslint src --max-warnings 0`: exit 0.
- `npx prettier --check src`: "All matched files use Prettier code style!"
- `npx vitest run`: `Test Files 1 failed | 10 passed (11)`, `Tests 2 failed | 80 passed (82)`. Only the two expected failures remain:
  - "have unique ids and numbers in order" (`expected 6 to be 1`)
  - "modules are numbered in study order" (`[1,2,3,5]` vs `[1,2,3,4]`)
- M2 tie: `npx vite-node /home/claude/scratch/TO-13/check.ts`

```
ak3-l6 #6 words=22 dialogue=12 (longest 11 words; Faris/m, Lina/f) written=7 drag=7 listen=7 together=8 long-sentences=4 misses=0 unknown=0 words-from-base=0
ak3-l7 #7 words=24 dialogue=12 (longest 12 words; Faris/m, Lina/f) written=7 drag=7 listen=7 together=8 long-sentences=5 misses=0 unknown=0 words-from-base=0
ak3-l8 #8 words=26 dialogue=12 (longest 12 words; Faris/m, Lina/f) written=7 drag=7 listen=7 together=8 long-sentences=5 misses=0 unknown=0 words-from-base=0
ak3-l9 #9 words=26 dialogue=12 (longest 12 words; Faris/m, Lina/f) written=7 drag=7 listen=7 together=8 long-sentences=9 misses=0 unknown=0 words-from-base=0
ak3-l10 #10 words=27 dialogue=12 (longest 12 words; Faris/m, Lina/f) written=7 drag=7 listen=7 together=8 long-sentences=7 misses=0 unknown=0 words-from-base=0
VOCAB_AK3B entries: 192; overrides of base vocab.ts: 0; unused: 0
TOTAL M2 misses + unknown keys: 0
```

- `npm run build` was run, and dist was committed in 6e6d429. A second build leaves dist/index.html unchanged (`git diff --exit-code` is clean).
- The scorer spec was not rerun. No writing item changed in this round: the changes are glosses, match-pair English text, and one `words` entry. So the scorer item set is identical to the one IV&V passed under R-22.
- Em dashes: 0 in both source files.

### Cross-seat state

These are not findings. TO-12 has now committed its lessons (8609a7b). Against them:
- None of my `words` keys is listed in a TO-12 `words` list.
- Of the nine keys I held back for TO-12, seven are taught there. يكتب and القوانين are not. Only يكتب matters, since القوانين is used only in dialogue. It can go back into lesson 6's list at merge if TO-12 still does not teach it. I left it out of this round because the round is limited to the IV&V findings.
- The duplicate scan now finds 37 keys. The new one is يقال, which TO-12 now also defines, with the same voc, tr and en. TO-12 uses it but does not list it as a new word.
- Gloss differences are now:
  - كثيرة (vs TO-11)
  - عن (vs TO-12)
  - الأمازيغية (vs TO-11, from fix 2)

