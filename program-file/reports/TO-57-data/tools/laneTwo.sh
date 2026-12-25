#!/bin/bash
# TO-57, replacing laneOne.sh's order: the 390 D2 files to the end, the spec slices, then the sets whose results are the
# same as d6b97e6's by construction (A changes no model at 1368 or 912, B no acceptance), as time allows. One lane.
T=/home/claude/qalam/program-file/reports/TO-57-data; H=/tmp/to57final
export HEAD_APP=$T/apps/head-final-b.html TAILS=دذرزو
cd /tmp
while pgrep -f "tools/d2probe.mjs" > /dev/null; do sleep 15; done
d2() { f=A-head-$2-D2-k$3.jsonl; for i in 1 2; do grep -q "\"kind\":\"end\"" $T/C/d2/$f 2>/dev/null && break
  LIMIT_MIN=60 timeout 3700 node $T/tools/d2probe.mjs $T/apps/head-final-b.html $1 chain Normal $3 $f "#/course/ak1-c8/written" "#/course/ak1-c9/written" "#/course/ak1-c10/written" "#/course/ak1-c11/written" "#/course/ak1-c12/written" >> $T/C/laneTwo.log 2>&1; done; }
tr() { for i in $(seq 1 8); do [ "$(grep -c '"w":' $T/C/trace/head-$1.jsonl 2>/dev/null)" -ge 1166 ] && break; TKINDS=right LIMIT_MIN=8 timeout 580 node $T/tools/trace.mjs head $2 C/trace/head-$1.jsonl >> $T/C/laneTwo.log 2>&1; done; }
kp() { grep -q '"kind":"end"' $T/C/kpads/head-$1.jsonl 2>/dev/null || { rm -f $T/C/kpads/head-$1.jsonl; timeout 590 node $T/tools/kpads.mjs head $2 C/kpads/head-$1.jsonl >> $T/C/laneTwo.log 2>&1; }; }
# 390 first: one background-length run a file (LIMIT 60 min), since a run resumed in chunks re-walks items at new widths
for k in 2 0 1; do d2 390x844 390 $k; done
for s in scorer lastletter writing recognize padgate; do $T/tools/specs.sh $H final-$s tests/e2e/$s.spec.ts; done
for i in 1 2 3 4 5 6 7 8; do $T/tools/specs.sh $H final-flow-$i-of-8 tests/e2e/flow.spec.ts $i/8; done
for i in 1 2 3 4; do $T/tools/specs.sh $H final-course-writing-$i-of-4 tests/e2e/course-writing.spec.ts $i/4; done
kp 1368 1368x912; kp 912 912x1368
$T/tools/runloop.sh B/base-912.jsonl $T/tools/lastink.mjs base 912x1368 B/base-912.jsonl short-mid
tr 1368 1368x912; tr 912 912x1368
d2 1368x912 1368 1; d2 912x1368 912 1
for s in retry course answers; do $T/tools/specs.sh $H final-$s tests/e2e/$s.spec.ts; done
for k in 0 2; do d2 1368x912 1368 $k; d2 912x1368 912 $k; done
echo laneTwo-done >> $T/C/laneTwo.log
