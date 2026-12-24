#!/bin/bash
exec 9>/tmp/ivv54r2-qBar-${SIZES:-1368x912}.lock; flock 9
# the bar on head: D2 routes at three widths, own routes (round 1's 281 pairs, k0), the short-next sweep at 1.3; both sizes
cd /home/claude/ivv54r2tools
pz() { while [ -e /tmp/ivv54r2.pause ]; do sleep 5; done; }
O=/home/claude/qalam/program-file/verification/TO-54-r2-ivv; mkdir -p $O/bar
done_() { grep -q '"kind":"end"' $O/bar/$1 2>/dev/null; }
D2="#/course/ak1-c8/written #/course/ak1-c9/written #/course/ak1-c10/written #/course/ak1-c11/written #/course/ak1-c12/written"
OWN="#/course/ak1-c1/written #/course/ak1-c5/written #/course/ak1-c6/written #/course/ak1-c7/written #/course/ak1-c13/written #/course/ak2-l2/written #/course/ak2-l3/written #/course/ak2-l5/written #/course/ak3-l1/written #/course/ak3-l5/written #/course/ak3-l7/written #/course/ak3-l9/written"
ALL=""; for c in 1 2 3 4 5 6 7 8 9 10 11 12 13; do ALL="$ALL #/course/ak1-c$c/written"; done
for l in 1 2 3 4 5 6 7 8 9 10; do ALL="$ALL #/course/ak2-l$l/written #/course/ak3-l$l/written"; done
for S in ${SIZES:-1368x912}; do t=${S%%x*}
  for ko in 0 1 2; do done_ A-head-$t-D2-k$ko.jsonl || { pz; LIMIT_MIN=100 node probe2.mjs head $S chain Normal $ko bar/A-head-$t-D2-k$ko.jsonl $D2; }; done
done
for S in ${SIZES:-1368x912}; do t=${S%%x*}
  done_ A-head-$t-own-k0.jsonl || { pz; LIMIT_MIN=100 node probe2.mjs head $S chain Normal 0 bar/A-head-$t-own-k0.jsonl $OWN; }
done
for S in ${SIZES:-1368x912}; do t=${S%%x*}
  done_ SN-head-$t-k13.jsonl || { pz; SHORTNEXT=3 FORCE_K=1.3 LIMIT_MIN=110 node probe2.mjs head $S chain Normal 0 bar/SN-head-$t-k13.jsonl $ALL; }
done
echo qBar-done
