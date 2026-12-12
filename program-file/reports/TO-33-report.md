# TO-33 report: code-quality audit (read-only)                            v1

Seat QA. Worktree /home/claude/wt/TO-33, branch wt/TO-33 at 0ec53a1 (from wt/FLOW). Nothing committed, nothing pushed, no agents dispatched.

## STATUS

COMPLETE. Every tool in section 3 of the order ran; none failed. Findings: 0 CRITICAL, 1 MAJOR (dev toolchain advisories in vitest 3.2.7 and vite 5.4.21, Q-01, needs an upgrade or a ruling), 14 MINOR, and 10 probe-only items kept apart. `git status` in the worktree is clean.

## FILES

- /home/claude/qalam/program-file/reports/TO-33-audit.md: summary, tools table with exact commands, findings table (Q-01 to Q-15) with location, evidence, fix, risk, test and now or after FLOW, probe-only table (P-01 to P-10), the stricter-settings recommendation with costs, dependencies, bundle, coverage, React and accessibility checks, hot-spot reading, limits.
- /home/claude/qalam/program-file/reports/TO-33-data/: raw outputs, numbered to match the audit's tools table (01 to 21), plus the probe configs (04-eslint-strict.config.js, 05-eslint-complexity.config.js, 06-knip.config.json, 13-vite.stats.config.ts, 17-eslint-react-extra.config.js, 20-eslint-adopt.config.js) and the two scripts written for this order (08-escape-hatches.mjs, 13-html-composition.mjs) and the scratch-only timing test (18-startup-probe.test.ts).
- This file.

Scratch folders outside the repository, kept for IV&V re-runs: /tmp/to33-lint (probe ESLint and plugins), /tmp/to33-copy (git archive of HEAD with its own node_modules, @vitest/coverage-v8 3.2.7 and rollup-plugin-visualizer), /tmp/to33-knip, /tmp/to33-cov, /tmp/to33-stats, /tmp/to33-plain, /tmp/to33-jscpd.

## EVIDENCE

1. AC1, every tool run, commands reproducible: audit section 02 lists 21 checks with the exact command, the result and the raw file. Key results: `npx tsc --noEmit -p tsconfig.json` exit 0; probes noUncheckedIndexedAccess 541, exactOptionalPropertyTypes 56, the other four 0; `npx eslint .` 0 problems; strict probe 1,217 messages; knip 0 unused dependencies and files, 53 exports and 9 types used only in their own file; jscpd 41 clones, 1.21%; production escape hatches any 0, as 73, non-null 50, ts-ignore 0; `npm audit --omit=dev` 0, `npm audit` 5 (2 critical, 1 high, 2 moderate); `npx vitest run` 299 of 299 passed; coverage lines 62.87% with @vitest/coverage-v8 3.2.7 (installed cleanly in a scratch copy); bundle 1,006,781 bytes, rebuilt in the scratch copy with the same SHA-256 as the committed dist/index.html (b1441fa6...ab96e); prettier clean.
2. AC2, findings ranked with location, evidence, fix, risk, test, now or after FLOW: audit sections 03 and 04.
3. AC3, probe-only kept apart, recommendation with cost: audit section 05 (P-01 to P-10) and section 06. Adopt now: `noImplicitReturns` (0 errors) and an 11-rule ESLint subset (50 hits, 21 autofixable, 9 in FLOW files; lint 8 s to 20 s). Later: `exactOptionalPropertyTypes` (56). Not recommended: `noUncheckedIndexedAccess` (541), the strict and stylistic presets whole (1,217), the React Compiler rules.
4. AC4, hot-spot reading: audit section 09. The five largest files are all course content (alkitaab1, 3b, 3a, 2b, 2a), read for structure; the five largest logic files (WritingExercise.tsx, badges.ts, Celebrate.tsx, scorer.ts, words.ts) and the five most complex functions (WritingExercise 76, scoreWriting 42, ChooseExercise 41, App Screen 36, WordBank 35) were read in full.
5. AC5, no tracked file changed: `git -C /home/claude/wt/TO-33 status --short` prints nothing (only the ignored node_modules link). Builds, coverage and the timing probe ran in /tmp/to33-copy, not the worktree.

## LIMITS

- No browser tests were run (order), so Playwright coverage and runtime React warnings are not measured; React checks are static.
- jsx-a11y 6.10.2 and eslint-plugin-react 7.37.5 declare eslint up to ^9 and were run on eslint 10.15.0 (installed with --legacy-peer-deps in /tmp/to33-lint); they reported without errors.
- Amendment A-4 was read from /home/claude/qalam/program-file/CHARTER.md, where it is uncommitted; the worktree's copy ends at A-3.
- The 225 to 241 ms course build time is under vitest on a two-core host with load 5 to 10, not in Edge on the Surface.
- The advisory list is npm's today; Q-01's severity (MAJOR, not CRITICAL) is a judgment that the packages are dev-only and absent from dist; IV&V may grade it differently.

## NOT DONE

- No fixes (read-only order). TO-36 can take the "now" findings; the "after FLOW" ones wait for TO-30 and TO-31 to merge.
- Q-01 needs a ruling before anyone upgrades vite and vitest, and should wait for FLOW because all worktrees share one node_modules.
- Q-06's fixes add learner-visible text on failure paths; a ruling should say whether A-4's "no behaviour change" allows them.
