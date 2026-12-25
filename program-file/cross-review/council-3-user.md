# Council 3, seat 05 (user): the sentence line, answers and grading

Build: /home/claude/review3, a clean export at commit d6b97e6, `dist/index.html` opened from disk (file://) in the system Chrome 159 through Playwright, the way the README says to open it in Edge. Sizes: 1368x912 (Surface landscape), 912x1368 (Surface portrait), 390x844 (phone). I used only README.md and docs/, as a new learner would, and did not read src/ or tests/. Criteria: /home/claude/review3-brief/acceptance.md, AF-1 to AF-9.

How I wrote: pen events through Chrome DevTools (pointerType pen, pressure 0.55, a sample every 8 ms). Strokes came from the README's test hook `window.__qalam.skeletonStrokes(word, 2400, 520)`, about twice the pad's size; at that size every dot came back as its own part and every hamza and madda as a stroke (checked by dot count for 20 words and drawn out for 11). Each word was placed at the line's own size (104 px at 1368x912 and 912x1368, 56 px at 390x844) with its right edge at the diamond. Body strokes right to left, then the dots and hamzas; each dot a short dab; about 1 px of jitter. Widths 1.0 unless stated, also 0.7 and 1.3 of the print's width. Wrong words were made by dropping or swapping a letter, or by writing another real word. Speech was faked with two ar-SA voices and an en-US voice, and every utterance was logged, which is how the dictation sentence was "heard". The Claude key stayed empty and api.anthropic.com was blocked.

Load: the host has two cores shared with other agents. The 1-minute load average during my runs went from 0.1 to 8.8 and was above 4 for most of the timed runs. Each time below carries its load. I generated no synthetic load.

## Severity scale

- Critical: blocks release or breaks the owner's stated priority.
- High: does real harm to learning or use; should be fixed before acceptance.
- Medium: noticeable; should be fixed soon.
- Low: polish.

## Verdicts

| Artifact | Verdict | Why, in one line |
|---|---|---|
| A, the sentence line (AF-1 to AF-5) | PARTLY MET, not ready to accept | The no-press line works and feels quick when the next word starts, but a dot added last is cut off on طالب, and a short wrong word gets no check and no message at all. |
| B, answers and grading (AF-6 to AF-9) | PARTLY MET, not ready to accept | Prompts are clear and most natural answers pass, but common natural answers are refused, dictation passes misspellings, and أتحدث was accepted and printed as ثلاث. |

## AF-1 to AF-9

| AF | Verdict | What I did and saw |
|---|---|---|
| AF-1 no Check press | PARTLY MET | Right words set by themselves 1206 to 1385 ms after a rest at Normal, and 18 to 273 ms after the lift of the next word's first stroke (loads 0.3 to 6.2). Check word set a word in 230 ms with the switch off. But a short wrong word (بعد, لهم, أنا in place of أسكن) was never checked: no cue, no slip, for 6 to 8 s (finding 2). |
| AF-2 ink to print, spoken, same line | MET | Each right word turned to Naskh where I wrote it, was spoken from its vowelled form (هِيَ, مِصْرِيَّة), and joined the answer line; the full sentence was spoken at the end. Long sentences lift and restart at the margin: after 5 words at 1368x912, after 3 at 912x1368, after 1 or 2 at 390x844 (`img/council-3-user/phone-two-words.png`). With reduced motion the print had no sweep and full opacity at 150 ms. A word started in the half second before the line lifts is lost (finding 9). |
| AF-3 wrong word, one retry, Show answer | MET | طالت for طالب: marked in place, "Check the dots ... This word has 1 dot. Your ink has 2 dots", retry by writing on the pad set it. مضري twice: "Show answer, or continue", Show answer, Next word. End: "One word was filled in for you. 4 of 6 words right on the first try.", 0 XP, retried word underlined red, filled word red (`img/council-3-user/retry-answer-line.png`). I cannot compare XP and review with build 4 or check R-51, R-52, R-55 from this seat. |
| AF-4 never while pen down, never on too little ink | PARTLY MET | No check while the pen was down (strokes held 2.4 s at Short). The first stroke of أنا alone was not judged in 4 s. Dots held back waited longer on هي, مصرية, مصري, واشنطن (2234 to 2301 ms). But طالب was checked without its dot at the plain pause and missed (finding 1), and the wrong word هذه was checked before its dot (finding 8). |
| AF-5 settings and backup | MET | Grading has "Check words as I write" (on) and Pause Short, Normal (default), Long. Sets after the last stroke: Short 721 and 776 ms, Normal about 1210 ms, Long 2025 ms. Save my progress wrote "autoCheck": false and "checkPause": "long"; Load progress on a fresh profile restored the switch, kept after reload. |
| AF-6 Listen and answer | PARTLY MET | Every one of the 22 prompts I met said in English what to answer and as whom. 42 forms passed first try (with or without أنا, نعم, لا, short answers, a moved subject). 13 natural forms were refused, one of them (والخبز) arguable (finding 3). Done appeared and finished البطالة. The Hint shows the first Arabic word, its transliteration and how many words follow, not "the English of one accepted answer" as AF-6 words it (finding 10). |
| AF-7 dictation accepts only its sentence | PARTLY MET | No other sentence passed in lessons in all three Parts: a dropped أنا, الشاي for القهوة, هو for هي, هو مصري for هو مغربي, أبي for أمي all missed; an added أنا before أسكن got no check at all (finding 2). But misspellings passed as the played sentence: الحمس for الحمص, الى for إلى, واسكن for وأسكن (finding 5). In Today and Keep writing I wrote only the dictations they played (4, all passed first try) and did not try other sentences there. |
| AF-8 audit report and its tests | MET on the learner-visible sample only | Not visible to a learner. What a learner sees held in every item I met: each Listen and answer item had an English instruction and a Hint, and each dictation's revealed text matched its audio (24 dictations). I did not see the TO-29 report or the unit tests. |
| AF-9 a miss names the course word | MET | Named when sure, and right every time (17 different words): هو, أبي, الشاي, اليوم, في, رغبة, متأخرا, ثلاث, أسكن, ماذا, نحن, أحب, يأكل, الطريق, عيد, مصري, and بعد after Check word. Nothing named, never a wrong name, for الحمص for الفلافل, مصري for مغربي, طالب for أنا, اللغة, اللون, شراء, يوجد, يجتمعون. When nothing is named, the slip's Why row blames the dots instead (finding 7). |

## Findings

### 1. A dot added last is cut off on طالب (AF-4)

- Artifact A. Severity High. Size M.
- Steps: Part One, Chapter 1, Write, item 2 (Copy "I'm an Egyptian student and I live in Washington."). Write أنا and let it set. Write the body of طالب, rest about 1.5 s, then add the dot under ب.
- Saw: at Normal the word was checked without its dot 1334 ms after the body and missed ("Try again. No XP for this one."); the dot became the start of the retry. At Short with the dot after 0.9 s, the miss came at 897 ms. With the body alone and no dot, the line showed the plain saffron line and checked at 1403 ms; it never said "Waiting a little longer for any dots or hamza." The same test on هي, مصرية, مصري and واشنطن did show that message and waited 2234 to 2301 ms (loads 6.2 to 8.6). My طالب ink is the font's own shape with the uprights of ط and ل as separate strokes, which is how many hands write them.
- Learner needs: the promise in the docs, that a dot added after the body is still part of the word, to hold on a word as common as طالب.
- Fix: find why طالب's undotted ink counts as having its dot (likely an upright piece counted as a dot) and count only dot-sized pieces off the body for the longer wait. Add طالب, written body first with separate uprights, to the e2e body-then-dots set.

### 2. A short wrong word gets no check and no message (AF-1)

- Artifacts A and B. Severity High. Size M.
- Steps: Part Three, Lesson 5, Listen and write, item 7 ("Answer no, in a full sentence: you haven't found a job yet."). Write لم أجد عملا; each sets. Then write بعد, the natural word for "yet", and rest.
- Saw: no saffron line, no slip, and only "Skip" and "Check word" in the bar for 8.3 s (load 5); screenshot `img/council-3-user/stuck-short-word.png`. Pressing Check word then gave "Different word ... You wrote بَعْدَ" in 138 ms. The same with لهم in نعم لهم هموم كثيرة (item 6), and with أنا written for the dictation أسكن في شيكاغو (Part One, Chapter 1, Listen and write, item 2): nothing in 6 s.
- Learner needs: a verdict on every finished word, or at least a reason for the silence. A learner resting the pen does not know the line has judged the ink too small to be the word asked for, and will wait or start the next word on top of it.
- Fix: once the pen has rested for the longer wait and the ink is a whole piece of word size, check it (the recognizer already names بعد at once). Failing that, say in the bar "Finish the word, or press Check word."

### 3. Natural answers are refused in all three Parts (AF-6)

- Artifact B. Severity High. Size M (content and accepted-answer lists).
- Steps: open the lesson's Listen and write part and write the answer on the item's first try.
  - Part One, Chapter 1, "Answer as Mona: you study Arabic.": أدرس اللغة العربية (miss on اللغة).
  - Part One, Chapter 4, "Answer as Mona: you eat hummus with bread.": آكل الحمص والخبز (miss on والخبز; mild, since the prompt says "with").
  - Part Two, Lesson 3, "Answer that you prefer red.": أفضل اللون الأحمر (miss on اللون). "Answer that you want to buy a gift for your mother.": أريد شراء هدية لأمي (miss on شراء). "Answer as a man, in a full sentence: you arrived at the market late today.": وصلت إلى السوق اليوم متأخرا and اليوم وصلت إلى السوق متأخرا (miss on اليوم).
  - Part Two, Lesson 7, "Answer that you speak three languages.": أتحدث ثلاث لغات (see finding 4).
  - Part Three, Lesson 5, "you volunteer with your friends at a charity": أتطوع في جمعية خيرية مع أصدقائي (miss on في). "you haven't found a job yet": لم أجد عملا بعد (no check, finding 2). "young people have many worries" with نعم لهم هموم كثيرة (no check).
  - Part Three, Lesson 9, "the neighbors began meeting every month": بدأ الجيران يجتمعون كل شهر (miss on يجتمعون). "Answer with لا: there is no difference ...": لا يوجد فرق بين المواطنين أمام القانون (miss on يوجد). "Answer as Lina: you took part out of a wish ...": شاركت رغبة في التعارف (miss on رغبة).
- Saw: the 42 forms in the working log passed; these 13 did not. Each costs the item and sends it to Review.
- Learner needs: an intermediate student answers in their own words. اللغة العربية, اللون الأحمر, شراء, لا يوجد, بعد, أتحدث and a moved time word are everyday MSA, not errors.
- Fix: add these forms to the TO-29 audit and the items' accepted answers; let a time or place phrase move within the sentence; accept the common synonyms (أتحدث, يجتمعون, بعد) where the lesson's own word is not demanded by the prompt.

### 4. أتحدث accepted and printed as ثلاث

- Artifacts B and A. Severity High. Size M.
- Steps: Part Two, Lesson 7, Listen and write, item 6 ("Answer that you speak three languages."). Write أتحدث at the line's size and rest.
- Saw: the word set and was printed as ثلاث in slot 1 on the line and in the answer line (screenshot `img/council-3-user/atahaddath-printed-as-thalath.png`). Writing ثلاث next then missed: "Word 2 is لغات ... You wrote ثلاث."
- Learner needs: the line must never swap the learner's word for another; here a natural answer turns into a confusing miss on a word written correctly.
- Fix: on the sentence line, when the ink fits one accepted word, also run the recognizer the single-word pad uses and refuse the fit when it is sure the ink is a different word; accept أتحدث here (finding 3).

### 5. Dictation passes misspellings (AF-7)

- Artifact B. Severity High. Size M.
- Steps: Part One, Chapter 4, Listen and write, item 4 (plays أُحِبُّ الحِمِّص). Write أحب الحمس.
- Saw: "Every word right on the first try. +3 XP." Also passed: الى for إلى (Part Two, Lesson 3, item 2) and واسكن for وأسكن (switch-off run, copy item).
- Learner needs: dictation is a spelling exercise. س for ص is a different letter, and a dropped hamza is a spelling slip the owner wants to hear about.
- Fix: in Listen and write, after a word passes the shape score, compare letter by letter with the look-alike groups (ص and س, and the hamza seats) and mark the word; for hamza only, a soft note ("Add the hamza on إلى.") without a miss would do.

### 6. Complete words wait the long time, with a message asking for dots that are there

- Artifact A. Severity Medium. Size S to M.
- Steps: Part One, Chapter 1, Listen and write, item 5 ("Answer as a man: you are American."). Write أنا with its hamza and dot, and rest.
- Saw: nothing for 840 ms, then a short dotted line and "Waiting a little longer for any dots or hamza.", and the set at 2138 ms (load 5.3); screenshot `img/council-3-user/wait-longer-complete-word.png`. The first word of 37 of the 53 Listen and answer attempts that set waited 2106 to 2141 ms, among them لا, في, نعم and البطالة, which have no hamza and no missing dots; the other 16 set at 1208 to 1252 ms. Complete مصري waited 2110 to 2239 ms in a copy and in dictation, and لم and الآن 2112 and 2121 ms in a copy in Part Three. Other words set at 1205 to 1385 ms.
- Learner needs: a finished word to set after the pause they chose, and a bar that does not ask for marks already written.
- Fix: base the longer wait on the item's own word or the closest accepted word for this ink, not on the most dots any accepted word could have; word the bar "Waiting in case you add more."

### 7. A miss on a different real word is explained as a dot problem

- Artifact B. Severity Medium. Size S.
- Steps: Part One, Chapter 1, Listen and write, item 7, write أدرس اللغة العربية.
- Saw: title "Check the dots", Why "This word has 5 dots. Your ink has 3 dots." The same for اللون ("0 dots. Your ink has 1 dot"), شراء ("1 dot. Your ink has 6 dots"), يوجد, يجتمعون, والخبز; in dictation الحمص for الفلافل ("Your ink has no dots"), مصري for مغربي, طالب for أنا; and in a trace, مصية for مصرية ("Some dots are not where the model has them").
- Learner needs: AF-9 rightly names nothing when unsure, but the Why row then sends the learner to fix dots on a word that is simply another word.
- Fix: when the shape score is low or the letter count differs from the model, title it "Not this word" and say "This is not the word asked for. Compare with the green model."; keep the dot count for near misses.

### 8. A wrong word's last letter is taken as the next word, and its dot then starts the retry (AF-4)

- Artifact A. Severity Medium. Size M.
- Steps: Part Two, Lesson 3, Listen and write, item 1 (plays كم سعر هذا الشال). Write كم and سعر, then هذه body first and its dot about 0.75 s later.
- Saw: 196 ms after the final ه lifted, the word without its dot missed; the dot, 550 ms after the miss, cleared the ink and the slip and started the retry ("Try again. No XP for this one."), leaving a lone dot (screenshot `img/council-3-user/hadhihi-dot-starts-retry.png`). In another run the slip read "This word has 1 dot. Your ink has no dots."
- Learner needs: to see the miss and the right reason; a dot added after the body belongs to that word.
- Fix: do not end a word on a "next word" stroke while one of its dotted letters has no dot; treat a dot-sized stroke within the missed word's reach as part of it, not as the retry.

### 9. When the line fills, a word started in the next half second is left off the pad and never checked (AF-2)

- Artifact A. Severity Medium. Size S.
- Steps: Part One, Chapter 1, Write, item 2 (Copy, six words) at 1368x912. Write the first five words, resting after each. When the fifth sets, start the sixth at the diamond within about half a second.
- Saw: when the fifth word set, the diamond moved to the far left end (71 px of room) and stayed there 382 to 554 ms before the line lifted (load 6). A word started 200 ms after the set began at that spot, ran off the left edge, stayed there after the lift, and got no check and no message (screenshot `img/council-3-user/line-full-word-left-behind.png`). Started 1000 ms after the set, the same word went to the margin and set in 1347 ms. In five other runs where a word followed a line-filling word within about half a second (All together in Part One chapter 4, Part Two lesson 3 and Part Three lesson 5, Keep writing, and a widths run), that word got nothing.
- Learner needs: the diamond to show where the next word really goes; a word that will not fit should never be offered a spot.
- Fix: when the room left is less than a short word, lift the line at the set (or move the diamond straight to the margin), and treat ink that starts in the lifting line as the first word of the new line.

### 10. The Hint is not the one AF-6 describes

- Artifact B. Severity Medium (for the arbiter: the README describes what was built). Size S.
- Steps: any Listen and answer item, press Hint.
- Saw: "One answer: أَشْرَبُ (ashrab) and 1 more word." AF-6 asks for "the English of one accepted answer". As a learner I found the first word useful to start, and it matches the slots; it never tells me what the whole answer means.
- Learner needs: the brief and the build to agree.
- Fix: either show the English of the hinted answer under the first word, or amend AF-6 to the built behaviour.

### 11. Skip in a sentence skips the whole sentence

- Artifact A. Severity Low. Size S.
- Steps: any sentence item before a miss.
- Saw: the bar offers "Skip" (the whole item, which then counts as missed) and "Check word". "Skip word" appears only after a miss.
- Learner needs: in a dictation, to skip one unknown word and keep writing the rest.
- Fix: label it "Skip sentence" and offer Skip word from the start.

### 12. Portrait leaves the page empty and the line short

- Artifact A. Severity Low. Size M.
- Steps: 912x1368, any sentence item (screenshot `img/council-3-user/portrait-two-words.png`).
- Saw: the pad is 250 px tall as in landscape; about 730 px stay blank under the toolbar, Check word sits 800 px below the line, and the line holds 3 words before it lifts.
- Learner needs: the owner writes in portrait often; fewer lifts and a shorter reach to Check word.
- Fix: in portrait, give the pad a second ruled line or more height, and bring the bar closer.

### 13. XP follows the item's own sentence, not the words written

- Artifact B. Severity Low. Size S.
- Steps: "Answer that you live in Washington." with أنا أسكن في واشنطن.
- Saw: +4 XP, the same as أسكن في واشنطن; the README says 1 plus the words written, up to 6.
- Fix: count the words written, or reword the README.

## What works well

- The line feels quick and natural when writing on: the word before sets within about 0.1 to 0.2 s of lifting the pen from the next word's first stroke, even at load 5 to 6, and right words become print in place and are spoken.
- Body-then-dots on most words: the line waits longer and says so, and أنا with its hamza and dot added late kept them at all three pauses.
- No check ever fired while the pen was down, and a lone first stroke was never judged.
- Retries, Show answer, Next word and the end summary are clear; the answer line marks a retried word and a filled word.
- "You wrote" named the right course word every time it spoke (17 different words) and never a wrong one.
- Prompts in Listen and answer are plain and say as whom to answer; Done appears when a short answer is already complete.
- The switch off behaves as documented, and both settings travel in the backup file.
- Phone width works: the line holds one or two words and lifts cleanly.
- Today and Keep writing use the same line and behave the same: Write from memory and dictation sentences set on a rest (1217 to 1227 ms) and when the next word starts (111 to 273 ms), with the same long wait on a first word (أدرس and ماذا, 2113 and 2115 ms).

## What only the owner's real handwriting can settle

- Whether real ط, ل and ك uprights, lifted separately, trip the longer wait the way my strokes did on طالب (finding 1), and how often dots come more than 2.1 s after the body.
- Whether real short words (لا, في, من, بعد) are judged "too small" often (finding 2), and what word spacing a real hand leaves: the line merges words closer than a quarter of the letter size.
- Whether أتحدث really reads as ثلاث in a real hand (finding 4), and whether real ص and س, and a missing hamza, are told apart (finding 5); my ink is the font's shape, which favours the scorer.
- Whether the pause that suits the owner is Normal or Long, and whether the 2.1 s waits (finding 6) feel slow in practice.
- Whether real ink at 0.7 and 1.3 of the print's width passes as often as mine did (all six words at both widths passed when writing on).

## Limits

- Synthetic ink only: the font's own shape through the skeleton hook, with small jitter, is cleaner than any real hand.
- Chrome 159 on Linux, not Edge on Windows on the Surface; no real pen, no Edge low-latency ink, no real voices (speech was faked, so voice timing is not measured).
- Timing ran under a shared load of 0.1 to 8.8; absolute times will be lower on the owner's machine, but the 1.2 s against 2.1 s pattern held at every load.
- My runner skipped items it had no answer for (most Listen and answer and Write from memory items inside All together, Today and Keep writing) and every non-pen item, so those were seen but not written.
- I sampled lessons rather than walking every item: Part One chapters 1 and 4, Part Two lessons 3 and 7, Part Three lessons 5 and 9 (Listen and write), Write in Part One chapter 1, Part Two lesson 3 and Part Three lesson 5, All together in Part One chapter 4, Part Two lesson 3 and Part Three lesson 5, one Today session and one Keep writing session.
- AF-3's comparison with build 4, the rulings R-51, R-52, R-55, TO-28 thresholds, and AF-8's report and unit tests are outside a learner's view.
- I followed the record shape given in the brief and did not open the earlier council records.

## Working log

- First word set after a rest at Normal: 1214 ms and 1290 ms (a miss) after the last pen-up; the saffron line appears 480 ms after the pen-up and fills for 720 ms. Load 0.12 to 0.35.
- Word set when the next word starts: 18 ms after the lift of the next word's first stroke (load 0.3); six-word copy 105, 109, 54, 55 ms (load 2.7); five-word copy in Part Two 223, 80, 156, 91 ms (load 4.4); six-word copy in Part Three 178, 122, 92, 163 ms (load 4.8); widths 0.7 and 1.3 alternating 70, 112, 74, 166 ms (load 5.4).
- Rest mode, six-word copy at 1368x912: line lifts after the fifth word; the sixth starts at the margin. All right first try, +6 XP. At 390x844 (line 56 px) and 912x1368 (104 px) the same item passed all six words first try, lifting after 1 or 2 words and after 3 words.
- Listen and answer: the first word of 37 of 53 attempts waited 2106 to 2141 ms (complete words such as أنا, لا, أدرس, آكل, الحمص, في, هدية, البطالة, نعم, شاركت), 16 set at 1208 to 1252 ms; later words 1205 to 1385 ms, apart from some words with hamza or madda (أدرس after أنا 2109, أشتري 2113, الآن 2113). Loads 1.4 to 5.
- AF-5 backup: qalam-progress-2026-12-24.json (872 bytes) with "autoCheck": false and "checkPause": "long"; Load progress says "your settings change to the ones in the file"; Replace my progress restored the switch to off, kept after reload.
- Accepted on the first try: أشرب الشاي, الشاي, أنا أشرب الشاي; لا أشرب القهوة, لا لا أشرب القهوة, أنا لا أشرب القهوة; آكل الحمص مع الخبز, أنا آكل الحمص مع الخبز, الحمص مع الخبز; أنا أمريكي, أمريكي; أسكن في واشنطن, أنا أسكن في واشنطن, في واشنطن; أدرس العربية, أنا أدرس العربية; أريد أن أشتري هدية لأمي, أنا أريد أن أشتري هدية لأمي, هدية لأمي; أفضل الأحمر, أنا أفضل الأحمر, الأحمر; وصلت إلى السوق متأخرا اليوم; ولدت في عمان, في عمان, أنا ولدت في عمان; أتكلم ثلاث لغات, ثلاث لغات; كتب الكتاب في فاس, في فاس; تقلق البطالة الشباب, البطالة تقلق الشباب, البطالة (Done); للشباب هموم كثيرة, نعم للشباب هموم كثيرة; لم أجد عملا حتى الآن, لا لم أجد عملا حتى الآن; أتطوع مع أصدقائي في جمعية خيرية, أنا أتطوع مع أصدقائي في جمعية خيرية; شاركت في المبادرة رغبة في التعارف; بدأ الجيران يلتقون كل شهر; لا فرق بين المواطنين أمام القانون. لا alone for "Answer no, in a full sentence" did not finish the item (right). وصلت متأخرا was refused, fairly, since the prompt asks for the market and today.
- Dots held back (body only): هي, مصرية, مصري, واشنطن waited 2234 to 2301 ms with "Waiting a little longer"; طالب 1403 ms, plain. أنا with hamza and dot added after 1.5 s (Normal), 0.9 s (Short), 2.5 s (Long): kept, set 1291, 776, 2025 ms after the last stroke.
- Small ink and pen down (Short): first stroke of أنا only, 4 s rest: no check. Strokes held down 2359, 955, 156 ms: no check while down; set 721 ms after the last lift (load 7).
- Switch off: 4 s rest, no check; Check word 230 ms; two words then one press: set at 426 and 617 ms.
- All together: Part One chapter 4, eight-word dictation أشرب القهوة كل يوم لكن لا أشرب الشاي, first six words set 1206 to 1253 ms (load 5.4; لا fitted at the end of the first line), the seventh, written right after لا filled the line, got nothing; Part Two lesson 3, من الممكن الذهاب إلى السوق غدا, five words set, the sixth (written right after the line filled) got nothing; Part Three lesson 5, يريدون أن يشاركوا في بناء المجتمع, same pattern (بناء waited 2132 ms), and a four-word copy written on (216, 110, 92 ms, then 1357 ms) passed.
- Line full (finding 9): after the fifth word set, the diamond sat at the far left for 382 and 554 ms before the line lifted, and the printed words cleared at about 625 and 800 ms (load 6).
- Body first then the dot on a right هذا (Part Two, Lesson 3, item 1): set 1246 ms after the dot, no early check. On the wrong هذه: early miss (finding 8).
- Today (after finishing Part One, Chapter 1, Listen and write): card "12 items, 8 with the pen: 8 to write from what you have studied, and 2 new words". Written: Write from memory أدرس العربية (أدرس 2113 ms, العربية 1217 ms), ماذا تدرسين (2115, 1225), dictation زميلتي مغربية (247 when the next word started, 1222), dictation أدرس التاريخ الأمريكي في الجامعة (250, 273, 111, then 1226 and 1227). All right first try. Load 5.4 to 6.2.
- Keep writing: dictation أدرس التاريخ الأمريكي في الجامعة written on (219, 150, 88 ms, then 1213 and 1209), الجامعة كبيرة (220, 1226); a six-word dictation written with rests set five words and lost the sixth at the line lift. Load 4.3 to 5.6.
- Phone 390x844: pad 358x136, line 56 px, two words per line, all six right first try (1210 to 1349 ms). Portrait 912x1368: pad 856x250, line 104 px, three words per line, all six right (مصري 2114 ms, the rest 1212 to 1301 ms).
- Widths: writing on at 0.7, 1.3, 0.7, 1.3, 0.7, 1.3 of the print's width: all six right first try. With rests at 1.3, 0.7 alternating: the first five right (وأسكن 2113 ms), the sixth lost at the line lift.
- Reduced motion (Chrome's prefers-reduced-motion): the printed word arrived without the sweep class and at full opacity 150 ms later.
