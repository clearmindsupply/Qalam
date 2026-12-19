# Council 2: intermediate Arabic learner and teacher lens

Build reviewed: /home/claude/wt/REVIEW/dist/index.html, Chrome 1440x960. Screenshots: img/council-2/.

Method and limits. I walked ak2-l3 (overview, New words 1 in full, then Write, Drag and drop, Listen and write, All together) and read the item lists in src/course/alkitaab2a.ts and src/course/words.ts. I opened the Practice tab and the Word quiz, Write from memory and Listen and answer drills. I did not make real pen strokes, so I did not judge scorer fairness. The headless browser has no Arabic voice, so I could not judge audio. The Review queue was empty, so I only judged its framing and its code.

## Verdicts

- Artifact A (ak2-l3 flow): ACCEPT WITH FIXES
- Artifact B (Practice tab): ACCEPT WITH FIXES

## Artifact A: the ak2-l3 flow

What the lesson does well.
- The order runs recognition to production: dialogue, then 4 New words parts (intro cards, then multiple choice), then Write (copy), Drag, Listen and write, and a mixed round.
- Every new word gets an example sentence from the lesson itself.
- Prompts say who is speaking, for example "(a woman speaking)" and "(to a man)". An Al-Kitaab teacher would want exactly that.
- The writing pad shows each target word one at a time, with its own guide lines, and has Show me, Undo and Skip word.

Item counts for ak2-l3.
- Recognition only, no pen: 60 multiple-choice and match items in the 4 New words parts, plus 7 tile and match items in Drag, plus 1 match and 1 tile item in All together.
- Pen items: Write 7, Listen and write 7, All together 6. That is 20 of about 89 items, or about 22%.
- Of the 20 pen items, only 2 recall items in Write and 2 in All together are written from an English cue with no audio. The rest are copy, trace, dictation or "answer" items.

### Ranked improvements

1. HIGH. Writing arrives late and is thin. A learner makes 60 recognition taps before the first pen stroke. Fix: interleave a pen item into each New words part, such as copy each word after its intro and a recall of 3 to 4 words at the part's end. Target at least 40% pen items per lesson.
2. HIGH. There is no connected writing task. Al-Kitaab's written exercises end in a paragraph, a short reply or a message. Every ak2-l3 item is a sentence of at most 5 words. Fix: add a closing "Write 3 to 4 sentences" task per lesson, for example "write what you bought and what you paid". Check it with Free write (Claude) or against a keyword checklist.
3. HIGH. The grammar the lesson names is barely drilled. The goal names كان and أصبح with a predicate in the accusative, من الصعب with a masdar, and من الممكن. The exercises cover each pattern 1 or 2 times. Specific gaps:
   - The dialogue uses من الصعب دفعُ أربعين دولارًا (masdar), but the exercise uses من الصعب أن أدفع.
   - No item makes the learner change person, for example أصبحتُ to أصبحتَ, أصبحتِ or أصبحَ, or make a predicate feminine or plural after كان.
   - No item asks for the predicate ending (طويلًا) as a task.
   Fix: add transformation items, such as "say it for a woman" and "say it about her", and a masdar rewrite.
4. HIGH. Nothing checks comprehension of the dialogue. The conversation sits on the overview and is only reused for example sentences. Fix: add a short "read and answer" item set, for example "Why did Salma reject the blue shawl?" and "How much did she pay?", with answers written in Arabic or chosen.
5. MED. The New words checks are too easy for intermediate learners.
   - The wrong options come from unrelated word types. For 'late' the options were عِيدُ مِيلاد, أَحْضَرَ and سَجّادَة, so a learner can rule them out by part of speech.
   - Intermediate difficulty lives in near forms: وَصَلْتُ, وَصَلْتَ and وَصَلْتِ, or مُزْدَحِمَة and مُزْدَحِم.
   Fix: build distractors from same-root or same-pattern words, and from other persons of the same verb.
6. MED. The gloss leaks the grammar answer into the question: "Which word means 'long (after كان)'?". Fix: put the grammar note on the intro card only, and keep the quiz question as 'long'.
7. MED. The "Write this in Arabic" items in Drag are tile sorting, not writing (5 or 6 tiles, 1 to 2 distractors). The title promises writing, and the part is named in the Write family. Fix: retitle them "Put in order", or use a pen version of the same sentence. Keep tiles for the English direction only.
8. MED. Transliteration is shown inside the Copy prompt, for example "(urīd an ashtarī hadiyya li-ummī)". This is a crutch at this level and hands over the vowels. Fix: hide it by default for Part Two, with a "show transliteration" toggle, as the overview already does.
9. MED. The intro cards and quiz use first-person forms (وَصَلْتُ, أَصْبَحْتُ), but the dialogue uses وَصَلْتَ and أَصْبَحْتُ in different roles. The first form the learner meets differs from the dialogue's. Fix: show the dialogue form on the card and list the other persons beneath it.
10. MED. "Listen and answer" prompts hand over the answer in English ("Answer: red."), so it is translation after listening, not a response. Fix: for at least 2 of 3 items, give only the situation and accept several answers, with a model shown afterwards.
11. MED. Missed multiple-choice items return at the end with the same options in the same order, so they get answered by position. Fix: reshuffle the options and change the question variant on the retry.
12. LOW. Match cards are unvowelled while quiz options are vowelled. Pick one convention per lesson, or add a toggle.
13. LOW. Copy and Trace both appear in Write. Trace of a whole sentence (the only trace item) adds little at intermediate level. Fix: drop sentence trace in Part Two, and use copy then recall.
14. LOW. The overview lists 28 words and the 4 parts show "15 items" with no sense of time. Add an estimated time per part.

## Artifact B: the Practice tab

What works.
- One skill per card, with a pool size shown on each card (for example "657 to draw from").
- Writing drills reuse every writable item in the course.
- Module scope chips let the learner drill Part Two alone.
- Review is a spaced queue (1, 3, 7, 14 and 30 days) fed by misses, and it says so on the tab.

### Ranked improvements

1. HIGH. There is no daily session. The learner has to choose among 9 drills and a scope each time, and Review shows as a banner reading "Nothing to review yet". Fix: add one "Today" button that mixes about 5 Review items, 3 recall writes and 2 dictations, with writing first, and make it the top card.
2. HIGH. The default scope is Whole course. An intermediate learner then draws Alif Baa words and letters into Word quiz and Write from memory (I drew 'I separate, I sort' from a later lesson, and 'to'). Fix: default the scope to the lesson or module the learner has reached, and weight toward recent lessons.
3. HIGH. Scope stops at the module (Part Two is 10 lessons). There is no per-lesson scope, so the learner cannot drill what the class covered this week. Fix: add a lesson picker (or "this lesson and the one before").
4. MED. Writing is not prioritized. Word quiz has the largest pool (1811 items) and is multiple choice. Write from memory has 657 and Listen and answer 161. Word quiz also sits under the "Listening" heading although two of its three variants are reading. Fix: move Word quiz to its own group below the writing groups, or label it "Words", and show writing drills first (already true) with a larger default size.
5. MED. Single-word recall prompts are ambiguous, for example Write in Arabic: "to" has many answers (إلى, لِـ, أن). Fix: show the sentence the word came from, or the part of speech, or accept all valid answers.
6. MED. No "weak spots" drill. Misses go only to Review at fixed intervals, and the learner cannot ask to drill the words they miss most. Fix: a "my misses" scope using the review entries' miss counts.
7. MED. Rounds are small (6 to 10 items) and unbounded in repeat, with no streak or goal. For daily use, add a daily goal (for example 20 items) and a visible streak. This is the one place Duolingo's habit loop is missing.
8. LOW. Listen and answer shows an English target answer ("Answer: you didn't know all this."). It is the same issue as item A10, with only 161 items in the pool.
9. LOW. Free write needs an API key and sits beside the drills with no hint that it is the only open-composition tool. It is the natural home for the composition task suggested in A2, so link to it from the end of each lesson.
10. LOW. The Review empty state gives no way to seed the queue, such as "add this lesson's words". Add a "Start reviewing this lesson" action.

## Count of items by severity

| Severity | Artifact A | Artifact B | Total |
|---|---|---|---|
| HIGH | 4 | 3 | 7 |
| MED | 7 | 4 | 11 |
| LOW | 3 | 3 | 6 |
| Total | 14 | 10 | 24 |

Note on the writing priority. In ak2-l3 about 22% of items use the pen, and none of them is free composition. Al-Kitaab puts written work at the end of each lesson. This build does not yet prioritize writing the way the textbook's written exercises do. A1 and A2 are the biggest levers.
