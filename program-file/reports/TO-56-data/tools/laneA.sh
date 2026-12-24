#!/bin/bash
# Lane A: the course-word sweeps (sweep.mjs) not yet complete, head (64c6015's dist) then base (ecef2f7's). Resumable.
D=/home/claude/qalam/program-file/reports/TO-56-data
full() { python3 -c "import json,sys; print(sum(1 for l in open(sys.argv[1]) if '\"rows\"' in l))" $D/$1 2>/dev/null | grep -qx 1166; }
for job in "v2 1368x912 v2" "v2 390x844 v2" "v2 912x1368 v2" "base 1368x912 base" "base 390x844 base" "base 912x1368 base"; do
  set -- $job; f=sweep-$3-${2%%x*}.jsonl
  full $f && { echo "have $f"; continue; }
  NOPRE=1 /home/claude/qalam/program-file/reports/TO-56-data/tools/run-sweep.sh $1 $2 $3
done
echo laneA-done
