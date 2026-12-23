#!/bin/bash
M=/tmp/to54/m.sh
$M base 1368x912 Normal wrongrest base-1368-D4a 1,0.7,1.3 kmap-1368-D4a.json '#/course/ak2-l1/written' '#/course/ak2-l2/written' '#/course/ak2-l3/written'
$M base 390x844 Normal wrongrest base-390-D4a 1,0.7,1.3 kmap-390-D4a.json '#/course/ak2-l1/written' '#/course/ak2-l2/written' '#/course/ak2-l3/written'
$M diagb 1368x912 Normal wrong diag-1368-D1x 1 kmap-1368-D1x.json '#/course/ak1-c6/written'
echo QUEUE-DONE
