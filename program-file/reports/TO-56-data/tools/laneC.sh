#!/bin/bash
# Lane C, after lane B: the K pads with this ink (kpads.mjs) on base and on the final head; ba785fd's two-letter words
# (sweep.mjs ONLY2) and Trace (tracemode.mjs) on the final head at the three sizes. Each skipped when complete.
D=/home/claude/qalam/program-file/reports/TO-56-data
T=$D/tools
while ! grep -q laneB-done /home/claude/to56-scratch/laneB.log 2>/dev/null; do sleep 30; done
$T/sync.sh
ended() { grep -q '"kind":"end"' $1 2>/dev/null; }
cd /tmp/to56/run
mkdir -p $D/kpads
for b in base head; do for S in 1368x912 390x844 912x1368; do t=${S%%x*}; f=$D/kpads/K-$b-$t.jsonl
  ended $f || { rm -f $f; OUT=$D/kpads QALAM_APP=/tmp/to56/$b/index.html timeout 600 node kpads.mjs $S K-$b-$t.jsonl; }
done; done
for S in 1368x912 390x844 912x1368; do t=${S%%x*}
  OUT=$D QALAM_APP=/tmp/to56/head/index.html ONLY2=1 NOPRE=1 NOLLJ=1 LIMIT_MIN=9 timeout 600 node sweep.mjs $S sweep-final2-$t.jsonl
  f=$D/trace-final-$t.jsonl; ended $f || { rm -f $f; QALAM_APP=/tmp/to56/head/index.html timeout 600 node tracemode.mjs $S trace-final-$t.jsonl; }
done
echo laneC-done
