# MER-05 cold run, SEAT / 05 USER

Build: `Qalam.html` in `out/v0.2.0-test.1/`, SHA-256 matches `wt/REVIEW/dist/index.html` (27f67845...). Source commit d20027d. Settings reads "Version 0.2.0, source bdc2653". Headless Chrome 1440x960, file:// URL, pen input through CDP pointerType "pen". No console errors or page errors in any step. Screenshots are in `img/cold-run/`.

Verdict: the app itself walks cleanly from home to Settings with no dead ends; the test README and repo README would stall a non-developer before first launch and get three checks wrong for this build.

Counts: 2 high, 6 medium, 10 low (18).

## What I walked

| Step | Result | Shots |
|---|---|---|
| Home and path | Renders. Start card says "Unit 1, Sounds, script: Write". Unit 1 has 4 nodes, no New words. | 01 |
| Start | Goes straight to Write (`#/course/ab-u1/written`), skipping the lesson overview. | 02 |
| Write, trace (pen) | Wāw traced, 100 Excellent, model in green under ink. | 03, 04 |
| Write, skip through all 7 | Skipped items come back as "Another try at one you missed". | 05, 06 |
| Unit 2 New words | 2 cards, check on those two, repeat, round on all 6, match of 4, summary. Works. | 07, 08, 09 |
| Write from memory (pen), Unit 2 | توت scored 100. | 10, 11, 12 |
| Sentence Write (Module 2 lesson 1), Check word | Word 1 and 2 accepted, highlight moves along the answer line. Only in Module 2 onward. | 14 to 17 |
| Practice tab, Word quiz | 10 items, drawn from the whole course. | 18, 19 |
| Settings | Version line, Save my progress (JSON downloaded), Load progress (confirm card), bad file (error). | 20 to 24 |
| Lesson overview | Conversation, New words list, Practice rows. | 23 |

## Friction points

Severity: High means a non-developer likely stalls or loses confidence before using the app. Medium means a stated step or claim is wrong for this build. Low means polish.

### High

**H1. The test README never says where to get the files.**
"Download the exe for your machine" has no link or location. The repo README says to open the private repository's Releases page while signed in to GitHub. This build is not merged and "Not merged to main", so a Release may not exist. A non-developer is stuck at step 1.
Fix: one line at the top of README-test-build-1.md, "The three files came with this message / are at <link>", and delete the Releases wording from the test README path. For the repo README, keep the Releases text but say test builds arrive by message.

**H2. Progress carrying over is asserted, not shown, and the fallback is thin.**
The test README says "Your progress stays in Edge; the installer never touches it" and check 1 is "same ticks and Review count". The repo README admits the file:// shared storage was "measured in Chrome, not yet in Edge on Windows". I could only test Chrome. If Edge keys storage per file path or per profile differently, a tester sees empty progress and thinks it was erased. The test README also says Save my progress is optional ("older copies do not; that is fine"), so there may be no backup.
Fix: state the limit in the README ("untested in Edge; this is check 1 for that reason"), and add "your old progress is not deleted, it is still in your old copy; open that and do not clear site data". Ask testers to Save progress first when the old copy has it, with the word "please" not "if".

### Medium

**M1. Repo README "Known limits" says "Al-Kitaab Part Two is not written yet."**
Wrong for this build: Module 4 (77 parts) and Module 5 (76 parts) are on the path, and the README's own What works section describes them. Fix: delete that line.

**M2. Test README check 3 "open any unit's New words node" fails for Unit 1 and for the Start button.**
Unit 1 has no New words node, and Start opens its Write part. "New words lessons start every unit" in What is new is also untrue for Unit 1. Fix: "Open Unit 2's New words node" and "every unit after Unit 1".

**M3. Test README check 4 "Check word" does not exist where a new learner will first write.**
Units 1 and 2 Write items use a plain Check button. Check word appears only in sentence items from Module 2 lesson 1. Fix: "Module 2, Greetings, Write: Check word sets the word in the answer line. In Units 1 and 2 the button is Check."

**M4. Practice drills draw from the whole course, so a new learner gets words from lessons they have not met.**
Word quiz from "Whole course" (1811 to draw from) opened with "reasonable, suitable" with options including اِسْتَقْرَرْنا, Part Two vocabulary. Dead-end feeling on day one. Fix: default scope to the modules the learner has started, or add "What I have learned so far"; if not this build, state it as a limit in the README and tell testers to pick Letters and sounds.

**M5. Start skips the lesson overview.**
The repo README says each lesson "opens with its conversation" and the new-words list. The Start card and every path node go straight into the exercise; the conversation, Play, and the lesson's words are only on the overview, reached by tapping a unit title or Back to lesson. Check 5 of the test README ("Play on a dialogue") has no obvious route. Fix: add "tap the unit's title to open the conversation" to check 5, and consider having Start open the overview on the very first launch.

**M6. PowerShell hash step will confuse a non-developer.**
`Get-FileHash .\Qalam-Setup-arm64.exe` only works if PowerShell is already in Downloads, and it prints uppercase hex while SHA256SUMS is lowercase. Fix: `cd $HOME\Downloads` first, and say the case does not matter; or give the one-liner from the repo README with the full path.

### Low

- **L1.** Test README says the version line reads 0.2.0 and the build is d20027d. Settings shows "Version 0.2.0, source bdc2653", a source fingerprint, not a commit. Fix: write the expected line in full in the test README.
- **L2.** Check 1 says note the "Review count" with no location. It is on the Practice tab (Review card), and on the Course tab only when something is due. Fix: name the tab.
- **L3.** A red dot appeared on a 100 Excellent result for توت (shot 12). The text says missed parts are marked red, so it reads as a contradiction. Likely my helper's stroke endpoint, not a real pen, but a learner would see it. Fix: do not draw red marks on a passing score, or add "red marks a stray stroke". Stated limit: synthetic input.
- **L4.** Unit 2 overview says 7 words, and the New words list shows تَشَرَّفْنا, but the New words part teaches 6 (it cannot be spelled with letters taught yet). The overview Write row says "write the new words from memory" while Units 1 and 2 Write letters first. Fix: align the overview counts and copy with what the part contains.
- **L5.** Counters disagree: the bar reads 19/19, the summary says "5 of 13 right on the first try" (19 minus 6 cards). Fix: say "checks" on the summary and count only checks on the bar.
- **L6.** The "Another try at one you missed" banner shifts the pad down about 25px (shot 07 against 05). Fix: reserve the banner height.
- **L7.** Skip is not skip: skipped items return at the end, so skipping all 7 means doing all 7. Fix: label "Skip for now" or explain once.
- **L8.** The close X is icon only and leaves a part mid-way with no warning; the part's progress is lost. Fix: add a label or a confirm if more than one item is done.
- **L9.** Settings is one long scroll; Save and Load sit near the bottom, and after choosing a file the "Replace my progress" button lands at the very bottom of a 960px window (shot 22). Fix: scroll the confirm card into view, or move Progress up.
- **L10.** In Unit 1 the first Trace is wāw, not alif, though the unit title is ا و ي, and alif is never traced. Match tiles show unvowelled words while cards and checks show vowelled (shot 08 against 03). Fix: order Trace alif, wāw, yāʾ; use vowelled forms on match tiles or say why not.

## What I could not check here (stated limits)

- Edge on Windows, the installers, SmartScreen, Smart App Control, and the `--profile-directory` shortcut. Only the HTML in Chrome.
- Arabic speech. Headless Chrome has no Arabic voice, so the page showed "No Arabic voice found" and the "which word you heard" checks fell back to meaning checks, as the README describes. Man and woman voices, spoken answers, and Play conversation are unverified.
- Real pen pressure, tilt, eraser end, and Delegated Ink Trails. The pen was CDP pointer events with scripted strokes.
- Whether a tester on a Surface will see the Save download land in Downloads; the in-app message names the file, which is good (`qalam-progress-2026-12-06.json`, "Saved 0 finished parts and 0 review items").

## Worked well

Path and next node are clear. New words cards, checks, and match are plain and consistent; wrong answers show and speak the right one. Number keys 1 to 4 and Enter work. Save my progress names the file and says the key is excluded. Load progress asks first and says exactly what it replaces; a non-Qalam file gets "That file is not a Qalam progress file."
