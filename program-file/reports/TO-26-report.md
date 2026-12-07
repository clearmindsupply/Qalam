# TO-26 report / DOCS / Refresh the context folder to test build 4

Program PATH | Seat DOCS (opus) | worktree /home/claude/wt/TO-26, branch wt/TO-26

## STATUS

DONE. The seven context files are rewritten against the code at 83b1301 and the program records (DECISIONS.md R-01 to R-64, the live LEDGER.md through the BUILD-4 and TO-26 lines, CHANGELOG.md, README.md, the reports and verification records). Committed on wt/TO-26 as b41a621 (`docs(context): refresh to test build 4`, with the program's trailer lines), on top of 83b1301. The bundle is at /home/claude/out/qalam-context.md. Docs only: no source, test, dist or program-file change in the commit. Not pushed. No agents dispatched.

## FILES

- context/README.md (45 lines): what the folder is, a new "Use it in another chat" section (paste or attach the bundle, or the seven files in order), reading order, sources of truth, when to update, rules.
- context/01-overview.md (60): what Qalam is, who it is for, goals, principles, version, what test build 4 contains, out of scope.
- context/02-architecture.md (85): stack, single-file build and fingerprint, every hash route, directory map, all 12 storage keys with store, contents and owning file, the Claude key (R-54 wording), data flows (part, rewards and celebrations, writing check, speech, generated parts, Free write and Write about it).
- context/03-course.md (73): module table with recomputed counts, unit titles, casts, dialogue sizes, practice pools, Duolingo mapping, authoring rules, IP rule P1 to P8, content tests.
- context/04-workflow.md (67): branches and PRs, checks, CI (three jobs), Task Orders, worktrees and IV&V, the test build flow, the installer, the Surface (R-26, S-1).
- context/05-decisions.md (82): binding rulings by topic, each with its R number; a "spent or superseded" list accounting for every remaining R number; pre-PATH design decisions.
- context/06-status.md (65): builds 1 to 4 with commit, ledger time, hashes, fingerprint, CI and contents; Task Orders; open items; known limits.
- /home/claude/out/qalam-context.md (483 lines, 59847 bytes, sha256 b8e05681...): header plus the seven files. The earlier copy there (2026-12-06, TO-14) is replaced.

## EVIDENCE

**AC 1. Storage keys.** Source keys, non-test files:

```
grep -rhoE "qalam\.[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)*" src --include=*.ts --include=*.tsx --exclude=*.test.ts | sort -u
qalam.badges.v1  qalam.claude.key  qalam.claude.v1  qalam.course.v1  qalam.path.focus  qalam.path.justDone
qalam.path.open  qalam.practice.v1  qalam.review.v1  qalam.settings.v1  qalam.stats.v1  qalam.writingProfile.v1   (12)
```

The same grep on context/02-architecture.md, then `diff` of the two sorted lists: no difference ("02 keys == source keys"). `grep -rnE "localStorage|sessionStorage|getItem|setItem|removeItem" src` (non-test) shows no other key: every access goes through these constants or `readStored(KEY)`; `qalam.path.focus` and `qalam.path.justDone` are the only sessionStorage keys; `qalam.claude.key` is only removed (src/ai/claude.ts:104, :109). No `indexedDB`, cookie or Cache API use in src/. Event names (`qalam:progress` and others) use a colon and appear in 02 only as window events. The only other file naming keys is 05, quoting R-54's own `qalam.claude.key` and `qalam.claude.v1`.

**AC 2. Counts.** Script /tmp/to26/counts.ts, run from the worktree at 83b1301 with `npx vite-node /tmp/to26/counts.ts` (exit 0); it imports `MODULES`, `ALL_LESSONS`, `partsOf`, `VOCAB`, `DRILLS`, `drillPool`, `BADGES`, `isGraded` and the constants. Output:

```
ab  | Letters and sounds   | Unit    | 10 | ab-u1..ab-u10   | 7 to 15  | 18 (0 to 3) | no NW: ab-u1 | compose 0  | 58 parts  | 4 to 7  | dialogue 4 to 7   | 508 of 597
m1  | First conversations  | Lesson  | 5  | m1-l1..m1-l5    | 6 to 11  | 9 (1 to 2)  |              | compose 5  | 34 parts  | 6 to 7  | dialogue 5 to 8   | 269 of 319
ak1 | Al-Kitaab Part One   | Chapter | 13 | ak1-c1..ak1-c13 | 19 to 24 | 52 (4 to 4) |              | compose 13 | 117 parts | 9 to 9  | dialogue 7 to 10  | 1304 of 1595
ak2 | Al-Kitaab Part Two   | Lesson  | 10 | ak2-l1..ak2-l10 | 22 to 28 | 48 (4 to 5) |              | compose 10 | 98 parts  | 9 to 10 | dialogue 11 to 12 | 1105 of 1370
ak3 | Al-Kitaab Part Three | Lesson  | 10 | ak3-l1..ak3-l10 | 22 to 27 | 46 (4 to 5) |              | compose 10 | 96 parts  | 9 to 10 | dialogue 12 to 12 | 1087 of 1347
modules 5 lessons 48 parts 403 newWordsParts 173 compose 38 items 5228 graded 4273
10-part units: ak2 8, ak3 6, total 14 (ak2-l1,l3,l4,l5,l6,l7,l9,l10; ak3-l1,l2,l3,l8,l9,l10)
VOCAB entries 1180; vocab-*.ts files 6 (ls)
drills 9; pools trace 1483, copy 1483, recall 1483, dictation 1483, respond 161, words 915, wordbank 226, match 302, build 67
badges 24
dailyGoals 30,60,90,120; default goal 60; passScore 60; streakMinXp 10; restEvery 7; restMax 2; finishXp 5; perfectXp 5
wordsPerPart 6; retryLimit 1; keepNewEvery 8; today 12 (review 5, checks 2); reviewSteps 1,3,7,14,30; backupVersion 2
compose cues 3 to 4; maxWriteWords 8
```

(Output abridged to one line per module; the full text, with lesson titles, is /tmp/to26/counts.out. Casts from /tmp/to26/cast.ts the same way.) Every count in 03 and 06 is one of these values: 5 modules, 48 units, 403 parts, 4273 graded items, the module table row by row, 1180 VOCAB entries, six vocab files, 173 and 38, parts per unit 4 to 7 / 6 to 7 / 9 / 9 to 10, fourteen 10-part units (eight and six), dialogue ranges, nine drills and their pools, 24 badges, goals 30 to 120, 10 XP, rest day every 7 and at most 2, 6 words a node, one retry, review steps. The 760 px breakpoint in 06 is in src/styles.css:1215 and src/exercises/KeepRunner.tsx:88. The only other numbers in 06 are commits, hashes and ledger times (from LEDGER.md and reports/test-build-1-SHA256SUMS.txt), and R-59's "30 to 45 s", quoted from the ruling.

**AC 3. The Claude key.** Every key statement: 02 "The Claude key" quotes R-54's four doc claims verbatim, names the `apiKey` field, adds R-59 (Try again also sends it), R-54's own code clauses (deletes `qalam.claude.key` from both stores and any key field in `qalam.claude.v1`; autocomplete off), R-60 (a Workspace ID holding a key is dropped) and R-34 (Remember removed). 01 says only "kept in memory for the open Qalam window only (R-54)". 05 restates R-54, R-59 and R-60. 06 cites the build 3 read-me's rotation advice (R-58, R-59) and quotes R-59's recorded limit. No file says the key is safe, unreadable, or gone from disk. Checked with `grep -n -i "claude key\|the key\|api key\|key field\|real key\|old key" context/*.md`.

**AC 4. Rulings.** `grep -ohE "\bR-[0-9]{2}\b" context/*.md | sort -u` gives R-01 to R-64; each exists as a line in DECISIONS.md (loop with `grep -q "^R-NN "`: no MISSING). Each meaning was checked against the ruling text while writing; where a ruling was revised or replaced, 05 states the later one (R-12 revised, R-16 revised, R-08 by R-33, R-46/R-47/R-49 by R-54, AR-1 by R-34 and R-54). Other ids cited: AR-1 to AR-9 (R-11), R3-2 and R3-3 (R-18), RT-02 and RT-05 (cross-review/red-team.md), T-08 (ci.yml).

**AC 5. Bundle.** Built from the committed files with `git show HEAD:context/<file>` in reading order, after a 6-line header naming test build 4, commit 83b1301, the date and b41a621. Check: `tail -c +$((header_bytes+1)) qalam-context.md | cmp - <(cat context/README.md context/01-overview.md ... context/06-status.md)` reports no difference, and the first header_bytes match the header file.

**Standard.** `npx prettier --check context`: "All matched files use Prettier code style!" `grep -nP "[\x{2010}-\x{2015}\x{2212}]" context/*.md`: no match. Files 45 to 85 lines. A grep for the surname, the first name in full, the repo owner and API key prefixes: no match.

## LIMITS

- Clock. LEDGER.md stamps build 4 at 2026-12-08 01:40, but its commit and the workspace clock read 2026-12-07 (about 07:00 EST). The files give the commit date and label every ledger time "ledger time"; the bundle header gives both.
- Build 4 CI. When written, GitHub showed "Lint, types, unit tests, build" and "Installer tests" green at 83b1301 and "Browser tests" still in progress (read with `gh api .../commits/83b1301.../check-runs`). 06 says so and points to PR #14 for the result; it will go stale when the run finishes.
- The live ledger lines BUILD-4 RELEASED and TO-26 DISPATCHED are not committed; 06 and README cite them and say so.
- Build 1's Settings fingerprint is not in the ledger or its read-me; 06 says "not recorded".
- The old README had no literal paste instructions; the earlier bundle header did ("Paste or attach this file..."). README now carries them in "Use it in another chat", and the new bundle header repeats them.
- 06 "Open" lists only what the records name. The TO-07 round 2 MINOR (the unit title's focus ring touching the meta line, verification/TO-07-ivv-r2.md) is not traced to a fix in later records and is not in R-64's TO-25 list; it is not listed in 06.
- Whether Cal has confirmed GitHub two-factor (R-11, AR-9) has no ledger line; 06 lists it as open.

## NOT DONE

- Nothing in the order is outstanding. Mirroring the folder or bundle into the claude.ai Project, sending the bundle to Cal, and committing the live ledger lines are PM steps.
