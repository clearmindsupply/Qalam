# TO-59 data

Seat 02 ENGINEERING, worktree /home/claude/wt/TO-59, branch wt/TO-59 from d6b97e6.

Files here are written as each run ends, so a restart can resume from them.

- progress.md: what has landed, step by step, with commit SHAs.
- respond-before.tsv, respond-after.tsv: every Listen and answer item (161) at d6b97e6 and at the head of wt/TO-59: lesson, part, position, audio, prompt, model, English, answers as written, answers the pool adds.
- all-before.tsv, all-after.tsv: every writing item of every lesson, and every Trace, Copy, Write from memory and dictation asMode makes (9173 rows), with its accepted answers, at d6b97e6 and at the head. The diff shows 0 answers removed and 0 dictations changed.
- forms-added.txt: the diff of respond-before and respond-after, item by item (138 forms in 37 items).
- forms-added.tsv: one line per added form: item, prompt, the rules that made the item's forms, the form, its English.
- forms-table.md, others-table.md: the same as Markdown rows, as pasted into the report and the TO-29 audit addendum.
- runs/: one log per run: vitest-*.txt, lint-format-*.txt, build-*.txt, distcheck-*.txt, and runs/specs/<slice>.txt for each Playwright slice (START line with head, dist hash and load; END line with load).
- tools/: the scripts that made all of the above.
  - dump-respond.ts, dump-keys.ts, dump-all.ts: the dumps (run from the worktree with npx vite-node; TREE picks another tree).
  - diff-respond.py: the item-by-item diff.
  - fixture.ts: builds src/course/natural-TO59.json from the base tree (/tmp/to59/base, an archive of d6b97e6) and the worktree.
  - table.ts: the per-item tables.
  - run.sh, lane-answers.sh, lane-specs.sh: Playwright slices at --workers=1, resumable.
  - distcheck.sh: each commit that touches src/, built fresh from its own tree and compared with its committed dist.
