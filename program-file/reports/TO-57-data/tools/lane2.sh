#!/bin/bash
# TO-57 C: after the pad sweeps, the other C.1 sets on the head app: every course word traced in place (trace.mjs),
# TO-54's K pads (kpads.mjs), scorer.spec's corpus (corpus.mjs) and the sentence line's D2 set (d2probe.mjs), as TO-56
# IV&V ran them. One lane; resumable.
T=/home/claude/qalam/program-file/reports/TO-57-data
export HEAD_APP=$T/apps/head-final-b.html
cd /tmp
while pgrep -f "tools/sweeps.sh" > /dev/null; do sleep 20; done
tr() { for i in $(seq 1 8); do [ "$(grep -c '"w":' $T/C/trace/head-$1.jsonl 2>/dev/null)" -ge 1166 ] && break; while [ -f /tmp/to57.pause ]; do sleep 5; done; TKINDS=$3 LIMIT_MIN=8 timeout 580 node $T/tools/trace.mjs head $2 C/trace/head-$1.jsonl >> $T/C/lane2.log 2>&1; done; }
kp() { grep -q '"kind":"end"' $T/C/kpads/head-$1.jsonl 2>/dev/null || { rm -f $T/C/kpads/head-$1.jsonl; timeout 590 node $T/tools/kpads.mjs head $2 C/kpads/head-$1.jsonl >> $T/C/lane2.log 2>&1; }; }
tr 390 390x844 right; kp 390 390x844
tr 1368 1368x912 right,drop-last,cut-last; kp 1368 1368x912
tr 912 912x1368 right; kp 912 912x1368
[ -s $T/C/corpus/head.jsonl ] || timeout 590 node $T/tools/corpus.mjs head C/corpus/head.jsonl >> $T/C/lane2.log 2>&1
D2="#/course/ak1-c8/written #/course/ak1-c9/written #/course/ak1-c10/written #/course/ak1-c11/written #/course/ak1-c12/written"
for S in 390x844 1368x912 912x1368; do t=${S%%x*}
  for ko in 0 1 2; do f=A-head-$t-D2-k$ko.jsonl
    for i in $(seq 1 12); do grep -q '"kind":"end"' $T/C/d2/$f 2>/dev/null && break; while [ -f /tmp/to57.pause ]; do sleep 5; done
      LIMIT_MIN=8 timeout 590 node $T/tools/d2probe.mjs $T/apps/head-final-b.html $S chain Normal $ko $f $D2 >> $T/C/lane2.log 2>&1; done
  done
done
echo lane2-done >> $T/C/lane2.log
