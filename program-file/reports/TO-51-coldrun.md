# TO-51 cold run: the flow-writing build from the README alone

STATUS (pen pass, ruling R-139): DONE WITH LIMITS. The five measures are taken at both sizes with a substitute ink made only from the README hook `window.__qalam.skeletonStrokes`. Pen grading, Write about it after Done, the Settings checks, Free write, Achievements and the 390 walks of Alif Baa, Part Two and Part Three are done. Friction 2 is confirmed with the pen. Nine new friction points (19 to 27) are in section 10. The ink is not the program's probe ink, so its rates are not comparable with TO-42C.

First status (no ink): PARTIAL. Every part named in B was opened at 1368 and the 390 walk is done, but with no pen ink. The ink tool the order names (reports/TO-42C-data/tools/inks.ts) was lost when the host was replaced in the middle of the run, and it is still missing.

Build tested: 614f1f6 (branch feat/flow-writing). dist/index.html is 1,105,558 bytes, SHA-256 2c3da629236a2af9143ce9773a171d35c652e62ae5c626d9de1924575ae83409. Settings shows "Version 0.2.0, source c8ed055".

## 1. What happened to the run

- At about 23:56 local time (04:56 UTC) on 2026-12-22 the host came back with uptime 0. /home/claude/qalam had been replaced by a fresh clone of main at b2bc183, with only 8 commits. It had no program-file, no worktrees and no node_modules, and /tmp was empty. Chrome went from 153 to 159. The first 40 minutes of my data were gone too.
- 614f1f6 was no longer in /home/claude/qalam. I took the same tree from a scratch clone of the GitHub remote (/tmp/src51) with `git archive 614f1f6 README.md docs dist`. I did not fetch into the repo. I installed playwright-core 1.65.1 in a scratch folder (/tmp/s51) and drove /usr/bin/google-chrome with it.
- Later, someone else restored program-file into /home/claude/qalam, added a node_modules link and a worktree at /home/claude/wt/FLOW (1721bfd, "restore records after the environment replacement (R-138)"). The restored TO-51.md is the same text. reports/TO-42C-data/tools/ is still missing, so the pen tool cannot be used.
- Before the reset I had used inks.ts for a few minutes. The four samples from that time are in section 4, marked as single samples. Their data files were lost.

## 2. How I tested

- The app was opened from disk (file:///tmp/cold51/dist/index.html) in headless Chrome, first at 1368x912 and then at 390x844. Each size had its own saved profile, so progress carried from part to part.
- Headless Chrome has no voices, so I put in a stand-in speech engine with Edge's two Saudi Arabic natural voices (Hamed, Zariyah) and an English voice. It records every line the app speaks and how long it takes. The app found both voices and used them.
- Every request to https://api.anthropic.com was mocked: a 200 "OK" reply for one Test connection and a 401 for the other. All other network requests were blocked. No real Claude call was made.
- Pen items were opened, screenshotted and skipped. Tap items (word checks, Match, Build a word, Build a sentence) were answered as a learner would: from the cards and slips seen earlier, with some wrong answers on purpose and retries from what the slip said.
- I could not read src/ or tests/, so the walker found its way around the screens by their visible text and roles.

## 3. Coverage (acceptance 1)

| Part | 1368x912 | 390x844 |
|---|---|---|
| Alif Baa Unit 2 (ب ت ث): New words, Write, Drag and drop, Listen and write, All together | all walked to the summary | not repeated |
| Part One, Chapter 1: New words 1 to 4, Write, Drag and drop, Listen and write, All together | all walked to the summary | New words 1, Write, Drag and drop, Listen and write, All together walked |
| Part One, Chapter 1: Write about it | opened, stops at Done (needs ink) | opened |
| Part Two, Lesson 1: New words 1 to 5, Write, Drag and drop, Listen and write, All together | all walked to the summary | |
| Part Two, Lesson 1: Write about it | opened, stops at Done | |
| Part Three, Lesson 1: New words 1 to 5, Write, Drag and drop, Listen and write, All together | all walked to the summary | |
| Part Three, Lesson 1: Write about it | opened, stops at Done | |
| Today | walked to "Today complete" | walked to "Today complete" |
| Review (Review now) | walked a round of 10 | |
| Keep writing | 8 items, then Finish | |
| Settings: Check words as I write on and off, pause Short, Normal, Long | set, reloaded, kept | screenshot |
| Save my progress, Load progress | saved, loaded back, confirm text read | |
| Claude key and Test connection (mocked) | ok and 401 replies, key gone after reopen | |

Alif Baa Unit 1 has no New words part, as the README says. I used Unit 2 because it has every part. Every part named in B exists in this build.

## 4. The five measures

Filled in by the pen pass (section 10), with the substitute ink. All five were taken while the host was quiet, before the load from other work rose: 1 min load 0.00 to 0.95 on 2 cores, no synthetic load. Uptime before and after each run is in each M-*.jsonl (fields u0 and u1). Pause Normal unless a row says otherwise. Ink sizes 0.7, 1.0 and 1.3 of the print's width, in turn.

| Size | Measure | Result | Load (1 min) | Uptime |
|---|---|---|---|---|
| 1368x912 | 1. Wrong word, next word at once (n = 37 wrong words) | Accepted 0. Split wrongly 14: 13 took the next word into the wrong one, 1 was cut short. By size: 0.7, 6 of 9; 1.0, 7 of 19; 1.3, 1 of 9 | 0.07 to 0.49 | 4,117 to 5,775 s |
| 390x844 | 1. Same, wrong word first on the line (n = 36) | Accepted 0. Took the next word 13 (0.7, 7 of 13; 1.0, 2 of 12; 1.3, 4 of 11) | 0.00 to 0.38 | 5,783 to 7,408 s |
| 1368x912 | 2. Next-word split, right word then next at once (n = 23) | 22 judged right, 1 judged wrong. Judged 59 ms (median, max 71) after the next word's first pen-up, which is 566 ms (445 to 1,553) after its pen-down. 0 of 22 within 400 ms of pen-down | 0.14 to 0.95 | 7,435 to 7,939 s |
| 390x844 | 2. Same (n = 40) | 32 judged right, 8 judged wrong. Judged 57 ms (median, max 148) after the first pen-up, 401 ms (275 to 1,146) after pen-down. 16 of 32 within 400 ms of pen-down | 0.37 to 0.70 | 7,964 to 8,427 s |
| 1368x912 | 3. Single pad, Check to grade (n = 31) | Median 84 ms (48 to 330). Right after a part opens, 9 of 11 first checks were graded before the "different word" check was ready. Later items: 5 of 20 | 0.08 to 0.74 | 9,596 to 10,250 s |
| 390x844 | 3. Same (n = 33) | Median 65 ms (47 to 239). First checks graded before ready: 2 of 11. Later items: 1 of 22 | 0.03 to 0.79 | 10,274 to 10,757 s |
| 1368x912 | 4. Wrong word left to rest, pen-up to miss mark (n = 24) | 22 marked: 8 at about 1.2 s, 14 at about 2.1 s (median 2,107 ms). 2 accepted | 0.20 to 0.53 | 8,466 to 8,712 s |
| 390x844 | 4. Same (n = 24) | 19 marked: 4 at about 1.2 s, 15 at about 2.1 s (median 2,108 ms). 5 accepted | 0.33 to 0.52 | 8,949 to 9,152 s |
| 1368x912 | 5. First word, pen-up to check: Short / Normal / Long | Short: median 711 ms, 5 of 25 at 1.23 s. Normal: median 1,209 ms, 16 of 62 at 2.1 s (and one at 0.67 s). Long: median 2,011 ms, 7 of 15 at 3.5 s | 0.14 to 0.95 | 4,447 to 9,449 s |
| 390x844 | 5. Same | Short: median 707 ms, 8 of 24 at 1.23 s. Normal: 13 of 30 at about 1.2 s and 17 at about 2.1 s (median 2,105 ms). Long: median 2,009 ms, 6 of 15 at 3.5 s | 0.00 to 0.80 | 5,783 to 10,939 s |

How each was taken is in section 10.2. The first-stroke times that measure 2 depends on are in section 10.1.

Samples from before the reset. They were made with inks.ts at 1368 only, at load about 1.0 to 1.6 (uptime 2 h 22 min). These are single samples, not measures, and their files are gone:

- Trace و, Unit 1, bsim ink at scale 1: graded 85, "Nice work". The letter name وَاو was spoken after the grade.
- Copy pads, Unit 2 New words, six words: all graded 99. Check to grade for بيوت took 46 ms. The pad gate log showed a 177 ms wait on the first item while it built 3 word models, then 3 ms on the second item.
- Sentence line, first word أنا of "أنا طالب مصري وأسكن في واشنطن", pause Normal (1.2 s by Settings): from the last pen-up, the saffron cue appeared after 841 ms and the word turned to print, and was spoken, after 2,109 ms. That is almost a second longer than the Normal setting. The docs say the wait runs longer when the ink has fewer pieces than the word could need. The probe ink there was about 1.2 times the print's width, because I had not yet scaled it to the print.

## 5. Friction list

Severity uses the order's four levels. All paths are under reports/TO-51-data/.

1. **Skipped writing earns writing badges and counts.** Where: Alif Baa Unit 2 Write with every item skipped, then Part One Chapter 1 and Part Three Lesson 1, then Keep writing. What happened: "Letters ب ت ث. New badge. You wrote every letter in this group." appeared after a Write part where nothing was written (the saved stats show pen: 0). "Sentences written: You have written 16 sentences" appeared, and later 52, though every sentence was skipped. Keep writing ended with "Keep writing: 8 written" after 8 skips. Expected: badges and "written" counts only for words that were actually written and passed. Screenshots: F-1368-02-letters-badge-after-skipping.png, F-1368-01-u2-write-all-skipped-summary.png, B-1368-ak1-together-001-badge.png, D2-1368-05-keepwriting-finish.png. Severity: misjudges an answer.

2. **Show me this word draws the hamza before the alif.** Where: Part One Chapter 1 Write, first item, word أنا. What happened: the hamza is drawn first (200 to 600 ms), then the alif under it, then the rest. The README says to start a word that begins with أ with its alif, not its hamza, because a hamza written first is taken into the word before. Expected: Show me draws the order the README asks for, alif first and marks last, as features.md says ("dots last"). Screenshots: C-1368-showme-Showmethisword-200ms.png, -600ms, -1200ms, -2500ms. Severity: misjudges an answer. This is likely but not confirmed: a learner who copies this order while writing on would get a miss on a later word like أسكن. It needs the pen to confirm.

3. **A Copy item's prompt and model disagree.** Where: Part One Chapter 1 Write, item 6. What happened: the prompt says Copy "I live in Chicago." (askun fī shīkāghū), but the model to copy is أنا أسكن في شيكاغو with أنا highlighted. The pad's screen-reader label says "Copy أسكن". Expected: the transliteration, the label and the model all show the same sentence. Screenshot: B-1368-ak1-write-006-line-open.png. Severity: slows or confuses.

4. **Listen and answer shows one fixed answer length, and it does not match the hint.** Where: Part One Chapter 1 Listen and write, "Answer that you live in Washington." What happened: the answer line shows 4 word slots. Hint says "One answer: أَسْكُن (askun) and 2 more words", which is 3 words. The README says a short answer such as في واشنطن also counts. Expected: the slots do not suggest one length, or they match the hint. Screenshots: C-1368-hint-open.png, B-1368-ak1-listen-006-line-open.png, B-390-ak1-listen-006-line-open.png. Severity: slows or confuses.

5. **Today's two new-word checks ask about words the learner has never been shown.** Where: Today at both sizes. What happened: at 1368, "Which word means 'women, the woman'?" and "What does this word mean? البَرْلَمان" came from Part Three Lesson 2, which was not started. No card came first. At 390, "Which word means 'you study (to a woman)'?" and "Which word did you hear?" (جامعة) came from New words parts not yet done. Expected: a new word is shown on its card before it is checked, or the check says it is a first look. Screenshots: D-1368-today-011-choose-graded.png, D-1368-today-013-choose-graded.png, D-390-today-011-choose-graded.png, D-390-today-013-choose-graded.png. Severity: slows or confuses.

6. **An item's opening audio plays behind a celebration page and is not played again.** Where: a badge or level page that opens on top of the first item of the next part. Seen with the Part One Chapter 1 All together dictation (played under "Sentences written"), the Part One New words 4 card التاريخ (played under "Daily goal") and the Part Three Lesson 1 All together dictation (played under "Level 3"). What happened: when the learner taps Continue, the item is silent and Play has to be tapped. Expected: the item speaks when it can be seen. Screenshots: B-1368-ak1-together-001-badge.png, then B-1368-ak1-together-002-line-open.png. Severity: slows or confuses.

7. **The Today card does not change after Today is done.** Where: home, Course tab, after "Today complete". What happened: the card still says "12 items, 10 with the pen ... Start today" with nothing to show it is done. Later the same day it said "9 with the pen". Expected: the card shows Today is done, and its text stays the same all day as the README says. Screenshot: D2-1368-01-home-after-today.png. Severity: slows or confuses.

8. **Show me this word does nothing on Listen and answer.** Where: Part One Chapter 1 Listen and write, Listen and answer items. What happened: the button is shown and can be tapped, but nothing is drawn, even after 2 s. Expected: hide it, or say why it is off for this kind of item. Screenshots: C-1368-showme-listen-answer-0.6s.png, C-1368-showme-listen-answer-2.1s.png. Severity: slows or confuses.

9. **Check words as I write was found off when I never turned it off.** Where: Settings, Grading, in the main 1368 profile, after the full walk. What happened: the switch was off and the pause choice was hidden. Two replays of the same walk on fresh profiles kept it on (E-autocheck-replay.jsonl), so I could not find the cause. If it is real, the sentence line stops checking by itself and the learner would not know why. Expected: the setting changes only when the learner changes it. Screenshot: E-1368-settings-01-grading.png. Severity: slows or confuses. Seen once, not reproduced.

10. **Write does not start with a trace.** Where: Write in Part One Chapter 1 and Part Three Lesson 1. What happened: the first item is a five- or six-word Copy, and the Trace comes second. features.md says Write is trace, copy, then write from memory. Expected: the easiest item first. Screenshot: B-1368-ak1-write-001-line-open.png. Severity: slows or confuses.

11. **Skipping a dictation never shows what was said.** Where: every Listen and write item. What happened: Skip moves straight to the next item, and the sentence that was being played is cut off. It comes back at the end of the part, but the learner never sees it. Expected: Skip shows the sentence and its meaning, as a check does. Screenshot: B-1368-ak1-listen-001-skipped.png. Severity: slows or confuses.

12. **Praise and XP for a part with nothing answered.** Where: the summary of any part where every item was skipped. What happened: "أحسنت", "+5 XP" and "First try 0%". Expected: no praise when nothing was done. Screenshot: F-1368-01-u2-write-all-skipped-summary.png. Severity: cosmetic.

13. **Two full stops in slips.** Where: Build a sentence slips at both sizes. What happened: the text reads means “I'm an Egyptian student.”. with a full stop inside the quote and one after it. Screenshot: B-390-ak1-drag-003-bank-graded.png. Severity: cosmetic.

14. **On the phone, the daily goal pill is an empty ring with no number.** Where: home at 390, before any XP. Expected: a number or label, as at 1368 ("0 of 60 XP"). Screenshot: A-390-01-first-screen.png. Severity: cosmetic.

15. **A failed Test connection says "Check it in Settings" inside Settings.** Where: Settings, Claude, after a 401 (mocked). Screenshot: E-1368-settings-10-test-connection-401-mock.png. Severity: cosmetic.

16. **"th as in think" is spoken when its Match card is tapped.** Where: Unit 2 Drag and drop, letters to sounds. What happened: the English card was read aloud, while the "b" and "t" cards stay silent. features.md says transliteration such as "th" is not spoken. The speech log is in B-1368-u2-drag.jsonl. Screenshot: B-1368-u2-drag-01-match-wrong.png. Severity: cosmetic.

17. **The Hint's Arabic word touches its speaker button.** Where: Listen and answer, Hint open, at 1368. Screenshot: C-1368-hint-open.png. Severity: cosmetic.

18. **README and docs against the first screen.** The README says Today is "about 12 items" with "2 new word checks". A new learner's first screen says "5 items, 5 with the pen: 5 to write from this unit. The next new words come in a later unit." features.md explains why, but "the next new words come in a later unit" is an odd first line before any lesson. features.md also points a learner to "the CHANGELOG ... Known limits" and "ruling R-113", which a learner cannot see. Screenshots: A-1368-01-first-screen.png, A-390-01-first-screen.png. Severity: cosmetic.

Checked and fine: wrong-answer slips on word checks, Match and Build a sentence say what the answer is, what was chosen and why. The retry is clear and the options are shuffled. A second miss offers Show answer. Skipped items come back once at the end of the part. Single letters are spoken by name (بَاء, تَاء مَرْبُوطَة), and words and sentences from vowelled text. The answer word in a slip writes itself in over about one second. At first I thought it was cut off, but by 1.2 s it is whole (C-1368-slip-0-300ms.png, -1200ms.png). Load progress names the file and says what it will replace before it asks. The Claude key is not in the progress file and is gone after a reopen.

## 6. For the owner's own test (only his pen and hand can settle these)

- With his normal writing, does each word on the sentence line turn to print in place, and is the next word split off cleanly? Try narrow, normal and wide writing, and note any word cut short or joined to the next.
- When a word is checked as he starts the next one, does it come within about 400 ms, or does the line feel slow?
- After pen-up on the first word of a sentence, how long until it is checked at Short, Normal and Long? Does Normal feel like 1.2 s or closer to 2 s?
- Write a wrong word and keep going: is it caught, how fast does the red mark come, and do the faint strokes of the next word stay his?
- Words that start with أ (أسكن, أدرس, أتمنى) in the middle of a sentence: write the alif first, then try copying Show me's order, hamza first. Does either one cause a miss?
- On single-word pads, tap Check right after a part opens. Does the grade come at once, and does a different course word ever pass?
- In Listen and answer, does a short answer like في واشنطن count even though the line shows four slots?
- The first Copy item in Write is a six-word sentence. Is it fine as the first thing he writes?
- In Settings, is Check words as I write still on after a few days of normal use?
- In Write about it, with his own key, does Check with Claude read his page and box the mistakes on his ink?
- In Edge on the Surface, are the Arabic voices the Saudi natural ones, and does audio ever play behind a badge page?
- Pen check: pressure, tilt, eraser end and palm rejection with his real pen.

## 7. Not tested

- Every pen action, at both sizes: tracing, copying and writing from memory on pads, the sentence line, retries on pen items, the "You wrote" row, a different word on a single pad, the eraser and undo on real ink, and Pen check readings. The ink tool named in the order is gone. I did not make my own ink, because the order allows ink only through that tool.
- The five measures, at both sizes (section 4).
- How Check words as I write on or off, and pause Short, Normal and Long, change what happens on the sentence line. I tested only that the settings change, survive a reload and go into the backup file.
- Write about it after Done (the comparison and "I wrote this" or "Not yet"), and Check with Claude on a page. Done stays disabled until there is ink.
- Free write with Claude, and Practice these.
- Real Edge, the Surface, Windows voices, low-latency ink and the installer. Speech used a stand-in engine, so its timings are not Edge's.
- Practice drills other than Keep writing and Review. They were listed but not run.
- Achievements: the badge pill was found but my tap did not open the page in that run.
- Alif Baa at 390, and Part Two and Part Three lessons at 390.

## 8. Repo state (acceptance 5)

- I did not edit, commit or push anything, and I did not fetch into the repo. 614f1f6 came from a scratch clone in /tmp.
- `git status` in /home/claude/qalam now shows `?? node_modules` and `?? program-file/`. The node_modules link (to /home/claude/wt/FLOW/node_modules) and the restored program-file are not mine. Mine are only program-file/reports/TO-51-coldrun.md and program-file/reports/TO-51-data/. /home/claude/wt/FLOW is clean. The repo I started on, at 2501748 with about 60 worktrees, no longer exists on this host. My baseline of it was lost with the reset, and the baseline after the reset is in TO-51-data/git-baseline-after-reset.txt.

## 9. Files

- This report: /home/claude/qalam/program-file/reports/TO-51-coldrun.md
- Data and screenshots: /home/claude/qalam/program-file/reports/TO-51-data/ (about 1,550 screenshots and one .jsonl log per part). Names start with A (setup), B (walk; the size and part are in the name), C (probes), D (Today, Review, Keep writing), E (Settings), F (the skip-badge repro).
- The probe scripts I used: TO-51-data/tools/ (the walker, part runner, Settings and backup test, Show me and slip probes). They expect /tmp/cold51 and a playwright-core install, and they do not make ink.
- Scratch copies deleted at the end: /tmp/cold51, /tmp/src51, /tmp/s51.

## 10. PEN PASS (ruling R-139)

Run on 2026-12-23, 06:00 to 08:45 UTC, on the same build (614f1f6, SHA-256 2c3da629…3409) from a fresh scratch clone, in Chrome 159 with real pen events. I did not read src/ or tests/. The only hook used for ink is the one the README names. While the measures ran the host was quiet (load under 1). From about 08:00 UTC other work on the host pushed the 1 min load to 2.5 to 5.3, so the pen walks in 10.3 ran at that load. Uptime grew from 1 h 08 min to 3 h 48 min with no restart.

### 10.1 How the ink was made

- `window.__qalam.skeletonStrokes(word, padWidth, padHeight)` returns the word's skeleton at the pad's own layout, in pieces. That is the only source of ink.
- Pieces that meet end to end (within 5 px) are joined into one pen stroke. Joining starts from the rightmost piece, and an alif runs top to bottom.
- Small separate pieces (under 0.17 of the font size: dots and hamzas) are written after the body, right to left, as a slow writer does. A one-point dot becomes a short 4-point dab.
- Every third point is kept. Then a smooth wobble of 1% of the font size and 0.5 px of noise are added, and the pressure varies between 0.45 and 0.55.
- The "Show me order" variant writes the first mark (the hamza) before the body. I used it only for friction 2.
- **Sentence line:** each word is scaled evenly so its width is 0.7, 1.0 or 1.3 times the width of the same word in print at the line's size, measured in the app's own font. Its bottom sits on the line (the baseline plus the word's descent). Its right edge is at the diamond, or, when writing on, one gap of 0.3 of the font size left of the word before.
- **Single pads:** the pad's own layout of the word is the print's size (1.0), scaled about the word's centre and baseline.
- **Pen events:** real pen events (pointerType pen, with pressure and tilt) go through Chrome's input system. Points are about 4 ms apart plus delivery time. There are 140 ms between body strokes and 220 ms before each dot. With this speed, the first stroke of a word took 386 to 1,483 ms at 1368 (median 513) and 227 to 1,089 ms at 390 (median 341). That stroke time is the "pen-down" part of measure 2.

### 10.2 How each measure was taken

The scripts are in TO-51-data/tools (measure.mjs, pad.mjs, pen.mjs). I used Copy sentences from the Write parts of Part One chapters 1 to 13 and Part Two lessons 1 to 10, and skipped trace and memory items. Each word's judgment time was read from page events: the answer-line word getting its "set" class, the red miss cue appearing, and the pen's pointerdown and pointerup.

1. **Wrong word, then the next word.** I wrote another course word in place of the expected one, then the next word 200 ms later.
   - A wrong word counts as accepted if the line set it as right.
   - It counts as "took the next word" if the red miss line reached past the wrong word's ink into the next word's ink, by more than half a gap.
   - It counts as "cut short" if the miss line covered less than two thirds of the wrong word.
   - After a miss I pressed Skip word and watched whether the next word was checked by itself.
   - Steps taken after a merge in the same sentence were dropped, because the line and my count no longer matched. That left 37 clean samples at 1368 (from 42) and 36 at 390.
   - At 390 the line holds one or two words, so there the wrong word was always the first word on the line.
2. **Next-word split.** A right word, then the next word 200 ms later. I timed from the next word's first pen-down, and from its first pen-up, to the moment the earlier word was judged. 23 samples at 1368. At 390 there were 40 samples, with the pair at the start of the line.
3. **Single pads.** New words parts of Part One chapters 1 to 11: the card opens, I tap Write it, write the word at once, and tap Check. Check to grade is the time from the tap to the moment Continue or Try again appears (measured in the page, frame by frame).
   - To tell whether a grade came "before ready", I read `window.__qalam.padGateLog`, which is on the same `__qalam` object the README documents.
   - "Before ready" is an entry with outcome "late", late "models" and built 0: the word models behind the "different word" check had not been built, so the shape grade stood alone.
   - A right answer shows no difference on screen. All 64 right answers were graded 91 to 100.
4. **Wrong word left to rest.** A wrong first word, then no more ink. I timed from its last pen-up to the red miss cue.
5. **First-word wait.** A right first word, then no more ink. I timed from its last pen-up to the word turning to print, at Short, Normal and Long set in Settings, with Check words as I write on.

### 10.3 Pen grading through the parts

- **1368, Part One chapter 1, New words 1:** all six copy pads were graded 98 to 100. A different word on purpose (مغربية for تسكنين) got "59, Different word ... You wrote مَغْرِبِيَّة". The retry was "99, Right on the retry". Screenshots: G-1368-ak1-nw1-006-pen-pad-graded.png and -pen-pad-retry.png. My first run wrote the six memory pads wrongly (a bug in my script read the label "Write from memory" as the answer), so those grades are not counted.
- **1368, Write:** five of the six Copy sentences were right on the first try, every word, at all three sizes. In the sixth, the last word was written off the left edge because my script did not wait for the line to lift, so I don't count it. On the Trace "هي مصرية", a wrong word on purpose gave "Check the dots ... Word 2 is مِصْرِيَّة", then "Right on the retry" and "1 of 2 words right on the first try". The summary said 43% first try. File: G-1368-ak1-write.jsonl.
- **1368, Listen and write:** these dictations were right: أنا طالب مصري, هي مصرية, هو مغربي. In Listen and answer:
  - "Answer as a man: you are American." with أنا أمريكي: right.
  - "Answer that you live in Washington." with only في واشنطن: right, "Answer: في واشنطن". So a short answer does count even though the line shows four slots. Friction 4 stays as a display point only.
  - "Answer as Mona: you study Arabic." with أدرس العربية: right.
  - Two dictations used audio from the item before, my script's error, so they are not counted. Screenshot: G-1368-ak1-listen-006-pen-line-end.png.
- **390, Alif Baa Unit 2 Write:**
  - The traces of ب and ت were graded 82 and 84.
  - A wrong word on purpose for ث gave "Check the dots"; the retry gave 99.
  - The copies of ي, باب and بيت and the memory item توت were graded 98 to 100.
  - Summary 86% first try. File: G-390-u2-write.jsonl.
- **390, Part Two lesson 1 and Part Three lesson 1, Write (second run, waiting for the line to lift):**
  - Every Copy sentence was right on the first try, every word, at 0.7, 1.0 and 1.3: four sentences in each lesson, including the 8-word أنا أتمنى أن أجد شقة قريبة من الجامعة.
  - Traces written at 1.3 missed first and passed on the retry at 1.0. A trace keeps position and size, so this is expected.
  - Files: G2-390-ak2-write.jsonl, G2-390-ak3-write.jsonl. A first run without the lift wait is in G-390-ak2-write.jsonl and G-390-ak3-write.jsonl; its misses are my script's, not the app's.
- **Write about it after Done (1368, no key):**
  - Done turned on once there was ink. It showed "Compare with the lesson" with the four lesson sentences, vowelled.
  - I marked 2 "I wrote this" and 2 "Not yet". Finish showed "You wrote 2 of the lesson's 4 sentences", +11 XP.
  - The lesson page then said "Wrote 2 of 4 sentences".
  - Screenshots: H2-1368-01-after-done.png, H2-1368-03-finished.png.
- **Write about it with a key (mocked):**
  - With a key, Check with Claude replaces Done.
  - The mocked reply could not be read, and the page said "The check did not go through. Claude's reply could not be read. Try again." It offered Try again, Settings and "Compare with the lesson instead". That is clear.
  - The request (112 KB, holding the page image) went only to the mock.
  - Screenshot: H-1368-05-compose-claude-mock.png.
- **Free write (mocked):** Check with Claude stays off until there is ink. After ink, the mocked reply gave the same clear "did not go through" message. Screenshot: H-1368-12-freewrite-checked-mock.png.
- **Achievements:** the badge pill opens #/achievements/badges, with the level, streak, daily goal and every badge group. Screenshot: H-1368-13-achievements-full.png.
- **Settings and the sentence line:**
  - Pause Short, Normal and Long each change the first-word wait as measure 5 shows.
  - Check words as I write off: see friction 25.
  - Friction 9 did not come back. Check words as I write stayed on through the pen walks, and in three fresh-profile replays.

### 10.4 Friction 2 re-checked with the pen

- Show me this word draws أسكن hamza first (P3-1368-showme-askun2-150ms.png to -3000ms.png), as it does أنا.
- **أنا as the first word, in Show me's order, then طالب at once:** right, 3 of 3.
- **أنا, then أسكن with its hamza first (Show me's order) without resting:** marked wrong 3 of 3. The two words were judged as one: "59, Check the dots ... Word 1 is أَسْكُن ... Your ink has 3 dots". Screenshot: P3-1368-hamza-askun-hamza-first-0.png.
- **The same with the alif first:** right, 3 of 3 (P3-1368-hamza-askun-alif-first-0.png).

So friction 2 is confirmed as a misjudge for a word starting with أ in the middle of a sentence. The same slip also shows friction 3 from the other side: after the merge the app took word 1 to be أسكن, while the model highlights أنا.

### 10.5 New friction points

19. **A wrong word followed at once by the next word swallows the next word about a third of the time.** Where: the sentence line, writing on without resting. What happened: in 13 of 37 at 1368 and 13 of 36 at 390, the wrong word and the next word were judged as one.
    - The red line and the green model stretch over both words, and the slip counts both words' dots ("Your ink has 7 dots").
    - The miss comes 3.5 to 7 s after the next word was started (median 5.4 s at 1368), instead of at once.
    - After Skip word nothing is left for the next word, so the learner has to write it again.
    - It happened most with narrow writing: 6 of 9 at 0.7 at 1368, against 0 of 9 at 1.3.

    Expected: the next word stays its own word and is checked on its own. Screenshot: M-1368-D1a-001-w1-wrong-next.png. Severity: misjudges an answer.

20. **On the phone, a right word followed at once by the next word is marked wrong 1 time in 5.** Where: the sentence line at 390, the first two words written without resting. What happened: 8 of 40 right words were judged wrong: هذا هو (2), إذا كان (2), أنا عملت, تخرجت من, سوف أعمل and سأترك عملي. At 1368 it was 1 of 23.
    - In "I worked at a bank." the line highlights أنا first, but after أنا عملت the slip said "Word 1 is عَمِلْتُ ... Your ink has 4 dots". This is friction 3 again, now as a wrong grade.

    Expected: right words count when written on. Screenshots: M-390-D2a-013-w0-right-next-miss.png, M-390-D2a-007-w0-right-next-miss.png. Severity: misjudges an answer.

21. **Some wrong words are accepted as أنا.** Where: the first word of a sentence, written alone and left to rest. What happened: لكن passed as أنا 2 of 24 times at 1368, and نوم, لكن and أجد passed 5 of 24 times at 390. The line printed أنا as right. Accepted wrong words after a word were 0 of 73. Expected: a different word is marked wrong. Screenshots: M-1368-D4a-012-wrongrest.png, M-390-D4a-005-wrongrest.png. Severity: misjudges an answer.

22. **Friction 2 confirmed.** Show me this word teaches the hamza first, and writing a word that starts with أ that way without resting is marked wrong (3 of 3, section 10.4). Screenshots: P3-1368-showme-askun2-150ms.png, P3-1368-hamza-askun-hamza-first-0.png. Severity: misjudges an answer.

23. **After Skip word, the next word already written just sits there.** Where: the sentence line after a miss that was found as the next word started. What happened: Skip word fills the missed word in red, and the next word's ink turns dark. It was not checked by itself in 0 of 37 cases at 1368 and 2 of 36 at 390, not even after 4 s. The learner has to tap Check word or touch the pen again. Expected: the next word is checked like any word at rest. Screenshot: P-skip-03-later.png. Severity: slows or confuses.

24. **With Check words as I write off, two words written before Check word count as one wrong word.** Where: Settings, Grading, Check words as I write off, then a sentence. What happened: I wrote أنا and طالب and waited 4 s; nothing was checked, as expected. Check word then judged both words together: "Check the dots ... Word 1 is أَنا ... Your ink has 5 dots". features.md says that with it off "the line still types each word in place". Expected: Check word checks the word in progress, or the learner is told to check after each word. Screenshot: H-1368-02-autocheck-off-after-check-word.png. Severity: misjudges an answer.

25. **Some checks wait about three quarters longer than the pause set.** Where: the first word of a sentence, and a wrong word left to rest. What happened: some words are checked late. At Short that is 1.23 s instead of 0.7 s, at Normal 2.1 s instead of 1.2 s, and at Long 3.5 s instead of 2.0 s.
    - At Normal that was 16 of 62 first words at 1368 and 17 of 30 at 390, and most wrong words (14 of 22 at 1368, 15 of 19 at 390).
    - features.md says the wait runs longer while the ink has fewer pieces than the word could need. It is the same words each time (أنا in Part Two, كتب, نتبادل, الحفلة, شكرا).
    - The learner cannot tell why one word waits twice as long as another.

    Expected: the wait the learner set, or a visible reason. Screenshot: M-1368-D4a-001-wrongrest.png. Data: M-summary-D3-D4-D5.json. Severity: slows or confuses.

26. **Next-word split is fast only when counted from pen-up.** Where: writing on. What happened: the earlier word is judged 41 to 148 ms after the next word's first stroke is lifted. Counted from when the pen starts that word, it takes the whole first stroke plus about 60 ms: median 566 ms at 1368 and 401 ms at 390, up to 1.5 s for a long first stroke such as في. Expected: within 400 ms as promised, if that is counted from when the pen starts. Data: M-1368-D2a.jsonl, M-390-D2a.jsonl. Screenshot: M-1368-D1a-001-end.png. Severity: slows or confuses (it only delays the earlier word turning to print).

27. **Right after a part opens, the "different word" check is usually not ready at 1368.** Where: the first single-word pad of a New words part. What happened: 9 of 11 first checks at 1368, and 2 of 11 at 390, were graded before the word models were built (padGateLog outcome "late", built 0). So were 5 of 20 later checks at 1368. Grades still came fast (median 84 and 65 ms) and every right answer passed (91 to 100). But in those checks, a different course word that the shape check passes would not be caught. Expected: the check is ready when the learner taps Check. Screenshot: M-1368-D3a-001-first-graded.png. Severity: misjudges an answer (possible; not seen, because I wrote no different word at that moment).

### 10.6 Owner checklist additions

- Write a wrong word and go straight on to the next. Does the next word survive with his hand, at his normal size and when he writes small?
- On the phone, write two words without resting. Are right words ever marked wrong (هذا هو, إذا كان)?
- Does لكن, or another word with a tall first letter, ever pass as أنا in his hand?
- Copy Show me's order for أسكن in the middle of a sentence: is it marked wrong for him too?
- With Check words as I write off, does he tap Check word after every word without being told?
- Which words make him wait twice the pause?

### 10.7 Not done in the pen pass

- Memory sentence items and most Listen and answer items: I had no answer source without reading the course, so I skipped them.
- Today, Review and Keep writing with the pen.
- All together and Drag and drop with the pen (Drag and drop has no pen items).
- At 390, only the Write parts of Alif Baa Unit 2, Part Two lesson 1 and Part Three lesson 1 were walked with the pen.
- New words memory pads at 1368 (invalid run, see 10.3).
- The pen eraser end, palm rejection and Pen check readings.
- Real Edge, the Surface pen and Windows voices.
- A Claude reply in the real schema: I don't know it without reading src, so only the error path was tested.
- All rates here are for the substitute ink. They are not comparable with the TO-42C probe ink.

### 10.8 Files added

- Measures: M-1368-*.jsonl and M-390-*.jsonl (D1 to D5), M-summary-D3-D4-D5.json, plus screenshots M-*.png.
- Friction 2: P3-1368-*.
- Skip word probe: P-skip-*.
- Pen walks: G-*.jsonl, G2-*.jsonl and screenshots.
- Settings, Write about it, Free write and Achievements: H-1368.jsonl, H2-1368.jsonl and screenshots.
- Scripts: tools/pen.mjs (the ink), tools/measure.mjs, tools/pad.mjs, tools/penwalk.mjs, tools/f2.mjs, tools/misc.mjs, and the summarizers d1clean.py, d2sum.py, d45sum.py, msum.py.
