# TO-56 data

Data and tools for TO-56 (the shape scorer: a word missing its last letter is not accepted). The report is
`../TO-56-report.md`. Every figure here was produced in this run on the shared host (2 cores, no synthetic load,
R-132); each file records the 1-minute load where its tool logs it (`u0`/`u1`, `l1`, `load`). Several runs overlapped
(two measure lanes and the spec slices), so most figures were taken at load 3 to 9.

## Builds

- `base`: ecef2f7's committed `dist/index.html` (99fe905b). IV&V round 2's bar runs on 0d4c532's dist are this file.
- `v2`: 64c6015's dist (602424404), for the course-word sweeps (`sweep-v2-*`) and the D2 set, all Copy, where the code is
  the same through c2afa3c (a5ed25f adds Trace, c2afa3c the gate's time estimate).
- `final` / `head`: ba785fd's dist (35f17015, the branch head's; ba785fd adds the one-letter margin, which can only
  accept more): `sweep-final2-*` (the two-letter words it changes), `trace-final-*`, `k54/K54-final-*`, `kpads/K-head-*`,
  the spec slices `specs/h3-*` and `specs/h3r-*`, and `specs/alone/`. `trace-head-*` and `K54-head-*` are a5ed25f's and
  64c6015's dists, kept for the record.
- `diag`: ecef2f7's source with a trace of the free fit (`tools/mkdiag.sh`), for item A only. Never committed.

## Ink

`tools/mkink.mjs` builds learner ink for every course word (`scopeFor([]).course`, 1,166 words) once, with IV&V's
TO-54 round 2 ink (`tools/ink.mjs`, two switches added): the README hook `window.__qalam.skeletonStrokes` called on a
fixed 1430x1280 canvas (font 395 to 745 px, larger than every pad at every size tested), every body part of the model
checked against the hook's skeleton and repaired or borrowed from the hook at twice that size when short or missing,
one stroke per joined group right to left, dots as taps and hamzas and madda after the body. Kinds: `right` (the
word), `drop-last` (its last letter taken off; the letter before ends the word, as TO-54's ksweep wrote it), `cut-last`
(the same with the letter before in its joining form, a zero-width joiner), `drop-first`, `drop-mid` (the letter at
floor(n / 2)). The cache (`/home/claude/to56-scratch/ink.jsonl`, 5,235 inks, 7.9 MB) is scratch and not in git;
`mkink.mjs` rebuilds it byte for byte. Each sweep maps it onto the pad's layout as IV&V's `pad()` does (scaled about
the layout's centre and baseline to 0.7, 1.0 and 1.3 of the model's size, 0.3 px noise, seeded).

## Tools and files

- `tools/sweep.mjs`, `run-sweep.sh`, `laneA2.sh`: every course word on its own pad at 1368x912, 390x844 and 912x1368,
  checked as the pad checks it (the scorer at the pad's layout, then G1 with the lesson scope's models built, a 4 s
  budget). On head each accepted or check-refused ink also carries the check's numbers (`ll`: own and fit, the word's
  and the shorter word's F with off-grid ink counted, and the dots; `llj` at 1368 only: the same for the joining form,
  which Copy does not use). `sweep-v2-<size>.jsonl` (head, every kind), `sweep-base-<size>.jsonl` (base; the dropped
  kinds, and at 1368 the right inks of its first 450 words). Summaries: `tools/ssum.py` (acceptance by kind and width,
  right inks refused), `tools/llsum.py` (the check's margins).
- `tools/kpads.mjs` and `kpads/K-<build>-<size>.jsonl`: TO-54's 18 single-word Copy pads that take another answer
  (`tools/k-items.json`), checked as the pad checks them (every accepted text, a pass first, then G1), with this ink;
  `tools/kpsum.py` summarises them. `tools/bar.py` gives the bar from the sweeps (with ba785fd applied to v2's rows).
- `k54/K54-<build>-<size>.jsonl`: TO-54's own `ksweep.mjs` and pen.mjs ink, unchanged (k = 0.8, 1, 1.2), on both
  builds; `tools/ksum.py` summarises them.
- `tools/tracemode.mjs` and `trace-<build>-<size>.jsonl`: every course word traced in place, whole, and stopping one
  letter early (ended as the shorter word, and in its joining form). `trace-64c6015-1368.jsonl` is 64c6015's dist,
  before a5ed25f. `tools/tsum.py` summarises them.
- `d2/A-<build>-<size>-D2-k<0|1|2>.jsonl`: the sentence line's D2 set from TO-54 (right words written on, routes
  ak1-c8 to c12, three width offsets) with IV&V's `probe2.mjs`, `lib.mjs` and `ink.mjs` (copied to `tools/ivv/`, the
  output folder made a setting). Base at 1368 and 390 is IV&V round 2's `bar/A-head-*` (99fe905b); base at 912x1368
  is here. `tools/d2sum.py` compares them.
- `tools/traceA.mjs`, `traceA-1368.jsonl`, `tools/look.mjs`, `shotsA/`: item A's traces on the diagnostic build.
- `specs/<label>-<spec>-<i>of<n>.txt` (`tools/specs.sh`, `tools/specs2.sh` with a lock per slice for two lanes): spec
  slices at --workers=1 with the head, the dist's hash and the load. `h3-*`: the final dist; `h3r-*`: the slices re-run
  after ae935ee and b7d97f6; `h3-recognize-rest.txt`: the recognize tests :490's failure stopped; `alone/`: timing tests
  alone, alternating ecef2f7 (`/tmp/to56/base-src`, its git archive with the branch's new test files) and head;
  `gate-est/`: the G1 tests on ecef2f7, a5ed25f and c2afa3c's build. `on-64c6015/` and `on-a5ed25f/` hold earlier
  slices, kept for the failures that led to c2afa3c, 2c794b1, 82f596e and ba785fd.
- `pins/`: the new pins (tests/e2e/lastletter.spec.ts) run against ecef2f7.
- `distcheck.txt` (`tools/distcheck.sh`): a fresh build of every commit that touches src against its committed dist.
- `tools/setup.sh` recreates the run folders after a host restart; `tools/sync.sh` copies the tools to them;
  `laneA2.sh`, `laneA3.sh`, `laneB.sh`, `laneC.sh` are the queues that ran them. The host restarted at 17:25 UTC; every
  run it cut was resumed from what was on disk. Base's course-word sweep ran at 1368 only (`sweep-base-1368.jsonl`;
  its first 493 words have every kind and the scores against the shorter texts, the rest the dropped kinds only).

The tools import `playwright-core` and run from `/tmp/to56/run`, which links the worktree's node_modules.
