# Program PATH: Build Brief

Qalam 0.2.0, the full Al-Kitaab course as a pen-first, Duolingo-style path. Class HARDEN, profile PERSONAL. Branch `feat/full-course`, draft PR #14 to `main`. Prepared by the PM from the program file; every figure here comes from a verification record, the ledger or the code.

## 1. Overrides and limits to read first

The PM narrowed or overrode IV&V by ruling in these places. Each is recorded in DECISIONS.md.

1. **AC-11 and D8 (R-66).** No GitHub pre-release or tag exists. This session type is blocked from creating releases, and the block was not worked around. Test builds shipped in chat with their hashes and read-me instead. The v0.2.0 tag and GitHub release are made when Cal approves the merge to main, by Cal or by a session with release permission.
2. **R-18.** TO-02 (Surface install walkthrough) parked at the three-round cap. Its MAJOR was carried into the installer and fixed there. Its two MINORs are in the Surface test plan in section 6.
3. **R-19.** The second independent IV&V of the security baseline was replaced by the second IV&V of the installer (TO-06).
4. **R-20, R-24.** Two installer wording requirements waived: loading kernel32 by name, and the resource generator. IV&V verified the output.
5. **R-22.** Browser-test timeouts on the loaded build host were not counted as failures when the test passed alone or in CI. The final judgment of AC-1 is on a quiet host and in CI.
6. **R-23.** Part Three content started before Part Two passed its gates.
7. **R-30.** AC-2 amended: a letters lesson with no word written only in taught letters has no New words part (unit 1).
8. **R-31, R-37, R-44, R-53.** Some MINOR findings shipped in a test build and were fixed in the next one.
9. **R-49, R-54.** TO-19's key handling failed its second independent IV&V after three fix rounds. The key was re-scoped to memory only (TO-24), which passed two independent IV&Vs.
10. **R-56.** One design finding took the second option instead of the first.
11. **R-60.** A key typed one character at a time into Workspace ID is stored less one character. No action, since the docs say "pasted".
12. **R-61, R-64.** Phone-width layout is a stated limit. At 760 px and under, which includes Edge snapped to half the Surface's screen, the Keep writing message covers the top of the pad for 3 seconds. Deferred to TO-25.
13. **R-65.** One focus-ring MINOR from the path (TO-07) deferred to TO-25. PM ledger times from 2026-12-07 04:12 to the build 4 lines were estimates; their order is right.
14. **R-38, R-41.** Red team items accepted: the major dev-tool updates are deferred (dev use only), and the extra Edge folder check is not required.
15. **R-15, R-16.** The installer departs from its baseline in two places: it shows one success message and has an Edge-missing fallback, and it pins the last-used Edge profile.
16. **R-66 F-7.** TO-16 and TO-26 closed without their own IV&V record. Later IV&Vs and the final audit covered them.

## 2. What was built

Five modules on one path: Letters and sounds (10 units), First conversations (5), Al-Kitaab Part One (13 chapters), Part Two (10 lessons) and Part Three (10 lessons). That is 48 units, 403 parts, 4,273 graded items and 1,180 vocabulary entries. All of it is original content that follows the books' topics and sequence only (R-03, R-13). IV&V checked the IP rule on every module.

- **The path.** One row per unit, up to 10 circles, done, next and not started, no locking, keyboard reachable.
- **New words.** Pen first: a card, a copy, one check per word, a match, then every word written from memory. At most 6 words a node. More than half of every lesson is now pen work (it was 17 to 38 percent).
- **Practice parts.** Write, Drag and drop, Listen and write and All together, then Write about it at the end of each of the 38 conversation lessons.
- **Daily study.** Today, a daily session of about 12 items. Practice scoped to what you have studied, a module or a lesson. Spaced review after 1, 3, 7, 14 and 30 days.
- **Gamification.** XP at the check with a "+XP" pop and a daily goal drawer. Levels. A streak with rest days. 24 badges and an Achievements screen. Celebrations for lessons, badges, levels, streak milestones, units, modules, goals, perfect parts and combos. Keep writing, endless pen practice. Everything respects reduced motion, from Windows or from Settings.
- **Wrong answers.** An explanation built from course data, one retry that earns nothing, then Show answer.
- **Data and security.** Save and Load progress (format version 2). A version stamp with a source fingerprint. One error screen instead of a blank page. Every stored value is validated on read. The Claude key is kept in memory only.
- **Installers.** Windows installers for x64 and ARM64: offline, no admin rights, Edge app-mode shortcuts pinned to the last-used profile.

## 3. Acceptance criteria

STATUS_TABLE

## 4. Test builds

| Build | Commit | Shipped | Contents |
|---|---|---|---|
| 1 | d20027d | Path, New words, installers, Part One to Three content | |
| 2 | e06c975 | Pen-first New words | |
| 3 | aa8eeda | Write about it, Today, scopes, memory-only key, fixes | |
| 4 | 83b1301 | XP, streaks, badges, celebrations, Keep writing, wrong-answer explanations | |

BUILD_NOTES

## 5. Program record

27 Task Orders (TO-01 to TO-27), 66 rulings (R-01 to R-66), and an IV&V record for every gate, kept in `program-file/`. High-stakes work had two independent IV&Vs: the installer (TO-06) and the Claude key (TO-19, TO-24). A red team, a cold run and two blind councils ran at MER-05.

## 6. Surface test plan

Run once on the Surface, in this order. Wine cannot run these, because it has no Edge.

1. **Profile (R3-2).** Before you download an installer, open Qalam from its shortcut so Edge's last-used profile is the one with your progress. Download the exe in that same window. Then wait 15 seconds or close Edge, and run it.
2. **Shortcut target.** Right-click the Qalam shortcut and open Properties. Target should show `--profile-directory=` with your profile's folder. If it is wrong, edit both shortcuts: the desktop one, and the Start menu one (Start, right-click Qalam, Open file location, Properties).
3. **Open the installed file (R3-3).** To open the installed file directly, paste `%LOCALAPPDATA%\Qalam` into File Explorer's address bar and double-click `Qalam.html`. Ctrl+O in Edge selects the address bar; it does not open a file.
4. **Progress carries over (S-1).** Confirm progress from `Open Qalam.cmd`, then the same progress in the installed app. If it does not carry over, stop, keep the old copy, and move progress with Save my progress and Load progress.
5. **Shared storage (S-1).** Save a scratch `probe.html` in another folder containing `<script>document.title=String(Object.keys(localStorage).filter(k=>k.startsWith('qalam.')).length)</script>` and open it in the same profile. A title above 0 confirms that file:// pages share storage (R-34). A title of 0 means storage is keyed by path.
6. **Key.** Paste a key in Settings, run Test connection, close Qalam and reopen it. The field should be empty (R-54).

## 7. Open items

OPEN_ITEMS

## 8. Next

NEXT
