# TO-34 report / DOCS / README: short, ordered, easy to follow

Program PATH, phase TIDY (A-4) | Seat DOCS (opus) | worktree /home/claude/wt/TO-34, branch wt/TO-34, from 0ec53a1

Recorded by the PM from the seat's returned text: the harness refused the seat's own write to this path ("Subagents should return findings as text, not write report files"). The seat's fact table, scripts and the old README are in TO-34-data/ (copied from its scratch directory /tmp/TO-34/).

## STATUS

DONE WITH CONCERNS. One commit on wt/TO-34: e31bc34 (docs: reorganize README and move long detail into docs/). Not pushed. No agents dispatched.

README.md went from 238 lines to 144. Lines 1 to 23 say what Qalam is, how to open it (Open Qalam.cmd, or the HTML file in Edge) and the short Windows install path, then link to the full guide. All 297 facts of the old README are in README.md or one of three new docs (probe check 297 of 297). All 43 relative links and anchors resolve. Prettier is clean.

Concerns: (1) context/ notes and CLAUDE.md cite README sections that moved to docs/ (out of scope; see NOT DONE); (2) six facts kept word for word look out of date or incomplete (last section); (3) the seat could not write this file.

## FILES

Committed (git diff --name-only 0ec53a1 HEAD): README.md, docs/install-windows.md, docs/features.md, docs/data-and-privacy.md.

- README.md, in order: what Qalam is (three sentences); Open it now; Install on Windows (which file, the Edge and SmartScreen warnings and what to choose, the Smart App Control fallback, saving before an update, link to the full guide); What you can do (Today, Course, Practice, Review, Settings, Free write and Claude, Across the app, one line per feature, linking to docs/features.md); Your progress and privacy (five lines, linking to docs/data-and-privacy.md); Develop (commands, tests, window.__qalam, Layout and Fonts subsections, link to CONTRIBUTING.md); Known limits (unchanged); the Al-Kitaab notice.
- docs/install-windows.md: Get it; Check the file; Run it; If Smart App Control blocks it (fallback and manual shortcut with profile pinning, numbered); What the installer does; Which Edge profile it opens; Update; Your progress (pointer to the data doc); Uninstall; Build it yourself.
- docs/features.md: the old "What works" in full, regrouped under the README's groups, with source paths, plus Set up Claude.
- docs/data-and-privacy.md: where progress is saved; back up and restore; other files you open in Edge; your Claude key; what Qalam sends to Claude; what Qalam keeps from your pages.

Each doc opens with a one-line purpose, a link back to the README and a contents list. CONTRIBUTING.md unchanged. Nothing changed in code, CHANGELOG, dist/, context/ or program-file/.

Judgment calls: a seventh feature group, "Across the app" (top bar, pen pad, sentence writing and scoring, drag and drop, voice), so a Flow writing line fits without restructuring; Set up Claude gets one README line linking to docs/features.md#set-up-claude; the public-release back-end sentence stays in the README because src/ai/claude.ts:10 says "see README"; "Install on Windows", "Known limits", "Layout" and "Fonts" keep their headings so CHANGELOG.md line 28 resolves; "Open it on the Surface" became "Open it now", with one added line that dist/index.html can be opened in Edge directly (follows from the old README, tools/windows/README.md and Open Qalam.cmd).

## EVIDENCE

- Nothing reads README headings: grep for "readme" outside node_modules, .git, dist and program-file finds no test, script, tool or CI step that parses README.md; the only code mention is the src/ai/claude.ts:10 comment, whose fact stays in the README. CI runs prettier --check . only.
- Fact inventory: `python3 -I program-file/reports/TO-34-data/inventory.py /home/claude/wt/TO-34` printed "297 facts, 297 found, 0 missing", exit 0. Table: TO-34-data/table.md.
- Links: `python3 -I program-file/reports/TO-34-data/linkcheck.py /home/claude/wt/TO-34 README.md docs/install-windows.md docs/features.md docs/data-and-privacy.md CONTRIBUTING.md` printed "43 relative links checked, 0 broken"; a negative test with a missing file and a missing anchor reported both and exited 1.
- Prettier: `npx prettier --check README.md docs/ CONTRIBUTING.md` and `npm run format:check` pass.
- Copy rules: no em or en dashes in README.md or docs/; unslop pattern grep clean; sentence-case headings; Arabic in Arabic script.

## LIMITS

- The probe check shows text is present, not that meaning survived; IV&V's before-and-after diff and a cold read are the real checks.
- README summary lines condense the docs; each checked against its source.
- Anchor slugs follow GitHub's rules as reimplemented in the script, not checked on github.com.
- "First screen" measured in source lines (1 to 23), not rendered height.

## NOT DONE

- Stale citations outside scope: context/01-overview.md lines 7, 9, 14, 15, 22, 26, 27, 43; context/02-architecture.md lines 9, 13, 67; context/04-workflow.md lines 49, 56, 59, 64, 65, 67; context/05-decisions.md line 82; context/06-status.md lines 45, 52, 53; context/README.md line 26; CLAUDE.md line 3. Still valid: "Install on Windows", "Known limits", "Layout", "Fonts", "opening paragraph". Moved to docs/: "Open it on the Surface" (now "Open it now"), "Update", "Other files you open in Edge", "Settings", "Writing pad", "Drag and drop", "Sentence writing". The bundle /home/claude/out/qalam-context.md was not rebuilt.
- Flow writing not described, as ordered.
- npm run check not run (only README.md and docs/ changed); format:check passes.

## OUT-OF-DATE FACTS FOUND (kept as written)

1. Row 118, "Settings, Motion, Reduced": Motion now sits under Settings, Goals and motion (src/screens/Settings.tsx:345; R-43); the README never mentions build 4's confetti.
2. Rows 190 and 255, wrong answers: build 4 added an explanation, one Try again with no XP, then Show answer (R-51, R-52, R-55); not described.
3. Row 284, the Layout tree: screens/ leaves out Achievements, Celebrate, StatsBar; course/ leaves out stats.ts, badges, Keep writing, celebrations, review; tests/e2e/ leaves out celebrate, gamify, retry, storage, xp specs; src/debug.ts and src/version.ts not listed.
4. Row 293, "Everything else works offline", contradicts row 292 (natural voices need a connection) and row 161 (Check with Claude in Write about it needs a key and a connection).
5. Row 294, "moving to another browser starts it empty": only without a backup (Save my progress carries the review queue, XP and badges); XP, streak and badges are in the same storage and not named.
6. Rows 016, 017, 058, the Releases page: no tag or release has been made (context/04-workflow.md line 49), so the page may be empty; CLAUDE.md's Surface sync line also points to "the GitHub release".
