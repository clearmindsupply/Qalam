#!/bin/bash
exec 9>/tmp/ivv54r2-qM1.lock; flock 9
# measure 1 on head with round 1's items, wrong words and widths (1368 k0; 390 k0 and k1)
cd /home/claude/ivv54r2tools
pz() { while [ -e /tmp/ivv54r2.pause ]; do sleep 5; done; }
O=/home/claude/qalam/program-file/verification/TO-54-r2-ivv; mkdir -p $O/M1
M1="#/course/ak1-c2/written #/course/ak1-c3/written #/course/ak1-c4/written #/course/ak1-c5/written #/course/ak1-c6/written #/course/ak1-c7/written #/course/ak1-c8/written"
for x in 1368x912:0 390x844:0 390x844:1; do S=${x%%:*}; ko=${x##*:}; t=${S%%x*}; f=M1-head-$t-k$ko.jsonl
  grep -q '"kind":"end"' $O/M1/$f 2>/dev/null || { pz; LIMIT_MIN=100 node probe2.mjs head $S wrongnext Normal $ko M1/$f $M1; }; done
echo qM1-done
