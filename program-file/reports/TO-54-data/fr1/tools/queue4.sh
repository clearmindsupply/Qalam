#!/bin/bash
# queue4.sh <WxH>: finish the short-next sweep (resumed from the last route reached), then measure 1 (wrongnext) on
# 281bf38 in route groups with IV&V's item numbers (N0), each run under 10 minutes; 390 also with koff 1.
cd /tmp/to54/ivv
S=$1; t=${S%%x*}
FR=/home/claude/qalam/program-file/reports/TO-54-data/fr1
while pgrep -f "probe.mjs head $S chain" >/dev/null; do sleep 10; done
ALL=""; for c in $(seq 1 13); do ALL="$ALL #/course/ak1-c$c/written"; done; for b in ak2 ak3; do for l in $(seq 1 10); do ALL="$ALL #/course/$b-l$l/written"; done; done
ONLY='. (إلى|في|من|لا|ما|لم|لن|عن|مع|على|هو|هي|أن|كل|أو|ثم|قد|بعد|عند)( |$)' FORCE_K=1.3 ./runp.sh head $S chain 0 SW-fr1-$t-k13.jsonl $ALL
for ko in 0 $([ "$t" = 390 ] && echo 1); do
  for g in "0|#/course/ak1-c2/written #/course/ak1-c3/written #/course/ak1-c4/written" "30|#/course/ak1-c5/written #/course/ak1-c6/written" "52|#/course/ak1-c7/written #/course/ak1-c8/written"; do
    N0=${g%%|*}; R=${g#*|}
    N0=$N0 LIMIT_MIN=9 timeout 590 node probe.mjs head $S wrongnext Normal $ko M1-fr1-$t-k$ko.jsonl $R > /dev/null 2>&1
    echo "$(date -u +%H:%M:%S) M1-fr1-$t-k$ko N0=$N0: $(grep -c '"kind":"item"' $FR/M1-fr1-$t-k$ko.jsonl) items, load $(cut -d' ' -f1 /proc/loadavg)"
  done
done
echo "queue4 $S done $(date -u +%H:%M:%S)"
