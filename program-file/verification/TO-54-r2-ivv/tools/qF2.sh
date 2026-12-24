#!/bin/bash
# F-2: measure 1's cut-short cases with round 1's seeds and widths (wrongnext, then Skip word), head, old, base, both sizes
cd /home/claude/ivv54r2tools; . ./cases.sh
pz() { while [ -e /tmp/ivv54r2.pause ]; do sleep 5; done; }
O=/home/claude/qalam/program-file/verification/TO-54-r2-ivv/F2; mkdir -p $O
for S in 1368x912 390x844; do t=${S%%x*}; eval C=\$C$t; eval R=\$R$t
  for B in head old base; do f=F2-$B-$t.jsonl; grep -q '"kind":"end"' $O/$f 2>/dev/null && continue
    pz; CASES="$C" LIMIT_MIN=9 node probe2.mjs $B $S wrongnext Normal 0 F2/$f $R; done; done
echo qF2-done
