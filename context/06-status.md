# 06 Status

As of 2026-12-06, from program-file/LEDGER.md (entries through 21:45), the verification records in program-file/verification/, and the worktrees under `/home/claude/wt/`. This is a snapshot. For live status read program-file/LEDGER.md.

## Done

- **On `origin/main` (b2bc183).** Three modules (Letters and sounds, First conversations, Al-Kitaab Part One, 27 lessons), four parts per lesson, word-by-word sentence writing, the review queue, the tabbed home with eight drills and free write, Pen check, and Settings. PR #12 merged after green CI (LEDGER.md, 19:02). Details in `01-overview.md`.
- **On `feat/full-course` (69518f4), not on main.** `partsOf`, the empty Part Two and Part Three module shells, and the program file (commits ee120e1 to 69518f4).
- **Program PATH chartered** 2026-12-06: objective, scope, deliverables D1 to D9, acceptance criteria AC-1 to AC-12 (program-file/CHARTER.md).
- **Baseline (wave 1) closed or parked.**
  - TO-01 INTEL, Al-Kitaab series map and Duolingo patterns: passed IV&V round 2, closed (baseline/MER-02-intel.md).
  - TO-02 USER, Surface install and update walkthrough: parked with limits after three rounds (R-18; baseline/MER-02-user.md).
  - TO-03 SECURITY, threat model and content IP rule: passed IV&V round 3, closed (baseline/MER-02-security.md).
  - TO-04 DESIGN, path view, New words card, and choose exercise spec: passed IV&V round 2, closed (baseline/MER-02-design.md).

## In progress (program PATH)

Nothing below is merged. Each order lives in `/home/claude/wt/TO-NN` on branch `wt/TO-NN`.

| Order | Seat        | Covers                                                                                                                                                         | State                                                                                                                                                                            |
| ----- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TO-05 | ENGINEERING | New words parts (`words-1`, ...), `intro` and `choose` exercises, Word quiz drill, version stamp (0.2.0 and a source fingerprint), progress backup in Settings | Dispatched 19:42; six commits on wt/TO-05 (last b29695a); no report or IV&V in the ledger yet                                                                                    |
| TO-06 | INFRA       | Windows installers for x64 and ARM64, `npm run build:windows`, README "Install on Windows"                                                                     | IV&V round 1 FAIL; fix round 1 (338b49c); IV&V round 2 FAIL: a stray build exe committed and requirement IN-07 not met (verification/TO-06-ivv-r2.md); fix round 2 started 21:42 |
| TO-07 | DESIGN-ENG  | Course tab as a Duolingo-style path: module banners, unit rows, one node per part, keyboard and screen reader                                                  | Dispatched 19:42; commits 84ea06e and 3d16ff1; report drafted with its status line not yet filled                                                                                |
| TO-08 | CONTENT     | Part One chapters 6 to 13: published themes, 18 or more words each                                                                                             | Reported done 21:02 (scorer spec timed out under load, R-22); IV&V dispatched 21:05                                                                                              |
| TO-09 | CONTENT     | Alif Baa unit 1 (`ab-u1`) and Part One chapters 1 to 5 at 18 or more words                                                                                     | Dispatched 20:21; commit 9b937a9 on wt/TO-09 plus uncommitted changes; not reported                                                                                              |
| TO-10 | CONTENT     | Part Two lessons 1 to 5                                                                                                                                        | IV&V round 1 FAIL (two grammar points unused); fix round 1 done; IV&V round 2 dispatched 21:12                                                                                   |
| TO-11 | CONTENT     | Part Two lessons 6 to 10                                                                                                                                       | Reported done 21:02; IV&V round 1 FAIL: lesson 7 lacks the form II passive (verification/TO-11-ivv.md); fix round 1 started 21:42                                                |
| TO-12 | CONTENT     | Part Three lessons 1 to 5                                                                                                                                      | Dispatched 21:05, early under R-23; no commits yet                                                                                                                               |
| TO-13 | CONTENT     | Part Three lessons 6 to 10                                                                                                                                     | Dispatched 21:05, early under R-23; no commits yet                                                                                                                               |
| TO-14 | DOCS        | This context folder                                                                                                                                            | Dispatched 21:20; reported 21:45 (5beae66); this update adds the Surface rule and R-23                                                                                           |

Sources: program-file/task-orders/TO-05.md to TO-14.md for scope; LEDGER.md for times; `git log` in each worktree for commits.

Part Three started before Part Two passed its IV&V gates, a deviation from R-07. Ruling R-23 records it: TO-10's language review was clean, the open findings were grammar coverage, and that lesson went into the Part Three orders (program-file/DECISIONS.md, R-23; LEDGER.md, 21:42).

## Known limits

From README.md, Known limits, unless noted:

- The scorer is lenient on short look-alike words. Known since PR #12 and out of PATH scope (CHARTER.md, section 9).
- The scorer is calibrated on synthetic strokes and needs real Surface handwriting to tune. The pass score can be changed in Settings meanwhile.
- A dot written far off its spot can be read as part of a neighboring letter, and a short separate piece of a letter can be counted as a dot.
- Writing a sentence word by word does not practice spacing between words.
- Show me animates parts of a letter, not true stroke paths.
- Speech uses Edge's voices; the natural Arabic voices need a connection, and offline speech needs an Arabic voice installed in Windows.
- Free write needs a connection and a Claude API key. The key is stored in Edge on the device and may be readable by other local pages in the same Edge profile (accepted, R-11 AR-1; MER-02-security.md T-07).
- Progress and the review queue live in one browser; clearing site data or changing browser starts them empty.
- Modern Standard Arabic only; no dialects.
- On main: Part One chapters have 9 to 15 words (target 18 or more), Alif Baa unit 1 is missing, and Al-Kitaab Part Two and Three are not written (src/course/; MER-02-intel.md, section 01).
- The installer is unsigned, so Edge and SmartScreen warn; Smart App Control blocks it outright, with `Qalam.html` as the fallback. Only the x64 build can be tested under Wine (R-11).
- Browser tests can time out on the loaded 2-core build machine (R-22).

## Next steps

1. Finish the open orders and their IV&V gates, then the PM merges the worktrees into `feat/full-course` (CHARTER.md, section 8; LEDGER.md).
2. Wave 5: language review, blind council, cold run, final audit, release (CHARTER.md, section 8).
3. Release: `npm run check` green (AC-1), pre-release `v0.2.0-test.1` with the installers and `Qalam.html` (D8), README and CHANGELOG updated, and the Build Brief as a PDF (D9). The Surface test plan carries R3-2 and R3-3 (R-18).
4. Cal: confirm GitHub two-factor is on (R-11, AR-9).
5. Cal tests the build on the Surface (baseline/MER-02-user.md, section 05). The new build stays on `feat/full-course` until he has (R-05); after that it goes to `main` through a pull request (CONTRIBUTING.md).
6. Later, outside PATH: tune the scorer on real handwriting, fix short look-alike leniency, add authored stroke order for Show me, and cover a spoken dialect (README.md, Known limits; CHARTER.md, section 9).
