# TO-51 cold run: the flow-writing build from the README alone

STATUS: PARTIAL. Every part named in B was opened at 1368 and the 390 walk is done, but with no pen ink. The ink tool the order names (reports/TO-42C-data/tools/inks.ts) was lost when the host was replaced in the middle of the run, and it is still missing. So no word was written. The five measures, every pen grade and Write about it after Done are not done.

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

None of the five could be taken. Each one needs ink on a pad or on the sentence line, and only the missing tool may make that ink. The load seen during my runs, from /proc/loadavg on 2 cores with no synthetic load:

| Size | Measure | Result | Load (1 min) during runs | Uptime span |
|---|---|---|---|---|
| 1368x912 | 1. wrong-word cost (30+ wrong words) | not measured: no ink tool | 0.00 to 0.98 | 243 s to 2,386 s after the reset |
| 1368x912 | 2. next-word split (promise 400 ms) | not measured | same | same |
| 1368x912 | 3. Check to grade, graded before ready | not measured (see the pre-reset samples) | same | same |
| 1368x912 | 4. wrong word pen-up to miss mark | not measured | same | same |
| 1368x912 | 5. first-word wait, Short, Normal, Long | not measured (one Normal sample before the reset) | same | same |
| 390x844 | 1 to 5 | not measured: no ink tool | 0.15 to 0.56 | 3,284 s to 3,551 s |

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
