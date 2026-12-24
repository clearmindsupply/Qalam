#!/bin/bash
# queue.sh <WxH>: the fix round 1 bar on 1e357a1's dist ("head" in probe.mjs), IV&V's ink and probe
cd /tmp/to54/ivv
S=$1; t=${S%%x*}
D2="#/course/ak1-c8/written #/course/ak1-c9/written #/course/ak1-c10/written #/course/ak1-c11/written #/course/ak1-c12/written"
OWN="#/course/ak1-c1/written #/course/ak1-c5/written #/course/ak1-c6/written #/course/ak1-c7/written #/course/ak1-c13/written #/course/ak2-l2/written #/course/ak2-l3/written #/course/ak2-l5/written #/course/ak3-l1/written #/course/ak3-l5/written #/course/ak3-l7/written #/course/ak3-l9/written"
ALL=""; for c in $(seq 1 13); do ALL="$ALL #/course/ak1-c$c/written"; done; for b in ak2 ak3; do for l in $(seq 1 10); do ALL="$ALL #/course/$b-l$l/written"; done; done
M1="#/course/ak1-c2/written #/course/ak1-c3/written #/course/ak1-c4/written #/course/ak1-c5/written #/course/ak1-c6/written #/course/ak1-c7/written #/course/ak1-c8/written"
for ko in 0 1 2; do ./runp.sh head $S chain $ko A-fr1-$t-D2-k$ko.jsonl $D2; done
./runp.sh head $S chain 0 A-fr1-$t-own-k0.jsonl $OWN
ONLY='. (إلى|في|من|لا|ما|لم|لن|عن|مع|على|هو|هي|أن|كل|أو|ثم|قد|بعد|عند)( |$)' FORCE_K=1.3 ./runp.sh head $S chain 0 SW-fr1-$t-k13.jsonl $ALL
./runp.sh head $S wrongnext 0 M1-fr1-$t-k0.jsonl $M1
[ "$t" = 390 ] && ./runp.sh head $S wrongnext 1 M1-fr1-$t-k1.jsonl $M1
echo "queue $S done $(date -u +%H:%M:%S)"
