#!/bin/bash
# queue6.sh: after queue5 at both sizes, my D2 measure (the cold run's D2 items replayed by sentence, KMAP) on 281bf38
while pgrep -f "queue5.sh" >/dev/null; do sleep 15; done
M=/tmp/to54/m-fr1.sh
$M hfinal 1368x912 Normal right I-1368-D2a 1,0.7,1.3 kmap-1368-D2a.json '#/course/ak1-c8/written' '#/course/ak1-c9/written' '#/course/ak1-c10/written' '#/course/ak1-c11/written' &
$M hfinal 390x844 Normal rightfirst I-390-D2a 1,0.7,1.3 kmap-390-D2a.json '#/course/ak1-c8/written' '#/course/ak1-c9/written' '#/course/ak1-c10/written' '#/course/ak1-c11/written' '#/course/ak1-c12/written'
wait
FR=/home/claude/qalam/program-file/reports/TO-54-data/fr1; mkdir -p $FR/shots; mv $FR/*.png $FR/shots/ 2>/dev/null
echo "queue6 done $(date -u +%H:%M:%S)"
