#!/bin/bash
# queue5.sh <WxH>: after queue4 at that size: IV&V's own items exactly (route groups with IV&V's item numbers), item G's
# pad probe (2 runs), then my measure 1 (D1, KMAP replay of the cold run) on 281bf38. Each run under 10 minutes.
cd /tmp/to54/ivv
S=$1; t=${S%%x*}
FR=/home/claude/qalam/program-file/reports/TO-54-data/fr1
while pgrep -f "queue4.sh $S" >/dev/null; do sleep 15; done
if [ "$t" = 1368 ]; then O3=27; O4=39; else O3=26; O4=38; fi
for g in "0|#/course/ak1-c1/written #/course/ak1-c5/written #/course/ak1-c6/written" "16|#/course/ak1-c7/written #/course/ak1-c13/written" "$O3|#/course/ak2-l2/written #/course/ak2-l3/written #/course/ak2-l5/written" "$O4|#/course/ak3-l1/written #/course/ak3-l5/written #/course/ak3-l7/written #/course/ak3-l9/written"; do
  N0=${g%%|*}; R=${g#*|}
  N0=$N0 LIMIT_MIN=9 timeout 590 node probe.mjs head $S chain Normal 0 A-fr1-$t-ownx-k0.jsonl $R > /dev/null 2>&1
  echo "$(date -u +%H:%M:%S) A-fr1-$t-ownx-k0 N0=$N0: $(grep -c '"kind":"item"' $FR/A-fr1-$t-ownx-k0.jsonl) items, load $(cut -d' ' -f1 /proc/loadavg)"
done
R=""; for c in 1 2 3 4 5 6 7 8 9 10 11; do R="$R #/course/ak1-c$c/words-1"; done
for rep in a b; do
  f=G-fr1-$t-$rep.jsonl
  timeout 590 node gpad.mjs head $S 3 $f $R > /dev/null 2>&1
  echo "$(date -u +%H:%M:%S) $f: $(grep -c '"kind":"part"' $FR/$f) parts, load $(cut -d' ' -f1 /proc/loadavg)"
done
M=/tmp/to54/m-fr1.sh
if [ "$t" = 1368 ]; then
$M hfinal 1368x912 Normal wrong I-1368-D1a 1,0.7,1.3 kmap-1368-D1a.json '#/course/ak1-c1/written' '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written'
$M hfinal 1368x912 Normal wrong I-1368-D1b 1,0.7,1.3 kmap-1368-D1b.json '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c7/written'
$M hfinal 1368x912 Normal wrong I-1368-D1x 1 kmap-1368-D1x.json '#/course/ak1-c6/written'
else
$M hfinal 390x844 Normal wrongfirst I-390-D1b 1,0.7,1.3 kmap-390-D1b.json '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c6/written' '#/course/ak1-c7/written'
$M hfinal 390x844 Normal wrongfirst I-390-D1c 1,0.7,1.3 kmap-390-D1c.json '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c6/written' '#/course/ak1-c7/written' '#/course/ak1-c8/written'
fi
mkdir -p $FR/shots; mv $FR/*.png $FR/shots/ 2>/dev/null
echo "queue5 $S done $(date -u +%H:%M:%S)"
