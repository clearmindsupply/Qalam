#!/bin/bash
M=/tmp/to54/m.sh
while pgrep -f queue-base2.sh >/dev/null; do sleep 15; done
R='#/course/ak1-c1/written #/course/ak1-c2/written #/course/ak1-c3/written #/course/ak1-c4/written #/course/ak1-c5/written #/course/ak1-c6/written #/course/ak1-c7/written #/course/ak1-c8/written #/course/ak1-c9/written #/course/ak1-c10/written #/course/ak1-c11/written #/course/ak1-c12/written #/course/ak1-c13/written'
$M diagF 390x844 Normal first F-390-first 1,0.7,1.3 - $R
$M diagF 1368x912 Normal first F-1368-first 1,0.7,1.3 - $R
$M diagF 1368x912 Normal wrongrest F-1368-D4a 1,0.7,1.3 kmap-1368-D4a.json '#/course/ak2-l1/written' '#/course/ak2-l2/written' '#/course/ak2-l3/written'
$M diagF 390x844 Normal wrongrest F-390-D4a 1,0.7,1.3 kmap-390-D4a.json '#/course/ak2-l1/written' '#/course/ak2-l2/written' '#/course/ak2-l3/written'
R2='#/course/ak2-l1/written #/course/ak2-l2/written #/course/ak2-l3/written #/course/ak2-l4/written #/course/ak2-l5/written #/course/ak2-l6/written #/course/ak2-l7/written #/course/ak2-l8/written #/course/ak2-l9/written #/course/ak2-l10/written'
$M diagF 390x844 Normal first F-390-first2 1,0.7,1.3 - $R2
$M diagF 1368x912 Normal first F-1368-first2 1,0.7,1.3 - $R2
echo QUEUE-DONE
