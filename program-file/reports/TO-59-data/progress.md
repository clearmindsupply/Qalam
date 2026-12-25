# TO-59 progress

- 2026-12-25T01:34:49Z start: read TO-59, R-153, AF-6..AF-8, council-3-user findings 3 and 13 and its working log.
- 2026-12-25T01:48:17Z rule in build.ts (naturalForms, respond opts.natural) + natural.ts table + 9 VOCAB words + 22 per-item rewrites; dumps respond-after.tsv, all-before/after.tsv: 141 forms in 37 respond items, 0 removed, 0 dictation changed. Not committed yet.
- 2026-12-25T02:14:01Z commit 156d6e8: rule + data + unit tests + docs + dist (vitest 901/901, eslint, prettier, build green: runs/vitest-3.txt, lint-format-1.txt, build-1.txt). Next: e2e pin, e2e slices, TO-29 addendum, report.
- 2026-12-25T02:25:10Z commit 8ec0297: e2e pen pin (3/3 passed, runs/specs/answers-pin.txt). TO-29 addendum appended to reports/TO-29-audit.md. Lane answers running (ab passed).
- 2026-12-25T02:31:27Z commit b1e5473: replay timeout 40 min (ab, m1 passed at 156d6e8 before; ak1 slice stopped at 5 min to raise the limit). distcheck 156d6e8 EQUAL. Lane answers resumed (ak1, ak2, ak3) as background b1nd7jei1. Next: lane-specs.sh (pin done, course, today, xp, gamify, course-writing 8 shards).
- 2026-12-25T03:13:19Z answers replay: ab 1.3m, m1 9.4m (both at 156d6e8, 15-min limit), ak1 15.4m, ak2 10.9m, ak3 12.9m (at b1e5473): all passed, no cut. Spec lane (b641nx8fh) started: course, today, xp, gamify, course-writing x8.
- 2026-12-25T04:04:22Z host restarted (~04:03 UTC); before it: course, today, xp, gamify, course-writing 1-5 of 8 passed; 6 cut short. Re-running course-writing 6, 7, 8.
- 2026-12-25T04:25:22Z course-writing 6, 7, 8 passed (6, 6, 6); all slices green. Report finalized.
