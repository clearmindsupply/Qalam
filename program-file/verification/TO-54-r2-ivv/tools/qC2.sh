#!/bin/bash
# concern 2 (run alone): the cut-short cases written with a uniform rest of 100 to 300 ms between every stroke (and between
# the two words), head and base in turn at each rest and size; was the right next word taken as the retry?
cd /home/claude/ivv54r2tools; . ./cases.sh
O=/home/claude/qalam/program-file/verification/TO-54-r2-ivv; mkdir -p $O/C2
PASS=${PASS:-1}
for rest in 150 100 200 250 300; do for S in 1368x912 390x844; do t=${S%%x*}; eval C=\$K$t; eval R=\$KR$t
  for B in head base; do f=C2-$B-$t-r$rest-p$PASS.jsonl
    grep -q '"kind":"end"' $O/C2/$f 2>/dev/null || REST_MS=$rest CASES="$C" LIMIT_MIN=9 node probe2.mjs $B $S wrongnext Normal 0 C2/$f $R; done; done; done
echo qC2-done
