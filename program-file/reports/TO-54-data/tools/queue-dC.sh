#!/bin/bash
# replays on head with A to E (build /tmp/to54/diagB, the decision trace added): wrong words (D1) and right words (D2)
M=/tmp/to54/m.sh
$M diagB 390x844 Normal rightfirst dC-390-D2a 1,0.7,1.3 kmap-390-D2a.json '#/course/ak1-c8/written' '#/course/ak1-c9/written' '#/course/ak1-c10/written' '#/course/ak1-c11/written' '#/course/ak1-c12/written'
$M diagB 1368x912 Normal wrong dC-1368-D1a 1,0.7,1.3 kmap-1368-D1a.json '#/course/ak1-c1/written' '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written'
$M diagB 390x844 Normal wrongfirst dC-390-D1b 1,0.7,1.3 kmap-390-D1b.json '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c6/written' '#/course/ak1-c7/written'
$M diagB 1368x912 Normal right dC-1368-D2a 1,0.7,1.3 kmap-1368-D2a.json '#/course/ak1-c8/written' '#/course/ak1-c9/written' '#/course/ak1-c10/written' '#/course/ak1-c11/written'
$M diagB 1368x912 Normal wrong dC-1368-D1b 1,0.7,1.3 kmap-1368-D1b.json '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c7/written'
$M diagB 390x844 Normal wrongfirst dC-390-D1c 1,0.7,1.3 kmap-390-D1c.json '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c6/written' '#/course/ak1-c7/written' '#/course/ak1-c8/written'
$M diagB 390x844 Normal wrong dC-390-D1a 1,0.7,1.3 kmap-390-D1a.json '#/course/ak1-c1/written' '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written'
$M diagB 1368x912 Normal wrong dC-1368-D1x 1 kmap-1368-D1x.json '#/course/ak1-c6/written'
echo QUEUE-DONE
