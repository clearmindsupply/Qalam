VERDICT: PASS | TO-39 | round 2 | confidence: high

Scope: the four round 1 MINORs (verification/TO-39-ivv.md, F-1 to F-4) and the diff of fix commit 50c90e2 on `wt/TO-39` against e242955. IV&V changed nothing: `git status --porcelain` empty, HEAD 50c90e2 before and after.

Summary: all four findings are fixed correctly and each fix matches the code and the rulings. The commit touches only README.md and context/06-status.md, both allowed files. Links, anchors, citations, prettier and the dash grep are clean. No new finding.

| AC | Result  | Evidence |
|----|---------|----------|
| 1  | MET     | Round 1 evidence stands. README.md:39 and :69, :71 now carry the full-sentence qualifier, Done and the match exception (F-1 to F-3 below). |
| 2  | MET     | Round 1 evidence stands; 50c90e2 does not touch any stale-fact or TO-34 MINOR line. |
| 3  | MET     | context/06-status.md:39 corrected (F-4 below); `cites.py` over context/*.md: 24 section citations, 0 bad. |
| 4  | MET     | linkcheck.py 68 links, 0 broken, exit 0; mylinks.py 68, 0 broken; prettier and format:check clean; no U+2014 or U+2013; `git diff --name-status e242955 50c90e2`: M README.md, M context/06-status.md; `37ae002..50c90e2` still 12 files, all allowed. Commit `docs:` prefix with both trailer lines. |

ROUND 1 FINDINGS
- F-1 FIXED. README.md:39: "Every natural answer counts, short ones too unless the prompt asks for a full sentence". This matches docs/features.md:62 and the course data (for example alkitaab1a.ts:584, "Answer no, in a full sentence", where every answer is a full sentence).
- F-2 FIXED. README.md:71: "Matching has no retry: it goes on after a mistake, and Show answer is offered from the second." Checked against MatchPairs.tsx:25-26 (matching goes on; from the second mistake Show answer is offered), :92 (a mistake only counts up), :208-217 (Show answer rendered when `matchOffersShowAnswer`), and no Try again action in the file; tries.ts:65-66 (`matchReported` = no mistakes; `matchOffersShowAnswer` = not done and mistakes >= 2); R-55 F-4. Accurate.
- F-3 FIXED. README.md:69 ends "When what you have written is already a full answer and a longer one is possible, Done finishes the item." This matches the offer rule (spec 6.2, `offersDone`; wt/TO-30 WritingExercise.tsx:1338-1345) and docs/features.md:64 and :189.
- F-4 FIXED. context/06-status.md:39 now separates "Merged into `wt/FLOW`: TO-29, TO-29B, TO-31" from "Closed but not merged: TO-28 ... and TO-30D". Checked: 112baac (TO-31) is an ancestor of 37ae002, while wt/TO-28 (58f71f7) is not. TO-30 lifted the prototype into src/writing/boundary.ts (TO-30 report, FILES). There is no TO-30D branch: its spec reached wt/FLOW only as a program record in 64743e3, and the line names that spec's path. So "not merged" reads correctly as "no code merge".

CHECKS RUN
- `git show --stat 50c90e2`; `git diff e242955 50c90e2` read in full (3 README lines, 1 status line).
- `grep` and read of src/exercises/MatchPairs.tsx and tries.ts:65-66; DECISIONS.md R-55.
- `git branch -a`; `git merge-base --is-ancestor wt/TO-28 37ae002` (false); `git log 37ae002 -- program-file/baseline/MER-02-flow-design.md` (64743e3).
- `python3 -I program-file/reports/TO-34-data/linkcheck.py /home/claude/wt/TO-39 README.md docs/*.md context/*.md CONTRIBUTING.md`: 68 relative links checked, 0 broken, exit 0.
- `python3 -I program-file/verification/TO-34-ivv/mylinks.py` over the same files: 68 relative links, 0 broken.
- `python3 -I /tmp/ivv39/cites.py /home/claude/wt/TO-39 context/*.md`: 24 section citations, 0 bad.
- `npx prettier --check README.md docs context CONTRIBUTING.md program-file/CONTENT-STANDARD.md` and `npm run format:check`: clean.
- `grep -nP '\x{2014}|\x{2013}' README.md context/06-status.md`: no match.

LIMITS
- Scoped to the four findings and this commit; round 1's limits stand, in particular that TO-30's R-87 fix round was uncommitted when it was read and that "You wrote" is not yet wired.
- The match behaviour was read from code, not driven in the app.
