#!/bin/bash
# every word of every Copy sentence of the course's Write parts, each left to rest (restchain), on head: qS.sh <size> <koff>
cd /home/claude/ivv54tools
S=$1; ko=${2:-0}; tag=${S%%x*}
R=""; for c in 1 2 3 4 5 6 7 8 9 10 11 12 13; do R="$R #/course/ak1-c$c/written"; done
for l in 1 2 3 4 5 6 7 8 9 10; do R="$R #/course/ak2-l$l/written #/course/ak3-l$l/written"; done
f=S-head-$tag-k$ko.jsonl
grep -q '"kind":"end"' /home/claude/qalam/program-file/verification/TO-54-ivv/$f 2>/dev/null || LIMIT_MIN=110 node probe.mjs head $S restchain Normal $ko $f $R
