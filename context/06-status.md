# 06 Status

As of test build 4: `feat/full-course` at 83b1301, plus TO-27 and the final records at 1e9cf59. For the live state of anything open, read program-file/LEDGER.md and program-file/verification/. The FLOW, TIDY and REACH section is as of the ledger at 2026-12-12 22:40.

## Test builds

Every build is on `feat/full-course`, not on `main`, and went to Cal in chat with `Qalam.html`, `Qalam-Setup-x64.exe` and `Qalam-Setup-arm64.exe`, because GitHub release creation is blocked for this session type (LEDGER.md, 2026-12-07 02:05; R-31). Hashes are the first 8 hex digits of each file's SHA-256 (LEDGER.md BUILD lines; build 1 in program-file/reports/test-build-1-SHA256SUMS.txt).

| Build | Commit  | Ledger time      | x64      | arm64    | Qalam.html | Settings source | CI                                                                                                                  |
| ----- | ------- | ---------------- | -------- | -------- | ---------- | --------------- | ------------------------------------------------------------------------------------------------------------------- |
| 1     | d20027d | 2026-12-07 02:05 | d48bd570 | f9d2d13e | 27f67845   | not recorded    | Green on PR #14 (ledger 02:45)                                                                                      |
| 2     | e06c975 | 2026-12-07 05:45 | 51cb85be | 1847bea2 | 5747f3a8   | 0f9bfe3         | Browser tests failed on a words.spec recall audio poll (06:45); explained and fixed in TO-22                        |
| 3     | aa8eeda | 2026-12-07 19:25 | bfe75852 | 68be8ccc | f4bbddc5   | 084a1a6         | Green (20:20)                                                                                                       |
| 4     | 83b1301 | 2026-12-08 01:40 | 664a2a5c | 7a09ce2e | ab1b9003   | 46a7823         | Cancelled at 83b1301 by a newer push; failed at 646cc99 (fixed by TO-27); green at e01774b, 169 of 169 (R-66, R-67) |

TO-27 (after build 4) made CI green and added the AC-3 and AC-4 size tests; its only learner-visible change is at 760 px and under, and it ships in the next test build (R-67, R-68). The final audit passed on round 2 (verification/FINAL-ivv-r2.md).

**Build 1** (TO-16 integration of TO-05 to TO-15). The Course tab as a path; New words parts with cards, checks and a match; the Word quiz drill; Save my progress and Load progress; the version line in Settings; the Windows installers. Content: Alif Baa unit 1, Part One chapters expanded to the published themes, and all of Al-Kitaab Part Two and Part Three (CHANGELOG.md; TO-16 report).

**Build 2** (TO-17). Pen-first New words: each card followed by a copy item, one check per word, a match, then every word written from memory, at most 6 words a node (R-33). Trace, Copy, Recall and Listen and write drills include the New words words. New words progress from build 1 no longer lines up; build 3 drops those records (R-37, R-44).

**Build 3** (TO-18, TO-19, TO-22, TO-24). Write about it closing every conversation lesson; Today; Practice scoped to what I have studied, a module or a lesson; the path row of up to 10 nodes (R-39); the error boundary (R-40); stored-value checks (R-34); the joining vowel before the article (R-45, R-50); same-meaning words kept apart in New words (R-44); the Claude key in memory only (R-54, R-59, R-60). The read-me tells Cal not to reinstall builds 1 or 2 (R-42) and to replace any real key used in an earlier version (R-58, R-59).

**Build 4** (TO-21, built from the TO-20 design and the TO-23 addendum). XP at Check with a "+N XP" pop; levels; a daily goal of 30, 60, 90 or 120 XP with a drawer that fills; a streak that counts a day at 10 XP, with a rest day earned every 7 counted days and at most 2 held; 24 badges and the Achievements page; the complete page and celebrations; Keep writing; wrong-answer explanations with one retry that earns no XP, then Show answer (R-51, R-52, R-55); Settings, Goals and motion (R-43); Nunito (R-36); backup format version 2 (R-36). Read-me: README-test-build-4.md, sent with the build.

## Task Orders

Up to TO-27, all closed except TO-25, the backlog held for Cal's notes (LEDGER.md). TO-28 on belong to the phases below. TO-02 was parked with limits (R-18); TO-19's key storage was re-scoped to TO-24 (R-54).

- Baseline: TO-01 INTEL (series map), TO-02 USER (Surface install), TO-03 SECURITY (threat model, IP rule), TO-04 DESIGN (path, New words card, choose exercise).
- Build and content: TO-05 New words, version stamp, backup; TO-06 installer; TO-07 path; TO-08 and TO-09 Part One and Alif Baa unit 1; TO-10 and TO-11 Part Two; TO-12 and TO-13 Part Three; TO-15 per-lesson scorer spec.
- Later builds: TO-16 and TO-22 integration; TO-17 pen-first New words; TO-18 Write about it, Today, scopes; TO-19 stored-value checks and hardening; TO-20 gamify design (baseline/MER-02-gamify.md); TO-21 gamify build; TO-23 wrong-answer and XP addendum (baseline/MER-02-gamify-addendum.md); TO-24 memory-only key.
- Docs: TO-14 wrote this folder before build 1; TO-26 is this refresh to build 4, covered by the final audit (R-66). TO-27 made CI green after build 4.

## Phases FLOW, TIDY and REACH

Work for test build 5, merged as it closes into the local integration branch `wt/FLOW`. None of its code is on `feat/full-course` or in a test build yet; `feat/flow-writing` on GitHub holds `wt/FLOW` at 0ec53a1 (the listening fixes), pushed at Cal's request (LEDGER.md, 2026-12-10 22:00 to 2026-12-12 22:40).

- **FLOW** (CHARTER.md, A-3): sentences written on one line that types itself, clearer listening items, and "You wrote". Merged into `wt/FLOW`: the listening audit and fixes (TO-29, TO-29B) and the recognizer (TO-31). Closed but not merged: the word-boundary spike (TO-28), whose prototype TO-30 lifted into src/writing/boundary.ts, so it reaches `wt/FLOW` with TO-30; and the design (TO-30D), whose spec is program-file/baseline/MER-02-flow-design.md. Open: flow writing itself (TO-30) is in a fix round so that short words such as لا are checked automatically; then integration with the recognizer wired into the writing screen, the cold run, the final audit and test build 5.
- **TIDY** (A-4): the code-quality audit (TO-33: no CRITICAL, one MAJOR for dev-only toolchain advisories), its first fixes (TO-36) and the README reorganized into README.md and docs/ (TO-34) are done and merged; TO-39 is this docs follow-up. Open: fixes in FLOW's own files after FLOW merges, and the vite and vitest upgrade, which waits until test build 5 ships. Until then nobody runs the dev server on Windows (CONTRIBUTING.md).
- **REACH** (A-4): the platform study chose Capacitor 8.7.1 (TO-35), and the scaffold for iPhone, iPad and Android is merged (TO-37: native/, src/platform/, docs/platforms.md). No screen uses it yet. Open: Android builds and signing (phase 2) and the Apple apps (phase 3, which need a Mac or the paid program) wait for Cal; Pen check additions and the Android signing step are parked for phase 2, and keeping a cancelled stroke as ink waits for a ruling.

## Open

1. **Cal tests build 4** with the read-me's "Check these first" list. Draft PR #14 (`feat/full-course` to `main`) waits on that test; nothing merges to `main` until he has tested (R-05, R-31).
2. **TO-25 backlog** (R-64 to R-67), a polish order after Cal's test pass: program-file/task-orders/TO-25.md lists every item, led by the Keep writing message that covers the top of the pad at 760 px and under (Edge snapped to half the Surface). TO-21's N-2 and N-4 were done in TO-27.
3. **Surface check S-1** has not been run: progress carrying over from `Open Qalam.cmd` to the installed app, and whether Edge keys file:// storage by path (baseline/MER-02-security.md, section 03). The TO-19 and TO-24 records ask it also to repeat their key scans in Edge with a Windows restart.
4. **Cal confirms GitHub two-factor** (R-11, AR-9). No ledger line records it.
5. **Release.** The final audit passed (FINAL-ivv-r2.md). AC-11 is amended by R-66: the v0.2.0 tag and GitHub release are made when Cal approves the merge to main, by Cal or a session with release permission. The Build Brief (program-file/BRIEF.md and its PDF) carries the Surface test plan with R3-2 and R3-3 (R-18).

## Known limits

From README.md, Known limits, unless noted. The sentence-line items describe test build 5.

- The scorer, and the rules that decide when a word in a sentence is finished, are calibrated on synthetic strokes and need real Surface handwriting to tune; the pass score and the pause can be changed in Settings. The scorer is lenient on short look-alike words (CHARTER.md, section 9).
- "You wrote" was tuned on synthetic strokes too: it will name words less often on real handwriting, and can name a shorter course word nested in the one written, such as جيب for حبيب (program-file/reports/TO-31-report.md, concern 3).
- A dot written far off its spot can be read as part of a neighboring letter, and a short separate piece of a letter can be counted as a dot.
- In a sentence, a word started very close to the one before it is checked with it as one word, which counts as a miss (program-file/reports/TO-30-report.md, LIMITS, R-77 F-11). Show me animates parts of a letter, not true stroke paths.
- Speech uses Edge's voices: the natural Arabic voices need a connection, and offline speech needs an Arabic voice installed in Windows.
- Free write, and Check with Claude in Write about it, need a connection and a Claude API key; everything else works offline, apart from the natural voices.
- Progress, review, XP and badges live in one Edge profile. Clearing site data or changing browser starts them empty unless a progress file is loaded; Save my progress is the backstop (R-10). Other HTML files opened from disk in the same profile can read and change that saved data (R-34; docs/data-and-privacy.md, Other files you open in Edge).
- That file:// pages share one storage area was measured in Chrome, not yet in Edge on Windows (docs/data-and-privacy.md, Where your progress is saved); S-1 settles it.
- R-59's recorded limit: Chromium commits Web Storage changes about 30 to 45 s after they are made, so if Edge stops unexpectedly or Windows ends the session inside that window, an old key that Qalam deleted can come back on disk until Qalam next opens and deletes it again.
- Phone-width windows are a stated limit: at 390 px the sentence line holds one or two words and lifts often, and at 760 px and under the Keep writing toast covers the top of the pad (R-61, R-64; TO-30 report, LIMITS).
- A version 2 progress file cannot be loaded by an older copy of Qalam (R-36).
- The installers are unsigned, so Edge and SmartScreen warn, and Smart App Control blocks them outright, with `Qalam.html` as the fallback. Only x64 can be smoke-tested under Wine (R-11).
- Modern Standard Arabic only; no dialects.
