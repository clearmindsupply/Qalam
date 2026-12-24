#!/bin/bash
# Lane A (second form): the course-word sweeps not yet complete. Head (64c6015's dist; copy and recall are the same at
# a5ed25f) with every ink kind; base (ecef2f7's) with the dropped-letter kinds only, since base's right inks are not
# part of the bar. llj (the joining form's numbers) only at 1368. Resumable.
D=/home/claude/qalam/program-file/reports/TO-56-data
T=/home/claude/qalam/program-file/reports/TO-56-data/tools
full() { [ "$(grep -c '"rows"' $D/$1 2>/dev/null)" = 1166 ]; }
full sweep-v2-1368.jsonl || NOPRE=1 $T/run-sweep.sh v2 1368x912 v2
full sweep-v2-390.jsonl || NOPRE=1 NOLLJ=1 $T/run-sweep.sh v2 390x844 v2
full sweep-v2-912.jsonl || NOPRE=1 NOLLJ=1 $T/run-sweep.sh v2 912x1368 v2
for S in 1368x912 390x844 912x1368; do t=${S%%x*}
  full sweep-base-$t.jsonl || NOPRE=1 KINDS=drop-last,cut-last,drop-first,drop-mid $T/run-sweep.sh base $S base
done
echo laneA-done
