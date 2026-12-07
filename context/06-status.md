# 06 Status

As of test build 4: `feat/full-course` at 83b1301, ledger time 2026-12-08 01:50 (TO-26 dispatched). For the live state of anything open, read program-file/LEDGER.md and program-file/verification/.

## Test builds

Every build is on `feat/full-course`, not on `main`, and went to Cal in chat with `Qalam.html`, `Qalam-Setup-x64.exe` and `Qalam-Setup-arm64.exe`, because GitHub release creation is blocked for this session type (LEDGER.md, 2026-12-07 02:05; R-31). Hashes are the first 8 hex digits of each file's SHA-256 (LEDGER.md BUILD lines; build 1 in program-file/reports/test-build-1-SHA256SUMS.txt).

| Build | Commit  | Ledger time      | x64      | arm64    | Qalam.html | Settings source | CI                                                                                           |
| ----- | ------- | ---------------- | -------- | -------- | ---------- | --------------- | -------------------------------------------------------------------------------------------- |
| 1     | d20027d | 2026-12-07 02:05 | d48bd570 | f9d2d13e | 27f67845   | not recorded    | Green on PR #14 (ledger 02:45)                                                               |
| 2     | e06c975 | 2026-12-07 05:45 | 51cb85be | 1847bea2 | 5747f3a8   | 0f9bfe3         | Browser tests failed on a words.spec recall audio poll (06:45); explained and fixed in TO-22 |
| 3     | aa8eeda | 2026-12-07 19:25 | bfe75852 | 68be8ccc | f4bbddc5   | 084a1a6         | Green (20:20)                                                                                |
| 4     | 83b1301 | 2026-12-08 01:40 | 664a2a5c | 7a09ce2e | ab1b9003   | 46a7823         | Lint, types, unit tests, build and Installer tests green; Browser tests running              |

Build 4's CI state is as read from GitHub while this folder was written; check PR #14 for the result.

**Build 1** (TO-16 integration of TO-05 to TO-15). The Course tab as a path; New words parts with cards, checks and a match; the Word quiz drill; Save my progress and Load progress; the version line in Settings; the Windows installers. Content: Alif Baa unit 1, Part One chapters expanded to the published themes, and all of Al-Kitaab Part Two and Part Three (CHANGELOG.md; TO-16 report).

**Build 2** (TO-17). Pen-first New words: each card followed by a copy item, one check per word, a match, then every word written from memory, at most 6 words a node (R-33). Trace, Copy, Recall and Listen and write drills include the New words words. New words progress from build 1 no longer lines up; build 3 drops those records (R-37, R-44).

**Build 3** (TO-18, TO-19, TO-22, TO-24). Write about it closing every conversation lesson; Today; Practice scoped to what I have studied, a module or a lesson; the path row of up to 10 nodes (R-39); the error boundary (R-40); stored-value checks (R-34); the joining vowel before the article (R-45, R-50); same-meaning words kept apart in New words (R-44); the Claude key in memory only (R-54, R-59, R-60). The read-me tells Cal not to reinstall builds 1 or 2 (R-42) and to replace any real key used in an earlier version (R-58, R-59).

**Build 4** (TO-21, built from the TO-20 design and the TO-23 addendum). XP at Check with a "+N XP" pop; levels; a daily goal of 30, 60, 90 or 120 XP with a drawer that fills; a streak that counts a day at 10 XP, with a rest day earned every 7 counted days and at most 2 held; 24 badges and the Achievements page; the complete page and celebrations; Keep writing; wrong-answer explanations with one retry that earns no XP, then Show answer (R-51, R-52, R-55); Settings, Goals and motion (R-43); Nunito (R-36); backup format version 2 (R-36). Read-me: README-test-build-4.md, sent with the build.

## Task Orders

All closed except TO-26 (LEDGER.md). TO-02 was parked with limits (R-18); TO-19's key storage was re-scoped to TO-24 (R-54).

- Baseline: TO-01 INTEL (series map), TO-02 USER (Surface install), TO-03 SECURITY (threat model, IP rule), TO-04 DESIGN (path, New words card, choose exercise).
- Build and content: TO-05 New words, version stamp, backup; TO-06 installer; TO-07 path; TO-08 and TO-09 Part One and Alif Baa unit 1; TO-10 and TO-11 Part Two; TO-12 and TO-13 Part Three; TO-15 per-lesson scorer spec.
- Later builds: TO-16 and TO-22 integration; TO-17 pen-first New words; TO-18 Write about it, Today, scopes; TO-19 stored-value checks and hardening; TO-20 gamify design (baseline/MER-02-gamify.md); TO-21 gamify build; TO-23 wrong-answer and XP addendum (baseline/MER-02-gamify-addendum.md); TO-24 memory-only key.
- Docs: TO-14 wrote this folder before build 1; TO-26 is this refresh to build 4, pending IV&V.

## Open

1. **Cal tests build 4** with the read-me's "Check these first" list. Draft PR #14 (`feat/full-course` to `main`) waits on that test; nothing merges to `main` until he has tested (R-05, R-31).
2. **TO-25 backlog** (R-64), a polish order after Cal's test pass; no Task Order file is written yet:
   - N-1: at 760 px and under, the Keep writing toast covers the top of the pad. Ruled a phone-width limit under R-61; the IV&V record notes Edge snapped to half the Surface is also under 760 px (verification/TO-21-ivv-r2.md).
   - N-2: two regression tests that cannot fail (celebrate.spec confetti count, xp.spec float position).
   - N-4: a flaky drag test, dragdrop.spec "build a word: right only after Try again counts as a miss".
   - The one-sided Recall prompts for bread, tea and bed (R-50).
   - m1-l1's "Hello" cue and a question item for ak2-l1 (R-45).
   - The README line that Edge's online voices send spoken text to Microsoft, and the README paragraph split (R-58, R-60).
   - The dev-tool major updates (R-38).
3. **Surface check S-1** has not been run: progress carrying over from `Open Qalam.cmd` to the installed app, and whether Edge keys file:// storage by path (baseline/MER-02-security.md, section 03). The TO-19 and TO-24 records ask it also to repeat their key scans in Edge with a Windows restart.
4. **Cal confirms GitHub two-factor** (R-11, AR-9). No ledger line records it.
5. **Charter items left** (CHARTER.md, sections 4, 5 and 8): the final audit and release of wave 5; the GitHub pre-release (D8, AC-11), which this session type cannot create; and the release docs and Build Brief PDF (D9), which carry the Surface test plan with R3-2 and R3-3 (R-18).

## Known limits

From README.md, Known limits, unless noted:

- The scorer is calibrated on synthetic strokes and needs real Surface handwriting to tune; the pass score can be changed in Settings. It is lenient on short look-alike words (CHARTER.md, section 9).
- A dot written far off its spot can be read as part of a neighboring letter, and a short separate piece of a letter can be counted as a dot.
- Writing a sentence word by word does not practice spacing between words. Show me animates parts of a letter, not true stroke paths.
- Speech uses Edge's voices: the natural Arabic voices need a connection, and offline speech needs an Arabic voice installed in Windows.
- Free write needs a connection and a Claude API key; everything else works offline.
- Progress, review, XP and badges live in one Edge profile. Clearing site data or changing browser starts them empty; Save my progress is the backstop (R-10). Other HTML files opened from disk in the same profile can read and change that saved data (R-34; README.md, Other files you open in Edge).
- That file:// pages share one storage area was measured in Chrome, not yet in Edge on Windows (README.md, Settings); S-1 settles it.
- R-59's recorded limit: Chromium commits Web Storage changes about 30 to 45 s after they are made, so if Edge stops unexpectedly or Windows ends the session inside that window, an old key that Qalam deleted can come back on disk until Qalam next opens and deletes it again.
- Phone-width windows are a stated limit: long sentence words get less pad, and at 760 px and under the Keep writing toast covers the top of the pad (R-61, R-64).
- A version 2 progress file cannot be loaded by an older copy of Qalam (R-36).
- The installers are unsigned, so Edge and SmartScreen warn, and Smart App Control blocks them outright, with `Qalam.html` as the fallback. Only x64 can be smoke-tested under Wine (R-11).
- Modern Standard Arabic only; no dialects.
