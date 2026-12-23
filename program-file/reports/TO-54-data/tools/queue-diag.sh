#!/bin/bash
# diagnostic replays on the base source with the decision trace (build /tmp/to54/diagb), one after another
M=/tmp/to54/m.sh
while pgrep -f 'node measure.mjs' >/dev/null; do sleep 10; done
$M diagb 390x844 Normal rightfirst diag-390-D2a 1,0.7,1.3 kmap-390-D2a.json '#/course/ak1-c8/written' '#/course/ak1-c9/written' '#/course/ak1-c10/written' '#/course/ak1-c11/written' '#/course/ak1-c12/written'
$M diagb 1368x912 Normal right diag-1368-D2a 1,0.7,1.3 kmap-1368-D2a.json '#/course/ak1-c8/written' '#/course/ak1-c9/written' '#/course/ak1-c10/written' '#/course/ak1-c11/written'
$M diagb 390x844 Normal wrongfirst diag-390-D1b 1,0.7,1.3 kmap-390-D1b.json '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c6/written' '#/course/ak1-c7/written'
$M diagb 1368x912 Normal wrong diag-1368-D1a 1,0.7,1.3 kmap-1368-D1a.json '#/course/ak1-c1/written' '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written'
$M diagb 390x844 Normal wrongfirst diag-390-D1c 1,0.7,1.3 kmap-390-D1c.json '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c6/written' '#/course/ak1-c7/written' '#/course/ak1-c8/written'
$M diagb 1368x912 Normal wrong diag-1368-D1b 1,0.7,1.3 kmap-1368-D1b.json '#/course/ak1-c3/written' '#/course/ak1-c4/written' '#/course/ak1-c5/written' '#/course/ak1-c7/written'
$M diagb 390x844 Normal wrong diag-390-D1a 1,0.7,1.3 kmap-390-D1a.json '#/course/ak1-c1/written' '#/course/ak1-c2/written' '#/course/ak1-c3/written' '#/course/ak1-c4/written'
echo QUEUE-DONE
