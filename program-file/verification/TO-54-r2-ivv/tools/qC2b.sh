#!/bin/bash
# concern 2, the mechanism: traced builds of head and base (decision log, settle decisions), the cut-short cases written
# with a 700 ms rest between every stroke, so every pen-up to pen-down gap is over the 0.6 s settle, both sizes
cd /home/claude/ivv54r2tools; . ./cases.sh
O=/home/claude/qalam/program-file/verification/TO-54-r2-ivv; mkdir -p $O/C2
[ -s /tmp/ivv54r2apps/trace-head.html ] || ./mktrace.sh 0d4c532 head
[ -s /tmp/ivv54r2apps/trace-base.html ] || ./mktrace.sh 580cb56 base
for S in 1368x912 390x844; do t=${S%%x*}; eval C=\$K$t; eval R=\$KR$t
  for B in head base; do f=C2x-$B-$t-r700.jsonl
    grep -q '"kind":"end"' $O/C2/$f 2>/dev/null || TRACE=1 REST_MS=700 CASES="$C" LIMIT_MIN=9 node probe2.mjs /tmp/ivv54r2apps/trace-$B.html $S wrongnext Normal 0 C2/$f $R; done; done
echo qC2b-done
