#!/bin/bash
cd /home/claude/ivv54tools
R=""; for c in 1 2 3 4 5 6 7 8 9 10 11; do R="$R #/course/ak1-c$c/words-1"; done
for rep in a b; do for S in 1368x912 390x844; do for B in head base; do
  f=G-$B-${S%%x*}-$rep.jsonl
  grep -q '"kind":"end"' /home/claude/qalam/program-file/verification/TO-54-ivv/$f 2>/dev/null || timeout 900 node gpad.mjs $B $S 3 $f $R
done; done; done
