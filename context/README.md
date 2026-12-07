# Qalam context folder

Short notes that give a new Claude session (Claude Code in this repo, or a chat in Cal's claude.ai Project "Language writing application") the working context of Qalam without re-reading the codebase or earlier conversations.

As of 2026-12-06. `origin/main` is at b2bc183 (PR #12). The program branch `feat/full-course` is at 69518f4. Program PATH work in flight is listed in `06-status.md`.

## Reading order

1. `01-overview.md`: what Qalam is, who it is for, goals, principles, and what is on main versus in flight.
2. `06-status.md`: shipped, closed, open, and planned work, and known limits; live state is in program-file/LEDGER.md.
3. `02-architecture.md`: stack, the single-file build, the module map, saved data, and the main data flows.
4. `03-course.md`: modules and lessons, the Duolingo mapping, how a lesson is authored, the content IP rule, and the tests that guard content.
5. `04-workflow.md`: branches, checks, CI, the committed build, releases, the Windows installer, the Surface, and worktrees.
6. `05-decisions.md`: the decisions that shape the project, one line each with the reason.

For a quick start read 01 and 06. Read 03 before touching lesson content, and 04 before committing.

## Sources of truth

These files summarize. They do not replace:

- `CLAUDE.md` (rules for Claude in this repo), `README.md` (features and known limits), `CONTRIBUTING.md` (workflow), `CHANGELOG.md`.
- The PATH program file, `program-file/` on `feat/full-course` (live copy at `/home/claude/qalam/program-file/`): `CHARTER.md`, `DECISIONS.md` (rulings R-01 to R-25), `LEDGER.md` (live status), `CONTENT-STANDARD.md`, `baseline/` (MER-02 intel, user, security, and design reports).

Paths under `/home/claude/` exist only in the cloud workspace where the PATH program runs. Elsewhere (a fresh clone, or a chat in the claude.ai Project), read `program-file/` on `feat/full-course`; that committed copy lags the live one, so rulings and ledger entries after 69518f4 (R-23 onward) are not in it yet.

If a note here disagrees with the code or with those files, the code and those files win. Fix the note.

## When to update

- After a merge to `main` or `feat/full-course` that changes what a learner sees, the module list, the stack, a saved-data key, or the workflow.
- After a new ruling in `program-file/DECISIONS.md`: add a line to `05-decisions.md`.
- When a Task Order closes or a release ships: refresh `06-status.md` and the "As of" line in each file.
- When work moves from a worktree to a branch, move it from "in progress" to "done" only once it is merged.

## Rules for these files

- Each file stays under about 150 lines. Plain prose and short lists. No em dashes.
- Every fact can be checked against a file or a commit; cite the path inline.
- Unmerged work is labelled as in progress.
- No secrets, no API keys, no personal data beyond Cal's first name and his device.
- `npx prettier --check context` passes.
- The PM mirrors this folder into the claude.ai Project after IV&V (program-file/task-orders/TO-14.md), and should refresh `06-status.md` just before each mirror.
