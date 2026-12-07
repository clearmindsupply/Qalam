# TO-14 report / DOCS / Context folder for Qalam

Program PATH | Seat DOCS (opus) | 2026-12-06

## STATUS

DONE. Seven files written and committed on wt/TO-14 as 5beae66 (`docs: add a context folder for new Claude sessions`), on top of 69518f4. Not pushed. No source code edited.

Addition (PM request before IV&V): commit 0b2f359 adds Cal's stated working rule to context/04-workflow.md (keep the Surface copy current through the Claude desktop app when connected, never `.github/`; install from the GitHub release when not), records R-23 in 05-decisions.md and 06-status.md, updates README to R-01 to R-23, and moves 06 to ledger entries through 21:45 (TO-06 fix round 2, TO-11 fix round 1). Prettier passes; no dashes; files 41 to 84 lines.

## FILES

Worktree `/home/claude/wt/TO-14`, branch `wt/TO-14`:

- context/README.md (41 lines): what the folder is, reading order, sources of truth, when to update, rules for the files.
- context/01-overview.md (68): what Qalam is, who it is for, goals, principles, version, on main versus feat/full-course versus in flight.
- context/02-architecture.md (84): stack, single-file build and routes, directory map, browser storage keys, five data flows.
- context/03-course.md (70): modules on main with counts, planned modules, Duolingo mapping (R-04, R-08), lesson authoring, IP rule P1 to P8 and M1 to M5, content tests.
- context/04-workflow.md (74): branches and PRs, checks, CI, committed build, releases, Windows installer path (in progress), Surface sync and install, worktree practice.
- context/05-decisions.md (52): 21 decisions from git history, CHANGELOG, and README, then R-01 to R-22, one line each with its reason.
- context/06-status.md (59): done, in progress per Task Order (TO-05 to TO-14), known limits, next steps; points to LEDGER.md.

## EVIDENCE

1. Seven files, each under 150 lines: `wc -l context/*.md` gives 41 to 84 lines, 448 total.
2. Claims checkable: every fact cites a path, commit, ruling, or ledger time. Counts came from a script run with `npx vite-node` against `src/course/index.ts` on 69518f4 (VOCAB 332 entries; modules ab 9, m1 5, ak1 13 lessons; word counts 7 to 15, 6 to 11, 9 to 15). Spot-checked against source before committing: storage keys (grep of src for localStorage), routes (src/App.tsx), `window.__qalam` hooks (src/debug.ts), voice choice and pitch fallback (src/audio/tts.ts), free write call path (src/ai/audit.ts, src/screens/FreeWrite.tsx), review steps (src/course/review.ts), content tests (src/course/course.test.ts, tests/e2e/course-writing.spec.ts), CI jobs (.github/workflows/ci.yml), tag `v0.1.0` at 0038e84 (`git rev-list -n1 v0.1.0`), attribution lines on every commit since 9c8243b, and each ruling's reason against DECISIONS.md.
3. Unmerged work labelled: 01 and 06 split "On main", "On feat/full-course, not on main", and "In progress"; TO-05, TO-06, and TO-07 files and keys in 02, the installer in 04, and Part Two and Three titles in 03 are all marked in progress or unmerged.
4. `npx prettier --check context`: "All matched files use Prettier code style!" `grep -n "—\|–" context/*.md`: no matches. A grep for the repo owner name, Cal's surname, and key prefixes: no matches.

## LIMITS

- 06-status.md is a snapshot (superseded in fix round 1, below: it now lists only closed, open, and planned work as of ledger time 22:10 and points to LEDGER.md for live state).
- Installer behaviour in 04 comes from the unmerged wt/TO-06 README and TO-06 report, labelled in progress; it may change in the fix round.
- Part Two lesson titles in 03 are working titles read from the TO-10 and TO-11 worktrees.
- The program-file paths cited exist on `feat/full-course` only; on `main` they appear after that branch merges.
- The local `main` ref in /home/claude/qalam is at be6ba7f, behind `origin/main` (b2bc183). The folder uses `origin/main`, and 04 says so.

## NOT DONE

- Mirroring into the claude.ai Project (PM task after IV&V).
- Nothing else from the Task Order is outstanding.

## Fix round 1

IV&V round 1 (verification/TO-14-ivv.md): FAIL, 2 MAJOR, 9 MINOR. Fixed in commit 3295488 on wt/TO-14 (on 0b2f359). Not pushed.

- MAJOR 1, stale status: 06-status.md rewritten from LEDGER.md as of 22:10. It now has Shipped, Closed (TO-01, TO-03, TO-04, TO-10 closed 21:40 and not merged; TO-02 parked), Open (TO-05 to TO-09, TO-11 to TO-15, scope only, no per-round state), Planned, and Known limits. It points to LEDGER.md and verification/ for live state, and keeps the R-23 paragraph.
- MAJOR 2, release not published: 04-workflow.md now has "Release and installer path (planned for PATH, not yet available)". It states that no release exists, that v0.2.0-test.1 on feat/full-course is planned, and that the installer is unmerged. The Surface section starts with what Cal does today: open dist/index.html from his project folder, kept current by sync when the Surface is connected. The "not connected" bullet no longer sends him to a release. The same correction is in 01 (Version; TO-06 line) and 06 (installer limit worded as planned).
- Minor, working rule source: 04 cites LEDGER.md 21:52 and says the rule is "not yet a ruling". The PM still needs to record it as a ruling or in CLAUDE.md so 04 can cite that instead.
- Minor, review keying: 03 now says progress is keyed by lesson id and part, and review by `itemKey`, so changing an item's text drops it from review.
- Minor, TO-06 state and hash: 04 says "State: see program-file/LEDGER.md". 06 no longer lists commits or round state.
- Minor, TO-09 row: removed with the other volatile state.
- Minor, drift: TO-15 added, Part Two lesson 10 title changed to "University today" in 03, and the as-of time moved to 22:10. R-24 and R-25 added to 05; README now says R-01 to R-25.
- Minor, v0.1.0 tag: 01 and 04 call it a local annotated tag that was never pushed, with no GitHub release.
- Minor, workspace paths: README has one paragraph saying /home/claude/ paths exist only in the cloud workspace. Elsewhere, read program-file/ on feat/full-course, which lags the live copy (R-23 onward).
- Minor, citation slips: 04 gives the CLAUDE.md `test:e2e` form plus the CHARTER AC-1 `check` form. README says the folder is mirrored "after IV&V" and that 06 should be refreshed before each mirror. In the 02 map, `partsOf` is marked feat/full-course only.
- Minor, seat report: this section records the new counts. `wc -l context/*.md` gives README 43, 01 69, 02 84, 03 70, 04 77, 05 55, 06 62 (460 total).

Checks: `npx prettier --check context` reports "All matched files use Prettier code style!". `grep -nP "[\x{2010}-\x{2015}\x{2212}]" context/*.md` finds no match. A grep for surname, first name, or repo owner finds no match.
