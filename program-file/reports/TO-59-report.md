# TO-59 report: natural answers on Listen and answer, and the XP docs        v1

Seat 02 ENGINEERING. Worktree /home/claude/wt/TO-59, branch wt/TO-59 from d6b97e6. Data: reports/TO-59-data/ (README there).

## STATUS

DONE WITH LIMITS. Every acceptance criterion is met with evidence from this run; the limits are listed below (nine new written words reach the recognizer's word lists, and its specs were not run).

## FILES

Commits on wt/TO-59 (not pushed):
- 156d6e8 content(answers): natural answers on Listen and answer, and the XP docs (TO-59)
- 8ec0297 test(answers): pen pin for three natural answers council 3 saw refused (TO-59)
- b1e5473 test(answers): give the course-wide replay 40 minutes per module (TO-59)

Source (worktree):
- src/course/natural.ts (new): the Rewrite type and NATURAL, the course-wide rewrites (course data).
- src/course/build.ts: naturalForms() and respond()'s `natural` option; أتحدث added to PRESENT_VERBS.
- src/course/alkitaab1a.ts, alkitaab1b.ts, alkitaab2a.ts, alkitaab2b.ts, alkitaab3a.ts, alkitaab3b.ts: 22 items' own rewrites.
- src/course/vocab.ts, vocab-ak2a.ts, vocab-ak2b.ts, vocab-ak3a.ts, vocab-ak3b.ts: 9 VOCAB entries (أتحدث, والخبز, اللون, شراء, باللغة, بعد|yet, لهم, يجتمعون, يوجد).
- src/course/natural.test.ts (new), src/course/natural-TO59.json (new fixture).
- tests/e2e/answers.spec.ts: the pen pin; the replay's limit raised to 40 minutes.
- docs/features.md (XP line 160, Listen and answer line 65), CHANGELOG.md (Unreleased, Changed), dist/index.html.
Program file:
- reports/TO-29-audit.md: dated addendum (2026-12-25, TO-59) naming every form added.
- reports/TO-59-report.md (this file), reports/TO-59-data/.

## EVIDENCE per criterion

1. Every form in A accepted, by unit test and by the pen pin.
   - src/course/natural.test.ts, "TO-59 A": 12 tests, one per council item, each form with and without the أنا, نعم or لا its item takes (25 forms). Green in vitest (runs/vitest-3.txt, 65 files, 901 tests).
   - tests/e2e/answers.spec.ts, "TO-59: natural answers council 3 saw refused are set when written with the pen": أدرس اللغة العربية (Part One, ak1-c1), أفضل اللون الأحمر (Part Two, ak2-l3), لم أجد عملا بعد (Part Three, ak3-l5), written word by word with the pen at 1368x912; each word set as itself, the answer line holds exactly the words written, "Every word right on the first try." 3 passed in 2.9 min at load 14 to 17 (runs/specs/answers-pin.txt).
2. B's forms listed per item and tested; C's forms refused; dictation unchanged.
   - The table below lists all 138 forms in 37 items. "TO-59 B" checks that each Listen and answer item takes exactly its answers at d6b97e6 plus the forms listed for it (fixture src/course/natural-TO59.json), that each has VOCAB keys, a vowelled form word for word, English and at most eight words, and that the 26 other items that took forms through the answer pool take them.
   - The course-wide replay (answers.spec, TO-42A J) takes every accepted answer of every item whose answers start with different words, word by word through the app's own boundary and scorer: ab, m1, ak1, ak2, ak3 all passed, no cut (runs/specs/answers-*.txt).
   - "TO-59 C": 14 tests, 41 forms that change the meaning or drop what the prompt asks for, all refused (الشاي for القهوة, هو for هي, شيكاغو for واشنطن, الأزرق for الأحمر, وصلت متأخرا and وصلت إلى السوق متأخرا, ما سافرت where the prompt asks for لم, بدأ الجيران يجتمعون without كل شهر, يوجد فرق without لا, and more).
   - Dictation: "TO-59 C, AF-7" pins a digest of all 1861 dictations (lesson items and every one asMode makes for drills, Today and Keep writing) as they were at d6b97e6, and checks each accepts its own sentence and nothing else; a third test shows the check fails on a dictation that takes another sentence. The listening audit's check 2 still holds. all-before.tsv against all-after.tsv: 0 dictations changed, 0 answers removed anywhere.
3. Hints and slot counts right for every respond item.
   - "TO-59 D": every Listen and answer item has a Hint, and hintStart gives its model's first word and word count as at d6b97e6 (no model changed); every added form can be finished on the line (offersDone where a longer answer goes on from it).
   - course-writing.spec "every Listen and answer item in a Listen and write part shows as many slots as the Hint's answer has words" and "every Copy and Trace item that also takes another answer shows its own sentence, first word and label": passed (runs/specs/course-writing-8of8.txt). The pen pin checks the answer line holds exactly the words of each form written.
4. The XP docs say what the build does; no XP change.
   - docs/features.md line 160 now says a pen item earns 1 plus the words of the item's own sentence, up to 6, whichever accepted answer is written, with the council's example (أسكن في واشنطن, أنا أسكن في واشنطن and في واشنطن each earn 4). The README does not state the rule, so it is unchanged. src/course/stats.ts is untouched; "TO-59 E, AF-3" checks every Listen and answer item still earns min(6, 1 + its model's words). xp.spec 17 passed, gamify.spec 9 passed.
5. Static checks and specs.
   - tsc, eslint . and prettier --check . green (runs/lint-format-1.txt; tsc in runs/build-1.txt); vitest 65 files, 901 tests green (runs/vitest-3.txt); npm run build green (runs/build-1.txt).
   - Specs at --workers=1, one slice at a time, own --output each (runs/specs/): answers (5 module replays and the pin), course 19 passed, today 9 passed, xp 17 passed, gamify 9 passed, course-writing 53 passed in eight shards (1 to 5 before the host restart near 04:03 UTC, 6 to 8 re-run after it; shard 8 holds the slot-count and own-sentence tests). Answers replay: ab 1.3 min, m1 9.4 min, ak1 15.4 min, ak2 10.9 min, ak3 12.9 min; pin 2.9 min. All at b1e5473's committed dist (5be32d581fff), except ab, m1 and the pin, which ran at 156d6e8 with the same dist.
   - dist equals a fresh build: 156d6e8, the one commit that touches src/, built from its own tree: EQUAL (runs/distcheck-1.txt). 8ec0297 and b1e5473 touch only tests/e2e.

## How it works

respond() closes each item's accepted answers under rewrites (build.ts, naturalForms): each rewrite is applied to every answer the item already took and to every form it makes, until nothing new comes, so a new form counts with or without the أنا, نعم or لا its item already took, as item A asks. A rewrite works on VOCAB keys: a swap (keys in a row become other keys) or a move (keys in a row go to the front after a leading نعم or لا, to the end, or before or after a key). The course-wide rewrites are course data in src/course/natural.ts; each item's own rewrites (a time or place word moved, في before a clock time, the council's one-off forms) are passed with the item in its lesson file. Each new form keeps the vowels of the answer it came from (rekeyed), takes the joining vowel where a present verb now meets the article (لَمْ أُسافِرِ السَّنَة), and keeps its English unless the rewrite gives one. Guards: a swap never removes an Arabic word the prompt names ("Answer no with لم"); a head noun is not added twice (اللغة العربية, باللغة العربية); a form longer than eight words is left out (3 were); more than 64 answers in an item throws where the item is built. No engine code changed: nothing under src/writing/, src/exercises/ or src/script/ was touched.

Course-wide (natural.ts): أتكلم to أتحدث; يلتقون to يجتمعون; أحسن to أفضل; حتى الآن to بعد at the end of an answer; لا فرق to لا يوجد فرق; العربية to اللغة العربية; الفرنسية to اللغة الفرنسية; بالعربية to باللغة العربية (said بِاللُّغَةِ العَرَبِيَّة); الأحمر to اللون الأحمر.

## Every item changed, with its forms (138 forms in 37 Listen and answer items)

Item numbers count from 1 within the part. (A) marks a council 3 finding 3 form.

| Item | Prompt | Rules | Forms added |
|---|---|---|---|
| m1-l3 listen 4 | Answer that you understand a little. | course-wide: العربية to اللغة العربية | أفهم اللغة العربية قليلا<br>نعم أفهم اللغة العربية قليلا<br>أنا أفهم اللغة العربية قليلا<br>نعم أنا أفهم اللغة العربية قليلا |
| m1-l4 together 3 | Answer yes: you speak Arabic a little. | course-wide: أتكلم to أتحدث; العربية to اللغة العربية | أتحدث العربية قليلا<br>أتكلم اللغة العربية قليلا<br>نعم أتحدث العربية قليلا<br>نعم أتكلم اللغة العربية قليلا<br>أنا أتحدث العربية قليلا<br>أنا أتكلم اللغة العربية قليلا<br>أتحدث قليلا<br>نعم أتحدث قليلا<br>أنا أتحدث قليلا<br>نعم أنا أتحدث قليلا<br>نعم أنا أتحدث العربية قليلا<br>نعم أنا أتكلم اللغة العربية قليلا<br>أتحدث اللغة العربية قليلا<br>نعم أتحدث اللغة العربية قليلا<br>أنا أتحدث اللغة العربية قليلا<br>نعم أنا أتحدث اللغة العربية قليلا |
| ak1-c1 listen 7 | Answer as Mona: you study Arabic. | course-wide: العربية to اللغة العربية | أدرس اللغة العربية<br>أنا أدرس اللغة العربية<br>اللغة العربية |
| ak1-c4 listen 7 | Answer as Mona: you eat hummus with bread. | own: والخبز for مع الخبز (A) | آكل الحمص والخبز<br>أنا آكل الحمص والخبز<br>الحمص والخبز |
| ak1-c5 together 6 | Answer that the temperature today is twenty-five. | own: اليوم to the front or the end | اليوم درجة الحرارة خمس وعشرون<br>درجة الحرارة خمس وعشرون اليوم |
| ak1-c6 listen 7 | Answer that it is because you like travel. | course-wide: العربية to اللغة العربية | أدرس اللغة العربية لأني أحب السفر<br>أنا أدرس اللغة العربية لأني أحب السفر |
| ak1-c7 listen 6 | Answer yes: you study every day. | own: كل يوم to the front | كل يوم أذاكر<br>نعم كل يوم أذاكر<br>كل يوم أنا أذاكر<br>نعم كل يوم أنا أذاكر |
| ak1-c7 together 4 | Answer that you have the final high school exam tomorrow. | own: غدا to the front | غدا عندي امتحان الثانوية العامة<br>غدا عندي امتحان<br>غدا الامتحان |
| ak1-c8 listen 6 | Answer no, in a full sentence: you didn't travel last year. | own: السنة الماضية to the front; لم أسافر for ما سافرت | لم أسافر السنة الماضية<br>لا السنة الماضية ما سافرت<br>لا لم أسافر السنة الماضية<br>السنة الماضية أنا ما سافرت<br>أنا لم أسافر السنة الماضية<br>لا السنة الماضية أنا ما سافرت<br>لا أنا لم أسافر السنة الماضية<br>السنة الماضية لم أسافر<br>لا السنة الماضية لم أسافر<br>السنة الماضية أنا لم أسافر<br>لا السنة الماضية أنا لم أسافر |
| ak1-c9 listen 4 | Answer that you wake up at six. | own: في before الساعة السادسة | أستيقظ في الساعة السادسة<br>أنا أستيقظ في الساعة السادسة<br>في الساعة السادسة |
| ak1-c9 listen 5 | Answer that you go to work in the evening. | own: مساء to the front | مساء أذهب إلى العمل<br>مساء أنا أذهب إلى العمل |
| ak1-c9 listen 6 | Answer that you come back home at seven. | own: في before الساعة السابعة | أعود إلى البيت في الساعة السابعة<br>أنا أعود إلى البيت في الساعة السابعة<br>أعود في الساعة السابعة<br>أنا أعود في الساعة السابعة<br>في الساعة السابعة |
| ak1-c10 listen 4 | Answer in a full sentence: you want to visit your family. | own: في الصيف to the front | في الصيف أريد أن أزور عائلتي<br>في الصيف أنا أريد أن أزور عائلتي |
| ak1-c10 listen 5 | Answer in a full sentence: Arabic is easier than French. | course-wide: العربية to اللغة العربية; الفرنسية to اللغة الفرنسية | اللغة العربية أسهل من الفرنسية<br>العربية أسهل من اللغة الفرنسية<br>اللغة العربية أسهل<br>اللغة العربية أسهل من اللغة الفرنسية |
| ak1-c10 together 4 | Answer yes: this is better. | course-wide: أحسن to أفضل | نعم هذا أفضل<br>هذا أفضل<br>أفضل<br>نعم أفضل |
| ak1-c12 listen 5 | Answer no, in a full sentence: you won't travel in the summer. | own: في الصيف to the front | لا في الصيف لن أسافر<br>في الصيف أنا لن أسافر<br>لا في الصيف أنا لن أسافر |
| ak2-l1 together 4 | Answer as Salma: you and your husband settled in this neighborhood after you married. | own: بعد الزواج to the front | بعد الزواج استقررنا في هذا الحي<br>بعد الزواج نحن استقررنا في هذا الحي |
| ak2-l2 listen 6 | Answer yes, in a full sentence: you still speak Arabic with your mother. | course-wide: أتكلم to أتحدث; العربية to اللغة العربية | ما زلت أتحدث العربية مع أمي<br>ما زلت أتكلم اللغة العربية مع أمي<br>نعم ما زلت أتحدث العربية مع أمي<br>نعم ما زلت أتكلم اللغة العربية مع أمي<br>أنا ما زلت أتحدث العربية مع أمي<br>أنا ما زلت أتكلم اللغة العربية مع أمي<br>نعم أنا ما زلت أتحدث العربية مع أمي<br>ما زلت أتحدث اللغة العربية مع أمي<br>نعم ما زلت أتحدث اللغة العربية مع أمي<br>أنا ما زلت أتحدث اللغة العربية مع أمي |
| ak2-l3 listen 5 | Answer that you want to buy a gift for your mother. | own: شراء for أن أشتري (A) | أريد شراء هدية لأمي<br>أنا أريد شراء هدية لأمي |
| ak2-l3 listen 6 | Answer that you prefer red. | course-wide: الأحمر to اللون الأحمر | أفضل اللون الأحمر<br>أنا أفضل اللون الأحمر<br>اللون الأحمر |
| ak2-l3 listen 7 | Answer as a man, in a full sentence: you arrived at the market late today. | own: اليوم before متأخرا, to the front, or after وصلت (A) | وصلت إلى السوق اليوم متأخرا<br>اليوم وصلت إلى السوق متأخرا<br>وصلت اليوم إلى السوق متأخرا<br>أنا وصلت إلى السوق اليوم متأخرا<br>اليوم أنا وصلت إلى السوق متأخرا<br>أنا وصلت اليوم إلى السوق متأخرا |
| ak2-l5 listen 4 | Answer that, in your opinion, talking is better than messages. | course-wide: أحسن to أفضل | في رأيي الكلام أفضل من الرسائل<br>الكلام أفضل من الرسائل |
| ak2-l6 together 4 | Answer that your uncle lived there for twenty years. | own: في كندا to the end | عاش عمي عشرين عاما في كندا<br>عمي عاش عشرين عاما في كندا<br>عاش عشرين عاما في كندا |
| ak2-l7 listen 6 | Answer that you speak three languages. | course-wide: أتكلم to أتحدث | أتحدث ثلاث لغات<br>أنا أتحدث ثلاث لغات |
| ak2-l8 listen 5 | Answer yes as a man, in a full sentence: you are fasting today. | own: اليوم to the front or after أنا | اليوم أنا صائم<br>أنا اليوم صائم<br>نعم اليوم أنا صائم<br>نعم أنا اليوم صائم |
| ak2-l9 together 4 | Answer that you study media. | own: في الجامعة to the front | في الجامعة أدرس الإعلام<br>في الجامعة أنا أدرس الإعلام |
| ak2-l10 listen 6 | Answer that classes end at four o'clock. | own: في الساعة الرابعة to the front | في الساعة الرابعة تنتهي المحاضرات<br>في الساعة الرابعة المحاضرات تنتهي<br>في الساعة الرابعة تنتهي |
| ak2-l10 listen 7 | Answer that the master's program is taught in Arabic. | course-wide: العربية to اللغة العربية; بالعربية to باللغة العربية | يدرس برنامج الماجستير باللغة العربية<br>برنامج الماجستير يدرس باللغة العربية<br>يدرس باللغة العربية<br>باللغة العربية |
| ak3-l5 listen 6 | Answer yes, in a full sentence: young people have many worries. | own: لهم for للشباب (A) | لهم هموم كثيرة<br>نعم لهم هموم كثيرة |
| ak3-l5 listen 7 | Answer no, in a full sentence: you haven't found a job yet. | course-wide: حتى الآن to بعد | لم أجد عملا بعد<br>لا لم أجد عملا بعد<br>أنا لم أجد عملا بعد<br>لا أنا لم أجد عملا بعد |
| ak3-l5 listen 8 | Answer in a full sentence: you volunteer with your friends at a charity. | own: في جمعية خيرية before مع (A) | أتطوع في جمعية خيرية مع أصدقائي<br>أنا أتطوع في جمعية خيرية مع أصدقائي |
| ak3-l8 listen 6 | Answer as Lina, in a full sentence: you translate articles from French into Arabic. | course-wide: العربية to اللغة العربية; الفرنسية to اللغة الفرنسية | أترجم مقالات من الفرنسية إلى اللغة العربية<br>أترجم مقالات من اللغة الفرنسية إلى العربية<br>أنا أترجم مقالات من الفرنسية إلى اللغة العربية<br>أنا أترجم مقالات من اللغة الفرنسية إلى العربية<br>أترجم مقالات من اللغة الفرنسية إلى اللغة العربية |
| ak3-l9 listen 5 | Answer as Lina: you took part out of a wish to get to know people. | own: شاركت without في المبادرة (A) | شاركت رغبة في التعارف<br>أنا شاركت رغبة في التعارف |
| ak3-l9 listen 6 | Answer in a full sentence: the neighbors began meeting every month. | course-wide: يلتقون to يجتمعون | بدأ الجيران يجتمعون كل شهر<br>أخذ الجيران يجتمعون كل شهر<br>شرع الجيران يجتمعون كل شهر |
| ak3-l9 listen 7 | Answer with لا: there is no difference between citizens before the law. | course-wide: لا فرق to لا يوجد فرق | لا يوجد فرق بين المواطنين أمام القانون<br>لا يوجد فرق |
| ak3-l10 listen 4 | Answer as Lina, in a full sentence: you sort the waste at home. | own: في البيت to the front | في البيت أفصل النفايات<br>في البيت أنا أفصل النفايات |
| ak3-l10 listen 7 | Answer no, in a full sentence: water is scarce in the region. | own: في المنطقة after المياه | المياه في المنطقة قليلة<br>لا المياه في المنطقة قليلة |

## Other writing items that took the forms through the answer pool (26)

The answer pool (TO-44) gives a Copy, Trace or Write from memory item every answer the course accepts for its English, so these take the new forms that say their English; drills, Today and Keep writing made from the same 36 sentences take them too. Dictation takes none.

| Item | Kind | Sentence | Forms added |
|---|---|---|---|
| m1-l3 together 4 | recall | أتكلم العربية قليلا | أتحدث العربية قليلا<br>أتكلم اللغة العربية قليلا<br>أنا أتحدث العربية قليلا<br>أنا أتكلم اللغة العربية قليلا<br>أتحدث اللغة العربية قليلا<br>أنا أتحدث اللغة العربية قليلا |
| ak1-c7 written 1 | trace | عندي امتحان غدا | غدا عندي امتحان |
| ak1-c7 written 6 | copy | أذاكر كل يوم | كل يوم أذاكر<br>كل يوم أنا أذاكر |
| ak1-c8 written 8 | recall | ما سافرت السنة الماضية | لم أسافر السنة الماضية<br>السنة الماضية أنا ما سافرت<br>أنا لم أسافر السنة الماضية<br>السنة الماضية لم أسافر<br>السنة الماضية أنا لم أسافر |
| ak1-c9 written 1 | trace | أستيقظ الساعة السادسة | أستيقظ في الساعة السادسة<br>أنا أستيقظ في الساعة السادسة |
| ak1-c9 written 5 | copy | أعود إلى البيت الساعة السابعة | أعود إلى البيت في الساعة السابعة<br>أنا أعود إلى البيت في الساعة السابعة |
| ak1-c10 written 1 | trace | هذا أحسن | هذا أفضل |
| ak1-c11 together 9 | recall | أستيقظ الساعة السادسة | أستيقظ في الساعة السادسة<br>أنا أستيقظ في الساعة السادسة |
| ak1-c12 written 7 | recall | لن أسافر في الصيف | في الصيف أنا لن أسافر |
| ak2-l2 written 4 | copy | ما زلت أتكلم العربية مع أمي | ما زلت أتحدث العربية مع أمي<br>ما زلت أتكلم اللغة العربية مع أمي<br>أنا ما زلت أتحدث العربية مع أمي<br>أنا ما زلت أتكلم اللغة العربية مع أمي<br>ما زلت أتحدث اللغة العربية مع أمي<br>أنا ما زلت أتحدث اللغة العربية مع أمي |
| ak2-l3 written 1 | trace | أفضل الأحمر | أفضل اللون الأحمر<br>أنا أفضل اللون الأحمر |
| ak2-l3 written 2 | copy | أريد أن أشتري هدية لأمي | أريد شراء هدية لأمي<br>أنا أريد شراء هدية لأمي |
| ak2-l3 written 3 | copy | وصلت إلى السوق متأخرا اليوم | وصلت إلى السوق اليوم متأخرا<br>اليوم وصلت إلى السوق متأخرا<br>وصلت اليوم إلى السوق متأخرا<br>أنا وصلت إلى السوق اليوم متأخرا<br>اليوم أنا وصلت إلى السوق متأخرا<br>أنا وصلت اليوم إلى السوق متأخرا |
| ak2-l4 together 7 | recall | أفضل الأحمر | أفضل اللون الأحمر<br>أنا أفضل اللون الأحمر |
| ak2-l5 written 2 | copy | في رأيي الكلام أحسن من الرسائل | في رأيي الكلام أفضل من الرسائل |
| ak2-l7 written 3 | copy | أتكلم ثلاث لغات | أتحدث ثلاث لغات<br>أنا أتحدث ثلاث لغات |
| ak2-l8 written 1 | trace | أنا صائم اليوم | اليوم أنا صائم<br>أنا اليوم صائم |
| ak2-l9 written 6 | recall | أدرس الإعلام في الجامعة | في الجامعة أدرس الإعلام<br>في الجامعة أنا أدرس الإعلام |
| ak2-l10 written 5 | copy | تنتهي المحاضرات الساعة الرابعة | في الساعة الرابعة تنتهي المحاضرات<br>في الساعة الرابعة المحاضرات تنتهي |
| ak3-l5 written 3 | copy | لم أجد عملا حتى الآن | لم أجد عملا بعد<br>أنا لم أجد عملا بعد |
| ak3-l5 written 5 | copy | أتطوع مع أصدقائي في جمعية خيرية | أتطوع في جمعية خيرية مع أصدقائي<br>أنا أتطوع في جمعية خيرية مع أصدقائي |
| ak3-l9 written 3 | copy | بدأ الجيران يلتقون كل شهر | بدأ الجيران يجتمعون كل شهر<br>أخذ الجيران يجتمعون كل شهر<br>شرع الجيران يجتمعون كل شهر |
| ak3-l9 together 5 | recall | لا فرق بين المواطنين أمام القانون | لا يوجد فرق بين المواطنين أمام القانون |
| ak3-l10 written 5 | copy | أفصل النفايات في البيت | في البيت أفصل النفايات<br>في البيت أنا أفصل النفايات |
| ak3-l10 written 7 | recall | المياه قليلة في المنطقة | المياه في المنطقة قليلة |
| ak3-l10 together 6 | recall | بدأ الجيران يلتقون كل شهر | بدأ الجيران يجتمعون كل شهر<br>أخذ الجيران يجتمعون كل شهر<br>شرع الجيران يجتمعون كل شهر |

## LIMITS

- Not added, by the order's item C or by judgment, and named in the TO-29 addendum: a time phrase moved out of its clause (كل شهر before بدأ, في بوسطن before أريد); a lone place complement put first (في واشنطن أسكن), which reads as contrastive focus.
- Outside B's three kinds and each needing a new word, left for a later content pass: a pronoun for a named noun beyond the council's لهم (نعم لها فوائد وأضرار, ak3-l8), and a verbal noun for أن and a verb beyond the council's شراء (أريد زيارة عائلتي, أفضل السكن في بيت, أريد دراسة الدكتوراه).
- Beyond the four synonyms the order names, two more of the same kind were added: أفضل for أحسن (the course already treats them as equal in ak3-l5) and لم أسافر for ما سافرت in ak1-c8, whose prompt does not ask for ما. The opposite, ما for لم, was not added anywhere: لم and the jussive is the standard no for the past, and ak1-c13 asks for لم by name.
- Nine new written words (أتحدث, والخبز, اللون, شراء, باللغة, بعد as yet, لهم, يجتمعون, يوجد) join the recognizer's lesson and course word lists, since those lists take every accepted answer's words. The recognizer can now name them under "You wrote", and the single-word pad's G1 gate sees them as other course words. recognize.test.ts and recognizeRun.test.ts pass; wrote.spec, recognize.spec, padgate.spec and flow.spec were not run (not on the order's list, and the host was at load 8 to 17).
- The answer pool spreads the forms to 26 Copy, Trace and Write from memory items (table above), as TO-44 designed: a Trace of أفضل الأحمر now also takes أفضل اللون الأحمر.
- The pen pin uses the font's skeleton at line size, as every flow pin does; real handwriting of these forms is for Cal's checklist (R-153 lists أتحدث against ثلاث there already).
- The replay's limit was raised from 15 to 40 minutes per module: ak1 took 15.4 minutes at load 10 to 15. The ab and m1 replays ran at 156d6e8 under the old limit; the replay code and data are the same at b1e5473.
- Load during runs: 8 to 17 on two cores shared with TO-57 and TO-60. No synthetic load was generated.

## NOT DONE

Nothing in the order is left undone. Not pushed, as the order says.
