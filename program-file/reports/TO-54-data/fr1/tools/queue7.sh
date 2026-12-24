#!/bin/bash
# queue7.sh <A|B>: what the 08:16 UTC restart left undone, on 281bf38 ("head" = /tmp/to54/hfinal), each run under 10 min
cd /tmp/to54/ivv
FR=/home/claude/qalam/program-file/reports/TO-54-data/fr1
M=/tmp/to54/m-fr1.sh
R=""; for c in 1 2 3 4 5 6 7 8 9 10 11; do R="$R #/course/ak1-c$c/words-1"; done
g() { timeout 590 node gpad.mjs head $1 3 $2 $R > /dev/null 2>&1; echo "$(date -u +%H:%M:%S) $2: $(grep -c '"kind":"part"' $FR/$2) parts, load $(cut -d' ' -f1 /proc/loadavg)"; }
if [ "$1" = A ]; then
  N0=42 LIMIT_MIN=9 timeout 590 node probe.mjs head 390x844 chain Normal 0 A-fr1-390-ownx-k0.jsonl '#/course/ak3-l5/written' '#/course/ak3-l7/written' '#/course/ak3-l9/written' > /dev/null 2>&1
  echo "$(date -u +%H:%M:%S) A-fr1-390-ownx-k0 N0=42: $(grep -c '"kind":"item"' $FR/A-fr1-390-ownx-k0.jsonl) items, load $(cut -d' ' -f1 /proc/loadavg)"
  g 390x844 G-fr1-390-a.jsonl; g 390x844 G-fr1-390-b.jsonl
  $M hfinal 390x844 Normal wrongfirst I-390-D1b 1,0.7,1.3 kmap-390-D1b.json '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c6/written' '#/course/ak1-c7/written'
  $M hfinal 390x844 Normal wrongfirst I-390-D1c 1,0.7,1.3 kmap-390-D1c.json '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c6/written' '#/course/ak1-c7/written' '#/course/ak1-c8/written'
  $M hfinal 390x844 Normal rightfirst I-390-D2a 1,0.7,1.3 kmap-390-D2a.json '#/course/ak1-c8/written' '#/course/ak1-c9/written' '#/course/ak1-c10/written' '#/course/ak1-c11/written' '#/course/ak1-c12/written'
else
  g 1368x912 G-fr1-1368-b.jsonl
  $M hfinal 1368x912 Normal wrong I-1368-D1a 1,0.7,1.3 kmap-1368-D1a.json '#/course/ak1-c1/written' '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written'
  $M hfinal 1368x912 Normal wrong I-1368-D1b 1,0.7,1.3 kmap-1368-D1b.json '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c7/written'
  $M hfinal 1368x912 Normal wrong I-1368-D1x 1 kmap-1368-D1x.json '#/course/ak1-c6/written'
  $M hfinal 1368x912 Normal right I-1368-D2a 1,0.7,1.3 kmap-1368-D2a.json '#/course/ak1-c8/written' '#/course/ak1-c9/written' '#/course/ak1-c10/written' '#/course/ak1-c11/written'
fi
mkdir -p $FR/shots; mv $FR/*.png $FR/shots/ 2>/dev/null
echo "queue7 $1 done $(date -u +%H:%M:%S)"
