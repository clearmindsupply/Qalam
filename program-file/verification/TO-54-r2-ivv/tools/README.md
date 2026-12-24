# IV&V TO-54 round 2 tools

Round 1's tools (verification/TO-54-ivv/tools) copied with results pointed at verification/TO-54-r2-ivv/. setup.sh
extracts the apps to /tmp/ivv54r2apps (head = 0d4c532's dist, base = 580cb56's, old = 87c496b's) and makes the working
folder /home/claude/ivv54r2tools with node_modules linked to /home/claude/wt/FLOW/node_modules.

- probe2.mjs: probe.mjs plus CASES (named items with their seed and width), SHORTNEXT (only sentences with a short next
  word), REST_MS (a uniform rest between every stroke and between words), and the plans wrongbad, wronghalf, wrongskip
  (concern 1). lib.mjs takes the rest and records event timestamps.
- cases.sh: the named cases. qF1, qF2, qBar, qALT, qM1, qC1, qC2, qC2b, qC2c, qG, qF5: the queues as run; alone.sh runs
  a queue with the spec lane paused; laneA*.sh, laneB.sh, resume.sh: lanes as run.
- mktrace.sh: a scratch build with a decision log, including the settle decision on each pen-down on a missed word.
- ivvc2-block.ts.txt: the scratch block appended to a copy of flow.spec for concern 2 with the pins' own ink.
- static.sh, distcheck.sh, mktrees.sh, pins.sh, specs.sh: checks, scratch trees, pins and spec slices.
- r2sum.py, d2set.py, gsum.py: summaries (F1, F2, C1, C2, bar, M1; the cold run's D2 pairs; item G).
