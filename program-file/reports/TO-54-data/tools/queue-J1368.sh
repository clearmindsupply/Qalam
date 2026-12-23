#!/bin/bash
M=/tmp/to54/m.sh
P=/tmp/to54/p.sh
$M hfin2 1368x912 Normal wrong J-1368-D1a 1,0.7,1.3 kmap-1368-D1a.json '#/course/ak1-c1/written' '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written'
$M hfin2 1368x912 Normal wrong J-1368-D1b 1,0.7,1.3 kmap-1368-D1b.json '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c7/written'
$M hfin2 1368x912 Normal wrong J-1368-D1x 1 kmap-1368-D1x.json '#/course/ak1-c6/written'
$M hfin2 1368x912 Normal right J-1368-D2a 1,0.7,1.3 kmap-1368-D2a.json '#/course/ak1-c8/written' '#/course/ak1-c9/written' '#/course/ak1-c10/written' '#/course/ak1-c11/written'
$M hfin 1368x912 Normal wrongrest I-1368-D4a 1,0.7,1.3 kmap-1368-D4a.json '#/course/ak2-l1/written' '#/course/ak2-l2/written' '#/course/ak2-l3/written'
$M hfin 1368x912 Short first I-1368-D5s 1,0.7,1.3 kmap-1368-D5s.json '#/course/ak2-l4/written' '#/course/ak2-l5/written' '#/course/ak2-l6/written'
$M hfin 1368x912 Long first I-1368-D5l 1,0.7,1.3 kmap-1368-D5l.json '#/course/ak2-l7/written' '#/course/ak2-l8/written'
echo QUEUE-DONE
