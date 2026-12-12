# Qalam context folder

Short notes that give a new Claude session (Claude Code in this repo, or a chat in Cal's claude.ai Project "Language writing application") the working context of Qalam without re-reading the codebase or earlier conversations.

As of test build 4: `feat/full-course` at 83b1301 (committed 2026-12-07; ledger entry BUILD-4 RELEASED, ledger time 2026-12-08 01:40). `origin/main` is still at b2bc183 (PR #12). Draft PR #14 carries `feat/full-course` to `main` once Cal has tested. Phases FLOW, TIDY and REACH, for test build 5, are under way on the local integration branch `wt/FLOW`: `06-status.md` gives their state, and the README and `docs/` citations in these notes follow the reorganized README there (TO-34, TO-39).

## Use it in another chat

Paste or attach the bundle, `qalam-context.md`, which is this README and files 01 to 06 joined in reading order under a short header. In the cloud workspace it is written to `/home/claude/out/qalam-context.md`. Without the bundle, paste the seven files in the order below. Tell the new chat that the code and the program file win over these notes wherever they disagree.

## Reading order

1. `01-overview.md`: what Qalam is, who it is for, goals, principles, and what test build 4 contains.
2. `06-status.md`: what each test build shipped, what is open, and known limits.
3. `02-architecture.md`: stack, the single-file build, routes, the module map, every saved key, and the main data flows.
4. `03-course.md`: modules, units and parts with counts, the Duolingo mapping, how a lesson is authored, the content IP rule, and the tests that guard content.
5. `04-workflow.md`: branches, checks, CI, worktrees and IV&V, test builds, the installer, and the Surface.
6. `05-decisions.md`: the rulings that still bind, by topic, each with its R number.

For a quick start read 01 and 06. Read 03 before touching lesson content, and 04 before committing.

## Sources of truth

These files summarize. They do not replace:

- `CLAUDE.md` (rules for Claude in this repo), `README.md` (what Qalam is, opening and installing it, known limits) with `docs/` (every feature, the Windows install in full, data and privacy, iPhone, iPad and Android), `CONTRIBUTING.md` (workflow), `CHANGELOG.md` (everything since 0.1.0 is under Unreleased).
- The PATH program file, `program-file/` on `feat/full-course`: `CHARTER.md`, `DECISIONS.md` (the rulings, from R-01), `LEDGER.md` (every dispatch, report, verdict, ruling and build), `CONTENT-STANDARD.md`, `IVV-PROTOCOL.md`, `baseline/` (MER-02 intel, user, security, design, gamify and its addendum), `cross-review/` (red team, cold run, two blind councils), `task-orders/`, `reports/`, `verification/`.

Paths under `/home/claude/` exist only in the cloud workspace where program PATH runs; the live program file is `/home/claude/qalam/program-file/`. The committed copy at 83b1301 has rulings through R-64 and the ledger through the TO-21 close (ledger 2026-12-08 01:10); the copy on `wt/FLOW` has rulings through R-74 and the ledger through 2026-12-11 00:08. Later rulings and ledger lines are in the live program file only until the PM commits them.

If a note here disagrees with the code or with those files, the code and those files win. Fix the note.

## When to update

- After a merge to `feat/full-course` or `main` that changes what a learner sees, the module list, the stack, a saved key, or the workflow.
- After a new ruling in `program-file/DECISIONS.md`: update `05-decisions.md`.
- When a test build ships or a Task Order closes: refresh `06-status.md` and the "As of" line in each file, then rebuild the bundle.

## Rules for these files

- Each file stays under about 150 lines. Plain prose and tables, sentence case, no em dashes.
- Every fact can be checked against a file, a commit, a ruling, or a ledger line; cite it inline.
- Counts come from the code, recomputed with a script (see `program-file/reports/TO-26-report.md` for the commands).
- No secrets, no API keys, no personal data beyond Cal's first name and his device.
- `npx prettier --check context` passes.
