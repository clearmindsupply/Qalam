# TO-54 fix round 1 data (R-148)

The report is `../../TO-54-report.md`, section FIX ROUND 1. Host: 2 cores, shared; no synthetic load (R-132). Every
probe record carries the 1-minute load at its start and end (`at.l1`, `end.l1`; `u0`, `u1` in the measure files).
The host restarted at about 08:16 UTC on Dec 24; the runs it stopped were re-run from what was on disk.

## Builds

- `head` in the tools: 281bf38's dist (`/tmp/to54/hfinal/index.html`, SHA-256 99fe905b26bd...), the fix round's head.
  The D2, own and short-next chain runs started on 1e357a1's dist and moved to 281bf38's when it was committed; the two
  differ only in what Skip word keeps, which a chain run reaches only after it has recorded its miss.
- `base`: 580cb56's dist. `old`: 87c496b's dist (IV&V's "head").

## Ink and tools (`tools/`)

IV&V's ink and probe (verification/TO-54-ivv/tools: `ink.mjs`, `lib.mjs`, `probe.mjs`, `gpad.mjs`), copied with these
changes: results go to this folder; `probe.mjs` maps head, base and old as above, writes the app path in its run
record, marks a run complete only when no route was cut by its time limit, skips on resume an item already written at
any width, resumes from the last route it reached, and takes `N0` (the item number to start from) so a run split by
routes keeps IV&V's item numbers, and so its wrong words and widths; `INK_MY` writes the flow.spec pin's ink instead
(`myink.mjs`, for comparison only). `runp.sh` runs the probe in slices of 8 minutes; `queue.sh`, `queue4.sh`,
`queue5.sh`, `queue7.sh` are the queues as run. `bar.py` (the bar), `msum-fr1.py` (measure 1), `gsum-fr1.py` (item G)
summarise. `m-fr1.sh` runs my round 1 measure (`TO-54-data/tools/measure.mjs`, the cold run's items replayed by
sentence) into this folder. `specs-fr1.sh`, `distcheck-fr1.sh`, `onbase.sh`, `onold.sh`, `onmutB.sh` run the specs,
the dist check, and specs against 580cb56's, 87c496b's or a mutant's dist.

## Files

- `A-fr1-<size>-D2-k0/1/2.jsonl`: IV&V's D2 chain (ak1-c8 to c12, right words written on, each width by koff).
- `A-fr1-<size>-own-k0.jsonl`: IV&V's own routes; resumed slices wrote some items again at another width.
- `A-fr1-<size>-ownx-k0.jsonl`: the same routes split into route groups with IV&V's item numbers: IV&V's own items
  exactly.
- `SW-fr1-<size>-k13.jsonl`: the short-next sweep: every Copy sentence of ak1, ak2 and ak3 with إلى, في, من, لا, ما,
  لم, لن, عن, مع, على, هو, هي, أن, كل, أو, ثم, قد, بعد or عند after another word (77 items), every pair written on at 1.3.
- `base/`: re-runs on 580cb56, 87c496b and 281bf38 of the misses found.
- `M1-fr1-<size>-k0/k1.jsonl`: measure 1 (wrong word, the next at once, Skip word), IV&V's items, wrong words and widths.
- `G-fr1-<size>-a/b.jsonl`: item G's pad probe on 281bf38.
- `I-<size>-D1*.jsonl`, `I-<size>-D2a.jsonl`: my round 1 measures 1 and 2 on 281bf38.
- `F1/`: IV&V's F-1 cases with IV&V's probe on 87c496b (`F1-old-*`), 580cb56 (`F1-base-*`), the first fix build
  (`F1-head-*`) and 281bf38 (`F1-final-*`).
- `F2/`: IV&V's six measure 1 cases whose next word missed after Skip word, on 87c496b (`F2-old-*`), the first fix build
  (`F2-head-*`) and 281bf38 (`F2-final-*`).
- `pins-F1.txt`, `mut-B.txt`, `F5-padgate416.txt`: pin runs, the B mutation, padgate.spec:416 on three builds.
- `specs/fr1-*.txt`: every spec slice on 281bf38's dist; `specs/on-1e357a1/`: the flow slices run on 1e357a1, where
  slice 6 found the Skip word regression that 281bf38 fixes.
- `static.txt`, `distcheck.txt`: tsc, eslint, prettier, vitest and the trailers at 281bf38; a fresh build of every
  commit against its committed dist.
- `shots/`: the measure tool's screenshots (scratch, not for git, R-138).
