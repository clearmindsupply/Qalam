# TO-29 audit: listening items, part A                                   v4 (fix round 3)

Worktree /home/claude/wt/TO-29, branch wt/TO-29 (from feat/full-course at 6dfe6df). Files audited: alifbaa.ts, module1.ts, alkitaab1.ts, letters.ts, words.ts (New words items in every lesson), with vocab.ts, vocab-ak1a.ts and vocab-ak1b.ts read for every variant. No vocabulary entry was added: every variant is written with words the course has already taught at that lesson.

v2 applies fix round 1 (verification/TO-29-ivv.md): F-1 adds 14 answers in 9 items and the "in a full sentence" prompt for ak1-c11 together; F-3 plays مِنْ أَيْنَ أَنْتَ؟ in m1-l4 and m1-l5; F-2 stands under R-74; F-4 removes the TO-29B exemption from the test. v3 applies fix round 2 (verification/TO-29-ivv-r2.md): F-1r adds the 8 answers it lists (every greeting form in m1-l2 and m1-l3 together, and أنا أدرس العربية لأني أحب السفر in ak1-c6). The seat's own gloss-free scan of all 73 items then added three more forms and judged the other 143 candidates; see the appendix. v4 applies fix round 3 (verification/TO-29-ivv-r3.md, F-1r2): one rule over all 73 items for short answers (rule 3 below). Fifteen items changed: six gained a bare predicate or asked-for phrase their prompt already invited, and nine dropped an "in a full sentence" an earlier round had added, gaining their short answers. The appendix is the rescan at the new head. The rows below are regenerated from the course at the new head.

## Counts

| Kind | Items | Changed | Unchanged |
|---|---|---|---|
| Listen and answer (respond) in my files | 73 | 73 (prompt, hint, answers; 3 question audios) | 0 |
| Listen and write (dictate, dictateLetter) in my files | 161 | 0 | 161, all correct |
| New words recall that plays its word (words.ts recallOf) in my files | 412 | 0 | 412, all correct |
| New words heard check (words.ts chooseOf 'heard') in my files | 107 | 0 | 107, all correct |
| words.ts items in TO-29B's lessons (recall 505, heard 130), as on this branch | 635 | 0 | 635, all correct |

Every row below was produced from the course itself: the before column from 6dfe6df, the after column from this branch, matched by lesson, part and position. Checks 1 to 6 of src/course/listening.test.ts run over the same items.

## The rules applied to every Listen and answer item

1. The prompt says, in plain English and sentence case, what to answer, and as whom where the answer's words are a man's or a woman's (طالب, أمريكي, تعبان, خجول) or a named person speaks (Mona, Layla).
2. Accepted: the model; every accepted form with and without أنا where Arabic drops the pronoun before a verb; with and without نعم or لا before a yes or no answer; the short answer, meaning the phrase the prompt asks for (في واشنطن, الشاي, الساعة السادسة, غدا), where a speaker would say it; both word orders where both are natural (الجو بارد اليوم, الجو اليوم بارد, اليوم الجو بارد). Fix rounds 1 and 2 closed these forms over every accepted answer: أنا added or dropped, نعم and لا added, the greeting replies combined with every answer, and the reason clause with and without its main verb. The gloss-free scan in the appendix lists every remaining candidate and why it is not accepted. Every variant agrees with whoever is addressed, and is built with S(...) from VOCAB keys (joinArticle where the article follows من).
3. Short answers, one rule for all 73 items (fix round 3). Where the prompt does not say "in a full sentence", the bare predicate or the asked-for phrase alone is accepted, with and without نعم or لا where the question is yes or no, agreeing with the addressee: تعبان, طالب, طالبة, أمريكي, خجول قليلا, كتاب, في واشنطن, الشاي, مهندس, غدا. A prompt says "in a full sentence", and the short answer is refused, in 21 items, where the lesson's point is the full sentence:
   - Letters and sounds units 9 and 10, whose goals are full and longer sentences;
   - لا أفهم in m1-l3;
   - the idafa عائلة أمي in ak1-c3;
   - the present with لا in ak1-c4, with only a bare نعم or لا shorter in ak1-c4 together and ak1-c5;
   - the superlative in ak1-c7, where the natural short reply أكبرهم is not taught;
   - the past tense in ak1-c8;
   - أن with a verb and the comparative with من in ak1-c10;
   - قال in ak1-c11;
   - the future and لن in ak1-c12;
   - لم, إنّ and أنّ in ak1-c13.

   A bare نعم or لا is accepted only where it already was (m1-l2, m1-l5). It writes nothing of the lesson, so it is not the short answer under this rule.
4. Never لا directly before a present-tense verb in a no answer: written without the comma the pad cannot take, لا أسكن وحدي reads "I don't live alone" and لا أعتقد أن ... reads "I don't believe that ...". One existing answer of this kind was removed (ak1-c2). Never لا directly before an indefinite word either: لا كتاب reads "there is no book" and لا صعب "there is nothing hard" (لا of absolute negation, as in لا مستحيل). Before a definite word (لا وحدي, لا الدرس الثاني) or a phrase (لا من الإسكندرية) it reads as "No, ...".
5. Every variant's English is set so that asMode keeps it in Recall, Trace and Copy drills only when it says the model's English (R-70): أنا أسكن في واشنطن is kept for "I live in Washington.", في واشنطن is not. Those answers are marked "(also in drills)".
6. The question audio was read for each item: correct and natural MSA, fully vowelled, agreeing with its English and its addressee label. Eight reveals gained the addressee label they lacked ("(to a man)", "(to a woman)"); a reveal's English is not part of any review key.

## Changes to text and audio (review keys)

- No model text changed.
- Three question audios changed, so these three items' review keys change (`write|Listen and answer|<audio>|<text>`) and a build 4 review entry for any of them is no longer found:
  - ak1-c13 All together: لِماذا بَقِيتَ هُنا؟ "Why did you stay here?" became مَاذا قَرَّرْت؟ "What did you decide? (to a man)". The model "I decided to stay here." does not answer why.
  - m1-l4 Listen and write, and m1-l5 All together (fix round 1, F-3): the key-built مِنْ أَيْن أَنْتَ (pausal أَيْن inside the sentence, no question mark) became مِنْ أَيْنَ أَنْتَ؟, the form ak1-c1 already plays. The dictation, copy and recall items that write this sentence keep the key-built form, as every key-built sentence does.

## R-50: bread, tea and bed

In Letters and sounds units 4 and 5 the lessons ask for خبز, شاي and سرير before the article's lām is taught (unit 7), so their New words recall cannot list الخبز, الشاي or الفراش (R-30; the letters test forbids it). That in-lesson behaviour is correct and unchanged. The one-sided items were the drill, Today and Keep writing items made from those words: "Write in Arabic: “bread”" accepted خبز only. drills.ts writablesOf now gives a word back every form whose New words recall accepts it, once both are in scope: خبز accepts الخبز, شاي accepts الشاي, سرير accepts الفراش, and the reverse was already true. Test: drills.test.ts "bread, tea and bed accept both their forms once both are taught (R-50)".

## TO-29B's items

The AWAITING_TO_29B exemption is gone from listening.test.ts (R-74, F-4): checks 1 to 6 hold every lesson of the course. On wt/TO-29 alone, check 3 therefore fails on the 12 Part Two and Three items TO-29B has since fixed (5 prompts named nothing the answer says, 7 did not say as whom); every other test passes. On a scratch merge of wt/TO-29 with wt/TO-29B (7496515), made in /tmp and not committed, all 30 test files and 299 tests pass, listening.test.ts included. The 12 items as they stand on this branch:

| Lesson | Answer text | Check 3 finding on wt/TO-29 alone |
|---|---|---|
| ak2-l5 | لم يرد صديقي | "Answer: he did not." names nothing the answer says |
| ak2-l8 | أنا صائم اليوم | "Answer: yes, you are fasting today." does not say as whom (a man speaking) |
| ak2-l8 | أنا ذاهب إلى الجامعة | "Answer: to the university." does not say as whom |
| ak2-l8 | كل عام وأنت بخير | "Answer with the holiday wish." names nothing the answer says |
| ak2-l9 | هذا ليس خبرا سياسيا | "Answer: no, it is not." names nothing the answer says |
| ak3-l3 | حكت الحكاية ونحن في الفراش | "Answer: she told the tale while you were in bed." does not say as whom |
| ak3-l4 | يستفيد الطلاب من المكتبة | "Answer: yes, they do." names nothing the answer says |
| ak3-l7 | عملي أن أصف المواقف | "Answer: to describe the positions." does not say as whom |
| ak3-l8 | أترجم مقالات من الفرنسية إلى العربية | "Answer: you translate articles from French into Arabic." does not say as whom |
| ak3-l9 | شاركت في المبادرة رغبة في التعارف | "Answer: to get to know people." does not say as whom |
| ak3-l9 | لا فرق بين المواطنين أمام القانون | "Answer with لا: there is none." names nothing the answer says |
| ak3-l10 | أفصل النفايات في البيت | "Answer: you sort the waste at home." does not say as whom |

The words.ts tables for TO-29B's lessons below are as on this branch.

## Answers that are the start of another (R-74)

Until TO-30's Done lands (A3.4 AF-6), an item ends as soon as the words set form any accepted answer. In 13 items the model begins with a shorter accepted answer, so a learner writing the model is stopped, and marked right, after its first words.
- Six were like this before TO-29: m1-l2 and m1-l5 نعم and لا, ak1-c2 أنظف البيت, ak1-c4 آكل الحمص, ak1-c5 الجو بارد.
- Seven are new: بخير in m1-l1 twice, m1-l2 and m1-l3; العربية أسهل in ak1-c10; أشعر بالسعادة in ak1-c11; and, from fix round 3, مبروك in ak1-c12.

Under R-74 they stay, and this content ships only with TO-30's Done in the same test build.

## Table: Listen and answer (73)

| Lesson | Part | Audio (Arabic) | Prompt before | Prompt after | Answers before | Answers after | Finding | Disposition |
|---|---|---|---|---|---|---|---|---|
| ab-u8 | listen | كَيْفَ حالُك (How are you? (to a man)) | Answer: you are tired. | Answer as a man: you are tired.<br>Hint: I'm tired. (a man speaking) | أنا تعبان (model)<br>تعبان | أنا تعبان (model)<br>تعبان | Prompt did not say as whom; تعبان is a man's word. Audio (to a man) correct. Short answer تعبان kept. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ab-u9 | listen | هَلِ البَيْتُ كَبِير؟ (Is the house big?) | Answer: yes, the house is big. | Answer yes, in a full sentence: the house is big.<br>Hint: Yes, the house is big. | نعم البيت كبير (model)<br>البيت كبير | نعم البيت كبير (model)<br>البيت كبير<br>نعم هو كبير<br>هو كبير | Prompt asked for yes only in passing; a bare نعم would practise no writing in a letters unit, so it now asks for a full sentence. Added the natural هو (it) answers. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ab-u10 | listen | هَلْ هٰذا كِتابٌ جَدِيد؟ (Is this a new book?) | Answer: yes, this is a new book. | Answer yes, in a full sentence: this is a new book.<br>Hint: Yes, this is a new book. | نعم هذا كتاب جديد (model)<br>هذا كتاب جديد | نعم هذا كتاب جديد (model)<br>هذا كتاب جديد | Same as ab-u9: full sentence asked for; both answers kept. هو كتاب جديد not added (هذا is what you say pointing at a thing). Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l1 | listen | كَيْفَ حالُك (How are you? (to a man)) | He asks how you are. Write your answer. | Answer that you are fine.<br>Hint: Fine, thank God. | بخير الحمد لله (model)<br>بخير شكرا | بخير الحمد لله (model)<br>بخير شكرا<br>بخير<br>أنا بخير<br>أنا بخير الحمد لله<br>أنا بخير شكرا<br>الحمد لله<br>الحمد لله بخير (also in drills) | "He asks how you are. Write your answer." did not say what to answer; only 2 of the natural answers counted (أنا بخير, بخير, الحمد لله were marked wrong). Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l1 | listen | السَّلامُ عَلَيْكُم (Hello.) | Someone greets you. Write the reply. | Reply to the greeting: and upon you peace.<br>Hint: And upon you peace. (the reply to hello) | وعليكم السلام (model) | وعليكم السلام (model) | "Write the reply" did not name the reply. Hint set to its meaning, since the model's English ("Hello. (the reply)") does not tell the learner what to write. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l1 | together | بِخَيْر، الحَمْدُ لِلّه. وَأَنْتَ؟ (Fine, thank God. And you? (to a man))<br>English before: Fine, thank God. And you? | Layla asks about you. Write that you are fine. | Layla is fine and asks about you. Answer that you are fine too.<br>Hint: Fine, thanks. | بخير شكرا (model)<br>بخير الحمد لله | بخير شكرا (model)<br>بخير الحمد لله<br>بخير<br>أنا بخير<br>أنا بخير الحمد لله<br>أنا بخير شكرا<br>الحمد لله<br>الحمد لله بخير | Prompt said what to answer; answers missed أنا بخير, بخير, الحمد لله and the rest of m1-l1's set. Reveal had no addressee label (وَأَنْتَ is to a man). Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l2 | listen | ما اسْمُكِ؟ (What's your name? (to a woman)) | Answer as Layla. | Answer as Layla: your name is Layla.<br>Hint: My name is Layla. | اسمي ليلى (model)<br>أنا ليلى | اسمي ليلى (model)<br>أنا ليلى<br>ليلى | "Answer as Layla." did not say what. Added the short answer ليلى. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l2 | listen | هَلْ أَنْتَ طالِب؟ (Are you a student? (to a man)) | Answer yes. | Answer as a man, yes: you are a student.<br>Hint: Yes, I'm a student. | نعم أنا طالب (model)<br>نعم | نعم أنا طالب (model)<br>نعم<br>أنا طالب<br>طالب<br>نعم طالب | "Answer yes." did not say as whom or what (طالب is a man's word); أنا طالب without نعم was marked wrong. Bare نعم kept. Fix round 3: accepted the bare predicate طالب and نعم طالب (a man's word, as the prompt says). Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l2 | together | مَرْحَبًا، كَيْفَ حالُك؟ (Hi, how are you? (to a man))<br>English before: Hi, how are you? | Write your answer. | Answer that you are fine. You can say hi first.<br>Hint: Fine, thanks. | بخير شكرا (model)<br>بخير الحمد لله | بخير شكرا (model)<br>بخير الحمد لله<br>بخير<br>أنا بخير<br>أنا بخير الحمد لله<br>أنا بخير شكرا<br>الحمد لله<br>الحمد لله بخير<br>مرحبا بخير الحمد لله<br>مرحبا بخير شكرا<br>مرحبا بخير<br>مرحبا أنا بخير<br>مرحبا أنا بخير الحمد لله<br>مرحبا أنا بخير شكرا<br>مرحبا الحمد لله<br>مرحبا الحمد لله بخير | "Write your answer." did not say what. Reveal had no addressee label. Same answers as m1-l1, and after مرحبا, since the question says hi first. Fix round 2 (F-1r): every one of those answers is now accepted after مرحبا (8 forms, was 4): added مرحبا الحمد لله, مرحبا الحمد لله بخير, مرحبا أنا بخير الحمد لله, مرحبا أنا بخير شكرا. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l3 | listen | هَلْ تَفْهَمُ العَرَبِيَّة؟ (Do you understand Arabic? (to a man))<br>English before: Do you understand Arabic? | Answer: a little. | Answer that you understand a little.<br>Hint: I understand a little. | أفهم قليلا (model)<br>نعم قليلا | أفهم قليلا (model)<br>نعم قليلا<br>قليلا<br>أنا أفهم قليلا (also in drills)<br>نعم أفهم قليلا<br>أفهم العربية قليلا<br>نعم أفهم العربية قليلا<br>أنا أفهم العربية قليلا<br>نعم أنا أفهم قليلا<br>نعم أنا أفهم العربية قليلا | Answers missed قليلا alone, أنا أفهم قليلا, نعم أفهم قليلا and the forms with العربية. Reveal had no addressee label. Fix round 1 (F-1): added أنا أفهم العربية قليلا, نعم أنا أفهم قليلا, نعم أنا أفهم العربية قليلا. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l3 | listen | هَلْ تَفْهَم؟ (Do you understand? (to a man))<br>English before: Do you understand? | You don't. Write your answer. | Answer in a full sentence: you don't understand.<br>Hint: I don't understand. | لا أفهم (model)<br>عفوا لا أفهم | لا أفهم (model)<br>عفوا لا أفهم<br>أنا لا أفهم (also in drills)<br>لا لا أفهم<br>عفوا أنا لا أفهم<br>لا أنا لا أفهم | "You don't. Write your answer." unclear. Bare لا not accepted (the item practises لا أفهم), so the prompt says full sentence. Added أنا لا أفهم, لا لا أفهم, عفوا أنا لا أفهم. Fix round 1 (F-1): added لا أنا لا أفهم. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l3 | together | السَّلامُ عَلَيْكُم. كَيْفَ حالُك؟ (Hello. How are you? (to a man))<br>English before: Hello. How are you? | Write your answer. | Answer that you are fine. You can return the greeting first.<br>Hint: Fine, thank God. | بخير الحمد لله (model)<br>بخير شكرا | بخير الحمد لله (model)<br>بخير شكرا<br>بخير<br>أنا بخير<br>أنا بخير الحمد لله<br>أنا بخير شكرا<br>الحمد لله<br>الحمد لله بخير (also in drills)<br>وعليكم السلام بخير الحمد لله<br>وعليكم السلام بخير شكرا<br>وعليكم السلام بخير<br>وعليكم السلام أنا بخير<br>وعليكم السلام أنا بخير الحمد لله<br>وعليكم السلام أنا بخير شكرا<br>وعليكم السلام الحمد لله<br>وعليكم السلام الحمد لله بخير | "Write your answer." did not say what. The question greets first, so the answers after وعليكم السلام count too (helloFine is the lesson's own sentence). Fix round 2 (F-1r): every answer is now accepted after وعليكم السلام (8 forms): added وعليكم السلام الحمد لله, وعليكم السلام الحمد لله بخير, وعليكم السلام أنا بخير شكرا; helloFine is no longer listed twice. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l4 | listen | before: مِنْ أَيْن أَنْتَ (Where are you from? (to a man))<br>after: مِنْ أَيْنَ أَنْتَ؟ (Where are you from? (to a man)) | Answer: from America. | Answer that you are from America.<br>Hint: I'm from America. | أنا من أمريكا (model)<br>من أمريكا | أنا من أمريكا (model)<br>من أمريكا | Prompt reworded to say what; answers complete. Fix round 1 (F-3): the question now plays مِنْ أَيْنَ أَنْتَ؟ (أَيْنَ with its fatha, and a question mark) instead of the key-built مِنْ أَيْن أَنْتَ; this item's review key changes. | fixed |
| m1-l4 | listen | مِنْ أَيْنَ أَنْتِ يا لَيْلى؟ (Where are you from, Layla?) | Answer as Layla. She is from Alexandria. | Answer as Layla: you are from Alexandria.<br>Hint: I'm from Alexandria. | أنا من الإسكندرية (model)<br>من الإسكندرية | أنا من الإسكندرية (model)<br>من الإسكندرية | Prompt reworded; answers complete. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l4 | listen | هَلْ أَنْتِ مِنَ القاهِرَة؟ (Are you from Cairo? (to a woman))<br>English before: Are you from Cairo? | Answer as Layla: no, from Alexandria. | Answer as Layla, no: you are from Alexandria.<br>Hint: No, from Alexandria. | لا من الإسكندرية (model) | لا من الإسكندرية (model)<br>لا أنا من الإسكندرية<br>أنا من الإسكندرية<br>من الإسكندرية | Only لا من الإسكندرية counted: added لا أنا من الإسكندرية and the forms without لا. Reveal had no addressee label (أَنْتِ is to a woman). Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l4 | together | هَلْ تَتَكَلَّمُ العَرَبِيَّة؟ (Do you speak Arabic? (to a man))<br>English before: Do you speak Arabic? | Answer: yes, a little. | Answer yes: you speak Arabic a little.<br>Hint: Yes, a little. | نعم قليلا (model)<br>أتكلم العربية قليلا | نعم قليلا (model)<br>أتكلم العربية قليلا<br>قليلا<br>نعم أتكلم العربية قليلا<br>أنا أتكلم العربية قليلا<br>أتكلم قليلا<br>نعم أتكلم قليلا<br>أنا أتكلم قليلا<br>نعم أنا أتكلم قليلا<br>نعم أنا أتكلم العربية قليلا | Added قليلا and the sentences with أتكلم, with and without نعم and أنا. Reveal had no addressee label. Fix round 1 (F-1): added أنا أتكلم قليلا, نعم أنا أتكلم قليلا, نعم أنا أتكلم العربية قليلا, so the item now takes every form with and without نعم and أنا. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l5 | listen | هَلْ هٰذَا كِتَاب؟ (Is this a book?) | It is. Answer yes. | Answer yes: this is a book.<br>Hint: Yes, this is a book. | نعم هذا كتاب (model)<br>نعم | نعم هذا كتاب (model)<br>نعم<br>هذا كتاب<br>كتاب<br>نعم كتاب | "It is. Answer yes." reworded; هذا كتاب without نعم was marked wrong. Bare نعم kept. Fix round 3: accepted the bare predicate كتاب and نعم كتاب. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l5 | listen | هَلْ هٰذَا قَلَم؟ (Is this a pen?) | It is a book. Answer no. | Answer no: this is a book.<br>Hint: No, this is a book. | لا هذا كتاب (model)<br>لا | لا هذا كتاب (model)<br>لا<br>هذا كتاب<br>كتاب | "It is a book. Answer no." reworded; هذا كتاب without لا was marked wrong. Bare لا kept. Fix round 3: accepted the bare predicate كتاب. Not لا كتاب: لا straight before an indefinite word reads "there is no book". Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l5 | listen | ما هٰذَا؟ (What is this?) | It is a door. Write the answer. | Answer that this is a door.<br>Hint: This is a door. | هذا باب (model) | هذا باب (model)<br>باب | "Write the answer." reworded; the short answer باب was marked wrong. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| m1-l5 | together | before: مِنْ أَيْن أَنْتَ (Where are you from? (to a man))<br>after: مِنْ أَيْنَ أَنْتَ؟ (Where are you from? (to a man)) | Answer: from America. | Answer that you are from America.<br>Hint: I'm from America. | أنا من أمريكا (model)<br>من أمريكا | أنا من أمريكا (model)<br>من أمريكا | Prompt reworded, as m1-l4. Fix round 1 (F-3): the question now plays مِنْ أَيْنَ أَنْتَ؟, as m1-l4; this item's review key changes. | fixed |
| ak1-c1 | listen | مِنْ أَيْنَ أَنْتَ؟ (Where are you from? (to a man)) | Answer: you are American. | Answer as a man: you are American.<br>Hint: I'm American. (a man speaking) | أنا أمريكي (model)<br>أنا من أمريكا | أنا أمريكي (model)<br>أنا من أمريكا<br>من أمريكا<br>أمريكي | Prompt did not say as whom (أمريكي is a man's word). أنا من أمريكا rebuilt from word keys (was one multi-word key, so its words had no keys); added من أمريكا. Fix round 3: accepted the bare predicate أمريكي (F-1r2; a man's word, as the prompt says). Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c1 | listen | أَيْنَ تَسْكُن؟ (Where do you live? (to a man))<br>English before: Where do you live? | Answer: you live in Washington. | Answer that you live in Washington.<br>Hint: I live in Washington. | أسكن في واشنطن (model) | أسكن في واشنطن (model)<br>أنا أسكن في واشنطن (also in drills)<br>في واشنطن | Only the model counted: added أنا أسكن في واشنطن and في واشنطن. Reveal had no addressee label. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c1 | listen | مَاذا تَدْرُسِين؟ (What do you study? (to a woman)) | Answer as Mona: you study Arabic. | Answer as Mona: you study Arabic.<br>Hint: I study Arabic. | أدرس العربية (model) | أدرس العربية (model)<br>أنا أدرس العربية (also in drills)<br>العربية | Only the model counted: added أنا أدرس العربية and العربية. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c1 | together | هَلْ أَنْتِ طالِبَة؟ (Are you a student? (to a woman)) | Answer as Mona: yes. | Answer as Mona, yes: you are a student.<br>Hint: Yes, I'm a student. (a woman speaking) | نعم أنا طالبة (model) | نعم أنا طالبة (model)<br>أنا طالبة<br>طالبة<br>نعم طالبة | "Answer as Mona: yes." did not say what; أنا طالبة was marked wrong. Full sentence asked for, since the point is the woman's form طالبة (the order's example prompt, plus "in a full sentence"). Fix round 3: dropped "in a full sentence" (the woman's form طالبة, the point, survives in the short answer); the prompt is now the order's example "Answer as Mona, yes: you are a student."; accepted طالبة and نعم طالبة. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c2 | listen | هَلْ تَسْكُنُ مَعَ عائِلَتِك؟ (Do you live with your family? (to a man)) | Answer: no, you live alone. | Answer no: you live alone.<br>Hint: I live alone. | أسكن وحدي (model)<br>لا أسكن وحدي | أسكن وحدي (model)<br>أنا أسكن وحدي (also in drills)<br>لا أنا أسكن وحدي<br>وحدي<br>لا وحدي<br>أنا وحدي<br>لا أنا وحدي | The accepted لا أسكن وحدي, written without the comma the pad cannot take, reads "I don't live alone", the opposite: removed. Added أنا أسكن وحدي and لا أنا أسكن وحدي. Fix round 3: dropped "in a full sentence"; accepted وحدي, لا وحدي, and from the rescan أنا وحدي and لا أنا وحدي ("(No,) I'm on my own"). وحدي is definite, so لا before it cannot read as a negation. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c2 | listen | أَيْنَ تَعْمَل؟ (Where do you work? (to a man)) | Answer: at a bank. | Answer that you work at a bank.<br>Hint: I work at a bank. | أعمل في بنك (model) | أعمل في بنك (model)<br>أنا أعمل في بنك (also in drills)<br>في بنك | Only the model counted: added أنا أعمل في بنك and في بنك. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c2 | listen | مَنْ يُنَظِّفُ البَيْت؟ (Who cleans the house?) | Answer: you clean the house alone. | Answer that you clean the house alone.<br>Hint: I clean the house alone. | أنظف البيت وحدي (model)<br>أنظف البيت | أنظف البيت وحدي (model)<br>أنظف البيت<br>أنا أنظف البيت وحدي (also in drills)<br>أنا أنظف البيت<br>أنا وحدي | Added أنا أنظف البيت (وحدي) and أنا وحدي, the natural answers to who. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c2 | together | مَاذا تَعْمَلُ أُمُّك؟ (What does your mother do? (to a man)) | Answer: she is a professor. | Answer that your mother is a professor.<br>Hint: My mother is a professor. | أمي أستاذة (model)<br>هي أستاذة | أمي أستاذة (model)<br>هي أستاذة<br>أستاذة | Added the short answer أستاذة. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c3 | listen | هَلْ عائِلَةُ أُمِّكَ كَبِيرَة؟ (Is your mother's family big? (to a man)) | Answer: no, it is small. | Answer no, in a full sentence: your mother's family is small.<br>Hint: My mother's family is small. | عائلة أمي صغيرة (model)<br>لا عائلة أمي صغيرة | عائلة أمي صغيرة (model)<br>لا عائلة أمي صغيرة<br>هي صغيرة<br>لا هي صغيرة | Prompt said "it is small" without the idafa it practises; added هي صغيرة with and without لا. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c3 | listen | مَاذا يَعْمَلُ عَمُّك؟ (What does your uncle do? (to a man)) | Answer: he is an engineer. | Answer that your uncle is an engineer.<br>Hint: My uncle is an engineer. | عمي مهندس (model)<br>هو مهندس | عمي مهندس (model)<br>هو مهندس<br>مهندس | Added the short answer مهندس. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c3 | listen | هَلْ خالُكَ مُتَزَوِّج؟ (Is your mother's brother married? (to a man)) | Answer: yes, he is married. | Answer yes: your mother's brother is married.<br>Hint: My uncle (my mother's brother) is married. | خالي متزوج (model)<br>نعم خالي متزوج | خالي متزوج (model)<br>نعم خالي متزوج<br>هو متزوج<br>نعم هو متزوج<br>متزوج<br>نعم متزوج | Added هو متزوج with and without نعم. Fix round 3: dropped "in a full sentence" (the item is not the chapter's idafa); accepted متزوج and نعم متزوج. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c3 | together | أَيْنَ تَسْكُنُ عائِلَتُك؟ (Where does your family live? (to a man)) | Answer: they live in California. | Answer that they live in California.<br>Hint: They live in California. | هم يسكنون في كاليفورنيا (model) | هم يسكنون في كاليفورنيا (model)<br>يسكنون في كاليفورنيا (also in drills)<br>عائلتي في كاليفورنيا<br>في كاليفورنيا | Only the model counted: added يسكنون في كاليفورنيا, عائلتي في كاليفورنيا (the lesson's own words) and في كاليفورنيا. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c4 | listen | مَاذا تَشْرَب؟ (What do you drink? (to a man)) | Answer: you drink tea. | Say what you drink: tea.<br>Hint: I drink tea. | أشرب الشاي (model) | أشرب الشاي (model)<br>أنا أشرب الشاي (also in drills)<br>الشاي<br>شاي | Only the model counted: added أنا أشرب الشاي, الشاي and شاي (the order's example). Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c4 | listen | هَلْ تَشْرَبُ القَهْوَة؟ (Do you drink coffee? (to a man)) | Answer: you don't. | Answer no, in a full sentence: you don't drink coffee.<br>Hint: I don't drink coffee. | لا أشرب القهوة (model) | لا أشرب القهوة (model)<br>أنا لا أشرب القهوة (also in drills)<br>لا لا أشرب القهوة<br>لا أنا لا أشرب القهوة | "Answer: you don't." named nothing. Full sentence asked for (present negation with لا is the point). Added the forms with أنا and with a first لا. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c4 | listen | مَاذا تَأْكُلِينَ عَلى الغَداء؟ (What do you eat for lunch? (to a woman)) | Answer as Mona: hummus with bread. | Answer as Mona: you eat hummus with bread.<br>Hint: I eat hummus with bread. | آكل الحمص مع الخبز (model)<br>آكل الحمص | آكل الحمص مع الخبز (model)<br>آكل الحمص<br>أنا آكل الحمص مع الخبز (also in drills)<br>أنا آكل الحمص<br>الحمص مع الخبز | Added the forms with أنا and الحمص مع الخبز. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c4 | together | هَلْ تُحِبُّ الأَكْلَ المِصْرِيّ؟ (Do you like Egyptian food? (to a man)) | Answer: yes. | Answer yes, in a full sentence: you like Egyptian food.<br>Hint: I like Egyptian food. | أحب الأكل المصري (model)<br>نعم أحب الأكل المصري | أحب الأكل المصري (model)<br>نعم أحب الأكل المصري<br>أنا أحب الأكل المصري (also in drills)<br>نعم أنا أحب الأكل المصري | "Answer: yes." named nothing; full sentence asked for. Added the forms with أنا. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c4 | together | ما اسْمُه؟ (What's his name?) | Answer: his name is Sami. | Answer that his name is Sami.<br>Hint: His name is Sami. | اسمه سامي (model) | اسمه سامي (model)<br>سامي<br>هو سامي | Added سامي and هو سامي. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c5 | listen | كَيْفَ الجَوُّ اليَوْم؟ (How is the weather today?) | Answer: it is cold today. | Answer that the weather is cold today.<br>Hint: The weather is cold today. | الجو بارد اليوم (model)<br>الجو بارد | الجو بارد اليوم (model)<br>الجو بارد<br>الجو اليوم بارد (also in drills)<br>اليوم الجو بارد (also in drills)<br>بارد | Added the other natural orders (الجو اليوم بارد, اليوم الجو بارد) and بارد. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c5 | listen | هَلْ تُحِبُّ الصَّيْف؟ (Do you like summer? (to a man)) | Answer: you don't. | Answer no, in a full sentence: you don't like summer.<br>Hint: I don't like summer. | لا أحب الصيف (model) | لا أحب الصيف (model)<br>أنا لا أحب الصيف (also in drills)<br>لا لا أحب الصيف<br>لا أنا لا أحب الصيف | "Answer: you don't." named nothing; full sentence asked for. Added the forms with أنا and a first لا. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c5 | listen | هَلْ تُحِبُّ المَطَر؟ (Do you like rain? (to a man)) | Answer: you don't. | Answer no, in a full sentence: you don't like rain.<br>Hint: I don't like rain. | لا أحب المطر (model) | لا أحب المطر (model)<br>أنا لا أحب المطر (also in drills)<br>لا لا أحب المطر<br>لا أنا لا أحب المطر | Same as لا أحب الصيف. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c5 | together | ما دَرَجَةُ الحَرارَة؟ (What is the temperature?) | Answer: thirty. | Answer that the temperature is thirty.<br>Hint: The temperature is thirty. | درجة الحرارة ثلاثون (model)<br>ثلاثون | درجة الحرارة ثلاثون (model)<br>ثلاثون | Prompt reworded; answers complete. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c5 | together | ما دَرَجَةُ الحَرارَةِ اليَوْم؟ (What is the temperature today?) | Answer: twenty-five. | Answer that the temperature today is twenty-five.<br>Hint: The temperature today is twenty-five. | درجة الحرارة اليوم خمس وعشرون (model)<br>خمس وعشرون | درجة الحرارة اليوم خمس وعشرون (model)<br>خمس وعشرون<br>درجة الحرارة خمس وعشرون | Added درجة الحرارة خمس وعشرون. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c6 | listen | مَاذا تُحِبُّ في وَقْتِ الفَراغ؟ (What do you like in your free time? (to a man)) | Answer: reading. | Answer that you like reading.<br>Hint: I like reading. | أحب القراءة (model) | أحب القراءة (model)<br>أنا أحب القراءة (also in drills)<br>القراءة<br>أحب القراءة في وقت الفراغ<br>في وقت الفراغ أحب القراءة<br>أنا في وقت الفراغ أحب القراءة<br>أنا أحب القراءة في وقت الفراغ | Only the model counted: added أنا أحب القراءة, القراءة, and the sentence with في وقت الفراغ in both orders (the lesson's own sentence). Fix round 1 (F-1): added أنا أحب القراءة في وقت الفراغ. Fix round 2 (seat's scan): added أنا في وقت الفراغ أحب القراءة. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c6 | listen | مَاذا يَعْمَلُ ابْنُ عَمِّك؟ (What does your cousin do? (to a man)) | Answer: he is a teaching assistant. | Answer that your cousin is a teaching assistant.<br>Hint: He is a teaching assistant. | هو معيد (model)<br>ابن عمي معيد | هو معيد (model)<br>ابن عمي معيد<br>معيد | Added the short answer معيد. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c6 | listen | لِماذا تَدْرُسُ العَرَبِيَّة؟ (Why do you study Arabic? (to a man)) | Answer: because you like travel. | Answer that it is because you like travel.<br>Hint: Because I like travel. | لأني أحب السفر (model) | لأني أحب السفر (model)<br>أدرس العربية لأني أحب السفر<br>أنا أدرس العربية لأني أحب السفر | Added أدرس العربية لأني أحب السفر. Fix round 2 (F-1r): added أنا أدرس العربية لأني أحب السفر. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c6 | together | كَمْ أُخْتًا عِنْدَك؟ (How many sisters do you have? (to a man)) | Answer: two. | Answer that you have two sisters.<br>Hint: I have two sisters. | عندي أختان (model) | عندي أختان (model)<br>أختان | Added أختان. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c7 | listen | هَلْ أَنْتَ أَكْبَرُ إِخْوَتِك؟ (Are you the oldest of your brothers and sisters? (to a man)) | Answer: yes, you are. | Answer yes, in a full sentence: you are the oldest of your brothers and sisters.<br>Hint: I'm the oldest of my brothers and sisters. | أنا أكبر إخوتي (model)<br>نعم أنا أكبر إخوتي | أنا أكبر إخوتي (model)<br>نعم أنا أكبر إخوتي | "Answer: yes, you are." named nothing; full sentence asked for. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c7 | listen | هَلْ تُذاكِرُ كُلَّ يَوْم؟ (Do you study every day? (to a man)) | Answer: yes, you study every day. | Answer yes: you study every day.<br>Hint: I study every day. | أذاكر كل يوم (model)<br>نعم أذاكر كل يوم | أذاكر كل يوم (model)<br>نعم أذاكر كل يوم<br>أنا أذاكر كل يوم (also in drills)<br>نعم أنا أذاكر كل يوم<br>كل يوم<br>نعم كل يوم | Full sentence asked for; added the forms with أنا. Fix round 3: dropped "in a full sentence" (the superlative, the chapter's point, is not in this item); accepted كل يوم and نعم كل يوم. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c7 | together | مَتى الامْتِحان؟ (When is the exam?) | Answer: you have the final high school exam tomorrow. | Answer that you have the final high school exam tomorrow.<br>Hint: I have the final high school exam tomorrow. | عندي امتحان الثانوية العامة غدا (model)<br>عندي امتحان غدا | عندي امتحان الثانوية العامة غدا (model)<br>عندي امتحان غدا<br>غدا | Added the short answer غدا (when? tomorrow). Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c8 | listen | مَاذا دَرَسْت؟ (What did you study? (to a man)) | Answer: business. | Answer in a full sentence: you studied business.<br>Hint: I studied business. | درست التجارة (model) | درست التجارة (model)<br>أنا درست التجارة (also in drills) | "Answer: business." invited التجارة alone, which was marked wrong. Full sentence asked for (the past tense is the point); added أنا درست التجارة. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c8 | listen | هَلْ سافَرْتَ السَّنَةَ الماضِيَة؟ (Did you travel last year? (to a man)) | Answer: you didn't. | Answer no, in a full sentence: you didn't travel last year.<br>Hint: I didn't travel last year. | ما سافرت السنة الماضية (model) | ما سافرت السنة الماضية (model)<br>لا ما سافرت السنة الماضية<br>أنا ما سافرت السنة الماضية (also in drills)<br>لا أنا ما سافرت السنة الماضية | "Answer: you didn't." named nothing; full sentence asked for. Added the forms with لا and with أنا (as in the dialogue). Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c8 | listen | ما تَخَصُّصُك؟ (What's your major? (to a man)) | Answer: economics. | Answer that your major is economics.<br>Hint: My major is economics. | تخصصي الاقتصاد (model) | تخصصي الاقتصاد (model)<br>الاقتصاد | "Answer: economics." invited الاقتصاد alone, which was marked wrong: added. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c8 | together | أَيْنَ عَمِلْت؟ (Where did you work? (to a man)) | Answer: at a bank. | Answer in a full sentence: you worked at a bank.<br>Hint: I worked at a bank. | عملت في بنك (model) | عملت في بنك (model)<br>أنا عملت في بنك (also in drills) | "Answer: at a bank." invited في بنك, which was marked wrong. Full sentence asked for (past tense); added أنا عملت في بنك. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c9 | listen | مَتى تَسْتَيْقِظ؟ (When do you wake up? (to a man)) | Answer: at six. | Answer that you wake up at six.<br>Hint: I wake up at six. | أستيقظ الساعة السادسة (model) | أستيقظ الساعة السادسة (model)<br>أنا أستيقظ الساعة السادسة (also in drills)<br>الساعة السادسة | "Answer: at six." invited الساعة السادسة, which was marked wrong: added, with أنا أستيقظ ... Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c9 | listen | مَتى تَذْهَبُ إِلى العَمَل؟ (When do you go to work? (to a man)) | Answer: in the evening. | Answer that you go to work in the evening.<br>Hint: I go to work in the evening. | أذهب إلى العمل مساء (model) | أذهب إلى العمل مساء (model)<br>أنا أذهب إلى العمل مساء (also in drills)<br>مساء | "Answer: in the evening." invited مساء, marked wrong: added, with أنا أذهب ... Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c9 | listen | مَتى تَعُودُ إِلى البَيْت؟ (When do you come back home? (to a man)) | Answer: at seven. | Answer that you come back home at seven.<br>Hint: I come back home at seven. | أعود إلى البيت الساعة السابعة (model) | أعود إلى البيت الساعة السابعة (model)<br>أنا أعود إلى البيت الساعة السابعة (also in drills)<br>أعود الساعة السابعة<br>أنا أعود الساعة السابعة<br>الساعة السابعة | "Answer: at seven." invited الساعة السابعة, marked wrong: added, with أعود الساعة السابعة and أنا ... Fix round 1 (F-1): added أنا أعود الساعة السابعة. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c9 | together | هَلْ هٰذا هُوَ الدَّرْسُ الأَوَّل؟ (Is this the first lesson?) | Answer: it is the second lesson. | Answer no: this is the second lesson.<br>Hint: This is the second lesson. | هذا هو الدرس الثاني (model) | هذا هو الدرس الثاني (model)<br>لا هذا هو الدرس الثاني<br>هو الدرس الثاني<br>لا هو الدرس الثاني<br>الدرس الثاني<br>لا الدرس الثاني<br>الثاني<br>لا الثاني | Prompt reworded (a no answer, full sentence); added لا, and هو الدرس الثاني with and without لا. Not هذا الدرس الثاني: without هو it reads "this second lesson". Fix round 3: dropped "in a full sentence" (the ordinal, the point, survives in the short answer); accepted الدرس الثاني, الثاني, each with and without لا (definite, so لا cannot read as a negation). Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c10 | listen | مَاذا تُرِيدُ أَنْ تَفْعَلَ في الصَّيْف؟ (What do you want to do in the summer? (to a man)) | Answer: visit your family. | Answer in a full sentence: you want to visit your family.<br>Hint: I want to visit my family. | أريد أن أزور عائلتي (model) | أريد أن أزور عائلتي (model)<br>أنا أريد أن أزور عائلتي (also in drills)<br>أريد أن أزور عائلتي في الصيف<br>أنا أريد أن أزور عائلتي في الصيف | "Answer: visit your family." invited a short answer; full sentence asked for (أن with a verb is the point). Added أنا ... and ... في الصيف. Fix round 1 (F-1): added أنا أريد أن أزور عائلتي في الصيف. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c10 | listen | أَيُّهُما أَسْهَل، العَرَبِيَّةُ أَمِ الفَرَنْسِيَّة؟ (Which is easier, Arabic or French?) | Answer: Arabic is easier than French. | Answer in a full sentence: Arabic is easier than French.<br>Hint: Arabic is easier than French. | العربية أسهل من الفرنسية (model) | العربية أسهل من الفرنسية (model)<br>العربية أسهل | Full sentence asked for (the comparative); added العربية أسهل. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c10 | listen | هَلْ تُفَضِّلُ البَيْتَ أَمِ الشَّقَّة؟ (Do you prefer a house or an apartment? (to a man)) | Answer: you prefer to live in a house. | Answer in a full sentence: you prefer to live in a house.<br>Hint: I prefer to live in a house. | أفضل أن أسكن في بيت (model) | أفضل أن أسكن في بيت (model)<br>أنا أفضل أن أسكن في بيت (also in drills)<br>أفضل البيت<br>أنا أفضل البيت | Full sentence asked for; added أنا ... and أفضل البيت. Fix round 1 (F-1): added أنا أفضل البيت. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c10 | together | هَلْ هٰذا أَحْسَن؟ (Is this better?) | Answer: yes, this is better. | Answer yes: this is better.<br>Hint: Yes, this is better. | نعم هذا أحسن (model)<br>هذا أحسن | نعم هذا أحسن (model)<br>هذا أحسن<br>أحسن<br>نعم أحسن | Prompt reworded; answers complete. Fix round 3: dropped "in a full sentence" (the comparative survives in the short answer); accepted أحسن and نعم أحسن. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c11 | listen | مَنْ هٰذِهِ؟ (Who is this (woman)?) | Answer: the student who lives with you. | Answer that she is the student who lives with you.<br>Hint: The student who lives with me. | الطالبة التي تسكن معي (model) | الطالبة التي تسكن معي (model)<br>هي الطالبة التي تسكن معي<br>هذه هي الطالبة التي تسكن معي | Added هي ... and هذه هي ... (the lesson's word bank sentence). Hint set to sentence case: the model's English is a lower-case phrase. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c11 | listen | مَاذا قالَتْ أُمُّك؟ (What did your mother say? (to a man)) | Answer: she said thank you. | Answer in a full sentence: your mother said thank you.<br>Hint: My mother said thank you. | قالت أمي شكرا (model) | قالت أمي شكرا (model)<br>أمي قالت شكرا (also in drills)<br>قالت شكرا | Full sentence asked for (reported speech); added أمي قالت شكرا and قالت شكرا. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c11 | listen | هَلْ أَنْتَ خَجُول؟ (Are you shy? (to a man)) | Answer: a little. | Answer as a man: you are a little shy.<br>Hint: I'm a little shy. (a man speaking) | أنا خجول قليلا (model) | أنا خجول قليلا (model)<br>نعم أنا خجول قليلا<br>قليلا<br>نعم قليلا<br>خجول قليلا<br>نعم خجول قليلا | Prompt did not say as whom (خجول is a man's word). Added نعم أنا خجول قليلا, قليلا, نعم قليلا. Fix round 3: accepted the asked-for phrase خجول قليلا and نعم خجول قليلا (F-1r2). Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c11 | together | كَيْفَ تَشْعُر؟ (How do you feel? (to a man)) | Answer: happy, sometimes. | Answer as a man: you feel happy sometimes.<br>Hint: I feel happy sometimes. | أشعر بالسعادة أحيانا (model) | أشعر بالسعادة أحيانا (model)<br>أنا أشعر بالسعادة أحيانا (also in drills)<br>أحيانا أشعر بالسعادة (also in drills)<br>أنا أحيانا أشعر بالسعادة (also in drills)<br>أشعر بالسعادة<br>أنا أشعر بالسعادة<br>سعيد أحيانا<br>أنا سعيد أحيانا<br>سعيد<br>أنا سعيد | Added أنا ..., أحيانا أشعر بالسعادة, and أشعر بالسعادة (it answers how do you feel). Fix round 1 (F-1): added أنا أشعر بالسعادة; the prompt now says "in a full sentence" (no short answer is accepted; the chapter's أشعر بـ is the point). Fix round 2 (seat's scan): added أنا أحيانا أشعر بالسعادة. Fix round 3: dropped "in a full sentence" (feeling is the topic, not the chapter's grammar); prompt now "Answer as a man: you feel happy sometimes." since سعيد is a man's word; accepted سعيد أحيانا, أنا سعيد أحيانا, سعيد, أنا سعيد (سعيد taught in Alif Baa; course-writing.spec passes it for Al-Kitaab Part One). Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c12 | listen | مَاذا سَتَفْعَلُ السَّنَةَ القادِمَة؟ (What will you do next year? (to a man)) | Answer: travel to Egypt. | Answer in a full sentence: you will travel to Egypt.<br>Hint: I will travel to Egypt. | سأسافر إلى مصر (model) | سأسافر إلى مصر (model)<br>أنا سأسافر إلى مصر (also in drills)<br>سوف أسافر إلى مصر (also in drills)<br>سأسافر إلى مصر السنة القادمة<br>السنة القادمة سأسافر إلى مصر<br>أنا السنة القادمة سأسافر إلى مصر<br>أنا سوف أسافر إلى مصر (also in drills)<br>أنا سأسافر إلى مصر السنة القادمة | Full sentence asked for (the future); added أنا سأسافر, سوف أسافر, and both orders with السنة القادمة. Fix round 1 (F-1): added أنا سوف أسافر إلى مصر and أنا سأسافر إلى مصر السنة القادمة. Fix round 2 (seat's scan): added أنا السنة القادمة سأسافر إلى مصر. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c12 | listen | هَلْ سَتُسافِرُ في الصَّيْف؟ (Will you travel in the summer? (to a man)) | Answer: you won't. | Answer no, in a full sentence: you won't travel in the summer.<br>Hint: I won't travel in the summer. | لن أسافر في الصيف (model) | لن أسافر في الصيف (model)<br>لا لن أسافر في الصيف<br>أنا لن أسافر في الصيف (also in drills)<br>لا أنا لن أسافر في الصيف | "Answer: you won't." named nothing; full sentence asked for. Added the forms with لا and أنا. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c12 | listen | حَصَلْتُ عَلى مِنْحَة! (I got a scholarship!) | Answer: congratulations, this is a big opportunity. | Say congratulations, and that this is a big opportunity.<br>Hint: Congratulations! This is a big opportunity. | مبروك هذه فرصة كبيرة (model)<br>هذه فرصة كبيرة | مبروك هذه فرصة كبيرة (model)<br>هذه فرصة كبيرة<br>مبروك | Prompt reworded; both answers kept. Bare مبروك not accepted, so the prompt says full sentence. Fix round 3: dropped "in a full sentence"; prompt now "Say congratulations, and that this is a big opportunity."; accepted مبروك, the natural reply (it starts the model, so it ends the item early until Done: R-74). Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c12 | together | هَلِ القَرارُ سَهْل؟ (Is the decision easy?) | Answer: no, the decision is hard. | Answer no: the decision is hard.<br>Hint: The decision is hard. | القرار صعب (model)<br>لا القرار صعب | القرار صعب (model)<br>لا القرار صعب<br>هو صعب<br>لا هو صعب<br>صعب | Full sentence asked for; added هو صعب with and without لا. Fix round 3: dropped "in a full sentence" (the item is not the chapter's future or لن); accepted صعب. Not لا صعب: لا straight before an indefinite word reads "there is nothing hard", as in لا مستحيل. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c13 | listen | هَلْ سافَرْتَ إِلى مِصْر؟ (Did you travel to Egypt? (to a man)) | Answer with لم: you didn't. | Answer no with لم, in a full sentence: you didn't travel to Egypt.<br>Hint: I didn't travel to Egypt. | لم أسافر إلى مصر (model) | لم أسافر إلى مصر (model)<br>لا لم أسافر إلى مصر<br>أنا لم أسافر إلى مصر (also in drills)<br>لا أنا لم أسافر إلى مصر | Prompt said لم but not what; full sentence asked for. Added the forms with لا and أنا. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c13 | listen | مَاذا قالَ عَنِ الجَوّ؟ (What did he say about the weather?) | Answer: he said it is cold. | Answer in a full sentence: he said that the weather is cold.<br>Hint: He said that the weather is cold. | قال إن الجو بارد (model) | قال إن الجو بارد (model)<br>هو قال إن الجو بارد (also in drills) | Full sentence asked for (إنّ after قال); added هو قال إن الجو بارد. Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c13 | listen | هَلِ الحَياةُ هُنا صَعْبَة؟ (Is life here hard?) | Answer: no, you believe that life here is easy. | Answer no, in a full sentence: you believe that life here is easy.<br>Hint: I believe that life here is easy. | أعتقد أن الحياة هنا سهلة (model) | أعتقد أن الحياة هنا سهلة (model)<br>أنا أعتقد أن الحياة هنا سهلة (also in drills)<br>لا أنا أعتقد أن الحياة هنا سهلة | Added أنا أعتقد ... and لا أنا أعتقد .... Not لا أعتقد ...: without the comma it reads "I don't believe that life here is easy". Audio checked: correct, natural, fully vowelled, agrees with its English and addressee. | fixed |
| ak1-c13 | together | before: لِماذا بَقِيتَ هُنا؟ (Why did you stay here? (to a man))<br>after: مَاذا قَرَّرْت؟ (What did you decide? (to a man)) | Answer: you decided to stay here. | Answer that you decided to stay here.<br>Hint: I decided to stay here. | قررت أن أبقى هنا (model) | قررت أن أبقى هنا (model)<br>أنا قررت أن أبقى هنا (also in drills)<br>أن أبقى هنا | Audio asked "Why did you stay here?" and the answer "I decided to stay here" does not answer why. Audio changed to مَاذا قَرَّرْت؟ "What did you decide?" (review key of this item changes). Added أنا قررت .... Fix round 3: dropped "in a full sentence" (the chapter's points are لم, أنّ and إنّ; this item's أن with a verb survives in the short answer); accepted أن أبقى هنا. | fixed |

## Table: Listen and write (161)

| Lesson | Part | Audio (Arabic) | Prompt before | Prompt after | Answers before | Answers after | Finding | Disposition |
|---|---|---|---|---|---|---|---|---|
| ab-u1 | listen | أَلِف | Write the letter you hear. | Write the letter you hear. | ا (model) | ا (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u1 | listen | وَاو | Write the letter you hear. | Write the letter you hear. | و (model) | و (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u1 | listen | يَاء | Write the letter you hear. | Write the letter you hear. | ي (model) | ي (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u1 | listen | يا | Write what you hear. | Write what you hear. | يا (model) | يا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u1 | listen | وَاو | Write what you hear. | Write what you hear. | واو (model) | واو (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u2 | listen | بَاء | Write the letter you hear. | Write the letter you hear. | ب (model) | ب (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u2 | listen | ثَاء | Write the letter you hear. | Write the letter you hear. | ث (model) | ث (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u2 | listen | بَيْت | Write what you hear. | Write what you hear. | بيت (model) | بيت (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u2 | listen | تُوت | Write what you hear. | Write what you hear. | توت (model) | توت (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u2 | listen | بَابَا | Write what you hear. | Write what you hear. | بابا (model) | بابا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u2 | together | بُيُوت | Write what you hear. | Write what you hear. | بيوت (model) | بيوت (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u3 | listen | خَاء | Write the letter you hear. | Write the letter you hear. | خ (model) | خ (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u3 | listen | حَاء | Write the letter you hear. | Write the letter you hear. | ح (model) | ح (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u3 | listen | جَيْب | Write what you hear. | Write what you hear. | جيب (model) | جيب (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u3 | listen | بَحْث | Write what you hear. | Write what you hear. | بحث (model) | بحث (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u3 | listen | حَبِيب | Write what you hear. | Write what you hear. | حبيب (model) | حبيب (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u3 | together | تَاج | Write what you hear. | Write what you hear. | تاج (model) | تاج (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u4 | listen | زَاي | Write the letter you hear. | Write the letter you hear. | ز (model) | ز (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u4 | listen | أَرْبَعَة | Write the number you hear. | Write the number you hear. | ٤ (model) | ٤ (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u4 | listen | دَار | Write what you hear. | Write what you hear. | دار (model) | دار (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u4 | listen | زَيْت | Write what you hear. | Write what you hear. | زيت (model) | زيت (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u4 | listen | جَدِيد | Write what you hear. | Write what you hear. | جديد (model) | جديد (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u4 | together | خُبْز | Write what you hear. | Write what you hear. | خبز (model) | خبز (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u5 | listen | شِين | Write the letter you hear. | Write the letter you hear. | ش (model) | ش (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u5 | listen | ضَاد | Write the letter you hear. | Write the letter you hear. | ض (model) | ض (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u5 | listen | سَبْت | Write what you hear. | Write what you hear. | سبت (model) | سبت (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u5 | listen | أَبْيَض | Write what you hear. | Write what you hear. | أبيض (model) | أبيض (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u5 | listen | أَخْضَر | Write what you hear. | Write what you hear. | أخضر (model) | أخضر (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u5 | together | صَحِيح | Write what you hear. | Write what you hear. | صحيح (model) | صحيح (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u6 | listen | عَيْن | Write the letter you hear. | Write the letter you hear. | ع (model) | ع (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u6 | listen | طَاء | Write the letter you hear. | Write the letter you hear. | ط (model) | ط (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u6 | listen | عَرَبِيَّة | Write what you hear. | Write what you hear. | عربية (model) | عربية (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u6 | listen | سَعِيدَة | Write what you hear. | Write what you hear. | سعيدة (model) | سعيدة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u6 | listen | صَغِيرَة | Write what you hear. | Write what you hear. | صغيرة (model) | صغيرة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u6 | together | بَغْداد | Write what you hear. | Write what you hear. | بغداد (model) | بغداد (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u7 | listen | قَاف | Write the letter you hear. | Write the letter you hear. | ق (model) | ق (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u7 | listen | كَاف | Write the letter you hear. | Write the letter you hear. | ك (model) | ك (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u7 | listen | طالِبَة | Write what you hear. | Write what you hear. | طالبة (model) | طالبة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u7 | listen | صَدِيق | Write what you hear. | Write what you hear. | صديق (model) | صديق (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u7 | listen | طالِب طَوِيل | Write what you hear. | Write what you hear. | طالب طويل (model) | طالب طويل (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u7 | together | شُكْرًا | Write what you hear. | Write what you hear. | شكرا (model) | شكرا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u8 | listen | نُون | Write the letter you hear. | Write the letter you hear. | ن (model) | ن (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u8 | listen | هَاء | Write the letter you hear. | Write the letter you hear. | ه (model) | ه (model) | Plays the letter or numeral by its name. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u8 | listen | سُؤال | Write what you hear. | Write what you hear. | سؤال (model) | سؤال (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u8 | listen | أَنا بِخَيْر | Write what you hear. | Write what you hear. | أنا بخير (model) | أنا بخير (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u8 | together | مَاء | Write what you hear. | Write what you hear. | ماء (model) | ماء (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u9 | listen | القَمَر | Write what you hear. | Write what you hear. | القمر (model) | القمر (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u9 | listen | هُوَ طَوِيل | Write what you hear. | Write what you hear. | هو طويل (model) | هو طويل (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u9 | listen | البِنْت جَمِيلَة | Write what you hear. | Write what you hear. | البنت جميلة (model) | البنت جميلة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u9 | together | الوَلَد قَصِير | Write what you hear. | Write what you hear. | الولد قصير (model) | الولد قصير (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u10 | listen | إِلى | Write what you hear. | Write what you hear. | إلى (model) | إلى (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u10 | listen | الكِتاب عَلى الطّاوِلَة | Write what you hear. | Write what you hear. | الكتاب على الطاولة (model) | الكتاب على الطاولة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u10 | listen | شُكْرًا جِدًّا | Write what you hear. | Write what you hear. | شكرا جدا (model) | شكرا جدا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ab-u10 | together | مُسْتَشْفى | Write what you hear. | Write what you hear. | مستشفى (model) | مستشفى (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l1 | listen | السَّلامُ عَلَيْكُم | Write what you hear. | Write what you hear. | السلام عليكم (model) | السلام عليكم (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l1 | listen | بِخَيْر شُكْرًا | Write what you hear. | Write what you hear. | بخير شكرا (model) | بخير شكرا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l1 | listen | كَيْفَ حالُك | Write what you hear. | Write what you hear. | كيف حالك (model) | كيف حالك (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l1 | together | وَعَلَيْكُمُ السَّلام أَنا بِخَيْر الحَمْدُ لِلّه | Write what you hear. | Write what you hear. | وعليكم السلام أنا بخير الحمد لله (model) | وعليكم السلام أنا بخير الحمد لله (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l1 | together | بِخَيْر الحَمْدُ لِلّه | Write what you hear. | Write what you hear. | بخير الحمد لله (model) | بخير الحمد لله (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l2 | listen | اِسْمي لَيْلى | Write what you hear. | Write what you hear. | اسمي ليلى (model) | اسمي ليلى (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l2 | listen | ما اسْمُك | Write what you hear. | Write what you hear. | ما اسمك (model) | ما اسمك (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l2 | listen | أَنا طالِب أَيْضًا | Write what you hear. | Write what you hear. | أنا طالب أيضا (model) | أنا طالب أيضا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l2 | together | مَرْحَبًا اِسْمي سَامِي أَنا طالِب أَيْضًا | Write what you hear. | Write what you hear. | مرحبا اسمي سامي أنا طالب أيضا (model) | مرحبا اسمي سامي أنا طالب أيضا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l2 | together | أَنا طالِبَة | Write what you hear. | Write what you hear. | أنا طالبة (model) | أنا طالبة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l3 | listen | لا مُشْكِلَة | Write what you hear. | Write what you hear. | لا مشكلة (model) | لا مشكلة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l3 | listen | أَفْهَم قَليلًا | Write what you hear. | Write what you hear. | أفهم قليلا (model) | أفهم قليلا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l3 | listen | هَلْ تَتَكَلَّم العَرَبِيَّة | Write what you hear. | Write what you hear. | هل تتكلم العربية (model) | هل تتكلم العربية (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l3 | together | عَفْوًا لا أَفْهَم أَتَكَلَّم الإِنْجِلِيزِيَّة | Write what you hear. | Write what you hear. | عفوا لا أفهم أتكلم الإنجليزية (model) | عفوا لا أفهم أتكلم الإنجليزية (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l3 | together | لا أَفْهَم | Write what you hear. | Write what you hear. | لا أفهم (model) | لا أفهم (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l4 | listen | أَنا مِنْ مِصْر | Write what you hear. | Write what you hear. | أنا من مصر (model) | أنا من مصر (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l4 | listen | مِنْ أَيْن أَنْتَ | Write what you hear. | Write what you hear. | من أين أنت (model) | من أين أنت (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l4 | listen | أَنا مِنَ الإِسْكَنْدَرِيَّة | Write what you hear. | Write what you hear. | أنا من الإسكندرية (model) | أنا من الإسكندرية (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l4 | together | مَرْحَبًا اِسْمي آدَم أَنا مِنْ أَمْرِيكا | Write what you hear. | Write what you hear. | مرحبا اسمي آدم أنا من أمريكا (model) | مرحبا اسمي آدم أنا من أمريكا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l4 | together | أَنا مِنَ القاهِرَة | Write what you hear. | Write what you hear. | أنا من القاهرة (model) | أنا من القاهرة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l5 | listen | هٰذَا قَلَم | Write what you hear. | Write what you hear. | هذا قلم (model) | هذا قلم (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l5 | listen | هَلْ هٰذَا بَاب | Write what you hear. | Write what you hear. | هل هذا باب (model) | هل هذا باب (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l5 | listen | هٰذَا بَيْت | Write what you hear. | Write what you hear. | هذا بيت (model) | هذا بيت (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l5 | together | عَفْوًا ما هٰذَا هَلْ هٰذَا كِتَاب | Write what you hear. | Write what you hear. | عفوا ما هذا هل هذا كتاب (model) | عفوا ما هذا هل هذا كتاب (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| m1-l5 | together | نَعَم هٰذَا كِتَاب | Write what you hear. | Write what you hear. | نعم هذا كتاب (model) | نعم هذا كتاب (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c1 | listen | أَنا طالِب مِصْرِيّ | Write what you hear. | Write what you hear. | أنا طالب مصري (model) | أنا طالب مصري (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c1 | listen | أَسْكُن في شِيكاغُو | Write what you hear. | Write what you hear. | أسكن في شيكاغو (model) | أسكن في شيكاغو (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c1 | listen | هِيَ مِصْرِيَّة | Write what you hear. | Write what you hear. | هي مصرية (model) | هي مصرية (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c1 | listen | هُوَ مَغْرِبِيّ | Write what you hear. | Write what you hear. | هو مغربي (model) | هو مغربي (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c1 | together | أَنا طالِب مِصْرِيّ وَأَسْكُن في واشِنْطُن | Write what you hear. | Write what you hear. | أنا طالب مصري وأسكن في واشنطن (model) | أنا طالب مصري وأسكن في واشنطن (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c1 | together | أَدْرُس التّارِيخ الأَمْرِيكِيّ في الجامِعَة | Write what you hear. | Write what you hear. | أدرس التاريخ الأمريكي في الجامعة (model) | أدرس التاريخ الأمريكي في الجامعة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c1 | together | الجامِعَة كَبِيرَة | Write what you hear. | Write what you hear. | الجامعة كبيرة (model) | الجامعة كبيرة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c2 | listen | أَبِي مُهَنْدِس | Write what you hear. | Write what you hear. | أبي مهندس (model) | أبي مهندس (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c2 | listen | هُم يَسْكُنُون في كالِيفُورْنِيا | Write what you hear. | Write what you hear. | هم يسكنون في كاليفورنيا (model) | هم يسكنون في كاليفورنيا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c2 | listen | أَخِي يَعْمَل في بَنْك | Write what you hear. | Write what you hear. | أخي يعمل في بنك (model) | أخي يعمل في بنك (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c2 | listen | هُم يَعْمَلُون في الجامِعَة | Write what you hear. | Write what you hear. | هم يعملون في الجامعة (model) | هم يعملون في الجامعة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c2 | together | أَخِي يَعْمَل في بَنْك في كالِيفُورْنِيا | Write what you hear. | Write what you hear. | أخي يعمل في بنك في كاليفورنيا (model) | أخي يعمل في بنك في كاليفورنيا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c2 | together | عِنْدِي إِخْوَة | Write what you hear. | Write what you hear. | عندي إخوة (model) | عندي إخوة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c2 | together | هُم مُهَنْدِسُون | Write what you hear. | Write what you hear. | هم مهندسون (model) | هم مهندسون (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c3 | listen | عِنْدِي سَبْعَة أَعْمام | Write what you hear. | Write what you hear. | عندي سبعة أعمام (model) | عندي سبعة أعمام (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c3 | listen | خالَتِي أُسْتاذَة | Write what you hear. | Write what you hear. | خالتي أستاذة (model) | خالتي أستاذة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c3 | listen | عائِلَة أَبِي كَبِيرَة | Write what you hear. | Write what you hear. | عائلة أبي كبيرة (model) | عائلة أبي كبيرة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c3 | listen | زَوْجَتُه أُسْتاذَة | Write what you hear. | Write what you hear. | زوجته أستاذة (model) | زوجته أستاذة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c3 | listen | عِنْدِي عَمّات في القاهِرَة | Write what you hear. | Write what you hear. | عندي عمات في القاهرة (model) | عندي عمات في القاهرة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c3 | together | عائِلَة أَبِي كَبِيرَة وَعائِلَة أُمِّي صَغِيرَة | Write what you hear. | Write what you hear. | عائلة أبي كبيرة وعائلة أمي صغيرة (model) | عائلة أبي كبيرة وعائلة أمي صغيرة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c3 | together | أَوْلاد عَمِّي يَسْكُنُون في بَيْت جَدِّي | Write what you hear. | Write what you hear. | أولاد عمي يسكنون في بيت جدي (model) | أولاد عمي يسكنون في بيت جدي (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c3 | together | اِبْن عَمِّي طالِب | Write what you hear. | Write what you hear. | ابن عمي طالب (model) | ابن عمي طالب (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c3 | together | بَنات عَمِّي طالِبات | Write what you hear. | Write what you hear. | بنات عمي طالبات (model) | بنات عمي طالبات (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c4 | listen | أَشْرَب القَهْوَة كُلّ يَوْم | Write what you hear. | Write what you hear. | أشرب القهوة كل يوم (model) | أشرب القهوة كل يوم (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c4 | listen | نَحْن نُحِبّ الفَلافِل | Write what you hear. | Write what you hear. | نحن نحب الفلافل (model) | نحن نحب الفلافل (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c4 | listen | هُوَ يَأْكُل الخُبْز | Write what you hear. | Write what you hear. | هو يأكل الخبز (model) | هو يأكل الخبز (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c4 | listen | أُحِبّ الحِمِّص | Write what you hear. | Write what you hear. | أحب الحمص (model) | أحب الحمص (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c4 | together | أَشْرَب القَهْوَة كُلّ يَوْم لٰكِنْ لا أَشْرَب الشّاي | Write what you hear. | Write what you hear. | أشرب القهوة كل يوم لكن لا أشرب الشاي (model) | أشرب القهوة كل يوم لكن لا أشرب الشاي (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c4 | together | آكُل الغَداء في مَطْعَم كُلّ يَوْم | Write what you hear. | Write what you hear. | آكل الغداء في مطعم كل يوم (model) | آكل الغداء في مطعم كل يوم (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c4 | together | أَعْرِفُه مِنَ الجامِعَة | Write what you hear. | Write what you hear. | أعرفه من الجامعة (model) | أعرفه من الجامعة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c5 | listen | الجَوّ حارّ اليَوْم | Write what you hear. | Write what you hear. | الجو حار اليوم (model) | الجو حار اليوم (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c5 | listen | أُحِبّ الشِّتاء | Write what you hear. | Write what you hear. | أحب الشتاء (model) | أحب الشتاء (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c5 | listen | ذٰلِكَ البَيْت قَدِيم | Write what you hear. | Write what you hear. | ذلك البيت قديم (model) | ذلك البيت قديم (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c5 | listen | الجَوّ في الخَرِيف مُعْتَدِل | Write what you hear. | Write what you hear. | الجو في الخريف معتدل (model) | الجو في الخريف معتدل (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c5 | listen | دَرَجَةُ الحَرارَة في الصَّحْراء خَمْسُون | Write what you hear. | Write what you hear. | درجة الحرارة في الصحراء خمسون (model) | درجة الحرارة في الصحراء خمسون (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c5 | listen | دَرَجَةُ الحَرارَة في الشِّتاء إِحْدى عَشْرَة | Write what you hear. | Write what you hear. | درجة الحرارة في الشتاء إحدى عشرة (model) | درجة الحرارة في الشتاء إحدى عشرة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c5 | together | لا أُحِبّ الصَّيْف لِأَنَّ الجَوّ حارّ جِدًّا | Write what you hear. | Write what you hear. | لا أحب الصيف لأن الجو حار جدا (model) | لا أحب الصيف لأن الجو حار جدا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c5 | together | دَرَجَةُ الحَرارَة في الرَّبِيع عِشْرُون | Write what you hear. | Write what you hear. | درجة الحرارة في الربيع عشرون (model) | درجة الحرارة في الربيع عشرون (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c6 | listen | أُحِبّ المُوسِيقى | Write what you hear. | Write what you hear. | أحب الموسيقى (model) | أحب الموسيقى (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c6 | listen | هُما طالِبان | Write what you hear. | Write what you hear. | هما طالبان (model) | هما طالبان (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c6 | listen | أَعْمَل في شَرِكَة | Write what you hear. | Write what you hear. | أعمل في شركة (model) | أعمل في شركة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c6 | listen | أَقْرَأ ساعَتَيْن كُلّ يَوْم | Write what you hear. | Write what you hear. | أقرأ ساعتين كل يوم (model) | أقرأ ساعتين كل يوم (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c6 | together | في وَقْتِ الفَراغ أُحِبّ القِراءَة وَالسِّباحَة | Write what you hear. | Write what you hear. | في وقت الفراغ أحب القراءة والسباحة (model) | في وقت الفراغ أحب القراءة والسباحة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c6 | together | لِأَنِّي أُحِبّ السَّفَر | Write what you hear. | Write what you hear. | لأني أحب السفر (model) | لأني أحب السفر (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c7 | listen | هٰذِهِ أَجْمَل مَدِينَة | Write what you hear. | Write what you hear. | هذه أجمل مدينة (model) | هذه أجمل مدينة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c7 | listen | أَنا أَصْغَر إِخْوَتِي | Write what you hear. | Write what you hear. | أنا أصغر إخوتي (model) | أنا أصغر إخوتي (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c7 | listen | عِنْدِي امْتِحان غَدًا | Write what you hear. | Write what you hear. | عندي امتحان غدا (model) | عندي امتحان غدا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c7 | listen | هُوَ امْتِحان مُهِمّ | Write what you hear. | Write what you hear. | هو امتحان مهم (model) | هو امتحان مهم (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c7 | together | القاهِرَة أَجْمَل مَدِينَة في العالَم | Write what you hear. | Write what you hear. | القاهرة أجمل مدينة في العالم (model) | القاهرة أجمل مدينة في العالم (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c7 | together | هٰذَا أَصْعَب امْتِحان | Write what you hear. | Write what you hear. | هذا أصعب امتحان (model) | هذا أصعب امتحان (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c8 | listen | دَرَسَ أَخِي التِّجارَة | Write what you hear. | Write what you hear. | درس أخي التجارة (model) | درس أخي التجارة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c8 | listen | أُرِيد وَظِيفَة جَيِّدَة في المُسْتَقْبَل | Write what you hear. | Write what you hear. | أريد وظيفة جيدة في المستقبل (model) | أريد وظيفة جيدة في المستقبل (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c8 | listen | أُخْتِي تَدْرُس الطِّبّ | Write what you hear. | Write what you hear. | أختي تدرس الطب (model) | أختي تدرس الطب (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c8 | listen | الدِّراسَة مُهِمَّة | Write what you hear. | Write what you hear. | الدراسة مهمة (model) | الدراسة مهمة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c8 | together | دَرَسْتُ التِّجارَة في جامِعَة القاهِرَة السَّنَة الماضِيَة | Write what you hear. | Write what you hear. | درست التجارة في جامعة القاهرة السنة الماضية (model) | درست التجارة في جامعة القاهرة السنة الماضية (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c8 | together | ما قَرَأْتُ الكِتاب | Write what you hear. | Write what you hear. | ما قرأت الكتاب (model) | ما قرأت الكتاب (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c9 | listen | أَسْتَيْقِظ السّاعَة السّابِعَة | Write what you hear. | Write what you hear. | أستيقظ الساعة السابعة (model) | أستيقظ الساعة السابعة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c9 | listen | أَنام السّاعَة التّاسِعَة مَساءً | Write what you hear. | Write what you hear. | أنام الساعة التاسعة مساء (model) | أنام الساعة التاسعة مساء (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c9 | listen | عادَةً أَذْهَب إِلى العَمَل صَباحًا | Write what you hear. | Write what you hear. | عادة أذهب إلى العمل صباحا (model) | عادة أذهب إلى العمل صباحا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c9 | together | أَسْتَيْقِظ السّاعَة السّادِسَة صَباحًا وَأَذْهَب إِلى العَمَل | Write what you hear. | Write what you hear. | أستيقظ الساعة السادسة صباحا وأذهب إلى العمل (model) | أستيقظ الساعة السادسة صباحا وأذهب إلى العمل (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c9 | together | هٰذَا هُوَ الدَّرْس الأَوَّل | Write what you hear. | Write what you hear. | هذا هو الدرس الأول (model) | هذا هو الدرس الأول (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c10 | listen | البَيْت أَكْبَر مِنَ الشَّقَّة | Write what you hear. | Write what you hear. | البيت أكبر من الشقة (model) | البيت أكبر من الشقة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c10 | listen | الشَّقَّة أَقْرَب إِلى الجامِعَة | Write what you hear. | Write what you hear. | الشقة أقرب إلى الجامعة (model) | الشقة أقرب إلى الجامعة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c10 | listen | الحَمّام جَدِيد | Write what you hear. | Write what you hear. | الحمام جديد (model) | الحمام جديد (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c10 | together | إِذا كانَ الجَوّ جَمِيلًا نَذْهَب إِلى البَحْر | Write what you hear. | Write what you hear. | إذا كان الجو جميلا نذهب إلى البحر (model) | إذا كان الجو جميلا نذهب إلى البحر (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c10 | together | العَرَبِيَّة أَسْهَل مِنَ الفَرَنْسِيَّة | Write what you hear. | Write what you hear. | العربية أسهل من الفرنسية (model) | العربية أسهل من الفرنسية (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c11 | listen | الطّالِب الَّذِي يَدْرُس العَرَبِيَّة | Write what you hear. | Write what you hear. | الطالب الذي يدرس العربية (model) | الطالب الذي يدرس العربية (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c11 | listen | الطّالِب الَّذِي يَسْكُن مَعِي خَجُول | Write what you hear. | Write what you hear. | الطالب الذي يسكن معي خجول (model) | الطالب الذي يسكن معي خجول (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c11 | listen | صَدِيقَتِي تَسْكُن في القاهِرَة | Write what you hear. | Write what you hear. | صديقتي تسكن في القاهرة (model) | صديقتي تسكن في القاهرة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c11 | together | صَدِيقِي الَّذِي يَسْكُن في القاهِرَة طالِب | Write what you hear. | Write what you hear. | صديقي الذي يسكن في القاهرة طالب (model) | صديقي الذي يسكن في القاهرة طالب (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c11 | together | قالَ صَدِيقِي شُكْرًا | Write what you hear. | Write what you hear. | قال صديقي شكرا (model) | قال صديقي شكرا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c12 | listen | سَأَدْرُس العَرَبِيَّة في القاهِرَة | Write what you hear. | Write what you hear. | سأدرس العربية في القاهرة (model) | سأدرس العربية في القاهرة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c12 | listen | عِنْدِي مِنْحَة | Write what you hear. | Write what you hear. | عندي منحة (model) | عندي منحة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c12 | listen | أُمِّي خائِفَة قَليلًا | Write what you hear. | Write what you hear. | أمي خائفة قليلا (model) | أمي خائفة قليلا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c12 | together | السَّنَةَ القادِمَة سَأُسافِر إِلى مِصْر إِنْ شاءَ اللّٰه | Write what you hear. | Write what you hear. | السنة القادمة سأسافر إلى مصر إن شاء الله (model) | السنة القادمة سأسافر إلى مصر إن شاء الله (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c12 | together | أُفَكِّر في القَرار | Write what you hear. | Write what you hear. | أفكر في القرار (model) | أفكر في القرار (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c13 | listen | أَعْرِف أَنَّ العَمَل صَعْب | Write what you hear. | Write what you hear. | أعرف أن العمل صعب (model) | أعرف أن العمل صعب (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c13 | listen | لَمْ أَجِد عَمَلًا في القاهِرَة | Write what you hear. | Write what you hear. | لم أجد عملا في القاهرة (model) | لم أجد عملا في القاهرة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c13 | listen | لَمْ أَدْرُس الأَدَب | Write what you hear. | Write what you hear. | لم أدرس الأدب (model) | لم أدرس الأدب (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c13 | together | قَرَّرْتُ أَنْ أَبْقى هُنا لِأَنَّ الحَياة هُنا جَمِيلَة | Write what you hear. | Write what you hear. | قررت أن أبقى هنا لأن الحياة هنا جميلة (model) | قررت أن أبقى هنا لأن الحياة هنا جميلة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c13 | together | بَقِيتُ هُنا بَعْدَ الجامِعَة | Write what you hear. | Write what you hear. | بقيت هنا بعد الجامعة (model) | بقيت هنا بعد الجامعة (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |
| ak1-c13 | together | تَعَلَّمْتُ كَثِيرًا هُنا | Write what you hear. | Write what you hear. | تعلمت كثيرا هنا (model) | تعلمت كثيرا هنا (model) | Audio is the text word for word, built from its VOCAB keys. Accepts only what it plays. Checks 1, 2, 4 pass. | no change: correct |

## Table: New words recall that plays its word, my modules (412)

| Lesson | Part | Audio (Arabic) | Prompt before | Prompt after | Answers before | Answers after | Finding | Disposition |
|---|---|---|---|---|---|---|---|---|
| ab-u2 | words-1 | بَاب | Write the word for: door | Write the word for: door | باب (model) | باب (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u2 | words-1 | بَيْت | Write the word for: house | Write the word for: house | بيت (model) | بيت (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u2 | words-1 | بَابَا | Write the word for: dad | Write the word for: dad | بابا (model) | بابا (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u2 | words-1 | تُوت | Write the word for: berries | Write the word for: berries | توت (model) | توت (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u2 | words-1 | ثَوْب | Write the word for: robe | Write the word for: robe | ثوب (model) | ثوب (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u2 | words-1 | بُيُوت | Write the word for: houses | Write the word for: houses | بيوت (model) | بيوت (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u3 | words-1 | حُوت | Write the word for: whale | Write the word for: whale | حوت (model) | حوت (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u3 | words-1 | تَاج | Write the word for: crown | Write the word for: crown | تاج (model) | تاج (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u3 | words-1 | جَيْب | Write the word for: pocket | Write the word for: pocket | جيب (model) | جيب (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u3 | words-1 | خَوْخ | Write the word for: peaches | Write the word for: peaches | خوخ (model) | خوخ (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u3 | words-2 | حُبّ | Write the word for: love | Write the word for: love | حب (model) | حب (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u3 | words-2 | بَحْث | Write the word for: research | Write the word for: research | بحث (model) | بحث (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u3 | words-2 | حَبِيب | Write the word for: dear, beloved | Write the word for: dear, beloved | حبيب (model) | حبيب (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u4 | words-1 | أَب | Write the word for: father | Write the word for: father | أب (model) | أب (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u4 | words-1 | أَخ | Write the word for: brother | Write the word for: brother | أخ (model) | أخ (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u4 | words-1 | أُخْت | Write the word for: sister | Write the word for: sister | أخت (model) | أخت (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u4 | words-1 | خُبْز | Write the word for: bread | Write the word for: bread | خبز (model) | خبز (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u4 | words-1 | زَيْت | Write the word for: oil | Write the word for: oil | زيت (model) | زيت (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u4 | words-2 | وَرْد | Write the word for: roses | Write the word for: roses | ورد (model) | ورد (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u4 | words-2 | جَدِيد | Write the word for: new | Write the word for: new | جديد (model) | جديد (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u4 | words-2 | دَار | Write the word for: home | Write the word for: home | دار (model) | دار (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u4 | words-2 | بَرِيد | Write the word for: mail | Write the word for: mail | بريد (model) | بريد (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u4 | words-2 | إِذا | Write the word for: if | Write the word for: if | إذا (model) | إذا (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u5 | words-1 | شَاي | Write the word for: tea | Write the word for: tea | شاي (model) | شاي (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u5 | words-1 | صَبَاح | Write the word for: morning | Write the word for: morning | صباح (model) | صباح (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u5 | words-1 | دَرْس | Write the word for: lesson | Write the word for: lesson | درس (model) | درس (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u5 | words-1 | سَرِير | Write the word for: bed | Write the word for: bed | سرير (model) | سرير (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u5 | words-1 | أَبْيَض | Write the word for: white | Write the word for: white | أبيض (model) | أبيض (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u5 | words-2 | أَخْضَر | Write the word for: green | Write the word for: green | أخضر (model) | أخضر (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u5 | words-2 | أُرِيد | Write the word for: I want | Write the word for: I want | أريد (model) | أريد (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u5 | words-2 | صَحِيح | Write the word for: correct | Write the word for: correct | صحيح (model) | صحيح (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u5 | words-2 | سَبْت | Write the word for: Saturday | Write the word for: Saturday | سبت (model) | سبت (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u5 | words-2 | جَدّ | Write the word for: grandfather | Write the word for: grandfather | جد (model) | جد (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u6 | words-1 | عَرَبِيّ | Write the word for: Arab, Arabic (man) | Write the word for: Arab, Arabic (man) | عربي (model) | عربي (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u6 | words-1 | عَرَبِيَّة | Write the word for: Arab, Arabic (woman) | Write the word for: Arab, Arabic (woman) | عربية (model) | عربية (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u6 | words-1 | سَعِيد | Write the word for: happy (man) | Write the word for: happy (man) | سعيد (model) | سعيد (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u6 | words-1 | سَعِيدَة | Write the word for: happy (woman) | Write the word for: happy (woman) | سعيدة (model) | سعيدة (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u6 | words-1 | صَغِير | Write the word for: small | Write the word for: small | صغير (model) | صغير (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u6 | words-2 | صَغِيرَة | Write the word for: small (feminine) | Write the word for: small (feminine) | صغيرة (model) | صغيرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u6 | words-2 | بَعِيد | Write the word for: far | Write the word for: far | بعيد (model) | بعيد (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u6 | words-2 | بَغْداد | Write the word for: Baghdad | Write the word for: Baghdad | بغداد (model) | بغداد (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u6 | words-2 | بَطَّة | Write the word for: duck | Write the word for: duck | بطة (model) | بطة (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u6 | words-2 | حَظّ | Write the word for: luck | Write the word for: luck | حظ (model) | حظ (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u7 | words-1 | كِتَاب | Write the word for: book | Write the word for: book | كتاب (model) | كتاب (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u7 | words-1 | كَلْب | Write the word for: dog | Write the word for: dog | كلب (model) | كلب (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u7 | words-1 | قَلْب | Write the word for: heart | Write the word for: heart | قلب (model) | قلب (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u7 | words-1 | فِيل | Write the word for: elephant | Write the word for: elephant | فيل (model) | فيل (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u7 | words-1 | طالِب | Write the word for: student (man) | Write the word for: student (man) | طالب (model) | طالب (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u7 | words-1 | طالِبَة | Write the word for: student (woman) | Write the word for: student (woman) | طالبة (model) | طالبة (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u7 | words-2 | طَوِيل | Write the word for: tall, long | Write the word for: tall, long | طويل (model) | طويل (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u7 | words-2 | صَدِيق | Write the word for: friend | Write the word for: friend | صديق (model) | صديق (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u7 | words-2 | فُطُور | Write the word for: breakfast | Write the word for: breakfast | فطور (model)<br>الفطور | فطور (model)<br>الفطور | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ab-u7 | words-2 | كَبِير | Write the word for: big | Write the word for: big | كبير (model) | كبير (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u7 | words-2 | شُكْرًا | Write the word for: thanks | Write the word for: thanks | شكرا (model) | شكرا (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u7 | words-2 | بِالتَّوْفِيق | Write the word for: good luck | Write the word for: good luck | بالتوفيق (model) | بالتوفيق (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u8 | words-1 | قَلَم | Write the word for: pen | Write the word for: pen | قلم (model) | قلم (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u8 | words-1 | مَدِينَة | Write the word for: city | Write the word for: city | مدينة (model) | مدينة (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u8 | words-1 | تَعْبان | Write the word for: tired (man) | Write the word for: tired (man) | تعبان (model) | تعبان (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u8 | words-1 | جَوْعان | Write the word for: hungry (man) | Write the word for: hungry (man) | جوعان (model)<br>جائع | جوعان (model)<br>جائع | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ab-u8 | words-1 | مَشْغُول | Write the word for: busy (man) | Write the word for: busy (man) | مشغول (model) | مشغول (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u8 | words-1 | مُمْتاز | Write the word for: excellent | Write the word for: excellent | ممتاز (model) | ممتاز (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u8 | words-2 | سُؤال | Write the word for: question | Write the word for: question | سؤال (model) | سؤال (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u8 | words-2 | مَاء | Write the word for: water | Write the word for: water | ماء (model) | ماء (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u8 | words-2 | آسِف | Write the word for: sorry (man) | Write the word for: sorry (man) | آسف (model) | آسف (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u8 | words-2 | مُهَنْدِس | Write the word for: engineer | Write the word for: engineer | مهندس (model) | مهندس (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u8 | words-2 | جِدًّا | Write the word for: very | Write the word for: very | جدا (model) | جدا (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-1 | البَيْت | Write the word for: the house | Write the word for: the house | البيت (model) | البيت (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-1 | الكِتاب | Write the word for: the book | Write the word for: the book | الكتاب (model) | الكتاب (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-1 | الشَّمْس | Write the word for: the sun | Write the word for: the sun | الشمس (model) | الشمس (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-1 | القَمَر | Write the word for: the moon | Write the word for: the moon | القمر (model) | القمر (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-1 | الطّالِب | Write the word for: the student | Write the word for: the student | الطالب (model) | الطالب (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-2 | الوَلَد | Write the word for: the boy | Write the word for: the boy | الولد (model) | الولد (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-2 | البِنْت | Write the word for: the girl | Write the word for: the girl | البنت (model) | البنت (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-2 | قَصِير | Write the word for: short | Write the word for: short | قصير (model) | قصير (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-2 | قَصِيرَة | Write the word for: short (feminine) | Write the word for: short (feminine) | قصيرة (model) | قصيرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-2 | جَمِيل | Write the word for: beautiful | Write the word for: beautiful | جميل (model) | جميل (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-3 | جَمِيلَة | Write the word for: beautiful (feminine) | Write the word for: beautiful (feminine) | جميلة (model) | جميلة (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-3 | هُوَ | Write the word for: he | Write the word for: he | هو (model) | هو (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-3 | هِيَ | Write the word for: she | Write the word for: she | هي (model) | هي (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-3 | أَخِي | Write the word for: my brother | Write the word for: my brother | أخي (model) | أخي (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u9 | words-3 | لَطِيف | Write the word for: nice, kind | Write the word for: nice, kind | لطيف (model) | لطيف (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u10 | words-1 | عَلى | Write the word for: on | Write the word for: on | على (model) | على (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u10 | words-1 | إِلى | Write the word for: to | Write the word for: to | إلى (model) | إلى (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u10 | words-1 | مُسْتَشْفى | Write the word for: hospital | Write the word for: hospital | مستشفى (model) | مستشفى (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u10 | words-1 | لَيْلى | Write the word for: Layla (a name) | Write the word for: Layla (a name) | ليلى (model) | ليلى (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u10 | words-2 | هٰذَا | Write the word for: this (for a masculine word) | Write the word for: this (for a masculine word) | هذا (model) | هذا (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u10 | words-2 | هٰذِهِ | Write the word for: this (for a feminine word) | Write the word for: this (for a feminine word) | هذه (model) | هذه (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u10 | words-2 | لٰكِنْ | Write the word for: but | Write the word for: but | لكن (model) | لكن (model) | Plays the word it asks for (check 1). | no change: correct |
| ab-u10 | words-2 | الطّاوِلَة | Write the word for: the table | Write the word for: the table | الطاولة (model) | الطاولة (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l1 | words-1 | السَّلامُ عَلَيْكُم | Write the word for: hello (peace be upon you) | Write the word for: hello (peace be upon you) | السلام عليكم (model) | السلام عليكم (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l1 | words-1 | وَعَلَيْكُمُ السَّلام | Write the word for: hello (the reply) | Write the word for: hello (the reply) | وعليكم السلام (model) | وعليكم السلام (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l1 | words-1 | كَيْفَ حالُك | Write the word for: how are you? (to a man) | Write the word for: how are you? (to a man) | كيف حالك (model) | كيف حالك (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l1 | words-1 | كَيْفَ حالُكِ | Write the word for: how are you? (to a woman) | Write the word for: how are you? (to a woman) | كيف حالك (model) | كيف حالك (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l1 | words-2 | بِخَيْر | Write the word for: fine, well | Write the word for: fine, well | بخير (model) | بخير (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l1 | words-2 | الحَمْدُ لِلّه | Write the word for: thank God | Write the word for: thank God | الحمد لله (model) | الحمد لله (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l1 | words-2 | وَأَنْتَ | Write the word for: and you? (to a man) | Write the word for: and you? (to a man) | وأنت (model) | وأنت (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l1 | words-2 | شُكْرًا | Write the word for: thanks | Write the word for: thanks | شكرا (model) | شكرا (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l2 | words-1 | مَرْحَبًا | Write the word for: hi | Write the word for: hi | مرحبا (model) | مرحبا (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l2 | words-1 | أَنا | Write the word for: I | Write the word for: I | أنا (model) | أنا (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l2 | words-1 | اِسْمي | Write the word for: my name | Write the word for: my name | اسمي (model) | اسمي (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l2 | words-1 | ما اسْمُك | Write the word for: what's your name? (to a man) | Write the word for: what's your name? (to a man) | ما اسمك (model) | ما اسمك (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l2 | words-1 | ما اسْمُكِ | Write the word for: what's your name? (to a woman) | Write the word for: what's your name? (to a woman) | ما اسمك (model) | ما اسمك (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l2 | words-1 | أَهْلًا وَسَهْلًا | Write the word for: welcome | Write the word for: welcome | أهلا وسهلا (model) | أهلا وسهلا (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l2 | words-2 | هَلْ | Write the word for: starts a yes-or-no question | Write the word for: starts a yes-or-no question | هل (model) | هل (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l2 | words-2 | طالِب | Write the word for: student (man) | Write the word for: student (man) | طالب (model) | طالب (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l2 | words-2 | طالِبَة | Write the word for: student (woman) | Write the word for: student (woman) | طالبة (model) | طالبة (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l2 | words-2 | نَعَم | Write the word for: yes | Write the word for: yes | نعم (model) | نعم (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l2 | words-2 | أَيْضًا | Write the word for: also, too | Write the word for: also, too | أيضا (model) | أيضا (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l3 | words-1 | تَتَكَلَّم | Write the word for: you speak (to a man) | Write the word for: you speak (to a man) | تتكلم (model) | تتكلم (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l3 | words-1 | أَتَكَلَّم | Write the word for: I speak | Write the word for: I speak | أتكلم (model) | أتكلم (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l3 | words-1 | العَرَبِيَّة | Write the word for: Arabic | Write the word for: Arabic | العربية (model) | العربية (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l3 | words-1 | الإِنْجِلِيزِيَّة | Write the word for: English | Write the word for: English | الإنجليزية (model) | الإنجليزية (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l3 | words-1 | تَفْهَم | Write the word for: you understand (to a man) | Write the word for: you understand (to a man) | تفهم (model) | تفهم (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l3 | words-1 | أَفْهَم | Write the word for: I understand | Write the word for: I understand | أفهم (model) | أفهم (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l3 | words-2 | قَليلًا | Write the word for: a little | Write the word for: a little | قليلا (model) | قليلا (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l3 | words-2 | لا | Write the word for: no; not | Write the word for: no; not | لا (model) | لا (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l3 | words-2 | لا أَفْهَم | Write the word for: I don't understand | Write the word for: I don't understand | لا أفهم (model) | لا أفهم (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l3 | words-2 | لا مُشْكِلَة | Write the word for: no problem | Write the word for: no problem | لا مشكلة (model) | لا مشكلة (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l3 | words-2 | عَفْوًا | Write the word for: excuse me; you're welcome | Write the word for: excuse me; you're welcome | عفوا (model) | عفوا (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l4 | words-1 | مِنْ | Write the word for: from | Write the word for: from | من (model) | من (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l4 | words-1 | أَيْن | Write the word for: where | Write the word for: where | أين (model) | أين (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l4 | words-1 | مِنْ أَيْنَ أَنْتَ | Write the word for: where are you from? (to a man) | Write the word for: where are you from? (to a man) | من أين أنت (model) | من أين أنت (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l4 | words-1 | مِنْ أَيْنَ أَنْتِ | Write the word for: where are you from? (to a woman) | Write the word for: where are you from? (to a woman) | من أين أنت (model) | من أين أنت (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l4 | words-1 | أَنا مِنْ أَمْرِيكا | Write the word for: I'm from America | Write the word for: I'm from America | أنا من أمريكا (model) | أنا من أمريكا (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l4 | words-2 | أَمْرِيكا | Write the word for: America | Write the word for: America | أمريكا (model) | أمريكا (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l4 | words-2 | مِصْر | Write the word for: Egypt | Write the word for: Egypt | مصر (model) | مصر (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l4 | words-2 | القاهِرَة | Write the word for: Cairo | Write the word for: Cairo | القاهرة (model) | القاهرة (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l4 | words-2 | الإِسْكَنْدَرِيَّة | Write the word for: Alexandria | Write the word for: Alexandria | الإسكندرية (model) | الإسكندرية (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l5 | words-1 | ما هٰذَا | Write the word for: what is this? | Write the word for: what is this? | ما هذا (model) | ما هذا (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l5 | words-1 | هٰذَا | Write the word for: this (for a masculine word) | Write the word for: this (for a masculine word) | هذا (model) | هذا (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l5 | words-1 | كِتَاب | Write the word for: book | Write the word for: book | كتاب (model) | كتاب (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l5 | words-1 | قَلَم | Write the word for: pen | Write the word for: pen | قلم (model) | قلم (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l5 | words-1 | بَيْت | Write the word for: house | Write the word for: house | بيت (model) | بيت (model) | Plays the word it asks for (check 1). | no change: correct |
| m1-l5 | words-1 | بَاب | Write the word for: door | Write the word for: door | باب (model) | باب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-1 | أَسْكُن | Write the word for: I live | Write the word for: I live | أسكن (model) | أسكن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-1 | تَسْكُن | Write the word for: you live (to a man) | Write the word for: you live (to a man) | تسكن (model) | تسكن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-1 | تَسْكُنِين | Write the word for: you live (to a woman) | Write the word for: you live (to a woman) | تسكنين (model) | تسكنين (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-1 | في | Write the word for: in | Write the word for: in | في (model) | في (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-1 | مِصْرِيّ | Write the word for: Egyptian (man) | Write the word for: Egyptian (man) | مصري (model) | مصري (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-2 | مِصْرِيَّة | Write the word for: Egyptian (woman) | Write the word for: Egyptian (woman) | مصرية (model) | مصرية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-2 | أَمْرِيكِيّ | Write the word for: American (man) | Write the word for: American (man) | أمريكي (model) | أمريكي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-2 | أَمْرِيكِيَّة | Write the word for: American (woman) | Write the word for: American (woman) | أمريكية (model) | أمريكية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-2 | مَغْرِبِيّ | Write the word for: Moroccan (man) | Write the word for: Moroccan (man) | مغربي (model) | مغربي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-2 | مَغْرِبِيَّة | Write the word for: Moroccan (woman) | Write the word for: Moroccan (woman) | مغربية (model) | مغربية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-3 | جامِعَة | Write the word for: university | Write the word for: university | جامعة (model) | جامعة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-3 | الجامِعَة | Write the word for: the university | Write the word for: the university | الجامعة (model) | الجامعة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-3 | مَنْ | Write the word for: who | Write the word for: who | من (model) | من (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-3 | مَاذَا | Write the word for: what (with a verb) | Write the word for: what (with a verb) | ماذا (model) | ماذا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-3 | تَدْرُسِين | Write the word for: you study (to a woman) | Write the word for: you study (to a woman) | تدرسين (model) | تدرسين (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-4 | التّارِيخ | Write the word for: history | Write the word for: history | التاريخ (model)<br>تاريخ | التاريخ (model)<br>تاريخ | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak1-c1 | words-4 | الأَمْرِيكِيّ | Write the word for: American (after a noun with al-) | Write the word for: American (after a noun with al-) | الأمريكي (model) | الأمريكي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-4 | اِسْمُها | Write the word for: her name | Write the word for: her name | اسمها (model) | اسمها (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-4 | زَمِيلَتِي | Write the word for: my classmate (a woman) | Write the word for: my classmate (a woman) | زميلتي (model) | زميلتي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c1 | words-4 | شارِع | Write the word for: street | Write the word for: street | شارع (model) | شارع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-1 | وَحْدِي | Write the word for: alone (by myself) | Write the word for: alone (by myself) | وحدي (model) | وحدي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-1 | عائِلَتِي | Write the word for: my family | Write the word for: my family | عائلتي (model) | عائلتي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-1 | أَبِي | Write the word for: my father | Write the word for: my father | أبي (model) | أبي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-1 | أُمِّي | Write the word for: my mother | Write the word for: my mother | أمي (model) | أمي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-1 | أُخْتِي | Write the word for: my sister | Write the word for: my sister | أختي (model) | أختي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-1 | إِخْوَة | Write the word for: brothers and sisters | Write the word for: brothers and sisters | إخوة (model) | إخوة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-2 | أَعْمَل | Write the word for: I work | Write the word for: I work | أعمل (model) | أعمل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-2 | يَعْمَل | Write the word for: he works | Write the word for: he works | يعمل (model) | يعمل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-2 | يَعْمَلُون | Write the word for: they work | Write the word for: they work | يعملون (model) | يعملون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-2 | بَنْك | Write the word for: bank | Write the word for: bank | بنك (model) | بنك (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-2 | هُم | Write the word for: they | Write the word for: they | هم (model) | هم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-2 | يَسْكُنُون | Write the word for: they live | Write the word for: they live | يسكنون (model) | يسكنون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-3 | نَحْن | Write the word for: we | Write the word for: we | نحن (model) | نحن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-3 | أَنْتُم | Write the word for: you (plural) | Write the word for: you (plural) | أنتم (model) | أنتم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-3 | طُلّاب | Write the word for: students | Write the word for: students | طلاب (model) | طلاب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-3 | مُهَنْدِسُون | Write the word for: engineers | Write the word for: engineers | مهندسون (model) | مهندسون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-3 | مَعَ | Write the word for: with | Write the word for: with | مع (model) | مع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-4 | عِنْدِي | Write the word for: I have | Write the word for: I have | عندي (model) | عندي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-4 | واحِد | Write the word for: one | Write the word for: one | واحد (model) | واحد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-4 | أُنَظِّف | Write the word for: I clean | Write the word for: I clean | أنظف (model) | أنظف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-4 | أَغْسِل | Write the word for: I wash | Write the word for: I wash | أغسل (model) | أغسل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c2 | words-4 | المَلابِس | Write the word for: the clothes | Write the word for: the clothes | الملابس (model) | الملابس (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-1 | عائِلَة | Write the word for: family | Write the word for: family | عائلة (model) | عائلة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-1 | كَبِيرَة | Write the word for: big (feminine) | Write the word for: big (feminine) | كبيرة (model) | كبيرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-1 | عَمِّي | Write the word for: my uncle (father's brother) | Write the word for: my uncle (father's brother) | عمي (model) | عمي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-1 | خالِي | Write the word for: my uncle (mother's brother) | Write the word for: my uncle (mother's brother) | خالي (model) | خالي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-1 | عَمَّتِي | Write the word for: my aunt (father's sister) | Write the word for: my aunt (father's sister) | عمتي (model) | عمتي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-2 | خالَتِي | Write the word for: my aunt (mother's sister) | Write the word for: my aunt (mother's sister) | خالتي (model) | خالتي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-2 | أَعْمام | Write the word for: uncles (father's brothers) | Write the word for: uncles (father's brothers) | أعمام (model) | أعمام (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-2 | عَمّات | Write the word for: aunts (father's sisters) | Write the word for: aunts (father's sisters) | عمات (model) | عمات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-2 | اِبْن | Write the word for: son | Write the word for: son | ابن (model) | ابن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-2 | بِنْت | Write the word for: daughter, girl | Write the word for: daughter, girl | بنت (model) | بنت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-3 | أَوْلاد | Write the word for: children, boys | Write the word for: children, boys | أولاد (model) | أولاد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-3 | بَنات | Write the word for: daughters, girls | Write the word for: daughters, girls | بنات (model) | بنات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-3 | طالِبات | Write the word for: students (women) | Write the word for: students (women) | طالبات (model) | طالبات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-3 | جَدِّي | Write the word for: my grandfather | Write the word for: my grandfather | جدي (model) | جدي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-3 | قَدِيم | Write the word for: old (for things) | Write the word for: old (for things) | قديم (model) | قديم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-4 | سَبْعَة | Write the word for: seven | Write the word for: seven | سبعة (model) | سبعة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-4 | خَمْسَة | Write the word for: five | Write the word for: five | خمسة (model) | خمسة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-4 | مُتَزَوِّج | Write the word for: married (man) | Write the word for: married (man) | متزوج (model) | متزوج (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-4 | زَوْجَتُه | Write the word for: his wife | Write the word for: his wife | زوجته (model) | زوجته (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c3 | words-4 | عِنْدَه | Write the word for: he has | Write the word for: he has | عنده (model) | عنده (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-1 | آكُل | Write the word for: I eat | Write the word for: I eat | آكل (model) | آكل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-1 | تَأْكُل | Write the word for: you eat (to a man) | Write the word for: you eat (to a man) | تأكل (model) | تأكل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-1 | تَأْكُلِين | Write the word for: you eat (to a woman) | Write the word for: you eat (to a woman) | تأكلين (model) | تأكلين (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-1 | يَأْكُل | Write the word for: he eats | Write the word for: he eats | يأكل (model) | يأكل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-1 | أَشْرَب | Write the word for: I drink | Write the word for: I drink | أشرب (model) | أشرب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-1 | تَشْرَب | Write the word for: you drink (to a man) | Write the word for: you drink (to a man) | تشرب (model) | تشرب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-2 | أُحِبّ | Write the word for: I like, I love | Write the word for: I like, I love | أحب (model) | أحب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-2 | نُحِبّ | Write the word for: we like | Write the word for: we like | نحب (model) | نحب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-2 | أَطْبُخ | Write the word for: I cook | Write the word for: I cook | أطبخ (model) | أطبخ (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-2 | الأَكْل | Write the word for: food | Write the word for: food | الأكل (model) | الأكل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-2 | الغَداء | Write the word for: lunch | Write the word for: lunch | الغداء (model) | الغداء (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-2 | الخُبْز | Write the word for: bread | Write the word for: bread | الخبز (model)<br>خبز | الخبز (model)<br>خبز | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak1-c4 | words-3 | الفَلافِل | Write the word for: falafel | Write the word for: falafel | الفلافل (model) | الفلافل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-3 | الحِمِّص | Write the word for: hummus | Write the word for: hummus | الحمص (model) | الحمص (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-3 | الأَرُزّ | Write the word for: rice | Write the word for: rice | الأرز (model) | الأرز (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-3 | الدَّجاج | Write the word for: chicken | Write the word for: chicken | الدجاج (model) | الدجاج (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-3 | الشّاي | Write the word for: tea | Write the word for: tea | الشاي (model)<br>شاي | الشاي (model)<br>شاي | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak1-c4 | words-3 | القَهْوَة | Write the word for: coffee | Write the word for: coffee | القهوة (model)<br>قهوة | القهوة (model)<br>قهوة | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak1-c4 | words-4 | مَطْعَم | Write the word for: restaurant | Write the word for: restaurant | مطعم (model) | مطعم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-4 | كُلّ | Write the word for: every | Write the word for: every | كل (model) | كل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-4 | يَوْم | Write the word for: day | Write the word for: day | يوم (model) | يوم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-4 | اِسْمُه | Write the word for: his name | Write the word for: his name | اسمه (model) | اسمه (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-4 | أَعْرِفُه | Write the word for: I know him | Write the word for: I know him | أعرفه (model) | أعرفه (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c4 | words-4 | أَتَذَكَّر | Write the word for: I remember | Write the word for: I remember | أتذكر (model) | أتذكر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-1 | الجَوّ | Write the word for: the weather | Write the word for: the weather | الجو (model) | الجو (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-1 | حارّ | Write the word for: hot | Write the word for: hot | حار (model) | حار (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-1 | بارِد | Write the word for: cold | Write the word for: cold | بارد (model) | بارد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-1 | اليَوْم | Write the word for: today | Write the word for: today | اليوم (model) | اليوم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-1 | الصَّيْف | Write the word for: summer | Write the word for: summer | الصيف (model) | الصيف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-1 | الشِّتاء | Write the word for: winter | Write the word for: winter | الشتاء (model) | الشتاء (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-2 | الرَّبِيع | Write the word for: spring | Write the word for: spring | الربيع (model) | الربيع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-2 | الخَرِيف | Write the word for: autumn, fall | Write the word for: autumn, fall | الخريف (model) | الخريف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-2 | فَصْل | Write the word for: season, chapter | Write the word for: season, chapter | فصل (model) | فصل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-2 | مُعْتَدِل | Write the word for: mild | Write the word for: mild | معتدل (model) | معتدل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-2 | صَيْفًا | Write the word for: in summer | Write the word for: in summer | صيفا (model) | صيفا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-2 | شِتاءً | Write the word for: in winter | Write the word for: in winter | شتاء (model) | شتاء (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-3 | الثَّلْج | Write the word for: snow | Write the word for: snow | الثلج (model) | الثلج (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-3 | المَطَر | Write the word for: rain | Write the word for: rain | المطر (model) | المطر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-3 | دَرَجَةُ الحَرارَة | Write the word for: the temperature | Write the word for: the temperature | درجة الحرارة (model) | درجة الحرارة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-3 | عِشْرُون | Write the word for: twenty | Write the word for: twenty | عشرون (model) | عشرون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-3 | ثَلاثُون | Write the word for: thirty | Write the word for: thirty | ثلاثون (model) | ثلاثون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-3 | أَرْبَعُون | Write the word for: forty | Write the word for: forty | أربعون (model) | أربعون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-4 | خَمْسُون | Write the word for: fifty | Write the word for: fifty | خمسون (model) | خمسون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-4 | خَمْسَ عَشْرَة | Write the word for: fifteen (with a feminine word) | Write the word for: fifteen (with a feminine word) | خمس عشرة (model) | خمس عشرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-4 | خَمْسٌ وَعِشْرُون | Write the word for: twenty-five (with a feminine word) | Write the word for: twenty-five (with a feminine word) | خمس وعشرون (model) | خمس وعشرون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-4 | هٰذِهِ | Write the word for: this (for a feminine word) | Write the word for: this (for a feminine word) | هذه (model) | هذه (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-4 | ذٰلِكَ | Write the word for: that (for a masculine word) | Write the word for: that (for a masculine word) | ذلك (model) | ذلك (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c5 | words-4 | تِلْكَ | Write the word for: that (for a feminine word) | Write the word for: that (for a feminine word) | تلك (model) | تلك (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-1 | القِراءَة | Write the word for: reading | Write the word for: reading | القراءة (model) | القراءة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-1 | الرِّياضَة | Write the word for: sports | Write the word for: sports | الرياضة (model) | الرياضة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-1 | السِّباحَة | Write the word for: swimming | Write the word for: swimming | السباحة (model) | السباحة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-1 | الرَّسْم | Write the word for: drawing | Write the word for: drawing | الرسم (model) | الرسم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-1 | الطَّبْخ | Write the word for: cooking | Write the word for: cooking | الطبخ (model) | الطبخ (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-1 | السَّفَر | Write the word for: travel | Write the word for: travel | السفر (model) | السفر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-2 | المُوسِيقى | Write the word for: music | Write the word for: music | الموسيقى (model) | الموسيقى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-2 | الأَفْلام | Write the word for: films, movies | Write the word for: films, movies | الأفلام (model) | الأفلام (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-2 | كُرَةَ القَدَم | Write the word for: soccer (after a verb) | Write the word for: soccer (after a verb) | كرة القدم (model) | كرة القدم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-2 | وَقْتِ الفَراغ | Write the word for: free time | Write the word for: free time | وقت الفراغ (model) | وقت الفراغ (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-2 | هِوايَتِي | Write the word for: my hobby | Write the word for: my hobby | هوايتي (model) | هوايتي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-2 | أَقْرَأ | Write the word for: I read | Write the word for: I read | أقرأ (model) | أقرأ (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-3 | أَلْعَب | Write the word for: I play | Write the word for: I play | ألعب (model) | ألعب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-3 | أُشاهِد | Write the word for: I watch | Write the word for: I watch | أشاهد (model) | أشاهد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-3 | مُعِيد | Write the word for: teaching assistant (man) | Write the word for: teaching assistant (man) | معيد (model) | معيد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-3 | لِماذا | Write the word for: why | Write the word for: why | لماذا (model) | لماذا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-3 | لِأَنِّي | Write the word for: because I | Write the word for: because I | لأني (model) | لأني (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-3 | أَنْ | Write the word for: to (before a verb) | Write the word for: to (before a verb) | أن (model) | أن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-4 | أُخْتان | Write the word for: two sisters | Write the word for: two sisters | أختان (model) | أختان (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-4 | طالِبان | Write the word for: two students | Write the word for: two students | طالبان (model) | طالبان (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-4 | هُما | Write the word for: they (two) | Write the word for: they (two) | هما (model) | هما (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-4 | ساعَتَيْن | Write the word for: two hours, for two hours | Write the word for: two hours, for two hours | ساعتين (model) | ساعتين (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c6 | words-4 | شَرِكَة | Write the word for: company | Write the word for: company | شركة (model) | شركة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-1 | أَكْبَر | Write the word for: oldest, biggest | Write the word for: oldest, biggest | أكبر (model) | أكبر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-1 | أَصْغَر | Write the word for: youngest, smallest | Write the word for: youngest, smallest | أصغر (model) | أصغر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-1 | أَجْمَل | Write the word for: most beautiful | Write the word for: most beautiful | أجمل (model) | أجمل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-1 | أَصْعَب | Write the word for: hardest | Write the word for: hardest | أصعب (model) | أصعب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-1 | أَهَمّ | Write the word for: most important | Write the word for: most important | أهم (model) | أهم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-2 | أَعْلى | Write the word for: highest | Write the word for: highest | أعلى (model) | أعلى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-2 | أَذْكى | Write the word for: smartest | Write the word for: smartest | أذكى (model) | أذكى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-2 | إِخْوَتِي | Write the word for: my brothers and sisters | Write the word for: my brothers and sisters | إخوتي (model) | إخوتي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-2 | العالَم | Write the word for: the world | Write the word for: the world | العالم (model) | العالم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-2 | المَدْرَسَة | Write the word for: school | Write the word for: school | المدرسة (model) | المدرسة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-3 | الأَخِيرَة | Write the word for: last, final (with a feminine word) | Write the word for: last, final (with a feminine word) | الأخيرة (model) | الأخيرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-3 | امْتِحان | Write the word for: exam | Write the word for: exam | امتحان (model) | امتحان (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-3 | الثّانَوِيَّة العامَّة | Write the word for: the final high school exam (Egypt) | Write the word for: the final high school exam (Egypt) | الثانوية العامة (model) | الثانوية العامة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-3 | دَرَجات | Write the word for: grades, marks | Write the word for: grades, marks | درجات (model) | درجات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-3 | مُهِمّ | Write the word for: important | Write the word for: important | مهم (model) | مهم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-4 | غَدًا | Write the word for: tomorrow | Write the word for: tomorrow | غدا (model) | غدا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-4 | أُذاكِر | Write the word for: I study (for exams) | Write the word for: I study (for exams) | أذاكر (model) | أذاكر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-4 | جَدَّتِي | Write the word for: my grandmother | Write the word for: my grandmother | جدتي (model) | جدتي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c7 | words-4 | رَحِمَها اللّٰه | Write the word for: may God have mercy on her | Write the word for: may God have mercy on her | رحمها الله (model) | رحمها الله (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-1 | دَرَسْتُ | Write the word for: I studied | Write the word for: I studied | درست (model) | درست (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-1 | دَرَسَ | Write the word for: he studied | Write the word for: he studied | درس (model) | درس (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-1 | عَمِلْتُ | Write the word for: I worked | Write the word for: I worked | عملت (model) | عملت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-1 | سافَرْتُ | Write the word for: I traveled | Write the word for: I traveled | سافرت (model) | سافرت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-1 | تَخَرَّجْتُ | Write the word for: I graduated | Write the word for: I graduated | تخرجت (model) | تخرجت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-1 | قَرَأْتُ | Write the word for: I read (in the past) | Write the word for: I read (in the past) | قرأت (model) | قرأت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-2 | ما | Write the word for: not (before a past verb) | Write the word for: not (before a past verb) | ما (model) | ما (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-2 | التِّجارَة | Write the word for: business | Write the word for: business | التجارة (model) | التجارة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-2 | الأَدَب | Write the word for: literature | Write the word for: literature | الأدب (model) | الأدب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-2 | الدِّراسَة | Write the word for: studying, studies | Write the word for: studying, studies | الدراسة (model) | الدراسة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-2 | الاقْتِصاد | Write the word for: economics | Write the word for: economics | الاقتصاد (model) | الاقتصاد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-2 | الهَنْدَسَة | Write the word for: engineering | Write the word for: engineering | الهندسة (model) | الهندسة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-3 | الطِّبّ | Write the word for: medicine | Write the word for: medicine | الطب (model) | الطب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-3 | كُلِّيَّة | Write the word for: college, faculty | Write the word for: college, faculty | كلية (model) | كلية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-3 | تَخَصُّصِي | Write the word for: my major | Write the word for: my major | تخصصي (model) | تخصصي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-3 | القامُوس | Write the word for: the dictionary | Write the word for: the dictionary | القاموس (model) | القاموس (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-3 | أَسْتَعْمِل | Write the word for: I use | Write the word for: I use | أستعمل (model) | أستعمل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-4 | وَظِيفَة | Write the word for: job | Write the word for: job | وظيفة (model) | وظيفة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-4 | المُسْتَقْبَل | Write the word for: the future | Write the word for: the future | المستقبل (model) | المستقبل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-4 | فَرَنْسا | Write the word for: France | Write the word for: France | فرنسا (model) | فرنسا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-4 | السَّنَة | Write the word for: the year | Write the word for: the year | السنة (model) | السنة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c8 | words-4 | الماضِيَة | Write the word for: last (with a feminine word) | Write the word for: last (with a feminine word) | الماضية (model) | الماضية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-1 | أَسْتَيْقِظ | Write the word for: I wake up | Write the word for: I wake up | أستيقظ (model) | أستيقظ (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-1 | أَذْهَب | Write the word for: I go | Write the word for: I go | أذهب (model) | أذهب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-1 | أَعُود | Write the word for: I come back | Write the word for: I come back | أعود (model) | أعود (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-1 | أَنام | Write the word for: I sleep | Write the word for: I sleep | أنام (model) | أنام (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-1 | أَتَناوَل | Write the word for: I have (a meal) | Write the word for: I have (a meal) | أتناول (model) | أتناول (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-1 | الفُطُور | Write the word for: breakfast | Write the word for: breakfast | الفطور (model)<br>فطور | الفطور (model)<br>فطور | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak1-c9 | words-2 | العَشاء | Write the word for: dinner | Write the word for: dinner | العشاء (model) | العشاء (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-2 | العَمَل | Write the word for: work | Write the word for: work | العمل (model) | العمل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-2 | السّاعَة | Write the word for: at ... o'clock | Write the word for: at ... o'clock | الساعة (model) | الساعة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-2 | السّادِسَة | Write the word for: six (o'clock) | Write the word for: six (o'clock) | السادسة (model) | السادسة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-2 | السّابِعَة | Write the word for: seven (o'clock) | Write the word for: seven (o'clock) | السابعة (model) | السابعة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-2 | الثّامِنَة | Write the word for: eight (o'clock) | Write the word for: eight (o'clock) | الثامنة (model) | الثامنة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-3 | التّاسِعَة | Write the word for: nine (o'clock) | Write the word for: nine (o'clock) | التاسعة (model) | التاسعة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-3 | النِّصْف | Write the word for: half | Write the word for: half | النصف (model) | النصف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-3 | صَباحًا | Write the word for: in the morning | Write the word for: in the morning | صباحا (model) | صباحا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-3 | مَساءً | Write the word for: in the evening | Write the word for: in the evening | مساء (model) | مساء (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-3 | عادَةً | Write the word for: usually | Write the word for: usually | عادة (model) | عادة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-3 | دائِمًا | Write the word for: always | Write the word for: always | دائما (model) | دائما (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-4 | جائِع | Write the word for: hungry (man) | Write the word for: hungry (man) | جائع (model)<br>جوعان | جائع (model)<br>جوعان | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak1-c9 | words-4 | الدَّرْس | Write the word for: the lesson | Write the word for: the lesson | الدرس (model) | الدرس (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-4 | الأَوَّل | Write the word for: the first | Write the word for: the first | الأول (model) | الأول (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-4 | الثّانِي | Write the word for: the second | Write the word for: the second | الثاني (model) | الثاني (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c9 | words-4 | مَتى | Write the word for: when | Write the word for: when | متى (model) | متى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-1 | غُرْفَة | Write the word for: room | Write the word for: room | غرفة (model) | غرفة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-1 | غُرَف | Write the word for: rooms | Write the word for: rooms | غرف (model) | غرف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-1 | المَطْبَخ | Write the word for: the kitchen | Write the word for: the kitchen | المطبخ (model) | المطبخ (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-1 | الحَدِيقَة | Write the word for: the garden | Write the word for: the garden | الحديقة (model) | الحديقة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-1 | الحَمّام | Write the word for: the bathroom | Write the word for: the bathroom | الحمام (model) | الحمام (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-2 | الشَّقَّة | Write the word for: the apartment | Write the word for: the apartment | الشقة (model) | الشقة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-2 | نَسْكُن | Write the word for: we live | Write the word for: we live | نسكن (model) | نسكن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-2 | أَحْسَن | Write the word for: better | Write the word for: better | أحسن (model) | أحسن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-2 | أَسْهَل | Write the word for: easier | Write the word for: easier | أسهل (model) | أسهل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-2 | أَوْسَع | Write the word for: roomier, wider | Write the word for: roomier, wider | أوسع (model) | أوسع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-3 | أَقْرَب | Write the word for: closer, nearer | Write the word for: closer, nearer | أقرب (model) | أقرب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-3 | أُفَضِّل | Write the word for: I prefer | Write the word for: I prefer | أفضل (model) | أفضل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-3 | أَزُور | Write the word for: (to) visit (I) | Write the word for: (to) visit (I) | أزور (model) | أزور (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-3 | لَوْ | Write the word for: if (for something not real) | Write the word for: if (for something not real) | لو (model) | لو (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-3 | كانَ | Write the word for: was, is (after if) | Write the word for: was, is (after if) | كان (model) | كان (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-4 | جَمِيلًا | Write the word for: nice (after كان) | Write the word for: nice (after كان) | جميلا (model) | جميلا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-4 | نَذْهَب | Write the word for: we go | Write the word for: we go | نذهب (model) | نذهب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-4 | البَحْر | Write the word for: the sea | Write the word for: the sea | البحر (model) | البحر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c10 | words-4 | الفَرَنْسِيَّة | Write the word for: French | Write the word for: French | الفرنسية (model) | الفرنسية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-1 | صَدِيقِي | Write the word for: my friend (a man) | Write the word for: my friend (a man) | صديقي (model) | صديقي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-1 | صَدِيقَتِي | Write the word for: my friend (a woman) | Write the word for: my friend (a woman) | صديقتي (model) | صديقتي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-1 | أَصْدِقاء | Write the word for: friends | Write the word for: friends | أصدقاء (model) | أصدقاء (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-1 | الصَّداقَة | Write the word for: friendship | Write the word for: friendship | الصداقة (model) | الصداقة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-1 | زَمِيل | Write the word for: classmate, colleague | Write the word for: classmate, colleague | زميل (model) | زميل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-1 | النّاس | Write the word for: people | Write the word for: people | الناس (model) | الناس (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-2 | الَّذِي | Write the word for: who, that (masculine) | Write the word for: who, that (masculine) | الذي (model) | الذي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-2 | الَّتِي | Write the word for: who, that (feminine) | Write the word for: who, that (feminine) | التي (model) | التي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-2 | قالَ | Write the word for: he said | Write the word for: he said | قال (model) | قال (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-2 | قالَتْ | Write the word for: she said | Write the word for: she said | قالت (model) | قالت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-2 | يَقُول | Write the word for: he says | Write the word for: he says | يقول (model) | يقول (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-2 | يَتَكَلَّم | Write the word for: he talks, he speaks | Write the word for: he talks, he speaks | يتكلم (model) | يتكلم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-3 | كَثِيرًا | Write the word for: a lot | Write the word for: a lot | كثيرا (model) | كثيرا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-3 | أَشْعُر | Write the word for: I feel | Write the word for: I feel | أشعر (model) | أشعر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-3 | بِالسَّعادَة | Write the word for: happy (I feel happy) | Write the word for: happy (I feel happy) | بالسعادة (model) | بالسعادة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-3 | الخَجَل | Write the word for: shyness | Write the word for: shyness | الخجل (model) | الخجل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-3 | خَجُول | Write the word for: shy | Write the word for: shy | خجول (model) | خجول (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-3 | أَحْيانًا | Write the word for: sometimes | Write the word for: sometimes | أحيانا (model) | أحيانا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-4 | يَسْكُن | Write the word for: he lives | Write the word for: he lives | يسكن (model) | يسكن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-4 | تَسْكُن | Write the word for: she lives | Write the word for: she lives | تسكن (model) | تسكن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-4 | أَعْرِف | Write the word for: I know | Write the word for: I know | أعرف (model) | أعرف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-4 | الطّالِبَة | Write the word for: the student (woman) | Write the word for: the student (woman) | الطالبة (model) | الطالبة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c11 | words-4 | مَعِي | Write the word for: with me | Write the word for: with me | معي (model) | معي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-1 | القَرار | Write the word for: the decision | Write the word for: the decision | القرار (model) | القرار (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-1 | صَعْب | Write the word for: hard, difficult | Write the word for: hard, difficult | صعب (model) | صعب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-1 | فُرْصَة | Write the word for: chance, opportunity | Write the word for: chance, opportunity | فرصة (model) | فرصة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-1 | رَأْي | Write the word for: opinion | Write the word for: opinion | رأي (model) | رأي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-1 | أُفَكِّر | Write the word for: I think (about) | Write the word for: I think (about) | أفكر (model) | أفكر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-2 | خائِفَة | Write the word for: afraid, worried (woman) | Write the word for: afraid, worried (woman) | خائفة (model) | خائفة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-2 | مِنْحَة | Write the word for: scholarship | Write the word for: scholarship | منحة (model) | منحة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-2 | مَبْرُوك | Write the word for: congratulations | Write the word for: congratulations | مبروك (model) | مبروك (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-2 | عَمَلِي | Write the word for: my job, my work | Write the word for: my job, my work | عملي (model) | عملي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-2 | سَأُسافِر | Write the word for: I will travel | Write the word for: I will travel | سأسافر (model) | سأسافر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-3 | سَأَدْرُس | Write the word for: I will study | Write the word for: I will study | سأدرس (model) | سأدرس (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-3 | سَأَتْرُك | Write the word for: I will leave | Write the word for: I will leave | سأترك (model) | سأترك (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-3 | سَتَبْقى | Write the word for: she will stay | Write the word for: she will stay | ستبقى (model) | ستبقى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-3 | سَوْفَ | Write the word for: will | Write the word for: will | سوف (model) | سوف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-3 | لَنْ | Write the word for: will not | Write the word for: will not | لن (model) | لن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-4 | أُسافِر | Write the word for: (I) travel | Write the word for: (I) travel | أسافر (model) | أسافر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-4 | أَتْرُك | Write the word for: (to) leave (I) | Write the word for: (to) leave (I) | أترك (model) | أترك (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-4 | سَنَتَيْن | Write the word for: two years, for two years | Write the word for: two years, for two years | سنتين (model) | سنتين (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c12 | words-4 | السَّنَةَ القادِمَة | Write the word for: next year | Write the word for: next year | السنة القادمة (model) | السنة القادمة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-1 | لَمْ | Write the word for: did not | Write the word for: did not | لم (model) | لم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-1 | أَجِد | Write the word for: I find | Write the word for: I find | أجد (model) | أجد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-1 | أَرْجِع | Write the word for: (I) go back | Write the word for: (I) go back | أرجع (model) | أرجع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-1 | أَدْرُس | Write the word for: (I) study | Write the word for: (I) study | أدرس (model) | أدرس (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-1 | وَجَدْتُ | Write the word for: I found | Write the word for: I found | وجدت (model) | وجدت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-2 | بَقِيتُ | Write the word for: I stayed | Write the word for: I stayed | بقيت (model) | بقيت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-2 | تَعَلَّمْتُ | Write the word for: I learned | Write the word for: I learned | تعلمت (model) | تعلمت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-2 | قَرَّرْتُ | Write the word for: I decided | Write the word for: I decided | قررت (model) | قررت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-2 | أَبْقى | Write the word for: (to) stay (I) | Write the word for: (to) stay (I) | أبقى (model) | أبقى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-2 | أَنَّ | Write the word for: that | Write the word for: that | أن (model) | أن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-3 | إِنَّ | Write the word for: that (after قال) | Write the word for: that (after قال) | إن (model) | إن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-3 | أَظُنّ | Write the word for: I think | Write the word for: I think | أظن (model) | أظن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-3 | أَعْتَقِد | Write the word for: I believe | Write the word for: I believe | أعتقد (model) | أعتقد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-3 | أَشْتاق | Write the word for: I miss (with إلى) | Write the word for: I miss (with إلى) | أشتاق (model) | أشتاق (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-3 | بَلَدِي | Write the word for: my country | Write the word for: my country | بلدي (model) | بلدي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-4 | الغُرْبَة | Write the word for: living far from home | Write the word for: living far from home | الغربة (model) | الغربة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-4 | أَصْدِقائِي | Write the word for: my friends | Write the word for: my friends | أصدقائي (model) | أصدقائي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-4 | الحَياة | Write the word for: life | Write the word for: life | الحياة (model) | الحياة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-4 | سَهْلَة | Write the word for: easy (feminine) | Write the word for: easy (feminine) | سهلة (model) | سهلة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak1-c13 | words-4 | هُنا | Write the word for: here | Write the word for: here | هنا (model) | هنا (model) | Plays the word it asks for (check 1). | no change: correct |

## Table: New words heard checks, my modules (107)

| Lesson | Part | Audio (Arabic) | Prompt before | Prompt after | Answers before | Answers after | Finding | Disposition |
|---|---|---|---|---|---|---|---|---|
| ab-u2 | words-1 | بَابَا | Which word did you hear? | Which word did you hear? | بَابَا (model) | بَابَا (model) | The right option is the word played (check 5). | no change: correct |
| ab-u2 | words-1 | بُيُوت | Which word did you hear? | Which word did you hear? | بُيُوت (model) | بُيُوت (model) | The right option is the word played (check 5). | no change: correct |
| ab-u3 | words-1 | تَاج | Which word did you hear? | Which word did you hear? | تَاج (model) | تَاج (model) | The right option is the word played (check 5). | no change: correct |
| ab-u3 | words-2 | حَبِيب | Which word did you hear? | Which word did you hear? | حَبِيب (model) | حَبِيب (model) | The right option is the word played (check 5). | no change: correct |
| ab-u4 | words-1 | أَب | Which word did you hear? | Which word did you hear? | أَب (model) | أَب (model) | The right option is the word played (check 5). | no change: correct |
| ab-u4 | words-2 | بَرِيد | Which word did you hear? | Which word did you hear? | بَرِيد (model) | بَرِيد (model) | The right option is the word played (check 5). | no change: correct |
| ab-u5 | words-1 | صَبَاح | Which word did you hear? | Which word did you hear? | صَبَاح (model) | صَبَاح (model) | The right option is the word played (check 5). | no change: correct |
| ab-u5 | words-2 | سَبْت | Which word did you hear? | Which word did you hear? | سَبْت (model) | سَبْت (model) | The right option is the word played (check 5). | no change: correct |
| ab-u6 | words-1 | سَعِيد | Which word did you hear? | Which word did you hear? | سَعِيد (model) | سَعِيد (model) | The right option is the word played (check 5). | no change: correct |
| ab-u6 | words-2 | بَطَّة | Which word did you hear? | Which word did you hear? | بَطَّة (model) | بَطَّة (model) | The right option is the word played (check 5). | no change: correct |
| ab-u7 | words-1 | كِتَاب | Which word did you hear? | Which word did you hear? | كِتَاب (model) | كِتَاب (model) | The right option is the word played (check 5). | no change: correct |
| ab-u7 | words-1 | طالِبَة | Which word did you hear? | Which word did you hear? | طالِبَة (model) | طالِبَة (model) | The right option is the word played (check 5). | no change: correct |
| ab-u7 | words-2 | فُطُور | Which word did you hear? | Which word did you hear? | فُطُور (model) | فُطُور (model) | The right option is the word played (check 5). | no change: correct |
| ab-u7 | words-2 | كَبِير | Which word did you hear? | Which word did you hear? | كَبِير (model) | كَبِير (model) | The right option is the word played (check 5). | no change: correct |
| ab-u8 | words-1 | مُمْتاز | Which word did you hear? | Which word did you hear? | مُمْتاز (model) | مُمْتاز (model) | The right option is the word played (check 5). | no change: correct |
| ab-u8 | words-1 | مَشْغُول | Which word did you hear? | Which word did you hear? | مَشْغُول (model) | مَشْغُول (model) | The right option is the word played (check 5). | no change: correct |
| ab-u8 | words-2 | جِدًّا | Which word did you hear? | Which word did you hear? | جِدًّا (model) | جِدًّا (model) | The right option is the word played (check 5). | no change: correct |
| ab-u9 | words-1 | القَمَر | Which word did you hear? | Which word did you hear? | القَمَر (model) | القَمَر (model) | The right option is the word played (check 5). | no change: correct |
| ab-u9 | words-2 | الوَلَد | Which word did you hear? | Which word did you hear? | الوَلَد (model) | الوَلَد (model) | The right option is the word played (check 5). | no change: correct |
| ab-u9 | words-3 | أَخِي | Which word did you hear? | Which word did you hear? | أَخِي (model) | أَخِي (model) | The right option is the word played (check 5). | no change: correct |
| ab-u10 | words-1 | عَلى | Which word did you hear? | Which word did you hear? | عَلى (model) | عَلى (model) | The right option is the word played (check 5). | no change: correct |
| ab-u10 | words-2 | لٰكِنْ | Which word did you hear? | Which word did you hear? | لٰكِنْ (model) | لٰكِنْ (model) | The right option is the word played (check 5). | no change: correct |
| m1-l1 | words-1 | وَعَلَيْكُمُ السَّلام | Which word did you hear? | Which word did you hear? | وَعَلَيْكُمُ السَّلام (model) | وَعَلَيْكُمُ السَّلام (model) | The right option is the word played (check 5). | no change: correct |
| m1-l1 | words-2 | شُكْرًا | Which word did you hear? | Which word did you hear? | شُكْرًا (model) | شُكْرًا (model) | The right option is the word played (check 5). | no change: correct |
| m1-l2 | words-1 | ما اسْمُكِ | Which word did you hear? | Which word did you hear? | ما اسْمُكِ (model) | ما اسْمُكِ (model) | The right option is the word played (check 5). | no change: correct |
| m1-l2 | words-1 | ما اسْمُك | Which word did you hear? | Which word did you hear? | ما اسْمُك (model) | ما اسْمُك (model) | The right option is the word played (check 5). | no change: correct |
| m1-l2 | words-2 | نَعَم | Which word did you hear? | Which word did you hear? | نَعَم (model) | نَعَم (model) | The right option is the word played (check 5). | no change: correct |
| m1-l3 | words-1 | العَرَبِيَّة | Which word did you hear? | Which word did you hear? | العَرَبِيَّة (model) | العَرَبِيَّة (model) | The right option is the word played (check 5). | no change: correct |
| m1-l3 | words-1 | أَتَكَلَّم | Which word did you hear? | Which word did you hear? | أَتَكَلَّم (model) | أَتَكَلَّم (model) | The right option is the word played (check 5). | no change: correct |
| m1-l3 | words-2 | قَليلًا | Which word did you hear? | Which word did you hear? | قَليلًا (model) | قَليلًا (model) | The right option is the word played (check 5). | no change: correct |
| m1-l4 | words-1 | أَيْن | Which word did you hear? | Which word did you hear? | أَيْن (model) | أَيْن (model) | The right option is the word played (check 5). | no change: correct |
| m1-l4 | words-2 | القاهِرَة | Which word did you hear? | Which word did you hear? | القاهِرَة (model) | القاهِرَة (model) | The right option is the word played (check 5). | no change: correct |
| m1-l5 | words-1 | هٰذَا | Which word did you hear? | Which word did you hear? | هٰذَا (model) | هٰذَا (model) | The right option is the word played (check 5). | no change: correct |
| m1-l5 | words-1 | قَلَم | Which word did you hear? | Which word did you hear? | قَلَم (model) | قَلَم (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c1 | words-1 | في | Which word did you hear? | Which word did you hear? | في (model) | في (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c1 | words-2 | أَمْرِيكِيَّة | Which word did you hear? | Which word did you hear? | أَمْرِيكِيَّة (model) | أَمْرِيكِيَّة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c1 | words-3 | الجامِعَة | Which word did you hear? | Which word did you hear? | الجامِعَة (model) | الجامِعَة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c1 | words-4 | اِسْمُها | Which word did you hear? | Which word did you hear? | اِسْمُها (model) | اِسْمُها (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c2 | words-1 | وَحْدِي | Which word did you hear? | Which word did you hear? | وَحْدِي (model) | وَحْدِي (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c2 | words-1 | أُخْتِي | Which word did you hear? | Which word did you hear? | أُخْتِي (model) | أُخْتِي (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c2 | words-2 | يَسْكُنُون | Which word did you hear? | Which word did you hear? | يَسْكُنُون (model) | يَسْكُنُون (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c2 | words-2 | هُم | Which word did you hear? | Which word did you hear? | هُم (model) | هُم (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c2 | words-3 | أَنْتُم | Which word did you hear? | Which word did you hear? | أَنْتُم (model) | أَنْتُم (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c2 | words-4 | عِنْدِي | Which word did you hear? | Which word did you hear? | عِنْدِي (model) | عِنْدِي (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c3 | words-1 | عائِلَة | Which word did you hear? | Which word did you hear? | عائِلَة (model) | عائِلَة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c3 | words-2 | بِنْت | Which word did you hear? | Which word did you hear? | بِنْت (model) | بِنْت (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c3 | words-3 | بَنات | Which word did you hear? | Which word did you hear? | بَنات (model) | بَنات (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c3 | words-4 | مُتَزَوِّج | Which word did you hear? | Which word did you hear? | مُتَزَوِّج (model) | مُتَزَوِّج (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c4 | words-1 | آكُل | Which word did you hear? | Which word did you hear? | آكُل (model) | آكُل (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c4 | words-1 | تَأْكُلِين | Which word did you hear? | Which word did you hear? | تَأْكُلِين (model) | تَأْكُلِين (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c4 | words-2 | أَطْبُخ | Which word did you hear? | Which word did you hear? | أَطْبُخ (model) | أَطْبُخ (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c4 | words-2 | الخُبْز | Which word did you hear? | Which word did you hear? | الخُبْز (model) | الخُبْز (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c4 | words-3 | الدَّجاج | Which word did you hear? | Which word did you hear? | الدَّجاج (model) | الدَّجاج (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c4 | words-3 | الشّاي | Which word did you hear? | Which word did you hear? | الشّاي (model) | الشّاي (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c4 | words-4 | كُلّ | Which word did you hear? | Which word did you hear? | كُلّ (model) | كُلّ (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c4 | words-4 | أَعْرِفُه | Which word did you hear? | Which word did you hear? | أَعْرِفُه (model) | أَعْرِفُه (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c5 | words-1 | اليَوْم | Which word did you hear? | Which word did you hear? | اليَوْم (model) | اليَوْم (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c5 | words-1 | الشِّتاء | Which word did you hear? | Which word did you hear? | الشِّتاء (model) | الشِّتاء (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c5 | words-2 | صَيْفًا | Which word did you hear? | Which word did you hear? | صَيْفًا (model) | صَيْفًا (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c5 | words-2 | فَصْل | Which word did you hear? | Which word did you hear? | فَصْل (model) | فَصْل (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c5 | words-3 | ثَلاثُون | Which word did you hear? | Which word did you hear? | ثَلاثُون (model) | ثَلاثُون (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c5 | words-3 | الثَّلْج | Which word did you hear? | Which word did you hear? | الثَّلْج (model) | الثَّلْج (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c5 | words-4 | خَمْسَ عَشْرَة | Which word did you hear? | Which word did you hear? | خَمْسَ عَشْرَة (model) | خَمْسَ عَشْرَة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c5 | words-4 | هٰذِهِ | Which word did you hear? | Which word did you hear? | هٰذِهِ (model) | هٰذِهِ (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c6 | words-1 | السِّباحَة | Which word did you hear? | Which word did you hear? | السِّباحَة (model) | السِّباحَة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c6 | words-1 | الرِّياضَة | Which word did you hear? | Which word did you hear? | الرِّياضَة (model) | الرِّياضَة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c6 | words-2 | المُوسِيقى | Which word did you hear? | Which word did you hear? | المُوسِيقى (model) | المُوسِيقى (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c6 | words-2 | أَقْرَأ | Which word did you hear? | Which word did you hear? | أَقْرَأ (model) | أَقْرَأ (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c6 | words-3 | أَنْ | Which word did you hear? | Which word did you hear? | أَنْ (model) | أَنْ (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c6 | words-3 | أُشاهِد | Which word did you hear? | Which word did you hear? | أُشاهِد (model) | أُشاهِد (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c6 | words-4 | أُخْتان | Which word did you hear? | Which word did you hear? | أُخْتان (model) | أُخْتان (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c7 | words-1 | أَهَمّ | Which word did you hear? | Which word did you hear? | أَهَمّ (model) | أَهَمّ (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c7 | words-2 | المَدْرَسَة | Which word did you hear? | Which word did you hear? | المَدْرَسَة (model) | المَدْرَسَة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c7 | words-3 | مُهِمّ | Which word did you hear? | Which word did you hear? | مُهِمّ (model) | مُهِمّ (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c7 | words-4 | جَدَّتِي | Which word did you hear? | Which word did you hear? | جَدَّتِي (model) | جَدَّتِي (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c8 | words-1 | عَمِلْتُ | Which word did you hear? | Which word did you hear? | عَمِلْتُ (model) | عَمِلْتُ (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c8 | words-1 | دَرَسَ | Which word did you hear? | Which word did you hear? | دَرَسَ (model) | دَرَسَ (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c8 | words-2 | الاقْتِصاد | Which word did you hear? | Which word did you hear? | الاقْتِصاد (model) | الاقْتِصاد (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c8 | words-2 | الهَنْدَسَة | Which word did you hear? | Which word did you hear? | الهَنْدَسَة (model) | الهَنْدَسَة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c8 | words-3 | كُلِّيَّة | Which word did you hear? | Which word did you hear? | كُلِّيَّة (model) | كُلِّيَّة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c8 | words-4 | الماضِيَة | Which word did you hear? | Which word did you hear? | الماضِيَة (model) | الماضِيَة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c9 | words-1 | أَتَناوَل | Which word did you hear? | Which word did you hear? | أَتَناوَل (model) | أَتَناوَل (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c9 | words-1 | أَنام | Which word did you hear? | Which word did you hear? | أَنام (model) | أَنام (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c9 | words-2 | السّادِسَة | Which word did you hear? | Which word did you hear? | السّادِسَة (model) | السّادِسَة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c9 | words-2 | الثّامِنَة | Which word did you hear? | Which word did you hear? | الثّامِنَة (model) | الثّامِنَة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c9 | words-3 | مَساءً | Which word did you hear? | Which word did you hear? | مَساءً (model) | مَساءً (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c9 | words-3 | دائِمًا | Which word did you hear? | Which word did you hear? | دائِمًا (model) | دائِمًا (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c9 | words-4 | الثّانِي | Which word did you hear? | Which word did you hear? | الثّانِي (model) | الثّانِي (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c10 | words-1 | المَطْبَخ | Which word did you hear? | Which word did you hear? | المَطْبَخ (model) | المَطْبَخ (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c10 | words-2 | نَسْكُن | Which word did you hear? | Which word did you hear? | نَسْكُن (model) | نَسْكُن (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c10 | words-3 | لَوْ | Which word did you hear? | Which word did you hear? | لَوْ (model) | لَوْ (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c10 | words-4 | الفَرَنْسِيَّة | Which word did you hear? | Which word did you hear? | الفَرَنْسِيَّة (model) | الفَرَنْسِيَّة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c11 | words-1 | صَدِيقَتِي | Which word did you hear? | Which word did you hear? | صَدِيقَتِي (model) | صَدِيقَتِي (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c11 | words-1 | أَصْدِقاء | Which word did you hear? | Which word did you hear? | أَصْدِقاء (model) | أَصْدِقاء (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c11 | words-2 | يَتَكَلَّم | Which word did you hear? | Which word did you hear? | يَتَكَلَّم (model) | يَتَكَلَّم (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c11 | words-2 | يَقُول | Which word did you hear? | Which word did you hear? | يَقُول (model) | يَقُول (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c11 | words-3 | أَشْعُر | Which word did you hear? | Which word did you hear? | أَشْعُر (model) | أَشْعُر (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c11 | words-3 | خَجُول | Which word did you hear? | Which word did you hear? | خَجُول (model) | خَجُول (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c11 | words-4 | الطّالِبَة | Which word did you hear? | Which word did you hear? | الطّالِبَة (model) | الطّالِبَة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c12 | words-1 | رَأْي | Which word did you hear? | Which word did you hear? | رَأْي (model) | رَأْي (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c12 | words-2 | خائِفَة | Which word did you hear? | Which word did you hear? | خائِفَة (model) | خائِفَة (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c12 | words-3 | سَأَدْرُس | Which word did you hear? | Which word did you hear? | سَأَدْرُس (model) | سَأَدْرُس (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c12 | words-4 | أَتْرُك | Which word did you hear? | Which word did you hear? | أَتْرُك (model) | أَتْرُك (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c13 | words-1 | أَدْرُس | Which word did you hear? | Which word did you hear? | أَدْرُس (model) | أَدْرُس (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c13 | words-2 | أَنَّ | Which word did you hear? | Which word did you hear? | أَنَّ (model) | أَنَّ (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c13 | words-3 | أَشْتاق | Which word did you hear? | Which word did you hear? | أَشْتاق (model) | أَشْتاق (model) | The right option is the word played (check 5). | no change: correct |
| ak1-c13 | words-4 | الحَياة | Which word did you hear? | Which word did you hear? | الحَياة (model) | الحَياة (model) | The right option is the word played (check 5). | no change: correct |

## Table: words.ts items in TO-29B's lessons: recall that plays its word (505)

| Lesson | Part | Audio (Arabic) | Prompt before | Prompt after | Answers before | Answers after | Finding | Disposition |
|---|---|---|---|---|---|---|---|---|
| ak2-l1 | words-1 | اِنْتَقَلْتُ | Write the word for: I moved | Write the word for: I moved | انتقلت (model) | انتقلت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-1 | بُوسْطُن | Write the word for: Boston | Write the word for: Boston | بوسطن (model) | بوسطن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-1 | أَسْتَأْجِر | Write the word for: (to) rent (I) | Write the word for: (to) rent (I) | أستأجر (model) | أستأجر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-1 | شَقَّة | Write the word for: apartment | Write the word for: apartment | شقة (model) | شقة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-1 | قَرِيبَة | Write the word for: near, close (feminine) | Write the word for: near, close (feminine) | قريبة (model) | قريبة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-1 | أَتَمَنّى | Write the word for: I hope, I wish | Write the word for: I hope, I wish | أتمنى (model) | أتمنى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-2 | أَجِد | Write the word for: I find | Write the word for: I find | أجد (model) | أجد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-2 | مُرِيحَة | Write the word for: comfortable (feminine) | Write the word for: comfortable (feminine) | مريحة (model) | مريحة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-2 | إِيجار | Write the word for: rent | Write the word for: rent | إيجار (model) | إيجار (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-2 | غالِيَة | Write the word for: expensive (feminine) | Write the word for: expensive (feminine) | غالية (model) | غالية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-2 | شاهَدْتُ | Write the word for: I saw, I viewed | Write the word for: I saw, I viewed | شاهدت (model) | شاهدت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-2 | الحَيّ | Write the word for: the neighborhood | Write the word for: the neighborhood | الحي (model) | الحي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-3 | هادِئ | Write the word for: quiet, calm | Write the word for: quiet, calm | هادئ (model) | هادئ (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-3 | غُرْفَةُ نَوْم | Write the word for: bedroom | Write the word for: bedroom | غرفة نوم (model) | غرفة نوم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-3 | واسِعَة | Write the word for: spacious (feminine) | Write the word for: spacious (feminine) | واسعة (model) | واسعة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-3 | مَطْبَخ | Write the word for: kitchen | Write the word for: kitchen | مطبخ (model) | مطبخ (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-3 | صاحِبُ البَيْت | Write the word for: the landlord | Write the word for: the landlord | صاحب البيت (model) | صاحب البيت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-4 | رَجُل | Write the word for: man | Write the word for: man | رجل (model) | رجل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-4 | مُناسِب | Write the word for: reasonable, suitable | Write the word for: reasonable, suitable | مناسب (model) | مناسب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-4 | مَكْتَبَة | Write the word for: library | Write the word for: library | مكتبة (model) | مكتبة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-4 | مَخْبَز | Write the word for: bakery | Write the word for: bakery | مخبز (model) | مخبز (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-4 | زَوْجِي | Write the word for: my husband | Write the word for: my husband | زوجي (model) | زوجي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-5 | اِسْتَقْرَرْنا | Write the word for: we settled | Write the word for: we settled | استقررنا (model) | استقررنا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-5 | الزَّواج | Write the word for: marriage | Write the word for: marriage | الزواج (model) | الزواج (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-5 | بَعْدَ | Write the word for: after | Write the word for: after | بعد (model) | بعد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-5 | الأَثاث | Write the word for: the furniture | Write the word for: the furniture | الأثاث (model) | الأثاث (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l1 | words-5 | سَيّارَة | Write the word for: car | Write the word for: car | سيارة (model) | سيارة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-1 | زَمِيلِي | Write the word for: my classmate, my colleague | Write the word for: my classmate, my colleague | زميلي (model) | زميلي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-1 | سَأَلَنِي | Write the word for: he asked me | Write the word for: he asked me | سألني (model) | سألني (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-1 | أَصْل | Write the word for: origin | Write the word for: origin | أصل (model) | أصل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-1 | مِثْل | Write the word for: like, similar to | Write the word for: like, similar to | مثل (model) | مثل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-1 | وُلِدْتُ | Write the word for: I was born | Write the word for: I was born | ولدت (model) | ولدت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-1 | لُبْنان | Write the word for: Lebanon | Write the word for: Lebanon | لبنان (model) | لبنان (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-2 | بَيْرُوت | Write the word for: Beirut | Write the word for: Beirut | بيروت (model) | بيروت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-2 | عِنْدَما | Write the word for: when (not a question) | Write the word for: when (not a question) | عندما (model) | عندما (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-2 | عُمْرِي | Write the word for: my age | Write the word for: my age | عمري (model) | عمري (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-2 | الهُوِيَّة | Write the word for: identity | Write the word for: identity | الهوية (model) | الهوية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-2 | أَمْ | Write the word for: or (in a question) | Write the word for: or (in a question) | أم (model) | أم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-2 | مَعًا | Write the word for: together | Write the word for: together | معا (model) | معا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-3 | ما زِلْتُ | Write the word for: I still (do) | Write the word for: I still (do) | ما زلت (model) | ما زلت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-3 | يَسْمَح | Write the word for: he allows | Write the word for: he allows | يسمح (model) | يسمح (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-3 | أَخْرُج | Write the word for: (to) go out (I) | Write the word for: (to) go out (I) | أخرج (model) | أخرج (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-3 | لَيْلًا | Write the word for: at night | Write the word for: at night | ليلا (model) | ليلا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-3 | أَصْدِقائِي | Write the word for: my friends | Write the word for: my friends | أصدقائي (model) | أصدقائي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-3 | طَبِيعِيّ | Write the word for: normal, natural | Write the word for: normal, natural | طبيعي (model) | طبيعي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-4 | كَثِيرَة | Write the word for: many (feminine) | Write the word for: many (feminine) | كثيرة (model) | كثيرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-4 | يُفَكِّر | Write the word for: he thinks | Write the word for: he thinks | يفكر (model) | يفكر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-4 | كَما | Write the word for: as, the way | Write the word for: as, the way | كما (model) | كما (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-4 | الَّذِينَ | Write the word for: who, that (plural) | Write the word for: who, that (plural) | الذين (model) | الذين (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-4 | النّادِي | Write the word for: the club | Write the word for: the club | النادي (model) | النادي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l2 | words-4 | لَيْسَ | Write the word for: is not | Write the word for: is not | ليس (model) | ليس (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-1 | وَصَلْتُ | Write the word for: I arrived | Write the word for: I arrived | وصلت (model) | وصلت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-1 | مُتَأَخِّرًا | Write the word for: late | Write the word for: late | متأخرا (model) | متأخرا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-1 | السُّوق | Write the word for: the market | Write the word for: the market | السوق (model) | السوق (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-1 | مُزْدَحِمَة | Write the word for: crowded (feminine) | Write the word for: crowded (feminine) | مزدحمة (model) | مزدحمة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-1 | الطَّرِيق | Write the word for: the road | Write the word for: the road | الطريق (model) | الطريق (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-1 | طَوِيلًا | Write the word for: long (after كان) | Write the word for: long (after كان) | طويلا (model) | طويلا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-2 | أَشْتَرِي | Write the word for: (to) buy (I) | Write the word for: (to) buy (I) | أشتري (model) | أشتري (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-2 | هَدِيَّة | Write the word for: gift | Write the word for: gift | هدية (model) | هدية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-2 | عِيدُ مِيلاد | Write the word for: birthday | Write the word for: birthday | عيد ميلاد (model) | عيد ميلاد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-2 | لَوْن | Write the word for: color | Write the word for: color | لون (model) | لون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-2 | الأَزْرَق | Write the word for: blue (the color) | Write the word for: blue (the color) | الأزرق (model) | الأزرق (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-2 | الأَحْمَر | Write the word for: red (the color) | Write the word for: red (the color) | الأحمر (model) | الأحمر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-3 | أُفَضِّل | Write the word for: I prefer | Write the word for: I prefer | أفضل (model) | أفضل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-3 | الشّال | Write the word for: the shawl | Write the word for: the shawl | الشال (model) | الشال (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-3 | البائِع | Write the word for: the seller | Write the word for: the seller | البائع (model) | البائع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-3 | سِعْر | Write the word for: price | Write the word for: price | سعر (model) | سعر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-3 | مِنَ الصَّعْب | Write the word for: it is hard (to) | Write the word for: it is hard (to) | من الصعب (model) | من الصعب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-3 | أَدْفَع | Write the word for: (to) pay (I) | Write the word for: (to) pay (I) | أدفع (model) | أدفع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-4 | تَعَلَّمْتُ | Write the word for: I learned | Write the word for: I learned | تعلمت (model) | تعلمت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-4 | المُساوَمَة | Write the word for: bargaining | Write the word for: bargaining | المساومة (model) | المساومة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-4 | قَدِيمَة | Write the word for: old (feminine, for things) | Write the word for: old (feminine, for things) | قديمة (model) | قديمة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-4 | أَصْبَحْتُ | Write the word for: I became | Write the word for: I became | أصبحت (model) | أصبحت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-4 | خَبِيرَة | Write the word for: expert (woman) | Write the word for: expert (woman) | خبيرة (model) | خبيرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-5 | أَحْضَرَ | Write the word for: he brought | Write the word for: he brought | أحضر (model) | أحضر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-5 | سَجّادَة | Write the word for: rug | Write the word for: rug | سجادة (model) | سجادة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-5 | بَيْضاء | Write the word for: white (feminine) | Write the word for: white (feminine) | بيضاء (model) | بيضاء (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-5 | مِنَ المُمْكِن | Write the word for: it is possible (to) | Write the word for: it is possible (to) | من الممكن (model) | من الممكن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l3 | words-5 | الذَّهاب | Write the word for: going | Write the word for: going | الذهاب (model) | الذهاب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-1 | خَبَر | Write the word for: news, a piece of news | Write the word for: news, a piece of news | خبر (model) | خبر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-1 | شَهْر | Write the word for: month | Write the word for: month | شهر (model) | شهر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-1 | يُونْيُو | Write the word for: June | Write the word for: June | يونيو (model) | يونيو (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-1 | مايُو | Write the word for: May | Write the word for: May | مايو (model) | مايو (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-1 | سَيَتَزَوَّج | Write the word for: he will get married | Write the word for: he will get married | سيتزوج (model) | سيتزوج (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-1 | مَبْرُوك | Write the word for: congratulations | Write the word for: congratulations | مبروك (model) | مبروك (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-2 | العُرْس | Write the word for: the wedding | Write the word for: the wedding | العرس (model) | العرس (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-2 | أَدْعُوك | Write the word for: I invite you (to a man) | Write the word for: I invite you (to a man) | أدعوك (model) | أدعوك (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-2 | الدَّعْوَة | Write the word for: the invitation | Write the word for: the invitation | الدعوة (model) | الدعوة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-2 | مُساعَدَة | Write the word for: help | Write the word for: help | مساعدة (model) | مساعدة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-2 | شَهْران | Write the word for: two months | Write the word for: two months | شهران (model) | شهران (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-2 | فَقَط | Write the word for: only | Write the word for: only | فقط (model) | فقط (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-3 | تَحْضِيرات | Write the word for: preparations | Write the word for: preparations | تحضيرات (model) | تحضيرات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-3 | نَضَع | Write the word for: (to) put (we) | Write the word for: (to) put (we) | نضع (model) | نضع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-3 | بِطاقات | Write the word for: cards | Write the word for: cards | بطاقات (model) | بطاقات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-3 | الظُّرُوف | Write the word for: the envelopes | Write the word for: the envelopes | الظروف (model) | الظروف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-3 | نُرْسِل | Write the word for: (to) send (we) | Write the word for: (to) send (we) | نرسل (model) | نرسل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-4 | الحَفْلَة | Write the word for: the party | Write the word for: the party | الحفلة (model) | الحفلة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-4 | قاعَة | Write the word for: hall | Write the word for: hall | قاعة (model) | قاعة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-4 | دَعَوْنا | Write the word for: we invited | Write the word for: we invited | دعونا (model) | دعونا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-4 | الأَقارِب | Write the word for: the relatives | Write the word for: the relatives | الأقارب (model) | الأقارب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-4 | أَلْبَس | Write the word for: I wear | Write the word for: I wear | ألبس (model) | ألبس (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-5 | بَدْلَة | Write the word for: suit | Write the word for: suit | بدلة (model) | بدلة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-5 | العِيد | Write the word for: the holiday, Eid | Write the word for: the holiday, Eid | العيد (model) | العيد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-5 | كُلُّ عامٍ وَأَنْتَ بِخَيْر | Write the word for: happy holidays (to a man) | Write the word for: happy holidays (to a man) | كل عام وأنت بخير (model) | كل عام وأنت بخير (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-5 | عَرُوس | Write the word for: bride | Write the word for: bride | عروس (model) | عروس (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l4 | words-5 | أَبُو | Write the word for: father of (before a noun) | Write the word for: father of (before a noun) | أبو (model) | أبو (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-1 | حائِر | Write the word for: confused, unsure | Write the word for: confused, unsure | حائر (model) | حائر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-1 | أَرْسَلْتُ | Write the word for: I sent | Write the word for: I sent | أرسلت (model) | أرسلت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-1 | رِسالَتَيْن | Write the word for: two messages | Write the word for: two messages | رسالتين (model) | رسالتين (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-1 | الرَّسائِل | Write the word for: the messages | Write the word for: the messages | الرسائل (model) | الرسائل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-1 | يَرُدّ | Write the word for: he replies | Write the word for: he replies | يرد (model) | يرد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-1 | رُبَّما | Write the word for: maybe | Write the word for: maybe | ربما (model) | ربما (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-2 | غاضِب | Write the word for: angry | Write the word for: angry | غاضب (model) | غاضب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-2 | كَتَبْتُ | Write the word for: I wrote | Write the word for: I wrote | كتبت (model) | كتبت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-2 | طَوِيلَة | Write the word for: tall, long (feminine) | Write the word for: tall, long (feminine) | طويلة (model) | طويلة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-2 | شَعْر | Write the word for: hair | Write the word for: hair | شعر (model) | شعر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-2 | أَسْوَد | Write the word for: black | Write the word for: black | أسود (model) | أسود (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-3 | ظَنَنْتُ | Write the word for: I thought | Write the word for: I thought | ظننت (model) | ظننت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-3 | سُوءُ تَفاهُم | Write the word for: a misunderstanding | Write the word for: a misunderstanding | سوء تفاهم (model) | سوء تفاهم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-3 | بَسِيط | Write the word for: simple | Write the word for: simple | بسيط (model) | بسيط (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-3 | رَأْيِي | Write the word for: my opinion | Write the word for: my opinion | رأيي (model) | رأيي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-3 | يَجِب | Write the word for: must, should | Write the word for: must, should | يجب (model) | يجب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-4 | تَتَّصِل | Write the word for: you call (to a man) | Write the word for: you call (to a man) | تتصل (model) | تتصل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-4 | عَلى حَقّ | Write the word for: right (correct) | Write the word for: right (correct) | على حق (model) | على حق (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-4 | الكَلام | Write the word for: talking, speech | Write the word for: talking, speech | الكلام (model) | الكلام (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-4 | تَكَلَّمْتُما | Write the word for: you two talked | Write the word for: you two talked | تكلمتما (model) | تكلمتما (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-4 | ضَحِكْنا | Write the word for: we laughed | Write the word for: we laughed | ضحكنا (model) | ضحكنا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-5 | قادِمان | Write the word for: coming (two people) | Write the word for: coming (two people) | قادمان (model) | قادمان (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-5 | الصَّدِيقان | Write the word for: the two friends | Write the word for: the two friends | الصديقان (model) | الصديقان (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-5 | يَفْهَمان | Write the word for: they (two) understand | Write the word for: they (two) understand | يفهمان (model) | يفهمان (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-5 | مُتَأَكِّد | Write the word for: sure (man) | Write the word for: sure (man) | متأكد (model) | متأكد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l5 | words-5 | تَكْفِي | Write the word for: is enough (feminine) | Write the word for: is enough (feminine) | تكفي (model) | تكفي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-1 | الهِجْرَة | Write the word for: migration | Write the word for: migration | الهجرة (model) | الهجرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-1 | هاجَرَ | Write the word for: he emigrated, he moved away | Write the word for: he emigrated, he moved away | هاجر (model) | هاجر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-1 | يُهاجِر | Write the word for: he emigrates | Write the word for: he emigrates | يهاجر (model) | يهاجر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-1 | أَسْباب | Write the word for: reasons | Write the word for: reasons | أسباب (model) | أسباب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-1 | بِسَبَب | Write the word for: because of | Write the word for: because of | بسبب (model) | بسبب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-2 | الوَطَن | Write the word for: the homeland | Write the word for: the homeland | الوطن (model) | الوطن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-2 | القَرْيَة | Write the word for: the village | Write the word for: the village | القرية (model) | القرية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-2 | تَرَكَ | Write the word for: he left | Write the word for: he left | ترك (model) | ترك (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-2 | البَطالَة | Write the word for: unemployment | Write the word for: unemployment | البطالة (model) | البطالة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-2 | الحَرْب | Write the word for: war | Write the word for: war | الحرب (model) | الحرب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-3 | الفَقْر | Write the word for: poverty | Write the word for: poverty | الفقر (model) | الفقر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-3 | جَوازُ سَفَر | Write the word for: passport | Write the word for: passport | جواز سفر (model) | جواز سفر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-3 | تَأْشِيرَة | Write the word for: visa | Write the word for: visa | تأشيرة (model) | تأشيرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-3 | مِئَة | Write the word for: hundred | Write the word for: hundred | مئة (model) | مئة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-3 | أَلْف | Write the word for: thousand | Write the word for: thousand | ألف (model) | ألف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-4 | مِئات | Write the word for: hundreds | Write the word for: hundreds | مئات (model) | مئات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-4 | آلَاف | Write the word for: thousands | Write the word for: thousands | آلاف (model) | آلاف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-4 | عَام | Write the word for: year | Write the word for: year | عام (model)<br>سنة | عام (model)<br>سنة | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak2-l6 | words-4 | عامًا | Write the word for: years (after 11 to 99) | Write the word for: years (after 11 to 99) | عاما (model) | عاما (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-4 | أَعْطى | Write the word for: he gave | Write the word for: he gave | أعطى (model) | أعطى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-5 | اِخْتارَ | Write the word for: he chose | Write the word for: he chose | اختار (model) | اختار (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-5 | اِخْتَرْتُ | Write the word for: I chose | Write the word for: I chose | اخترت (model) | اخترت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-5 | اِسْتَمَرَّ | Write the word for: he kept on, it went on | Write the word for: he kept on, it went on | استمر (model) | استمر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-5 | اِسْتَمْرَرْتُ | Write the word for: I kept on | Write the word for: I kept on | استمررت (model) | استمررت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l6 | words-5 | أَحْبَبْتُ | Write the word for: I loved | Write the word for: I loved | أحببت (model) | أحببت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-1 | رِحْلَة | Write the word for: trip, journey | Write the word for: trip, journey | رحلة (model) | رحلة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-1 | رِحْلات | Write the word for: trips, journeys | Write the word for: trips, journeys | رحلات (model) | رحلات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-1 | الرَّحّالَة | Write the word for: the great traveler | Write the word for: the great traveler | الرحالة (model) | الرحالة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-1 | زُرْنا | Write the word for: we visited | Write the word for: we visited | زرنا (model) | زرنا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-1 | مُدُن | Write the word for: cities | Write the word for: cities | مدن (model)<br>المدن | مدن (model)<br>المدن | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak2-l7 | words-1 | أَيّام | Write the word for: days | Write the word for: days | أيام (model) | أيام (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-2 | كَمْ | Write the word for: how much, how many | Write the word for: how much, how many | كم (model) | كم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-2 | ثَلاث | Write the word for: three (with a feminine noun) | Write the word for: three (with a feminine noun) | ثلاث (model) | ثلاث (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-2 | أَرْبَع | Write the word for: four (with a feminine noun) | Write the word for: four (with a feminine noun) | أربع (model) | أربع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-2 | عَشَرَة | Write the word for: ten (with a masculine noun) | Write the word for: ten (with a masculine noun) | عشرة (model) | عشرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-2 | عَشْر | Write the word for: ten (with a feminine noun) | Write the word for: ten (with a feminine noun) | عشر (model) | عشر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-2 | سَاعَات | Write the word for: hours | Write the word for: hours | ساعات (model) | ساعات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-3 | لُغات | Write the word for: languages | Write the word for: languages | لغات (model) | لغات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-3 | وُلِدْتُ | Write the word for: I was born | Write the word for: I was born | ولدت (model) | ولدت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-3 | وُلِدَ | Write the word for: he was born | Write the word for: he was born | ولد (model) | ولد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-3 | كُتِبَ | Write the word for: it was written | Write the word for: it was written | كتب (model) | كتب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-3 | تُرْجِمَ | Write the word for: it was translated | Write the word for: it was translated | ترجم (model) | ترجم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-4 | يُقْرَأ | Write the word for: it is read | Write the word for: it is read | يقرأ (model) | يقرأ (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-4 | نُظِّمَتْ | Write the word for: it was organized (feminine) | Write the word for: it was organized (feminine) | نظمت (model) | نظمت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-4 | الطّائِرَة | Write the word for: the plane | Write the word for: the plane | الطائرة (model) | الطائرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-4 | فُنْدُق | Write the word for: hotel | Write the word for: hotel | فندق (model) | فندق (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-4 | حَقِيبَة | Write the word for: suitcase, bag | Write the word for: suitcase, bag | حقيبة (model) | حقيبة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-5 | تَذْكِرَة | Write the word for: ticket | Write the word for: ticket | تذكرة (model) | تذكرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-5 | خَرِيطَة | Write the word for: map | Write the word for: map | خريطة (model) | خريطة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-5 | نُسْخَة | Write the word for: copy (of a book) | Write the word for: copy (of a book) | نسخة (model) | نسخة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-5 | المَغْرِب | Write the word for: Morocco | Write the word for: Morocco | المغرب (model) | المغرب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l7 | words-5 | طَنْجَة | Write the word for: Tangier | Write the word for: Tangier | طنجة (model) | طنجة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-1 | رَمَضان | Write the word for: Ramadan | Write the word for: Ramadan | رمضان (model) | رمضان (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-1 | صائِم | Write the word for: fasting (man) | Write the word for: fasting (man) | صائم (model) | صائم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-1 | الصِّيام | Write the word for: fasting | Write the word for: fasting | الصيام (model) | الصيام (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-1 | يَصُوم | Write the word for: he fasts | Write the word for: he fasts | يصوم (model) | يصوم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-1 | الإِفْطار | Write the word for: iftar, the meal that ends a fast | Write the word for: iftar, the meal that ends a fast | الإفطار (model) | الإفطار (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-1 | ذاهِب | Write the word for: going (man) | Write the word for: going (man) | ذاهب (model) | ذاهب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-2 | الأَعْياد | Write the word for: holidays | Write the word for: holidays | الأعياد (model) | الأعياد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-2 | عِيدُ الفِصْح | Write the word for: Easter | Write the word for: Easter | عيد الفصح (model) | عيد الفصح (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-2 | رَأْسُ السَّنَة | Write the word for: the new year | Write the word for: the new year | رأس السنة (model) | رأس السنة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-2 | اِحْتِفال | Write the word for: celebration | Write the word for: celebration | احتفال (model) | احتفال (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-2 | يَحْتَفِل | Write the word for: he celebrates | Write the word for: he celebrates | يحتفل (model) | يحتفل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-2 | الجِيران | Write the word for: the neighbors | Write the word for: the neighbors | الجيران (model) | الجيران (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-3 | نَتَبادَل | Write the word for: we exchange | Write the word for: we exchange | نتبادل (model) | نتبادل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-3 | نَتَناوَل | Write the word for: we have (a meal) | Write the word for: we have (a meal) | نتناول (model) | نتناول (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-3 | أُساعِد | Write the word for: I help | Write the word for: I help | أساعد (model) | أساعد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-3 | يُشارِك | Write the word for: he takes part | Write the word for: he takes part | يشارك (model) | يشارك (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-3 | مَعْرُوف | Write the word for: known, well known | Write the word for: known, well known | معروف (model) | معروف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-4 | مَصْنُوع | Write the word for: made | Write the word for: made | مصنوع (model) | مصنوع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-4 | مَشْهُور | Write the word for: famous | Write the word for: famous | مشهور (model) | مشهور (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-4 | الحَلَوِيّات | Write the word for: sweets | Write the word for: sweets | الحلويات (model) | الحلويات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-4 | الكَعْك | Write the word for: holiday cookies | Write the word for: holiday cookies | الكعك (model) | الكعك (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l8 | words-4 | أَمازِيغِيّ | Write the word for: Amazigh (man) | Write the word for: Amazigh (man) | أمازيغي (model) | أمازيغي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-1 | الصَّحافَة | Write the word for: journalism | Write the word for: journalism | الصحافة (model) | الصحافة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-1 | الإِعْلام | Write the word for: the media | Write the word for: the media | الإعلام (model) | الإعلام (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-1 | جَرِيدَة | Write the word for: newspaper | Write the word for: newspaper | جريدة (model) | جريدة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-1 | الجَرائِد | Write the word for: newspapers | Write the word for: newspapers | الجرائد (model) | الجرائد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-1 | تَدْرِيب | Write the word for: internship, training | Write the word for: internship, training | تدريب (model) | تدريب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-2 | قِسْم | Write the word for: section, department | Write the word for: section, department | قسم (model) | قسم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-2 | أَخْبار | Write the word for: news | Write the word for: news | أخبار (model) | أخبار (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-2 | مَوْقِع | Write the word for: website | Write the word for: website | موقع (model) | موقع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-2 | القُرّاء | Write the word for: readers | Write the word for: readers | القراء (model) | القراء (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-2 | هاتِف | Write the word for: phone | Write the word for: phone | هاتف (model) | هاتف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-3 | مُراسِل | Write the word for: reporter | Write the word for: reporter | مراسل (model) | مراسل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-3 | رَئِيسُ التَّحْرِير | Write the word for: editor in chief | Write the word for: editor in chief | رئيس التحرير (model) | رئيس التحرير (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-3 | العُنْوان | Write the word for: the headline | Write the word for: the headline | العنوان (model) | العنوان (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-3 | التِّلِفِزْيُون | Write the word for: television | Write the word for: television | التلفزيون (model) | التلفزيون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-3 | تَعْلِيق | Write the word for: comment | Write the word for: comment | تعليق (model) | تعليق (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-4 | سِياسِيّ | Write the word for: political | Write the word for: political | سياسي (model) | سياسي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-4 | وَصَلَ | Write the word for: he arrived, it came in | Write the word for: he arrived, it came in | وصل (model) | وصل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-4 | يَصِل | Write the word for: he arrives, it reaches | Write the word for: he arrives, it reaches | يصل (model) | يصل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-4 | أَصْبَحَ | Write the word for: he became | Write the word for: he became | أصبح (model)<br>صار | أصبح (model)<br>صار | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak2-l9 | words-4 | ما زالَ | Write the word for: is still | Write the word for: is still | ما زال (model) | ما زال (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-5 | صارَ | Write the word for: he became | Write the word for: he became | صار (model)<br>أصبح | صار (model)<br>أصبح | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak2-l9 | words-5 | ما أَجْمَلَ | Write the word for: how beautiful! | Write the word for: how beautiful! | ما أجمل (model) | ما أجمل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-5 | المَكْتَبَة | Write the word for: the library | Write the word for: the library | المكتبة (model) | المكتبة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l9 | words-5 | مَفْتُوحَة | Write the word for: open (feminine) | Write the word for: open (feminine) | مفتوحة (model) | مفتوحة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-1 | التَّعْلِيم | Write the word for: education | Write the word for: education | التعليم (model) | التعليم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-1 | بَرْنامَج | Write the word for: program | Write the word for: program | برنامج (model) | برنامج (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-1 | الماجِسْتِير | Write the word for: master's degree | Write the word for: master's degree | الماجستير (model) | الماجستير (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-1 | الدُّكْتُوراه | Write the word for: doctorate, PhD | Write the word for: doctorate, PhD | الدكتوراه (model) | الدكتوراه (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-1 | المُحاضَرات | Write the word for: lectures, classes | Write the word for: lectures, classes | المحاضرات (model) | المحاضرات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-2 | القاعَة | Write the word for: the lecture hall | Write the word for: the lecture hall | القاعة (model) | القاعة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-2 | الحَرَمُ الجامِعِيّ | Write the word for: the campus | Write the word for: the campus | الحرم الجامعي (model) | الحرم الجامعي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-2 | الرُّسُومُ الدِّراسِيَّة | Write the word for: tuition fees | Write the word for: tuition fees | الرسوم الدراسية (model) | الرسوم الدراسية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-2 | غالِيَة | Write the word for: expensive (feminine) | Write the word for: expensive (feminine) | غالية (model) | غالية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-2 | مِنَح | Write the word for: scholarships | Write the word for: scholarships | منح (model) | منح (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-3 | خِبْرَة | Write the word for: experience | Write the word for: experience | خبرة (model) | خبرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-3 | تارِيخ | Write the word for: history | Write the word for: history | تاريخ (model)<br>التاريخ | تاريخ (model)<br>التاريخ | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak2-l10 | words-3 | الخارِج | Write the word for: abroad | Write the word for: abroad | الخارج (model) | الخارج (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-3 | عَنْ بُعْد | Write the word for: remote, online (of study) | Write the word for: remote, online (of study) | عن بعد (model) | عن بعد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-3 | قُبِلْتُ | Write the word for: I was accepted | Write the word for: I was accepted | قبلت (model) | قبلت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-4 | يُدَرَّس | Write the word for: it is taught | Write the word for: it is taught | يدرس (model) | يدرس (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-4 | ذُو | Write the word for: having, of (masculine) | Write the word for: having, of (masculine) | ذو (model) | ذو (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-4 | ذَات | Write the word for: having, of (feminine) | Write the word for: having, of (feminine) | ذات (model) | ذات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-4 | رَأَيْتُ | Write the word for: I saw | Write the word for: I saw | رأيت (model) | رأيت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-4 | أَرى | Write the word for: I see; I think | Write the word for: I see; I think | أرى (model) | أرى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-5 | يَرى | Write the word for: he sees; he thinks | Write the word for: he sees; he thinks | يرى (model) | يرى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-5 | تَنْتَهِي | Write the word for: it ends (feminine) | Write the word for: it ends (feminine) | تنتهي (model) | تنتهي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-5 | اِنْتَهَتْ | Write the word for: it ended (feminine) | Write the word for: it ended (feminine) | انتهت (model) | انتهت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-5 | لَعَلَّ | Write the word for: perhaps | Write the word for: perhaps | لعل (model) | لعل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak2-l10 | words-5 | لَيْتَ | Write the word for: if only | Write the word for: if only | ليت (model) | ليت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-1 | رِوايَة | Write the word for: novel | Write the word for: novel | رواية (model) | رواية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-1 | رِوائِيَّة | Write the word for: novelist (woman) | Write the word for: novelist (woman) | روائية (model) | روائية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-1 | كاتِب | Write the word for: writer | Write the word for: writer | كاتب (model) | كاتب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-1 | كاتِبَة | Write the word for: writer (woman) | Write the word for: writer (woman) | كاتبة (model) | كاتبة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-1 | الكُتّاب | Write the word for: the writers | Write the word for: the writers | الكتاب (model) | الكتاب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-1 | شاعِر | Write the word for: poet | Write the word for: poet | شاعر (model) | شاعر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-2 | قِصَّة قَصِيرَة | Write the word for: short story | Write the word for: short story | قصة قصيرة (model) | قصة قصيرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-2 | أُسْلُوب | Write the word for: style | Write the word for: style | أسلوب (model) | أسلوب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-2 | النُّقّاد | Write the word for: the critics | Write the word for: the critics | النقاد (model) | النقاد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-2 | جائِزَة | Write the word for: prize | Write the word for: prize | جائزة (model) | جائزة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-2 | فازَتْ | Write the word for: she won, it won | Write the word for: she won, it won | فازت (model) | فازت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-3 | أَدَبِيَّة | Write the word for: literary (feminine) | Write the word for: literary (feminine) | أدبية (model) | أدبية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-3 | لَقَدْ | Write the word for: indeed (before a past verb) | Write the word for: indeed (before a past verb) | لقد (model) | لقد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-3 | قَدْ | Write the word for: has already (past); may (present) | Write the word for: has already (past); may (present) | قد (model) | قد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-3 | أَشْهَر | Write the word for: best known, most famous | Write the word for: best known, most famous | أشهر (model) | أشهر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-3 | أَكْثَر | Write the word for: more, most | Write the word for: more, most | أكثر (model) | أكثر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-4 | عَمِيقَة | Write the word for: deep (feminine) | Write the word for: deep (feminine) | عميقة (model) | عميقة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-4 | الأَفْكار | Write the word for: the ideas | Write the word for: the ideas | الأفكار (model) | الأفكار (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-4 | إِنْتاج | Write the word for: output, production | Write the word for: output, production | إنتاج (model) | إنتاج (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-4 | سِنًّا | Write the word for: in age (after a comparison) | Write the word for: in age (after a comparison) | سنا (model) | سنا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-4 | مُلَخَّص | Write the word for: summary | Write the word for: summary | ملخص (model) | ملخص (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-5 | حَلْقَة | Write the word for: episode | Write the word for: episode | حلقة (model) | حلقة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-5 | ضَيْف | Write the word for: guest | Write the word for: guest | ضيف (model) | ضيف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-5 | شابَّة | Write the word for: young (feminine) | Write the word for: young (feminine) | شابة (model) | شابة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-5 | أَسْئِلَة | Write the word for: questions | Write the word for: questions | أسئلة (model) | أسئلة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l1 | words-5 | حَتّى الآنْ | Write the word for: so far, yet | Write the word for: so far, yet | حتى الآن (model) | حتى الآن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-1 | المَرْأَة | Write the word for: women, the woman | Write the word for: women, the woman | المرأة (model) | المرأة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-1 | مَوْضُوع | Write the word for: topic | Write the word for: topic | موضوع (model) | موضوع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-1 | عَدَد | Write the word for: number | Write the word for: number | عدد (model) | عدد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-1 | قاضِيَة | Write the word for: judge (woman) | Write the word for: judge (woman) | قاضية (model) | قاضية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-1 | القاضِي | Write the word for: the judge | Write the word for: the judge | القاضي (model) | القاضي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-1 | مُحامٍ | Write the word for: lawyer | Write the word for: lawyer | محام (model) | محام (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-2 | المُحامِي | Write the word for: the lawyer | Write the word for: the lawyer | المحامي (model) | المحامي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-2 | الماضِي | Write the word for: last; the past | Write the word for: last; the past | الماضي (model) | الماضي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-2 | القانُون | Write the word for: the law | Write the word for: the law | القانون (model) | القانون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-2 | قَوانِين | Write the word for: laws | Write the word for: laws | قوانين (model) | قوانين (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-2 | الأُسْرَة | Write the word for: the family | Write the word for: the family | الأسرة (model) | الأسرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-3 | تَتَغَيَّر | Write the word for: (to) change (it, she) | Write the word for: (to) change (it, she) | تتغير (model) | تتغير (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-3 | آخَرُون | Write the word for: others | Write the word for: others | آخرون (model) | آخرون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-3 | دَوْر | Write the word for: role | Write the word for: role | دور (model) | دور (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-3 | يُطَبِّق | Write the word for: (to) apply (he) | Write the word for: (to) apply (he) | يطبق (model) | يطبق (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-3 | البَرْلَمان | Write the word for: parliament | Write the word for: parliament | البرلمان (model) | البرلمان (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-4 | النِّسْبَة | Write the word for: the share, the percentage | Write the word for: the share, the percentage | النسبة (model) | النسبة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-4 | تَخْتَلِف | Write the word for: (it) differs | Write the word for: (it) differs | تختلف (model) | تختلف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-4 | الدُّوَل | Write the word for: the countries, the states | Write the word for: the countries, the states | الدول (model) | الدول (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-4 | نِظام | Write the word for: system | Write the word for: system | نظام (model) | نظام (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-4 | الحِصَص | Write the word for: quotas | Write the word for: quotas | الحصص (model) | الحصص (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-5 | عادِلَة | Write the word for: fair (feminine) | Write the word for: fair (feminine) | عادلة (model) | عادلة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-5 | حُقُوق | Write the word for: rights | Write the word for: rights | حقوق (model) | حقوق (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-5 | المُسْتَمِعُون | Write the word for: the listeners | Write the word for: the listeners | المستمعون (model) | المستمعون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-5 | يُقَرِّرُون | Write the word for: they decide | Write the word for: they decide | يقررون (model) | يقررون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l2 | words-5 | مُتَقاعِد | Write the word for: retired | Write the word for: retired | متقاعد (model) | متقاعد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-1 | حِكايَة | Write the word for: tale | Write the word for: tale | حكاية (model) | حكاية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-1 | شَعْبِيَّة | Write the word for: folk (feminine) | Write the word for: folk (feminine) | شعبية (model) | شعبية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-1 | تَحْكِي | Write the word for: (she) tells (a story) | Write the word for: (she) tells (a story) | تحكي (model) | تحكي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-1 | الفِراش | Write the word for: bed | Write the word for: bed | الفراش (model)<br>سرير | الفراش (model)<br>سرير | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak3-l3 | words-1 | قَرْيَة | Write the word for: village | Write the word for: village | قرية (model) | قرية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-1 | ذَكِيَّة | Write the word for: clever (feminine) | Write the word for: clever (feminine) | ذكية (model) | ذكية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-2 | تَخاف | Write the word for: (she) is afraid | Write the word for: (she) is afraid | تخاف (model) | تخاف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-2 | حَدَثَ | Write the word for: it happened | Write the word for: it happened | حدث (model) | حدث (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-2 | مُكْتَمِل | Write the word for: full (of the moon) | Write the word for: full (of the moon) | مكتمل (model) | مكتمل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-2 | ظَلَّتْ | Write the word for: she kept (doing) | Write the word for: she kept (doing) | ظلت (model) | ظلت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-2 | قَصْر | Write the word for: palace | Write the word for: palace | قصر (model) | قصر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-2 | الغُول | Write the word for: the ogre | Write the word for: the ogre | الغول (model) | الغول (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-3 | الحِكْمَة | Write the word for: the moral, wisdom | Write the word for: the moral, wisdom | الحكمة (model) | الحكمة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-3 | العَقْل | Write the word for: the mind | Write the word for: the mind | العقل (model) | العقل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-3 | أَقْوى | Write the word for: stronger | Write the word for: stronger | أقوى (model) | أقوى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-3 | القُوَّة | Write the word for: force, strength | Write the word for: force, strength | القوة (model) | القوة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-3 | صارَتْ | Write the word for: she became, it became | Write the word for: she became, it became | صارت (model) | صارت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-4 | بَطَلَة | Write the word for: hero (woman) | Write the word for: hero (woman) | بطلة (model) | بطلة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-4 | الحَكَواتِيّ | Write the word for: the storyteller | Write the word for: the storyteller | الحكواتي (model) | الحكواتي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-4 | المَقاهِي | Write the word for: the cafés | Write the word for: the cafés | المقاهي (model) | المقاهي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-4 | مَوْجُود | Write the word for: present, around | Write the word for: present, around | موجود (model) | موجود (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-4 | مُسَلْسَلات | Write the word for: TV series | Write the word for: TV series | مسلسلات (model) | مسلسلات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-5 | أَمْثال | Write the word for: proverbs | Write the word for: proverbs | أمثال (model) | أمثال (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-5 | أَيُّها | Write the word for: O (to address listeners or a man) | Write the word for: O (to address listeners or a man) | أيها (model) | أيها (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-5 | اِحْكِي | Write the word for: tell! (to a woman) | Write the word for: tell! (to a woman) | احكي (model) | احكي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-5 | اُكْتُبُوا | Write the word for: write! (to a group) | Write the word for: write! (to a group) | اكتبوا (model) | اكتبوا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l3 | words-5 | اِسْمَعُوا | Write the word for: listen! (to a group) | Write the word for: listen! (to a group) | اسمعوا (model) | اسمعوا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-1 | زُرْتُ | Write the word for: I visited | Write the word for: I visited | زرت (model) | زرت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-1 | قُلْتُ | Write the word for: I said | Write the word for: I said | قلت (model) | قلت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-1 | أَكُن | Write the word for: (I) was (after لم) | Write the word for: (I) was (after لم) | أكن (model) | أكن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-1 | يَقُوم | Write the word for: (he, it) carries out | Write the word for: (he, it) carries out | يقوم (model) | يقوم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-1 | يَزُور | Write the word for: (he) visits | Write the word for: (he) visits | يزور (model) | يزور (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-1 | يَسْتَفِيد | Write the word for: (to) benefit (he) | Write the word for: (to) benefit (he) | يستفيد (model) | يستفيد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-2 | أَقْدَم | Write the word for: oldest | Write the word for: oldest | أقدم (model) | أقدم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-2 | أَسَّسَتْ | Write the word for: she founded | Write the word for: she founded | أسست (model) | أسست (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-2 | اِمْرَأَة | Write the word for: a woman | Write the word for: a woman | امرأة (model) | امرأة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-2 | القَرْن | Write the word for: the century | Write the word for: the century | القرن (model) | القرن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-2 | مِيراث | Write the word for: inheritance | Write the word for: inheritance | ميراث (model) | ميراث (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-2 | أَنْفَقَتْ | Write the word for: she spent | Write the word for: she spent | أنفقت (model) | أنفقت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-3 | الوَقْف | Write the word for: the endowment (waqf) | Write the word for: the endowment (waqf) | الوقف (model) | الوقف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-3 | خِدْمَة | Write the word for: service | Write the word for: service | خدمة (model) | خدمة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-3 | يُمَوِّل | Write the word for: (to) fund (he, it) | Write the word for: (to) fund (he, it) | يمول (model) | يمول (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-3 | المَدارِس | Write the word for: schools | Write the word for: schools | المدارس (model)<br>مدارس | المدارس (model)<br>مدارس | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak3-l4 | words-3 | المُسْتَشْفَيات | Write the word for: hospitals | Write the word for: hospitals | المستشفيات (model) | المستشفيات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-3 | المَكْتَبات | Write the word for: libraries | Write the word for: libraries | المكتبات (model) | المكتبات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-4 | أَسْبِلَة | Write the word for: public fountains | Write the word for: public fountains | أسبلة (model) | أسبلة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-4 | المَرْضى | Write the word for: patients | Write the word for: patients | المرضى (model) | المرضى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-4 | مَجّانًا | Write the word for: for free | Write the word for: for free | مجانا (model) | مجانا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-4 | المُؤَسَّسات | Write the word for: the institutions | Write the word for: the institutions | المؤسسات (model) | المؤسسات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-4 | مَتْحَف | Write the word for: museum | Write the word for: museum | متحف (model) | متحف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l4 | words-4 | السُّيّاح | Write the word for: tourists | Write the word for: tourists | السياح (model) | السياح (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-1 | الشَّباب | Write the word for: young people | Write the word for: young people | الشباب (model) | الشباب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-1 | يُقْلِق | Write the word for: (he, it) worries (someone) | Write the word for: (he, it) worries (someone) | يقلق (model) | يقلق (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-1 | غَلاء | Write the word for: high prices, high cost | Write the word for: high prices, high cost | غلاء (model) | غلاء (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-1 | السَّكَن | Write the word for: housing | Write the word for: housing | السكن (model) | السكن (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-1 | يَبْحَثُون | Write the word for: they look for | Write the word for: they look for | يبحثون (model) | يبحثون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-1 | هُمُوم | Write the word for: worries, concerns | Write the word for: worries, concerns | هموم (model) | هموم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-2 | يُفَضِّل | Write the word for: (he) prefers | Write the word for: (he) prefers | يفضل (model) | يفضل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-2 | أَهْل | Write the word for: family, relatives | Write the word for: family, relatives | أهل (model) | أهل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-2 | قُرْبَ | Write the word for: near | Write the word for: near | قرب (model) | قرب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-2 | يَسْتَخْدِم | Write the word for: (to) use (he) | Write the word for: (to) use (he) | يستخدم (model) | يستخدم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-2 | وَسائِلُ التَّواصُل | Write the word for: social media | Write the word for: social media | وسائل التواصل (model) | وسائل التواصل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-2 | يَتَطَوَّع | Write the word for: (he) volunteers | Write the word for: (he) volunteers | يتطوع (model) | يتطوع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-3 | جَمْعِيَّة خَيْرِيَّة | Write the word for: charity | Write the word for: charity | جمعية خيرية (model) | جمعية خيرية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-3 | أَتَواصَل | Write the word for: I keep in touch | Write the word for: I keep in touch | أتواصل (model) | أتواصل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-3 | يَنْشَغِلُون | Write the word for: they are kept busy | Write the word for: they are kept busy | ينشغلون (model) | ينشغلون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-3 | جِيل | Write the word for: generation | Write the word for: generation | جيل (model) | جيل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-3 | أَحْلام | Write the word for: dreams | Write the word for: dreams | أحلام (model) | أحلام (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-4 | يَنْتَظِرُون | Write the word for: they wait for, they expect | Write the word for: they wait for, they expect | ينتظرون (model) | ينتظرون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-4 | مُسْتَقْبَل | Write the word for: future | Write the word for: future | مستقبل (model) | مستقبل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-4 | بِناء | Write the word for: building | Write the word for: building | بناء (model) | بناء (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-4 | مُجْتَمَع | Write the word for: society | Write the word for: society | مجتمع (model) | مجتمع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l5 | words-4 | كُنْتُ | Write the word for: I was, I used to | Write the word for: I was, I used to | كنت (model) | كنت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-1 | اللُّغَة | Write the word for: the language | Write the word for: the language | اللغة (model) | اللغة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-1 | الفُصْحى | Write the word for: standard Arabic | Write the word for: standard Arabic | الفصحى (model) | الفصحى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-1 | العامِّيَّة | Write the word for: colloquial Arabic | Write the word for: colloquial Arabic | العامية (model) | العامية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-1 | اللَّهَجات | Write the word for: the dialects | Write the word for: the dialects | اللهجات (model) | اللهجات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-1 | مَدارِس | Write the word for: schools | Write the word for: schools | مدارس (model)<br>المدارس | مدارس (model)<br>المدارس | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak3-l6 | words-1 | الأَطْفال | Write the word for: the children | Write the word for: the children | الأطفال (model) | الأطفال (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-2 | العُلُوم | Write the word for: the sciences | Write the word for: the sciences | العلوم (model) | العلوم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-2 | حُرُوف | Write the word for: letters (of an alphabet) | Write the word for: letters (of an alphabet) | حروف (model) | حروف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-2 | لاتِينِيَّة | Write the word for: Latin (feminine) | Write the word for: Latin (feminine) | لاتينية (model) | لاتينية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-2 | يَتَعَلَّم | Write the word for: he learns | Write the word for: he learns | يتعلم (model) | يتعلم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-2 | نُشَجِّعَ | Write the word for: we encourage (after أن) | Write the word for: we encourage (after أن) | نشجع (model) | نشجع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-2 | كَيْ | Write the word for: so that | Write the word for: so that | كي (model) | كي (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-3 | يُحِبُّوا | Write the word for: they love (after كي or أن) | Write the word for: they love (after كي or أن) | يحبوا (model) | يحبوا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-3 | تَمُوتَ | Write the word for: it dies (after لن) | Write the word for: it dies (after لن) | تموت (model) | تموت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-3 | خَطَر | Write the word for: danger | Write the word for: danger | خطر (model) | خطر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-3 | تَغَيَّرَتْ | Write the word for: it changed (feminine) | Write the word for: it changed (feminine) | تغيرت (model) | تغيرت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-3 | تَغَيُّرًا | Write the word for: a change (after تغير) | Write the word for: a change (after تغير) | تغيرا (model) | تغيرا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-4 | اِخْتِلافًا | Write the word for: a difference (after اختلف) | Write the word for: a difference (after اختلف) | اختلافا (model) | اختلافا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-4 | اِنْقَسَمَ | Write the word for: it split, it was divided | Write the word for: it split, it was divided | انقسم (model) | انقسم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-4 | نَحْتاج | Write the word for: we need | Write the word for: we need | نحتاج (model) | نحتاج (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-4 | اِتْكَتَب | Write the word for: it was written (Egyptian colloquial) | Write the word for: it was written (Egyptian colloquial) | اتكتب (model) | اتكتب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l6 | words-4 | اِنْكَتَب | Write the word for: it was written (Syrian colloquial) | Write the word for: it was written (Syrian colloquial) | انكتب (model) | انكتب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-1 | الدِّين | Write the word for: religion | Write the word for: religion | الدين (model) | الدين (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-1 | السِّياسَة | Write the word for: politics | Write the word for: politics | السياسة (model) | السياسة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-1 | حَسّاس | Write the word for: sensitive | Write the word for: sensitive | حساس (model) | حساس (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-1 | شَكّ | Write the word for: doubt | Write the word for: doubt | شك (model) | شك (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-1 | اِسْتِطْلاع | Write the word for: survey, poll | Write the word for: survey, poll | استطلاع (model) | استطلاع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-1 | آرَاء | Write the word for: views, opinions | Write the word for: views, opinions | آراء (model) | آراء (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-2 | مُخْتَلِفَة | Write the word for: different (feminine) | Write the word for: different (feminine) | مختلفة (model) | مختلفة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-2 | المَواقِف | Write the word for: the positions | Write the word for: the positions | المواقف (model) | المواقف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-2 | فَصْل | Write the word for: separating | Write the word for: separating | فصل (model) | فصل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-2 | مَصْدَر | Write the word for: source | Write the word for: source | مصدر (model) | مصدر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-2 | يُقال | Write the word for: it is said | Write the word for: it is said | يقال (model) | يقال (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-2 | قِيلَ | Write the word for: it was said | Write the word for: it was said | قيل (model) | قيل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-3 | يُخْتار | Write the word for: he is chosen | Write the word for: he is chosen | يختار (model) | يختار (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-3 | تُقام | Write the word for: it is held (an event) | Write the word for: it is held (an event) | تقام (model) | تقام (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-3 | الانْتِخابات | Write the word for: elections | Write the word for: elections | الانتخابات (model) | الانتخابات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-3 | النُّوّاب | Write the word for: members of parliament | Write the word for: members of parliament | النواب (model) | النواب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-3 | لَيْسَتْ | Write the word for: is not (feminine) | Write the word for: is not (feminine) | ليست (model) | ليست (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-3 | الصُّورَة | Write the word for: the picture | Write the word for: the picture | الصورة (model) | الصورة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-4 | بَسِيطَة | Write the word for: simple (feminine) | Write the word for: simple (feminine) | بسيطة (model) | بسيطة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-4 | المَوْضُوع | Write the word for: the topic | Write the word for: the topic | الموضوع (model) | الموضوع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-4 | المُشارَكَة | Write the word for: taking part, turnout | Write the word for: taking part, turnout | المشاركة (model) | المشاركة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-4 | يُصَوِّتُون | Write the word for: they vote | Write the word for: they vote | يصوتون (model) | يصوتون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-4 | يَهْتَمُّون | Write the word for: they are interested | Write the word for: they are interested | يهتمون (model) | يهتمون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l7 | words-4 | أَصِفَ | Write the word for: (to) describe (I) | Write the word for: (to) describe (I) | أصف (model) | أصف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-1 | العَوْلَمَة | Write the word for: globalization | Write the word for: globalization | العولمة (model) | العولمة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-1 | الثَّقافَة | Write the word for: culture | Write the word for: culture | الثقافة (model) | الثقافة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-1 | فَوائِد | Write the word for: benefits | Write the word for: benefits | فوائد (model) | فوائد (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-1 | أَضْرار | Write the word for: harms | Write the word for: harms | أضرار (model) | أضرار (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-1 | مُبَرْمِج | Write the word for: programmer | Write the word for: programmer | مبرمج (model) | مبرمج (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-1 | يُبَرْمِج | Write the word for: he programs | Write the word for: he programs | يبرمج (model) | يبرمج (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-2 | بَرْمَجَ | Write the word for: he programmed | Write the word for: he programmed | برمج (model) | برمج (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-2 | تَطْبِيقات | Write the word for: apps | Write the word for: apps | تطبيقات (model) | تطبيقات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-2 | أَجْنَبِيَّة | Write the word for: foreign (feminine) | Write the word for: foreign (feminine) | أجنبية (model) | أجنبية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-2 | تُسَيْطِر | Write the word for: it controls (feminine); they control (with a plural thing) | Write the word for: it controls (feminine); they control (with a plural thing) | تسيطر (model) | تسيطر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-2 | سَيْطَرَ | Write the word for: he took control | Write the word for: he took control | سيطر (model) | سيطر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-3 | الشَّرِكات | Write the word for: the companies | Write the word for: the companies | الشركات (model) | الشركات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-3 | الكُبْرى | Write the word for: big, major (feminine) | Write the word for: big, major (feminine) | الكبرى (model) | الكبرى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-3 | تَرْجَمَ | Write the word for: he translated | Write the word for: he translated | ترجم (model) | ترجم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-3 | تُرْجِمَتْ | Write the word for: it was translated (feminine) | Write the word for: it was translated (feminine) | ترجمت (model) | ترجمت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-3 | أُتَرْجِم | Write the word for: I translate | Write the word for: I translate | أترجم (model) | أترجم (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-4 | التَّرْجَمَة | Write the word for: translation | Write the word for: translation | الترجمة (model) | الترجمة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-4 | رِوايات | Write the word for: novels | Write the word for: novels | روايات (model) | روايات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-4 | مَقالات | Write the word for: articles | Write the word for: articles | مقالات (model) | مقالات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-4 | العُمّال | Write the word for: the workers | Write the word for: the workers | العمال (model) | العمال (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-4 | خَسِرَ | Write the word for: he lost | Write the word for: he lost | خسر (model) | خسر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-5 | المَحَلّات | Write the word for: the shops | Write the word for: the shops | المحلات (model) | المحلات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-5 | نَفْسَها | Write the word for: the same (after a plural thing) | Write the word for: the same (after a plural thing) | نفسها (model) | نفسها (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-5 | المَصانِع | Write the word for: the factories | Write the word for: the factories | المصانع (model) | المصانع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-5 | الاسْتِهْلاك | Write the word for: consuming, consumption | Write the word for: consuming, consumption | الاستهلاك (model) | الاستهلاك (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l8 | words-5 | نَرى | Write the word for: we see | Write the word for: we see | نرى (model) | نرى (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-1 | المُواطَنَة | Write the word for: citizenship | Write the word for: citizenship | المواطنة (model) | المواطنة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-1 | المُواطِنِين | Write the word for: the citizens | Write the word for: the citizens | المواطنين (model) | المواطنين (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-1 | واجِبات | Write the word for: duties | Write the word for: duties | واجبات (model) | واجبات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-1 | فَرْق | Write the word for: difference | Write the word for: difference | فرق (model) | فرق (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-1 | بَيْن | Write the word for: between | Write the word for: between | بين (model) | بين (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-1 | أَمام | Write the word for: before, in front of | Write the word for: before, in front of | أمام (model) | أمام (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-2 | رَسْمِيَّة | Write the word for: official (feminine) | Write the word for: official (feminine) | رسمية (model) | رسمية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-2 | بَدَأَ | Write the word for: he began | Write the word for: he began | بدأ (model) | بدأ (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-2 | يَلْتَقُون | Write the word for: they meet | Write the word for: they meet | يلتقون (model) | يلتقون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-2 | شارَكْتُ | Write the word for: I took part | Write the word for: I took part | شاركت (model) | شاركت (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-2 | المُبادَرَة | Write the word for: the initiative | Write the word for: the initiative | المبادرة (model) | المبادرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-3 | رَغْبَةً | Write the word for: out of a wish (to) | Write the word for: out of a wish (to) | رغبة (model) | رغبة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-3 | التَّعارُف | Write the word for: getting to know each other | Write the word for: getting to know each other | التعارف (model) | التعارف (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-3 | أَخَذَ | Write the word for: he took; he started (before a verb) | Write the word for: he took; he started (before a verb) | أخذ (model) | أخذ (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-3 | يُنَظِّمُون | Write the word for: they organize | Write the word for: they organize | ينظمون (model) | ينظمون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-3 | أَنْشِطَة | Write the word for: activities | Write the word for: activities | أنشطة (model) | أنشطة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-4 | نَدْفَع | Write the word for: we pay | Write the word for: we pay | ندفع (model) | ندفع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-4 | الضَّرائِب | Write the word for: taxes | Write the word for: taxes | الضرائب (model) | الضرائب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-4 | اِحْتِرامًا | Write the word for: out of respect | Write the word for: out of respect | احتراما (model) | احتراما (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-4 | شَرَعَ | Write the word for: he set about, he began | Write the word for: he set about, he began | شرع (model) | شرع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-4 | يَتَعاوَنُون | Write the word for: they cooperate | Write the word for: they cooperate | يتعاونون (model) | يتعاونون (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-5 | يُرَكِّز | Write the word for: he focuses | Write the word for: he focuses | يركز (model) | يركز (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-5 | الوَطَنِيَّة | Write the word for: national (feminine) | Write the word for: national (feminine) | الوطنية (model) | الوطنية (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-5 | المُشْتَرَكَة | Write the word for: shared (feminine) | Write the word for: shared (feminine) | المشتركة (model) | المشتركة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-5 | جَماعَة | Write the word for: group, community | Write the word for: group, community | جماعة (model) | جماعة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l9 | words-5 | حِرْصًا | Write the word for: out of care (for) | Write the word for: out of care (for) | حرصا (model) | حرصا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-1 | البِيئَة | Write the word for: the environment | Write the word for: the environment | البيئة (model) | البيئة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-1 | التَّلَوُّث | Write the word for: pollution | Write the word for: pollution | التلوث (model) | التلوث (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-1 | المُدُن | Write the word for: cities | Write the word for: cities | المدن (model)<br>مدن | المدن (model)<br>مدن | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak3-l10 | words-1 | الطّاقَة | Write the word for: energy | Write the word for: energy | الطاقة (model) | الطاقة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-1 | الشَّمْسِيَّة | Write the word for: solar (feminine) | Write the word for: solar (feminine) | الشمسية (model)<br>شمسية | الشمسية (model)<br>شمسية | Plays the word it asks for (check 1). The other answer shares its English cue (R-44 F3). | no change: correct |
| ak3-l10 | words-1 | تَنْتَشِر | Write the word for: it spreads (feminine) | Write the word for: it spreads (feminine) | تنتشر (model) | تنتشر (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-2 | اِنْتِشارًا | Write the word for: spreading (after انتشر) | Write the word for: spreading (after انتشر) | انتشارا (model) | انتشارا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-2 | سَرِيعًا | Write the word for: fast | Write the word for: fast | سريعا (model) | سريعا (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-2 | أَلْواح | Write the word for: panels | Write the word for: panels | ألواح (model) | ألواح (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-2 | السَّطْح | Write the word for: the roof | Write the word for: the roof | السطح (model) | السطح (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-2 | نُرَكِّب | Write the word for: we put up, we install | Write the word for: we put up, we install | نركب (model) | نركب (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-2 | أَفْصِل | Write the word for: I separate, I sort | Write the word for: I separate, I sort | أفصل (model) | أفصل (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-3 | النُّفايات | Write the word for: waste, rubbish | Write the word for: waste, rubbish | النفايات (model) | النفايات (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-3 | نُحافِظَ | Write the word for: we save, we protect (after أن) | Write the word for: we save, we protect (after أن) | نحافظ (model) | نحافظ (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-3 | قَطْرَة | Write the word for: drop | Write the word for: drop | قطرة (model) | قطرة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-3 | نَزْرَع | Write the word for: we plant | Write the word for: we plant | نزرع (model) | نزرع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-3 | الأَشْجار | Write the word for: trees | Write the word for: trees | الأشجار (model) | الأشجار (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-4 | تَرْتَفِع | Write the word for: it rises (feminine) | Write the word for: it rises (feminine) | ترتفع (model) | ترتفع (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-4 | المِنْطَقَة | Write the word for: the region | Write the word for: the region | المنطقة (model) | المنطقة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-4 | إِعادَةُ التَّدْوِير | Write the word for: recycling | Write the word for: recycling | إعادة التدوير (model) | إعادة التدوير (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-4 | الأَجْيال | Write the word for: generations | Write the word for: generations | الأجيال (model) | الأجيال (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-4 | القادِمَة | Write the word for: coming, future (feminine) | Write the word for: coming, future (feminine) | القادمة (model) | القادمة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-5 | المُناخ | Write the word for: the climate | Write the word for: the climate | المناخ (model) | المناخ (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-5 | يَتَغَيَّر | Write the word for: it changes | Write the word for: it changes | يتغير (model) | يتغير (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-5 | الإِذاعَة | Write the word for: the radio station | Write the word for: the radio station | الإذاعة (model) | الإذاعة (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-5 | الخُبَراء | Write the word for: the experts | Write the word for: the experts | الخبراء (model) | الخبراء (model) | Plays the word it asks for (check 1). | no change: correct |
| ak3-l10 | words-5 | الحُكُومات | Write the word for: governments | Write the word for: governments | الحكومات (model) | الحكومات (model) | Plays the word it asks for (check 1). | no change: correct |

## Table: words.ts items in TO-29B's lessons: heard checks (130)

| Lesson | Part | Audio (Arabic) | Prompt before | Prompt after | Answers before | Answers after | Finding | Disposition |
|---|---|---|---|---|---|---|---|---|
| ak2-l1 | words-1 | أَسْتَأْجِر | Which word did you hear? | Which word did you hear? | أَسْتَأْجِر (model) | أَسْتَأْجِر (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l1 | words-1 | قَرِيبَة | Which word did you hear? | Which word did you hear? | قَرِيبَة (model) | قَرِيبَة (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l1 | words-2 | أَجِد | Which word did you hear? | Which word did you hear? | أَجِد (model) | أَجِد (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l1 | words-2 | شاهَدْتُ | Which word did you hear? | Which word did you hear? | شاهَدْتُ (model) | شاهَدْتُ (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l1 | words-3 | واسِعَة | Which word did you hear? | Which word did you hear? | واسِعَة (model) | واسِعَة (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l1 | words-4 | مَخْبَز | Which word did you hear? | Which word did you hear? | مَخْبَز (model) | مَخْبَز (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l1 | words-5 | الزَّواج | Which word did you hear? | Which word did you hear? | الزَّواج (model) | الزَّواج (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l2 | words-1 | لُبْنان | Which word did you hear? | Which word did you hear? | لُبْنان (model) | لُبْنان (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l2 | words-1 | سَأَلَنِي | Which word did you hear? | Which word did you hear? | سَأَلَنِي (model) | سَأَلَنِي (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l2 | words-2 | عُمْرِي | Which word did you hear? | Which word did you hear? | عُمْرِي (model) | عُمْرِي (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l2 | words-2 | مَعًا | Which word did you hear? | Which word did you hear? | مَعًا (model) | مَعًا (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l2 | words-3 | أَخْرُج | Which word did you hear? | Which word did you hear? | أَخْرُج (model) | أَخْرُج (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l2 | words-3 | لَيْلًا | Which word did you hear? | Which word did you hear? | لَيْلًا (model) | لَيْلًا (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l2 | words-4 | لَيْسَ | Which word did you hear? | Which word did you hear? | لَيْسَ (model) | لَيْسَ (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l2 | words-4 | النّادِي | Which word did you hear? | Which word did you hear? | النّادِي (model) | النّادِي (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l3 | words-1 | طَوِيلًا | Which word did you hear? | Which word did you hear? | طَوِيلًا (model) | طَوِيلًا (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l3 | words-1 | مُزْدَحِمَة | Which word did you hear? | Which word did you hear? | مُزْدَحِمَة (model) | مُزْدَحِمَة (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l3 | words-2 | عِيدُ مِيلاد | Which word did you hear? | Which word did you hear? | عِيدُ مِيلاد (model) | عِيدُ مِيلاد (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l3 | words-2 | أَشْتَرِي | Which word did you hear? | Which word did you hear? | أَشْتَرِي (model) | أَشْتَرِي (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l3 | words-3 | أَدْفَع | Which word did you hear? | Which word did you hear? | أَدْفَع (model) | أَدْفَع (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l3 | words-3 | البائِع | Which word did you hear? | Which word did you hear? | البائِع (model) | البائِع (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l3 | words-4 | خَبِيرَة | Which word did you hear? | Which word did you hear? | خَبِيرَة (model) | خَبِيرَة (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l3 | words-5 | بَيْضاء | Which word did you hear? | Which word did you hear? | بَيْضاء (model) | بَيْضاء (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l4 | words-1 | مَبْرُوك | Which word did you hear? | Which word did you hear? | مَبْرُوك (model) | مَبْرُوك (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l4 | words-1 | يُونْيُو | Which word did you hear? | Which word did you hear? | يُونْيُو (model) | يُونْيُو (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l4 | words-2 | فَقَط | Which word did you hear? | Which word did you hear? | فَقَط (model) | فَقَط (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l4 | words-2 | مُساعَدَة | Which word did you hear? | Which word did you hear? | مُساعَدَة (model) | مُساعَدَة (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l4 | words-3 | نَضَع | Which word did you hear? | Which word did you hear? | نَضَع (model) | نَضَع (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l4 | words-4 | دَعَوْنا | Which word did you hear? | Which word did you hear? | دَعَوْنا (model) | دَعَوْنا (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l4 | words-5 | عَرُوس | Which word did you hear? | Which word did you hear? | عَرُوس (model) | عَرُوس (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l5 | words-1 | الرَّسائِل | Which word did you hear? | Which word did you hear? | الرَّسائِل (model) | الرَّسائِل (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l5 | words-1 | حائِر | Which word did you hear? | Which word did you hear? | حائِر (model) | حائِر (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l5 | words-2 | شَعْر | Which word did you hear? | Which word did you hear? | شَعْر (model) | شَعْر (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l5 | words-3 | ظَنَنْتُ | Which word did you hear? | Which word did you hear? | ظَنَنْتُ (model) | ظَنَنْتُ (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l5 | words-4 | ضَحِكْنا | Which word did you hear? | Which word did you hear? | ضَحِكْنا (model) | ضَحِكْنا (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l5 | words-5 | تَكْفِي | Which word did you hear? | Which word did you hear? | تَكْفِي (model) | تَكْفِي (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l6 | words-1 | بِسَبَب | Which word did you hear? | Which word did you hear? | بِسَبَب (model) | بِسَبَب (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l6 | words-2 | البَطالَة | Which word did you hear? | Which word did you hear? | البَطالَة (model) | البَطالَة (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l6 | words-3 | الفَقْر | Which word did you hear? | Which word did you hear? | الفَقْر (model) | الفَقْر (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l6 | words-4 | آلَاف | Which word did you hear? | Which word did you hear? | آلَاف (model) | آلَاف (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l6 | words-5 | أَحْبَبْتُ | Which word did you hear? | Which word did you hear? | أَحْبَبْتُ (model) | أَحْبَبْتُ (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l7 | words-1 | زُرْنا | Which word did you hear? | Which word did you hear? | زُرْنا (model) | زُرْنا (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l7 | words-1 | رِحْلات | Which word did you hear? | Which word did you hear? | رِحْلات (model) | رِحْلات (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l7 | words-2 | عَشْر | Which word did you hear? | Which word did you hear? | عَشْر (model) | عَشْر (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l7 | words-2 | سَاعَات | Which word did you hear? | Which word did you hear? | سَاعَات (model) | سَاعَات (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l7 | words-3 | كُتِبَ | Which word did you hear? | Which word did you hear? | كُتِبَ (model) | كُتِبَ (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l7 | words-4 | فُنْدُق | Which word did you hear? | Which word did you hear? | فُنْدُق (model) | فُنْدُق (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l7 | words-5 | خَرِيطَة | Which word did you hear? | Which word did you hear? | خَرِيطَة (model) | خَرِيطَة (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l8 | words-1 | يَصُوم | Which word did you hear? | Which word did you hear? | يَصُوم (model) | يَصُوم (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l8 | words-1 | ذاهِب | Which word did you hear? | Which word did you hear? | ذاهِب (model) | ذاهِب (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l8 | words-2 | عِيدُ الفِصْح | Which word did you hear? | Which word did you hear? | عِيدُ الفِصْح (model) | عِيدُ الفِصْح (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l8 | words-2 | الجِيران | Which word did you hear? | Which word did you hear? | الجِيران (model) | الجِيران (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l8 | words-3 | يُشارِك | Which word did you hear? | Which word did you hear? | يُشارِك (model) | يُشارِك (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l8 | words-4 | مَصْنُوع | Which word did you hear? | Which word did you hear? | مَصْنُوع (model) | مَصْنُوع (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l9 | words-1 | الإِعْلام | Which word did you hear? | Which word did you hear? | الإِعْلام (model) | الإِعْلام (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l9 | words-2 | مَوْقِع | Which word did you hear? | Which word did you hear? | مَوْقِع (model) | مَوْقِع (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l9 | words-3 | مُراسِل | Which word did you hear? | Which word did you hear? | مُراسِل (model) | مُراسِل (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l9 | words-4 | وَصَلَ | Which word did you hear? | Which word did you hear? | وَصَلَ (model) | وَصَلَ (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l9 | words-5 | مَفْتُوحَة | Which word did you hear? | Which word did you hear? | مَفْتُوحَة (model) | مَفْتُوحَة (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l10 | words-1 | الماجِسْتِير | Which word did you hear? | Which word did you hear? | الماجِسْتِير (model) | الماجِسْتِير (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l10 | words-2 | الرُّسُومُ الدِّراسِيَّة | Which word did you hear? | Which word did you hear? | الرُّسُومُ الدِّراسِيَّة (model) | الرُّسُومُ الدِّراسِيَّة (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l10 | words-3 | قُبِلْتُ | Which word did you hear? | Which word did you hear? | قُبِلْتُ (model) | قُبِلْتُ (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l10 | words-4 | ذُو | Which word did you hear? | Which word did you hear? | ذُو (model) | ذُو (model) | The right option is the word played (check 5). | no change: correct |
| ak2-l10 | words-5 | لَعَلَّ | Which word did you hear? | Which word did you hear? | لَعَلَّ (model) | لَعَلَّ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l1 | words-1 | الكُتّاب | Which word did you hear? | Which word did you hear? | الكُتّاب (model) | الكُتّاب (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l1 | words-1 | شاعِر | Which word did you hear? | Which word did you hear? | شاعِر (model) | شاعِر (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l1 | words-2 | أُسْلُوب | Which word did you hear? | Which word did you hear? | أُسْلُوب (model) | أُسْلُوب (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l1 | words-3 | أَكْثَر | Which word did you hear? | Which word did you hear? | أَكْثَر (model) | أَكْثَر (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l1 | words-4 | إِنْتاج | Which word did you hear? | Which word did you hear? | إِنْتاج (model) | إِنْتاج (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l1 | words-5 | شابَّة | Which word did you hear? | Which word did you hear? | شابَّة (model) | شابَّة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l2 | words-1 | عَدَد | Which word did you hear? | Which word did you hear? | عَدَد (model) | عَدَد (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l2 | words-1 | مُحامٍ | Which word did you hear? | Which word did you hear? | مُحامٍ (model) | مُحامٍ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l2 | words-2 | قَوانِين | Which word did you hear? | Which word did you hear? | قَوانِين (model) | قَوانِين (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l2 | words-3 | دَوْر | Which word did you hear? | Which word did you hear? | دَوْر (model) | دَوْر (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l2 | words-4 | تَخْتَلِف | Which word did you hear? | Which word did you hear? | تَخْتَلِف (model) | تَخْتَلِف (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l2 | words-5 | المُسْتَمِعُون | Which word did you hear? | Which word did you hear? | المُسْتَمِعُون (model) | المُسْتَمِعُون (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l3 | words-1 | ذَكِيَّة | Which word did you hear? | Which word did you hear? | ذَكِيَّة (model) | ذَكِيَّة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l3 | words-1 | قَرْيَة | Which word did you hear? | Which word did you hear? | قَرْيَة (model) | قَرْيَة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l3 | words-2 | تَخاف | Which word did you hear? | Which word did you hear? | تَخاف (model) | تَخاف (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l3 | words-2 | قَصْر | Which word did you hear? | Which word did you hear? | قَصْر (model) | قَصْر (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l3 | words-3 | أَقْوى | Which word did you hear? | Which word did you hear? | أَقْوى (model) | أَقْوى (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l3 | words-4 | بَطَلَة | Which word did you hear? | Which word did you hear? | بَطَلَة (model) | بَطَلَة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l3 | words-5 | أَمْثال | Which word did you hear? | Which word did you hear? | أَمْثال (model) | أَمْثال (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l4 | words-1 | يَقُوم | Which word did you hear? | Which word did you hear? | يَقُوم (model) | يَقُوم (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l4 | words-1 | أَكُن | Which word did you hear? | Which word did you hear? | أَكُن (model) | أَكُن (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l4 | words-2 | اِمْرَأَة | Which word did you hear? | Which word did you hear? | اِمْرَأَة (model) | اِمْرَأَة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l4 | words-2 | أَنْفَقَتْ | Which word did you hear? | Which word did you hear? | أَنْفَقَتْ (model) | أَنْفَقَتْ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l4 | words-3 | خِدْمَة | Which word did you hear? | Which word did you hear? | خِدْمَة (model) | خِدْمَة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l4 | words-3 | المُسْتَشْفَيات | Which word did you hear? | Which word did you hear? | المُسْتَشْفَيات (model) | المُسْتَشْفَيات (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l4 | words-4 | المَرْضى | Which word did you hear? | Which word did you hear? | المَرْضى (model) | المَرْضى (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l4 | words-4 | السُّيّاح | Which word did you hear? | Which word did you hear? | السُّيّاح (model) | السُّيّاح (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l5 | words-1 | يَبْحَثُون | Which word did you hear? | Which word did you hear? | يَبْحَثُون (model) | يَبْحَثُون (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l5 | words-1 | هُمُوم | Which word did you hear? | Which word did you hear? | هُمُوم (model) | هُمُوم (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l5 | words-2 | يَتَطَوَّع | Which word did you hear? | Which word did you hear? | يَتَطَوَّع (model) | يَتَطَوَّع (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l5 | words-2 | قُرْبَ | Which word did you hear? | Which word did you hear? | قُرْبَ (model) | قُرْبَ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l5 | words-3 | أَحْلام | Which word did you hear? | Which word did you hear? | أَحْلام (model) | أَحْلام (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l5 | words-4 | يَنْتَظِرُون | Which word did you hear? | Which word did you hear? | يَنْتَظِرُون (model) | يَنْتَظِرُون (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l6 | words-1 | العامِّيَّة | Which word did you hear? | Which word did you hear? | العامِّيَّة (model) | العامِّيَّة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l6 | words-1 | اللُّغَة | Which word did you hear? | Which word did you hear? | اللُّغَة (model) | اللُّغَة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l6 | words-2 | نُشَجِّعَ | Which word did you hear? | Which word did you hear? | نُشَجِّعَ (model) | نُشَجِّعَ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l6 | words-2 | يَتَعَلَّم | Which word did you hear? | Which word did you hear? | يَتَعَلَّم (model) | يَتَعَلَّم (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l6 | words-3 | تَغَيَّرَتْ | Which word did you hear? | Which word did you hear? | تَغَيَّرَتْ (model) | تَغَيَّرَتْ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l6 | words-4 | اِنْقَسَمَ | Which word did you hear? | Which word did you hear? | اِنْقَسَمَ (model) | اِنْقَسَمَ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l7 | words-1 | السِّياسَة | Which word did you hear? | Which word did you hear? | السِّياسَة (model) | السِّياسَة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l7 | words-1 | شَكّ | Which word did you hear? | Which word did you hear? | شَكّ (model) | شَكّ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l7 | words-2 | فَصْل | Which word did you hear? | Which word did you hear? | فَصْل (model) | فَصْل (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l7 | words-2 | قِيلَ | Which word did you hear? | Which word did you hear? | قِيلَ (model) | قِيلَ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l7 | words-3 | الانْتِخابات | Which word did you hear? | Which word did you hear? | الانْتِخابات (model) | الانْتِخابات (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l7 | words-3 | النُّوّاب | Which word did you hear? | Which word did you hear? | النُّوّاب (model) | النُّوّاب (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l7 | words-4 | يَهْتَمُّون | Which word did you hear? | Which word did you hear? | يَهْتَمُّون (model) | يَهْتَمُّون (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l7 | words-4 | المُشارَكَة | Which word did you hear? | Which word did you hear? | المُشارَكَة (model) | المُشارَكَة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l8 | words-1 | الثَّقافَة | Which word did you hear? | Which word did you hear? | الثَّقافَة (model) | الثَّقافَة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l8 | words-1 | أَضْرار | Which word did you hear? | Which word did you hear? | أَضْرار (model) | أَضْرار (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l8 | words-2 | سَيْطَرَ | Which word did you hear? | Which word did you hear? | سَيْطَرَ (model) | سَيْطَرَ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l8 | words-3 | تَرْجَمَ | Which word did you hear? | Which word did you hear? | تَرْجَمَ (model) | تَرْجَمَ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l8 | words-4 | رِوايات | Which word did you hear? | Which word did you hear? | رِوايات (model) | رِوايات (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l8 | words-5 | الاسْتِهْلاك | Which word did you hear? | Which word did you hear? | الاسْتِهْلاك (model) | الاسْتِهْلاك (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l9 | words-1 | أَمام | Which word did you hear? | Which word did you hear? | أَمام (model) | أَمام (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l9 | words-1 | واجِبات | Which word did you hear? | Which word did you hear? | واجِبات (model) | واجِبات (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l9 | words-2 | بَدَأَ | Which word did you hear? | Which word did you hear? | بَدَأَ (model) | بَدَأَ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l9 | words-3 | أَنْشِطَة | Which word did you hear? | Which word did you hear? | أَنْشِطَة (model) | أَنْشِطَة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l9 | words-4 | شَرَعَ | Which word did you hear? | Which word did you hear? | شَرَعَ (model) | شَرَعَ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l9 | words-5 | الوَطَنِيَّة | Which word did you hear? | Which word did you hear? | الوَطَنِيَّة (model) | الوَطَنِيَّة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l10 | words-1 | التَّلَوُّث | Which word did you hear? | Which word did you hear? | التَّلَوُّث (model) | التَّلَوُّث (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l10 | words-1 | الشَّمْسِيَّة | Which word did you hear? | Which word did you hear? | الشَّمْسِيَّة (model) | الشَّمْسِيَّة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l10 | words-2 | اِنْتِشارًا | Which word did you hear? | Which word did you hear? | اِنْتِشارًا (model) | اِنْتِشارًا (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l10 | words-2 | نُرَكِّب | Which word did you hear? | Which word did you hear? | نُرَكِّب (model) | نُرَكِّب (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l10 | words-3 | نُحافِظَ | Which word did you hear? | Which word did you hear? | نُحافِظَ (model) | نُحافِظَ (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l10 | words-4 | المِنْطَقَة | Which word did you hear? | Which word did you hear? | المِنْطَقَة (model) | المِنْطَقَة (model) | The right option is the word played (check 5). | no change: correct |
| ak3-l10 | words-5 | المُناخ | Which word did you hear? | Which word did you hear? | المُناخ (model) | المُناخ (model) | The right option is the word played (check 5). | no change: correct |

## Appendix: the seat's gloss-free scan (fix rounds 2 and 3)

Script /tmp/to29/scan.py, rerun over the 73 Listen and answer items at the fix round 3 head; it reads no glosses. For every accepted answer it builds:
- the same answer with أنا added after any lead word, or dropped when the answer has it;
- every core answer (the answer without its lead words: وعليكم السلام, مرحبا, نعم, لا, عفوا) crossed with every lead-word combination the item uses, and the core alone;
- for an answer with لأني, the reason clause alone.

Each candidate not already accepted was judged by hand.

Round 2 accepted three forms with أنا before a fronted time phrase (ak1-c6, ak1-c11, ak1-c12).

Round 3 moved 7 of round 2's 10 class C rejections into the accepted answers under the short-answer rule:
- طالب and نعم طالب (m1-l2);
- أمريكي, طالبة and نعم طالبة (ak1-c1);
- خجول قليلا and نعم خجول قليلا (ak1-c11).

The rescan after the round 3 short answers found one more natural reply, now accepted: (لا) أنا وحدي in ak1-c2.

The 154 candidates left are not accepted, by class:

- A: أنا before a word that is not a verb (a noun, place, time, number or adverb), which makes a different or broken sentence: 70
- B: أنا before the speaker's own possessed noun or عند (أنا اسمي, أنا عندي, أنا تخصصي): colloquial topic and comment, not required (as IV&V ruled for أنا عندي): 5
- C: a bare predicate in an item whose prompt still asks for a full sentence (أكبر إخوتي, ak1-c7, where the superlative sentence is the point and the natural short reply, أكبرهم, is not taught), or وحدي alone, which does not answer "who": 3
- D: the negation lost or reversed (أفهم, أشرب القهوة, لا أنا أحب الصيف), لا put straight before a present verb (لا أسكن وحدي, لا أعتقد ...), or لا straight before an indefinite word, which reads "there is no ..." (لا كتاب, لا صعب): wrong meaning: 23
- E: yes or no doubled, or أنا before a bare yes or no: not natural: 6
- F: أنا before a sentence about someone or something else (هو, هي, هذا, هم, قال, قالت, أمي, عمي, اسمه, متزوج for the uncle, أحسن or صعب for a thing): wrong person: 47

| Lesson | Part | Model | Scan | Candidate | Class |
|---|---|---|---|---|---|
| ab-u10 | listen | نعم هذا كتاب جديد | add أنا | أنا هذا كتاب جديد | F |
| ab-u10 | listen | نعم هذا كتاب جديد | add أنا | نعم أنا هذا كتاب جديد | F |
| ab-u9 | listen | نعم البيت كبير | add أنا | أنا البيت كبير | A |
| ab-u9 | listen | نعم البيت كبير | add أنا | أنا هو كبير | F |
| ab-u9 | listen | نعم البيت كبير | add أنا | نعم أنا البيت كبير | A |
| ab-u9 | listen | نعم البيت كبير | add أنا | نعم أنا هو كبير | F |
| ak1-c1 | listen | أدرس العربية | add أنا | أنا العربية | A |
| ak1-c1 | listen | أسكن في واشنطن | add أنا | أنا في واشنطن | A |
| ak1-c10 | listen | العربية أسهل من الفرنسية | add أنا | أنا العربية أسهل | A |
| ak1-c10 | listen | العربية أسهل من الفرنسية | add أنا | أنا العربية أسهل من الفرنسية | A |
| ak1-c10 | together | نعم هذا أحسن | add أنا | أنا أحسن | F |
| ak1-c10 | together | نعم هذا أحسن | add أنا | أنا هذا أحسن | F |
| ak1-c10 | together | نعم هذا أحسن | add أنا | نعم أنا أحسن | F |
| ak1-c10 | together | نعم هذا أحسن | add أنا | نعم أنا هذا أحسن | F |
| ak1-c11 | listen | أنا خجول قليلا | add أنا | أنا قليلا | A |
| ak1-c11 | listen | أنا خجول قليلا | add أنا | نعم أنا قليلا | A |
| ak1-c11 | listen | الطالبة التي تسكن معي | add أنا | أنا الطالبة التي تسكن معي | A |
| ak1-c11 | listen | الطالبة التي تسكن معي | add أنا | أنا هذه هي الطالبة التي تسكن معي | F |
| ak1-c11 | listen | الطالبة التي تسكن معي | add أنا | أنا هي الطالبة التي تسكن معي | F |
| ak1-c11 | listen | قالت أمي شكرا | add أنا | أنا أمي قالت شكرا | F |
| ak1-c11 | listen | قالت أمي شكرا | add أنا | أنا قالت أمي شكرا | F |
| ak1-c11 | listen | قالت أمي شكرا | add أنا | أنا قالت شكرا | F |
| ak1-c12 | listen | مبروك هذه فرصة كبيرة | add أنا | أنا مبروك | A |
| ak1-c12 | listen | مبروك هذه فرصة كبيرة | add أنا | أنا مبروك هذه فرصة كبيرة | A |
| ak1-c12 | listen | مبروك هذه فرصة كبيرة | add أنا | أنا هذه فرصة كبيرة | F |
| ak1-c12 | together | القرار صعب | add أنا | أنا القرار صعب | A |
| ak1-c12 | together | القرار صعب | add أنا | أنا صعب | F |
| ak1-c12 | together | القرار صعب | add أنا | أنا هو صعب | F |
| ak1-c12 | together | القرار صعب | add أنا | لا أنا القرار صعب | A |
| ak1-c12 | together | القرار صعب | add أنا | لا أنا هو صعب | F |
| ak1-c12 | together | القرار صعب | lead لا | لا صعب | D |
| ak1-c13 | listen | أعتقد أن الحياة هنا سهلة | drop أنا | لا أعتقد أن الحياة هنا سهلة | D |
| ak1-c13 | listen | قال إن الجو بارد | add أنا | أنا قال إن الجو بارد | F |
| ak1-c13 | listen | قال إن الجو بارد | add أنا | أنا هو قال إن الجو بارد | F |
| ak1-c13 | together | قررت أن أبقى هنا | add أنا | أنا أن أبقى هنا | A |
| ak1-c2 | listen | أسكن وحدي | drop أنا | لا أسكن وحدي | D |
| ak1-c2 | listen | أعمل في بنك | add أنا | أنا في بنك | A |
| ak1-c2 | listen | أنظف البيت وحدي | drop أنا | وحدي | C |
| ak1-c2 | together | أمي أستاذة | add أنا | أنا أستاذة | A |
| ak1-c2 | together | أمي أستاذة | add أنا | أنا أمي أستاذة | F |
| ak1-c2 | together | أمي أستاذة | add أنا | أنا هي أستاذة | F |
| ak1-c3 | listen | خالي متزوج | add أنا | أنا خالي متزوج | F |
| ak1-c3 | listen | خالي متزوج | add أنا | أنا متزوج | F |
| ak1-c3 | listen | خالي متزوج | add أنا | أنا هو متزوج | F |
| ak1-c3 | listen | خالي متزوج | add أنا | نعم أنا خالي متزوج | F |
| ak1-c3 | listen | خالي متزوج | add أنا | نعم أنا متزوج | F |
| ak1-c3 | listen | خالي متزوج | add أنا | نعم أنا هو متزوج | F |
| ak1-c3 | listen | عائلة أمي صغيرة | add أنا | أنا عائلة أمي صغيرة | A |
| ak1-c3 | listen | عائلة أمي صغيرة | add أنا | أنا هي صغيرة | F |
| ak1-c3 | listen | عائلة أمي صغيرة | add أنا | لا أنا عائلة أمي صغيرة | A |
| ak1-c3 | listen | عائلة أمي صغيرة | add أنا | لا أنا هي صغيرة | F |
| ak1-c3 | listen | عمي مهندس | add أنا | أنا عمي مهندس | F |
| ak1-c3 | listen | عمي مهندس | add أنا | أنا مهندس | A |
| ak1-c3 | listen | عمي مهندس | add أنا | أنا هو مهندس | F |
| ak1-c3 | together | هم يسكنون في كاليفورنيا | add أنا | أنا عائلتي في كاليفورنيا | F |
| ak1-c3 | together | هم يسكنون في كاليفورنيا | add أنا | أنا في كاليفورنيا | A |
| ak1-c3 | together | هم يسكنون في كاليفورنيا | add أنا | أنا هم يسكنون في كاليفورنيا | F |
| ak1-c3 | together | هم يسكنون في كاليفورنيا | add أنا | أنا يسكنون في كاليفورنيا | F |
| ak1-c4 | listen | آكل الحمص مع الخبز | add أنا | أنا الحمص مع الخبز | A |
| ak1-c4 | listen | أشرب الشاي | add أنا | أنا الشاي | A |
| ak1-c4 | listen | أشرب الشاي | add أنا | أنا شاي | A |
| ak1-c4 | listen | لا أشرب القهوة | lead none | أشرب القهوة | D |
| ak1-c4 | listen | لا أشرب القهوة | add أنا | لا أنا أشرب القهوة | D |
| ak1-c4 | listen | لا أشرب القهوة | add أنا | لا لا أنا أشرب القهوة | D |
| ak1-c4 | listen | لا أشرب القهوة | lead لا لا | لا لا أنا لا أشرب القهوة | D |
| ak1-c4 | together | اسمه سامي | add أنا | أنا اسمه سامي | F |
| ak1-c4 | together | اسمه سامي | add أنا | أنا سامي | A |
| ak1-c4 | together | اسمه سامي | add أنا | أنا هو سامي | F |
| ak1-c5 | listen | الجو بارد اليوم | add أنا | أنا الجو اليوم بارد | A |
| ak1-c5 | listen | الجو بارد اليوم | add أنا | أنا الجو بارد | A |
| ak1-c5 | listen | الجو بارد اليوم | add أنا | أنا الجو بارد اليوم | A |
| ak1-c5 | listen | الجو بارد اليوم | add أنا | أنا اليوم الجو بارد | A |
| ak1-c5 | listen | الجو بارد اليوم | add أنا | أنا بارد | A |
| ak1-c5 | listen | لا أحب الصيف | lead none | أحب الصيف | D |
| ak1-c5 | listen | لا أحب الصيف | add أنا | لا أنا أحب الصيف | D |
| ak1-c5 | listen | لا أحب الصيف | add أنا | لا لا أنا أحب الصيف | D |
| ak1-c5 | listen | لا أحب الصيف | lead لا لا | لا لا أنا لا أحب الصيف | D |
| ak1-c5 | listen | لا أحب المطر | lead none | أحب المطر | D |
| ak1-c5 | listen | لا أحب المطر | add أنا | لا أنا أحب المطر | D |
| ak1-c5 | listen | لا أحب المطر | add أنا | لا لا أنا أحب المطر | D |
| ak1-c5 | listen | لا أحب المطر | lead لا لا | لا لا أنا لا أحب المطر | D |
| ak1-c5 | together | درجة الحرارة اليوم خمس وعشرون | add أنا | أنا خمس وعشرون | A |
| ak1-c5 | together | درجة الحرارة اليوم خمس وعشرون | add أنا | أنا درجة الحرارة اليوم خمس وعشرون | A |
| ak1-c5 | together | درجة الحرارة اليوم خمس وعشرون | add أنا | أنا درجة الحرارة خمس وعشرون | A |
| ak1-c5 | together | درجة الحرارة ثلاثون | add أنا | أنا ثلاثون | A |
| ak1-c5 | together | درجة الحرارة ثلاثون | add أنا | أنا درجة الحرارة ثلاثون | A |
| ak1-c6 | listen | أحب القراءة | add أنا | أنا القراءة | A |
| ak1-c6 | listen | لأني أحب السفر | add أنا | أنا لأني أحب السفر | A |
| ak1-c6 | listen | هو معيد | add أنا | أنا ابن عمي معيد | F |
| ak1-c6 | listen | هو معيد | add أنا | أنا معيد | A |
| ak1-c6 | listen | هو معيد | add أنا | أنا هو معيد | F |
| ak1-c6 | together | عندي أختان | add أنا | أنا أختان | A |
| ak1-c6 | together | عندي أختان | add أنا | أنا عندي أختان | B |
| ak1-c7 | listen | أذاكر كل يوم | add أنا | أنا كل يوم | A |
| ak1-c7 | listen | أذاكر كل يوم | add أنا | نعم أنا كل يوم | A |
| ak1-c7 | listen | أنا أكبر إخوتي | drop أنا | أكبر إخوتي | C |
| ak1-c7 | listen | أنا أكبر إخوتي | drop أنا | نعم أكبر إخوتي | C |
| ak1-c7 | together | عندي امتحان الثانوية العامة غدا | add أنا | أنا عندي امتحان الثانوية العامة غدا | B |
| ak1-c7 | together | عندي امتحان الثانوية العامة غدا | add أنا | أنا عندي امتحان غدا | B |
| ak1-c7 | together | عندي امتحان الثانوية العامة غدا | add أنا | أنا غدا | A |
| ak1-c8 | listen | تخصصي الاقتصاد | add أنا | أنا الاقتصاد | A |
| ak1-c8 | listen | تخصصي الاقتصاد | add أنا | أنا تخصصي الاقتصاد | B |
| ak1-c9 | listen | أذهب إلى العمل مساء | add أنا | أنا مساء | A |
| ak1-c9 | listen | أستيقظ الساعة السادسة | add أنا | أنا الساعة السادسة | A |
| ak1-c9 | listen | أعود إلى البيت الساعة السابعة | add أنا | أنا الساعة السابعة | A |
| ak1-c9 | together | هذا هو الدرس الثاني | add أنا | أنا الثاني | A |
| ak1-c9 | together | هذا هو الدرس الثاني | add أنا | أنا الدرس الثاني | A |
| ak1-c9 | together | هذا هو الدرس الثاني | add أنا | أنا هذا هو الدرس الثاني | F |
| ak1-c9 | together | هذا هو الدرس الثاني | add أنا | أنا هو الدرس الثاني | F |
| ak1-c9 | together | هذا هو الدرس الثاني | add أنا | لا أنا الثاني | A |
| ak1-c9 | together | هذا هو الدرس الثاني | add أنا | لا أنا الدرس الثاني | A |
| ak1-c9 | together | هذا هو الدرس الثاني | add أنا | لا أنا هذا هو الدرس الثاني | F |
| ak1-c9 | together | هذا هو الدرس الثاني | add أنا | لا أنا هو الدرس الثاني | F |
| m1-l1 | listen | بخير الحمد لله | add أنا | أنا الحمد لله | A |
| m1-l1 | listen | بخير الحمد لله | add أنا | أنا الحمد لله بخير | A |
| m1-l1 | listen | وعليكم السلام | add أنا | أنا وعليكم السلام | A |
| m1-l1 | together | بخير شكرا | add أنا | أنا الحمد لله | A |
| m1-l1 | together | بخير شكرا | add أنا | أنا الحمد لله بخير | A |
| m1-l2 | listen | اسمي ليلى | add أنا | أنا اسمي ليلى | B |
| m1-l2 | listen | نعم أنا طالب | add أنا | أنا نعم | E |
| m1-l2 | listen | نعم أنا طالب | lead نعم | نعم نعم | E |
| m1-l2 | together | بخير شكرا | add أنا | أنا الحمد لله | A |
| m1-l2 | together | بخير شكرا | add أنا | أنا الحمد لله بخير | A |
| m1-l2 | together | بخير شكرا | add أنا | مرحبا أنا الحمد لله | A |
| m1-l2 | together | بخير شكرا | add أنا | مرحبا أنا الحمد لله بخير | A |
| m1-l3 | listen | أفهم قليلا | add أنا | أنا قليلا | A |
| m1-l3 | listen | أفهم قليلا | add أنا | نعم أنا قليلا | A |
| m1-l3 | listen | لا أفهم | lead none | أفهم | D |
| m1-l3 | listen | لا أفهم | lead عفوا | عفوا أفهم | D |
| m1-l3 | listen | لا أفهم | add أنا | عفوا لا أنا أفهم | D |
| m1-l3 | listen | لا أفهم | lead عفوا لا | عفوا لا أنا لا أفهم | D |
| m1-l3 | listen | لا أفهم | add أنا | لا أنا أفهم | D |
| m1-l3 | listen | لا أفهم | add أنا | لا لا أنا أفهم | D |
| m1-l3 | listen | لا أفهم | lead لا لا | لا لا أنا لا أفهم | D |
| m1-l3 | together | بخير الحمد لله | add أنا | أنا الحمد لله | A |
| m1-l3 | together | بخير الحمد لله | add أنا | أنا الحمد لله بخير | A |
| m1-l3 | together | بخير الحمد لله | add أنا | وعليكم السلام أنا الحمد لله | A |
| m1-l3 | together | بخير الحمد لله | add أنا | وعليكم السلام أنا الحمد لله بخير | A |
| m1-l4 | together | نعم قليلا | add أنا | أنا قليلا | A |
| m1-l4 | together | نعم قليلا | add أنا | نعم أنا قليلا | A |
| m1-l5 | listen | لا هذا كتاب | add أنا | أنا كتاب | A |
| m1-l5 | listen | لا هذا كتاب | add أنا | أنا لا | E |
| m1-l5 | listen | لا هذا كتاب | add أنا | أنا هذا كتاب | F |
| m1-l5 | listen | لا هذا كتاب | add أنا | لا أنا هذا كتاب | F |
| m1-l5 | listen | لا هذا كتاب | lead لا | لا كتاب | D |
| m1-l5 | listen | لا هذا كتاب | lead لا | لا لا | E |
| m1-l5 | listen | نعم هذا كتاب | add أنا | أنا كتاب | A |
| m1-l5 | listen | نعم هذا كتاب | add أنا | أنا نعم | E |
| m1-l5 | listen | نعم هذا كتاب | add أنا | أنا هذا كتاب | F |
| m1-l5 | listen | نعم هذا كتاب | add أنا | نعم أنا كتاب | A |
| m1-l5 | listen | نعم هذا كتاب | add أنا | نعم أنا هذا كتاب | F |
| m1-l5 | listen | نعم هذا كتاب | lead نعم | نعم نعم | E |
| m1-l5 | listen | هذا باب | add أنا | أنا باب | A |
| m1-l5 | listen | هذا باب | add أنا | أنا هذا باب | F |

## Addendum, 2026-12-25 (TO-59): natural answers added on Listen and answer

Order TO-59 under ruling R-153 U-3, from council 3 finding 3 (cross-review/council-3-user.md). Branch wt/TO-59, commit 156d6e8 (from d6b97e6). This addendum covers every Listen and answer item of the course, Parts Two and Three included (TO-29B's items), since the change is course-wide.

What changed:
- respond() now closes each item's accepted answers under rewrites (src/course/build.ts, naturalForms): each rewrite is applied to every answer the item already took, and again to what it makes, so a new form counts with or without the أنا, نعم or لا its item already took. No rewrite changes the model, so the Hint (the model's first word and length, AF-6 as amended) and the answer line's slots at the start are as before. A form longer than eight words is left out (three were). A rewrite never takes away an Arabic word the prompt names ("Answer no with لم").
- Course-wide rewrites, as data in src/course/natural.ts: أتكلم to أتحدث; يلتقون to يجتمعون; أحسن to أفضل; حتى الآن to بعد at the end of an answer; لا فرق to لا يوجد فرق; العربية to اللغة العربية; الفرنسية to اللغة الفرنسية; بالعربية to باللغة العربية; الأحمر to اللون الأحمر.
- Each item's own rewrites, passed with the item in its lesson file: a time or place word moved where the meaning holds, في before a clock time, and the council's one-off forms (والخبز, شراء, لهم, شاركت without في المبادرة).
- Nine VOCAB entries: أتحدث, والخبز (vocab.ts); اللون, شراء (vocab-ak2a.ts); باللغة (vocab-ak2b.ts); بعد|yet, لهم (vocab-ak3a.ts); يجتمعون, يوجد (vocab-ak3b.ts). Glosses and vowelling are the seat's own.
- Every form's English is the English of the answer it came from, so a drill keeps it where it says the item's English (R-70); three say something a little different and carry their own English: آكل الحمص والخبز ("I eat hummus and bread."), لهم هموم كثيرة ("They have many worries."), شاركت رغبة في التعارف ("I took part to get to know people.").
- No accepted answer was removed, no model text, prompt or audio changed, and no review key changed. Dictation is unchanged: a digest of every dictation in lessons and every one asMode makes (1861) is pinned in src/course/natural.test.ts.

Not accepted, on purpose: a form that changes the meaning (الشاي for القهوة, هو for هي, another city or color); a form that drops what the prompt asks for (وصلت متأخرا, وصلت إلى السوق متأخرا without اليوم, بدأ الجيران يجتمعون without كل شهر); ما سافرت where the prompt asks for لم (ak1-c13); a time phrase moved out of the clause it belongs to (كل شهر before بدأ in ak3-l9, في بوسطن before أريد in ak2-l10); a lone place complement put first (في واشنطن أسكن, في بنك أعمل, في عمان ولدت), which reads as contrastive focus rather than an everyday answer. Considered and left for a later content pass, since they are outside the order's three kinds and each needs a new word: a pronoun for a named noun beyond the council's لهم (لها فوائد وأضرار, ak3-l8), and a verbal noun for أن and a verb beyond the council's شراء (أريد زيارة عائلتي, أفضل السكن في بيت, أريد دراسة الدكتوراه).

Tests: src/course/natural.test.ts (every council form accepted; every form in the table below accepted and nothing else added; the refused forms stay refused; every dictation unchanged and accepting only its sentence; Hints, Done and XP unchanged; the rule itself), and tests/e2e/answers.spec.ts (the course-wide replay takes every new form word by word; a pen pin writes أدرس اللغة العربية, أفضل اللون الأحمر and لم أجد عملا بعد in the app).

### Forms added, by item (138 forms in 37 items)

Item numbers count from 1 within the part. "own" is the item's own rewrite; "course-wide" names the rewrites from natural.ts that made forms in it. (A) marks a form of council 3's finding 3.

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

### Other writing items that took the new forms (26)

The answer pool (TO-44) gives every writing item that asks for a meaning every answer the course accepts for the same English, so these Copy, Trace and Write from memory items take the new forms that say their English. Drills, Today and Keep writing made from these sentences take them the same way (36 sentences). Dictation takes none.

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
