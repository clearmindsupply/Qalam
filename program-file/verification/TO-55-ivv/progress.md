# IV&V TO-55 progress (resume notes)

Scripts: /home/claude/ivv55-scripts (static.sh, scope.sh, slices.sh, probe55.mjs + pen.mjs, mutate.sh, m4.sh, dump*.ts, reveal.ts).
Clean archive: /tmp/ivv55 (git archive f938324, node_modules linked). Mutation scratch: /tmp/ivv55-mut.

- 16:53 UTC start. static: tsc 0, eslint 0, prettier clean, vitest 844 passed (static-*.txt).
- build twice: both cdea0f4b..., equal to the committed dist (build.txt).
- scope-check.txt: per-file, merge = both orders' changes; extra only the 7 resolutions + items C/D (CHANGELOG, features.md, ak1-c13 comment).
- probes probe-1368.jsonl and probe-390.jsonl: all 8 steps OK at both sizes.
- mutations: M1 (TO-52 F-7) fails today F-7 pin; M2 (TO-53 F) fails both TO-53 F pins; M3 (Skipped Continue reports a pass) fails gamify Keep writing; M4 (App place-to-key permuted) fails no spec or unit test, only the IV&V partial-write probe. All reverted, dist cdea0f4b, src identical.
- R143-unit.txt: 8 files, 108 passed.
- slices batch 1 (today .. answers) running; batch 2 (flow-1..10, storage, speech, path, recognize, compose, wrote, dragdrop) next.
- 17:40 UTC batch 1: today 8, gamify 8, xp 17, celebrate 10, course 19, words 7+6, writing 4, retry 11, padgate 22, cw 53 (6 shards), answers 1..5 running; skippedDictation probe re-run with a check that Continue opens the next item (spoken أَسْكُن في شِيكاغُو). Batch 2 queued (bbdy2xbf0).
- 18:40 UTC batch 2: flow 139 (10 shards, flow.spec:2303 passed), storage 8, speech 10, path 15, compose 4, wrote 12, dragdrop 7, recognize 4 passed + :490 failed (253.5 ms) + 5 not run (serial); recognize-rest 9 passed (incl. the R-104 expected failure). Timing: :490 alone 3 rounds on f938324, 8cc5dd4, 26a42a0 at load 0.4 to 1.5: fails on all three, every round (timing/summary.txt). keys-per-part.txt: 408 parts, same keys as 8cc5dd4, 38 Write parts reordered.
