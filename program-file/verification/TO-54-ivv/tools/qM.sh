#!/bin/bash
# measures 1, 4, 5 (and 2 on base) for one size, head and base alternating: qM.sh <size>
cd /home/claude/ivv54tools
S=$1; tag=${S%%x*}; O=/home/claude/qalam/program-file/verification/TO-54-ivv
done_() { grep -q '"kind":"end"' $O/$1 2>/dev/null; }
M1="#/course/ak1-c2/written #/course/ak1-c3/written #/course/ak1-c4/written #/course/ak1-c5/written #/course/ak1-c6/written #/course/ak1-c7/written #/course/ak1-c8/written"
M4="#/course/ak2-l1/written #/course/ak2-l2/written #/course/ak2-l3/written"
M5s="#/course/ak2-l4/written #/course/ak2-l5/written #/course/ak2-l6/written"
M5n="#/course/ak2-l9/written #/course/ak2-l10/written #/course/ak3-l2/written"
M5l="#/course/ak2-l7/written #/course/ak2-l8/written"
D2="#/course/ak1-c8/written #/course/ak1-c9/written #/course/ak1-c10/written #/course/ak1-c11/written #/course/ak1-c12/written"
for B in head base; do
  for ko in 0 1; do done_ M1-$B-$tag-k$ko.jsonl || LIMIT_MIN=100 node probe.mjs $B $S wrongnext Normal $ko M1-$B-$tag-k$ko.jsonl $M1; done
done
for B in head base; do
  for ko in 0 1; do done_ M4-$B-$tag-k$ko.jsonl || LIMIT_MIN=100 node probe.mjs $B $S wrongrest Normal $ko M4-$B-$tag-k$ko.jsonl $M4; done
done
for B in head base; do
  done_ M5s-$B-$tag.jsonl || LIMIT_MIN=100 node probe.mjs $B $S firstrest Short 0 M5s-$B-$tag.jsonl $M5s
  done_ M5n-$B-$tag.jsonl || LIMIT_MIN=100 node probe.mjs $B $S firstrest Normal 0 M5n-$B-$tag.jsonl $M5n
  done_ M5l-$B-$tag.jsonl || LIMIT_MIN=100 node probe.mjs $B $S firstrest Long 0 M5l-$B-$tag.jsonl $M5l
done
for ko in 0 1 2; do done_ A-base-$tag-D2-k$ko.jsonl || LIMIT_MIN=100 node probe.mjs base $S chain Normal $ko A-base-$tag-D2-k$ko.jsonl $D2; done
echo qM-done
