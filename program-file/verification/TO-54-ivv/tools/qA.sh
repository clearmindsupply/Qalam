#!/bin/bash
# usage: qA.sh <build> <size> ; item A chain runs, D2 set at three widths, then own routes
cd /home/claude/ivv54tools
B=$1; S=$2; tag=${S%%x*}
D2="#/course/ak1-c8/written #/course/ak1-c9/written #/course/ak1-c10/written #/course/ak1-c11/written #/course/ak1-c12/written"
OWN="#/course/ak1-c1/written #/course/ak1-c5/written #/course/ak1-c6/written #/course/ak1-c7/written #/course/ak1-c13/written #/course/ak2-l2/written #/course/ak2-l3/written #/course/ak2-l5/written #/course/ak3-l1/written #/course/ak3-l5/written #/course/ak3-l7/written #/course/ak3-l9/written"
for ko in 0 1 2; do
  f=/home/claude/qalam/program-file/verification/TO-54-ivv/A-$B-$tag-D2-k$ko.jsonl
  grep -q '"kind": *"end"\|"kind":"end"' $f 2>/dev/null && continue
  LIMIT_MIN=100 node probe.mjs $B $S chain Normal $ko A-$B-$tag-D2-k$ko.jsonl $D2
done
[ "$3" = "d2only" ] && exit 0
for ko in 0 1; do
f=/home/claude/qalam/program-file/verification/TO-54-ivv/A-$B-$tag-own-k$ko.jsonl
grep -q '"kind":"end"' $f 2>/dev/null || LIMIT_MIN=100 node probe.mjs $B $S chain Normal $ko A-$B-$tag-own-k$ko.jsonl $OWN
done
