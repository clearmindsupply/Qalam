# TO-54 data

Data and tools for TO-54 (the sentence line and the pad gate after the cold run's pen pass). The report is
`../TO-54-report.md`. Every figure here was produced in this run, on the shared host (2 cores, no synthetic load,
R-132); each measure file records the 1-minute load and uptime at its start (`u0`) and end (`u1`).

## Builds measured

- `base`: 580cb56's committed `dist/index.html` (SHA-256 cdea0f4b…83ad).
- `diag*`: a scratch build of the same source with a decision trace added in `WritingExercise.evaluate`
  (`window.__flowTrace`: each boundary decision, the scores it asked for, and at each pen-up the scores, precision and
  recall of the ink with and without its last stroke). The trace changes no decision. It is never committed; the
  patch is `tools/mkdiag.sh`. `diag` = 580cb56 source; `diagh` = head with item A only; `diagB` = head with A to E.
- `hA`: head after item A (f65dfed's source before C, D and E were added).
- `head`: the branch head named in the report.

## Ink

`tools/pen.mjs` is the cold run's ink (TO-51-data/tools/pen.mjs: the README hook `window.__qalam.skeletonStrokes` at the
pad's own size, pieces chained into strokes from the right, dots and hamzas after the body, every third point, a 1%
wobble and 0.5 px noise, scaled to 0.7, 1.0 or 1.3 of the print's width), with one change required by R-145: each
part of the model (getRefInfo main parts at the pad's layout) that has no skeleton point over it is taken from the
hook called at 2 to 6 times the pad's size and mapped back onto the pad's layout. A word with every part present at pad
size gets the cold run's ink exactly, byte for byte (same seeds). `tools/inkcheck.mjs` compares the two inks.

Found with it (`inkcheck.mjs`, 390x844 sentence line, F = 56 px, layout font 79 px): the cold run's ink had no alif
for أنا, هذا, أعمل, أكبر and أمريكية, and no body at all for إذا (hamza and dot only), at 390. At 1368 only أمريكية's
alif was missing. آدم's madda is still missing at 6 times the pad's size.

## Method

`tools/measure.mjs` is TO-51's, with three additions: `KMAP=<file>` replays a cold-run measure file by sentence (TO-53
reordered the Write parts, so the item order differs): each sentence gets the cold run's k, seed and wrong words;
a sentence whose model lost its leading أنا (TO-53 item C) is matched with أنا in front and written as the cold run
wrote it; `KSKIP` skips items already replayed. The `kmap-*.json` files are built from TO-51-data's M-*.jsonl.
`tools/m.sh` runs one measure (skipped when its file is complete); `tools/pad54.mjs` is TO-51's pad.mjs plus the
opening times (route to the first card's Write it, Write it to the pad) and the item's model state at Check.
Summaries: `d1clean.py` (measure 1), `d2sum.py` (measure 2), `d45sum.py` and `msum.py` (measures 4 and 5), TO-51's;
`d1why.py` and `joins.py` read the decision traces.

`tools/ksweep.mjs` (item K): on each single-word Copy pad of the course that accepts another answer
(`tools/k-items.json`, 18 items), ink of every accepted text and of every accepted text with its last letter dropped,
at k = 0.8, 1.0, 1.2, checked as the pad checks it (scorer, then G1 with the lesson's models built).
`tools/kprobe.mjs` scores probe inks on a pad.

## Files

Named `<build>-<size>-<measure><run>.jsonl`, with `-trace.jsonl` beside diagnostic runs and `-gate.jsonl` beside the
item F shadow runs. Builds by prefix:

- `base-`: 580cb56's dist. `diag-`: 580cb56's source with the decision trace (base figures for measures 1 and 2).
- `dh-`: head with item A only, traced. `hA-390-D2a`: head after item A (the D2 set at 390, 40 of 40).
- `dB-`: the first version of item B's cut, traced (dB-390-D2a found المطبخ cut at 1.3, which 120761b guards).
- `dbg-390-n3`, `dbg3-390-n3`: one D1 item (بنك for أبي) on 120761b and on 8cfe365, traced.
- `J-`: 8cfe365 (the earlier cut, reverted by 11c1a80: J-390-D1b shows the cut-short miss).
- `I-`: head, on 11c1a80's dist (c677473c…), measures 1, 2, 4 and 5 (item I).
- `F-`, `F2-`: item F's shadow gate (F: the live words' lesson scope; F2: the item's), first words at rest, wrong words
  at rest, and the answers.spec replay (`F*-answers-gate.jsonl`, specs/F*-answers-gate-*.txt).
- `G-base-`, `G-head-`: item G's pad runs (pad54.mjs); head on 87c496b's dist.
- `K-*-head.jsonl`: item K's sweep. `distcheck.txt`: a fresh build of every commit against its committed dist.
- `specs/`: spec slices (`h4-*` on the final dist 87c496b; earlier labels are runs on earlier heads or cut short by the
  10-minute cap under load, kept for the record) and `static-head.txt` (tsc, eslint, prettier, vitest at head).
- `shots/`: the probes' screenshots (about 60 MB, over 800 files): scratch, not for git (R-138). The measure letters follow
TO-51: D1 wrong word then the next at once (measure 1), D2 right word then the next at once (measure 2), D3 single pads
(measure 3, here item G), D4 wrong word left to rest (measure 4), D5 first-word wait (measure 5; s, n, l for Short,
Normal, Long). `K-<size>-head.jsonl`: item K's sweep.

The tools import `playwright-core`; they are run from a copy in /tmp/to54/run that resolves the worktree's
node_modules (`/tmp/to54/sync.sh` copies them there). Nothing here is a symlink.
