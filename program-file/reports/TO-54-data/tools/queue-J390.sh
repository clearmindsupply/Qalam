#!/bin/bash
M=/tmp/to54/m.sh
P=/tmp/to54/p.sh
$M hfin2 390x844 Normal wrongfirst J-390-D1b 1,0.7,1.3 kmap-390-D1b.json '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c6/written' '#/course/ak1-c7/written'
$M hfin2 390x844 Normal wrongfirst J-390-D1c 1,0.7,1.3 kmap-390-D1c.json '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c6/written' '#/course/ak1-c7/written' '#/course/ak1-c8/written'
$M hfin2 390x844 Normal rightfirst J-390-D2a 1,0.7,1.3 kmap-390-D2a.json '#/course/ak1-c8/written' '#/course/ak1-c9/written' '#/course/ak1-c10/written' '#/course/ak1-c11/written' '#/course/ak1-c12/written'
$M hfin 390x844 Normal wrongrest I-390-D4a 1,0.7,1.3 kmap-390-D4a.json '#/course/ak2-l1/written' '#/course/ak2-l2/written' '#/course/ak2-l3/written'
$M hfin 390x844 Short first I-390-D5s 1,0.7,1.3 kmap-390-D5s.json '#/course/ak2-l4/written' '#/course/ak2-l5/written' '#/course/ak2-l6/written'
$M hfin 390x844 Long first I-390-D5l 1,0.7,1.3 kmap-390-D5l.json '#/course/ak2-l7/written' '#/course/ak2-l8/written'
$M hfin 390x844 Normal first I-390-D5n 1,0.7,1.3 kmap-390-D5n.json '#/course/ak2-l9/written' '#/course/ak2-l10/written' '#/course/ak3-l2/written'
echo QUEUE-DONE
