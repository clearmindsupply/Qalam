#!/bin/bash
cd /home/claude/ivv54tools
export INK_SPLIT=1
while kill -0 18564 2>/dev/null; do sleep 15; done
D2="#/course/ak1-c8/written #/course/ak1-c9/written #/course/ak1-c10/written #/course/ak1-c11/written #/course/ak1-c12/written"
f=SPL-base-1368-chain-k1.jsonl; grep -q '"kind":"end"' /home/claude/qalam/program-file/verification/TO-54-ivv/$f 2>/dev/null || LIMIT_MIN=40 node probe.mjs base 1368x912 chain Normal 1 $f $D2
for B in head base; do f=SPL-$B-390-rest-k1.jsonl; grep -q '"kind":"end"' /home/claude/qalam/program-file/verification/TO-54-ivv/$f 2>/dev/null || LIMIT_MIN=40 node probe.mjs $B 390x844 restchain Normal 1 $f $D2; done
echo split3-done
