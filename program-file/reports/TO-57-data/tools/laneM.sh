#!/bin/bash
# TO-57, after the host restart (2026-12-25 ~04:00 UTC): the measurements still missing, one lane, resumable.
T=/home/claude/qalam/program-file/reports/TO-57-data
export HEAD_APP=$T/apps/head-final-b.html TAILS=دذرزو
cd /tmp
HOOK=1 $T/tools/runloop.sh B/head-1368.jsonl $T/tools/lastink.mjs head 1368x912 B/head-1368.jsonl right,drop-last,short-mid
HOOK=1 $T/tools/runloop.sh B/head-912.jsonl $T/tools/lastink.mjs head 912x1368 B/head-912.jsonl drop-last,short-mid
HOOK=0 $T/tools/runloop.sh B/head-390.jsonl $T/tools/lastink.mjs head 390x844 B/head-390.jsonl drop-last,short-mid
for s in 1368x912 390x844 912x1368; do t=${s%%x*}; $T/tools/runloop.sh B/base-$t.jsonl $T/tools/lastink.mjs base $s B/base-$t.jsonl short-mid; done
tr() { for i in $(seq 1 8); do [ "$(grep -c '"w":' $T/C/trace/head-$1.jsonl 2>/dev/null)" -ge 1166 ] && break; TKINDS=right LIMIT_MIN=8 timeout 580 node $T/tools/trace.mjs head $2 C/trace/head-$1.jsonl >> $T/C/laneM.log 2>&1; done; }
kp() { grep -q '"kind":"end"' $T/C/kpads/head-$1.jsonl 2>/dev/null || { rm -f $T/C/kpads/head-$1.jsonl; timeout 590 node $T/tools/kpads.mjs head $2 C/kpads/head-$1.jsonl >> $T/C/laneM.log 2>&1; }; }
tr 390 390x844; kp 390 390x844; tr 1368 1368x912; kp 1368 1368x912; tr 912 912x1368; kp 912 912x1368
[ -s $T/C/corpus/head.jsonl ] || timeout 590 node $T/tools/corpus.mjs head C/corpus/head.jsonl >> $T/C/laneM.log 2>&1
D2="#/course/ak1-c8/written #/course/ak1-c9/written #/course/ak1-c10/written #/course/ak1-c11/written #/course/ak1-c12/written"
for S in 390x844 1368x912 912x1368; do t=${S%%x*}
  for ko in 0 1 2; do f=A-head-$t-D2-k$ko.jsonl
    for i in $(seq 1 12); do grep -q '"kind":"end"' $T/C/d2/$f 2>/dev/null && break
      LIMIT_MIN=8 timeout 590 node $T/tools/d2probe.mjs $T/apps/head-final-b.html $S chain Normal $ko $f $D2 >> $T/C/laneM.log 2>&1; done
  done
done
echo laneM-done >> $T/C/laneM.log
