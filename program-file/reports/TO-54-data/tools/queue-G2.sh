#!/bin/bash
M=/tmp/to54/m.sh
P=/tmp/to54/p.sh
while pgrep -f 'queue-J1368.sh|queue-J390.sh|queue-F2.sh|specs-h3.sh|specs.sh' >/dev/null; do sleep 20; done
W='#/course/ak1-c1/words-1 #/course/ak1-c2/words-1 #/course/ak1-c3/words-1 #/course/ak1-c4/words-1 #/course/ak1-c5/words-1 #/course/ak1-c6/words-1'
W2='#/course/ak1-c7/words-1 #/course/ak1-c8/words-1 #/course/ak1-c9/words-1 #/course/ak1-c10/words-1 #/course/ak1-c11/words-1'
$P base 1368x912 G-base-1368-a 3 $W
$P hfin2 1368x912 G-head-1368-a 3 $W
$P base 1368x912 G-base-1368-b 3 $W2
$P hfin2 1368x912 G-head-1368-b 3 $W2
$P base 390x844 G-base-390-a 3 $W
$P hfin2 390x844 G-head-390-a 3 $W
$P base 390x844 G-base-390-b 3 $W2
$P hfin2 390x844 G-head-390-b 3 $W2
echo QUEUE-DONE
