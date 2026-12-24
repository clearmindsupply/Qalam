#!/bin/bash
exec 9>/tmp/ivv54r2-qG.lock; flock 9
# item G pad probe on head, both sizes, two runs (round 1's gpad.mjs)
cd /home/claude/ivv54r2tools
pz() { while [ -e /tmp/ivv54r2.pause ]; do sleep 5; done; }
R=""; for c in 1 2 3 4 5 6 7 8 9 10 11; do R="$R #/course/ak1-c$c/words-1"; done
for rep in a b; do for S in 1368x912 390x844; do f=G-head-${S%%x*}-$rep.jsonl
  grep -q '"kind":"end"' /home/claude/qalam/program-file/verification/TO-54-r2-ivv/$f 2>/dev/null || { pz; timeout 900 node gpad.mjs head $S 3 $f $R; }
done; done
echo qG-done
