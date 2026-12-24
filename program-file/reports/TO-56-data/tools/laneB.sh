#!/bin/bash
# Lane B: the K pads (kpads.mjs, and TO-54's ksweep.mjs at 912x1368), then the D2 set (IV&V's probe2.mjs) on head at
# 1368 and 390 and on both builds at 912x1368. Each run is skipped when its file has its end line. Resumable.
D=/home/claude/qalam/program-file/reports/TO-56-data
/home/claude/qalam/program-file/reports/TO-56-data/tools/sync.sh
ended() { grep -q '"kind":"end"' $1 2>/dev/null; }
cd /tmp/to56/run
for b in base head; do for S in 1368x912 390x844 912x1368; do t=${S%%x*}; f=$D/kpads/K-$b-$t.jsonl; mkdir -p $D/kpads
  ended $f || { rm -f $f; OUT=$D/kpads QALAM_APP=/tmp/to56/$b/index.html timeout 600 node kpads.mjs $S K-$b-$t.jsonl; }
done; done
cd /tmp/to56/k54
for b in base head; do f=$D/k54/K54-$b-912.jsonl; ended $f || { rm -f $f; OUT=$D/k54 QALAM_APP=/tmp/to56/$b/index.html timeout 600 node ksweep.mjs 912x1368 K54-$b-912; }; done
cd /tmp/to56/ivv
D2="#/course/ak1-c8/written #/course/ak1-c9/written #/course/ak1-c10/written #/course/ak1-c11/written #/course/ak1-c12/written"
for job in "head 1368x912" "head 390x844" "head 912x1368" "base 912x1368"; do set -- $job; t=${2%%x*}
  for ko in 0 1 2; do f=A-$1-$t-D2-k$ko.jsonl
    for try in 1 2 3; do [ "$(grep -c '"kind":"item"' $D/d2/$f 2>/dev/null)" -ge 25 ] && break; LIMIT_MIN=9 timeout 620 node probe2.mjs /tmp/to56/$1/index.html $2 chain Normal $ko $f $D2; done
  done
done
echo laneB-done
