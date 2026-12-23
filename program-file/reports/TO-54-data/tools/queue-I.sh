#!/bin/bash
# measures 1, 2, 4, 5 on head (build /tmp/to54/hfin), the cold run's method and routes, KMAP replays where the cold run's
# items are by sentence; then measure 3 / item G on base and head
M=/tmp/to54/m.sh
P=/tmp/to54/p.sh
while pgrep -f 'specs.sh|queue-F.sh' >/dev/null; do sleep 20; done
$M hfin 1368x912 Normal wrong I-1368-D1a 1,0.7,1.3 kmap-1368-D1a.json '#/course/ak1-c1/written' '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written'
$M hfin 1368x912 Normal wrong I-1368-D1b 1,0.7,1.3 kmap-1368-D1b.json '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c7/written'
$M hfin 1368x912 Normal wrong I-1368-D1x 1 kmap-1368-D1x.json '#/course/ak1-c6/written'
$M hfin 1368x912 Normal right I-1368-D2a 1,0.7,1.3 kmap-1368-D2a.json '#/course/ak1-c8/written' '#/course/ak1-c9/written' '#/course/ak1-c10/written' '#/course/ak1-c11/written'
$M hfin 1368x912 Normal wrongrest I-1368-D4a 1,0.7,1.3 kmap-1368-D4a.json '#/course/ak2-l1/written' '#/course/ak2-l2/written' '#/course/ak2-l3/written'
$M hfin 1368x912 Short first I-1368-D5s 1,0.7,1.3 kmap-1368-D5s.json '#/course/ak2-l4/written' '#/course/ak2-l5/written' '#/course/ak2-l6/written'
$M hfin 1368x912 Long first I-1368-D5l 1,0.7,1.3 kmap-1368-D5l.json '#/course/ak2-l7/written' '#/course/ak2-l8/written'
$M hfin 390x844 Normal wrongfirst I-390-D1b 1,0.7,1.3 kmap-390-D1b.json '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c6/written' '#/course/ak1-c7/written'
$M hfin 390x844 Normal wrongfirst I-390-D1c 1,0.7,1.3 kmap-390-D1c.json '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c6/written' '#/course/ak1-c7/written' '#/course/ak1-c8/written'
$M hfin 390x844 Normal rightfirst I-390-D2a 1,0.7,1.3 kmap-390-D2a.json '#/course/ak1-c8/written' '#/course/ak1-c9/written' '#/course/ak1-c10/written' '#/course/ak1-c11/written' '#/course/ak1-c12/written'
$M hfin 390x844 Normal wrongrest I-390-D4a 1,0.7,1.3 kmap-390-D4a.json '#/course/ak2-l1/written' '#/course/ak2-l2/written' '#/course/ak2-l3/written'
$M hfin 390x844 Short first I-390-D5s 1,0.7,1.3 kmap-390-D5s.json '#/course/ak2-l4/written' '#/course/ak2-l5/written' '#/course/ak2-l6/written'
$M hfin 390x844 Long first I-390-D5l 1,0.7,1.3 kmap-390-D5l.json '#/course/ak2-l7/written' '#/course/ak2-l8/written'
$M hfin 390x844 Normal first I-390-D5n 1,0.7,1.3 kmap-390-D5n.json '#/course/ak2-l9/written' '#/course/ak2-l10/written' '#/course/ak3-l2/written'
W='#/course/ak1-c1/words-1 #/course/ak1-c2/words-1 #/course/ak1-c3/words-1 #/course/ak1-c4/words-1 #/course/ak1-c5/words-1 #/course/ak1-c6/words-1'
W2='#/course/ak1-c7/words-1 #/course/ak1-c8/words-1 #/course/ak1-c9/words-1 #/course/ak1-c10/words-1 #/course/ak1-c11/words-1'
$P base 1368x912 G-base-1368-a 3 $W
$P hfin 1368x912 G-head-1368-a 3 $W
$P base 1368x912 G-base-1368-b 3 $W2
$P hfin 1368x912 G-head-1368-b 3 $W2
$P base 390x844 G-base-390-a 3 $W
$P hfin 390x844 G-head-390-a 3 $W
$P base 390x844 G-base-390-b 3 $W2
$P hfin 390x844 G-head-390-b 3 $W2
echo QUEUE-DONE
