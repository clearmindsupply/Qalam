#!/bin/bash
exec 9>/tmp/ivv54r2-qC1.lock; flock 9
# concern 1: held ink that does not pass is not checked by itself after Skip word (wrongbad, wronghalf on ak1-c2 and ak1-c7,
# head and old); Skip word before the next word is written (wrongskip on the cut-short cases, head and base)
cd /home/claude/ivv54r2tools; . ./cases.sh
pz() { while [ -e /tmp/ivv54r2.pause ]; do sleep 5; done; }
O=/home/claude/qalam/program-file/verification/TO-54-r2-ivv; mkdir -p $O/C1
for S in 1368x912 390x844; do t=${S%%x*}; eval C=\$C$t; eval R=\$R$t
  for B in head old; do for PL in wrongbad wronghalf; do f=C1-$B-$t-$PL.jsonl
    grep -q '"kind":"end"' $O/C1/$f 2>/dev/null || { pz; LIMIT_MIN=30 node probe2.mjs $B $S $PL Normal 0 C1/$f '#/course/ak1-c2/written' '#/course/ak1-c7/written'; }; done; done
  for B in head base; do f=C1-$B-$t-wrongskip.jsonl
    grep -q '"kind":"end"' $O/C1/$f 2>/dev/null || { pz; CASES="$C" LIMIT_MIN=9 node probe2.mjs $B $S wrongskip Normal 0 C1/$f $R; }; done
done
echo qC1-done
