#!/bin/bash
# TO-57, after the host restart: everything still missing, in one browser lane (two other seats share the cores),
# most needed first; each step resumable and skipped once on disk.
T=/home/claude/qalam/program-file/reports/TO-57-data; H=/tmp/to57final
export HEAD_APP=$T/apps/head-final-b.html TAILS=دذرزو
cd /tmp
HOOK=1 $T/tools/runloop.sh B/head-1368.jsonl $T/tools/lastink.mjs head 1368x912 B/head-1368.jsonl right,drop-last,short-mid
HOOK=1 $T/tools/runloop.sh B/head-912.jsonl $T/tools/lastink.mjs head 912x1368 B/head-912.jsonl drop-last,short-mid
HOOK=0 $T/tools/runloop.sh B/head-390.jsonl $T/tools/lastink.mjs head 390x844 B/head-390.jsonl drop-last,short-mid
for s in 1368x912 390x844; do t=${s%%x*}; $T/tools/runloop.sh B/base-$t.jsonl $T/tools/lastink.mjs base $s B/base-$t.jsonl short-mid; done
tr() { for i in $(seq 1 8); do [ "$(grep -c '"w":' $T/C/trace/head-$1.jsonl 2>/dev/null)" -ge 1166 ] && break; TKINDS=right LIMIT_MIN=8 timeout 580 node $T/tools/trace.mjs head $2 C/trace/head-$1.jsonl >> $T/C/laneOne.log 2>&1; done; }
kp() { grep -q '"kind":"end"' $T/C/kpads/head-$1.jsonl 2>/dev/null || { rm -f $T/C/kpads/head-$1.jsonl; timeout 590 node $T/tools/kpads.mjs head $2 C/kpads/head-$1.jsonl >> $T/C/laneOne.log 2>&1; }; }
d2() { f=A-head-$2-D2-k$3.jsonl; for i in $(seq 1 12); do grep -q '"kind":"end"' $T/C/d2/$f 2>/dev/null && break
  LIMIT_MIN=8 timeout 590 node $T/tools/d2probe.mjs $T/apps/head-final-b.html $1 chain Normal $3 $f "#/course/ak1-c8/written" "#/course/ak1-c9/written" "#/course/ak1-c10/written" "#/course/ak1-c11/written" "#/course/ak1-c12/written" >> $T/C/laneOne.log 2>&1; done; }
tr 390 390x844; kp 390 390x844
[ -s $T/C/corpus/head.jsonl ] || timeout 590 node $T/tools/corpus.mjs head C/corpus/head.jsonl >> $T/C/laneOne.log 2>&1
for k in 0 1 2; do d2 390x844 390 $k; done
for s in scorer lastletter writing recognize padgate; do $T/tools/specs.sh $H final-$s tests/e2e/$s.spec.ts; done
for i in 1 2 3 4 5 6 7 8; do $T/tools/specs.sh $H final-flow-$i-of-8 tests/e2e/flow.spec.ts $i/8; done
for i in 1 2 3 4; do $T/tools/specs.sh $H final-course-writing-$i-of-4 tests/e2e/course-writing.spec.ts $i/4; done
kp 1368 1368x912; kp 912 912x1368; tr 1368 1368x912; tr 912 912x1368
$T/tools/runloop.sh B/base-912.jsonl $T/tools/lastink.mjs base 912x1368 B/base-912.jsonl short-mid
for k in 0 1 2; do d2 1368x912 1368 $k; done
for k in 0 1 2; do d2 912x1368 912 $k; done
for s in retry course answers; do $T/tools/specs.sh $H final-$s tests/e2e/$s.spec.ts; done
echo laneOne-done >> $T/C/laneOne.log
