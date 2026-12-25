#!/bin/bash
# TO-57: after laneOne.sh, finish the 390 D2 files whose first chunk ran with the old end marker (cut at 8 minutes).
T=/home/claude/qalam/program-file/reports/TO-57-data
cd /tmp
while pgrep -f tools/laneOne.sh > /dev/null; do sleep 30; done
for k in 0 1 2; do f=A-head-390-D2-k$k.jsonl
  for i in $(seq 1 12); do grep -q '"kind":"end"' $T/C/d2/$f 2>/dev/null && break
    LIMIT_MIN=8 timeout 590 node $T/tools/d2probe.mjs $T/apps/head-final-b.html 390x844 chain Normal $k $f "#/course/ak1-c8/written" "#/course/ak1-c9/written" "#/course/ak1-c10/written" "#/course/ak1-c11/written" "#/course/ak1-c12/written" >> $T/C/laneOne.log 2>&1; done
done
echo d2fix-done >> $T/C/laneOne.log
