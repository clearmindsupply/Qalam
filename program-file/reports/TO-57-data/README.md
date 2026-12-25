# TO-57 data and tools

Seat 02 (ENGINEERING), TO-57, on wt/TO-57 (base d6b97e6). Report: ../TO-57-report.md. Every figure in the report was
made in this run with the tools here. Host: 2 cores shared with review agents, no synthetic load (R-132); each JSONL row
carries the 1-minute load average (`l1`) when it was written.

## Apps (apps/)

- base.html: d6b97e6's committed dist (sha256 35f17015...).
- head-sweep.html (= head-tuning.html, 92c29eaa...): an interim build of the B rule used for the C pad sweeps. It differs
  from the final head only in when a miss names its last letter; what is accepted or refused is the same code path
  (the last-letter check's condition and its score hold are unchanged), checked on a sample in C/same-accept-*.
- head-tuning2.html: interim B builds that also reported tuning numbers (kept for reproducing B's history only).
- head-final-b.html (523620e3...): the final rule's build (93aa8e0's src). It differs from 93aa8e0's committed dist only
  in the 7-character source fingerprint (g8="..."), since comments changed after it was built.
- head.html: the last head build used by a probe.

## Tools (tools/)

Copied from TO-56 IV&V's /home/claude/ivv56tools (README hook ink, myink.mjs) with paths changed: lib.mjs (paths, HEAD_APP),
sweep.mjs, trace.mjs, kpads.mjs, corpus.mjs, d2probe.mjs, d2lib.mjs (OUTDIR), sumsweep.py, look.mjs, rawhook.mjs,
explore.mjs. myink.mjs is unchanged. New:

- myink57.mjs: myink.mjs plus padRaw (pad() for a given raw ink, seeded as the whole word's ink) and shortMid (the word's
  ink with one middle letter written short: the body ink over the letter's own pixels in their lower 60% and left share
  `cut` of their width taken off, so the foot of د and ذ or the tail of ر, ز and و; stubs under 0.12 em dropped; the ink
  after the letter moved up to a normal gap from what is left of it, as the old flow pin's هذا had its alif 0.12F from ذ).
- kprobe.mjs, fsprobe.mjs, fsprobe2.mjs, fsfeat.py: A, the model's pieces for ك words at each pad size, and the font's
  small pieces (dots, the ك mark, hamza, madda) measured from 30 to 800 px as getRefInfo measures them.
- modelsweep.mjs: A, every course word's model at its pad layout (or, with `line`, its sentence-line slot) against the
  font at 600 px and the letters' dots.
- kshot.mjs: A, the picture of the model against the font (A/model-vs-font-390.png).
- lastink.mjs, sumB.py, smshot.mjs: B, naming measurements on every course word (right, drop-last, short-middle, and
  drop-first/drop-mid inks) and their summary; pictures of short-middle inks.
- sumC.py: C, the pad sweeps against d6b97e6 (TO-56 IV&V's head-* sweep files, whose code equals d6b97e6; re-run here
  on 40 words at 390, 231 of 231 rows identical: probe/det-base-390.jsonl).
- runloop.sh (chunks under 9 minutes until a file is complete), sweeps.sh, lane2.sh, bchain.sh, bchain2.sh, specs.sh,
  specq.sh: the run queues.

## Results

- A/: kprobe-base.json, fsprobe*.json, models-{base,head}-*.jsonl, model-vs-font-390.png.
- B/: head-<size>.jsonl (final rule, with lastLetterFit: own, fit, lastInk), base-<size>.jsonl, *-fm.jsonl, logs.
- C/: sweep-head-*.jsonl (pad sweeps), trace/, kpads/, corpus/, d2/ (sentence line D2 set), logs.
- specs/: static checks and spec slices (one file per slice, with tree, dist hash and loads).
- probe/: interim and superseded runs (named in the report where used).
- PROGRESS.txt: the run log kept for restarts.
