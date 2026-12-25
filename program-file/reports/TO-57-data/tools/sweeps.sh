#!/bin/bash
# TO-57 C: IV&V's pad sweep (sweep.mjs, unchanged but for paths) on the head app, one lane, resumable. HEAD_APP points
# lib.mjs at a fixed copy of the head build. 390 and 912 as TO-56 IV&V ran them; 1368 with the same three kinds as the
# other sizes (drop-first and drop-mid every third word, scorer only), since A changes no model at 1368 (A/settle-*.json).
T=/home/claude/qalam/program-file/reports/TO-57-data
export HEAD_APP=$T/apps/head-sweep.html
cd /tmp
G1KINDS=right,drop-last $T/tools/runloop.sh C/sweep-head-390.jsonl $T/tools/sweep.mjs head 390x844 C/sweep-head-390.jsonl right,drop-last,cut-last
G1KINDS=right,drop-last $T/tools/runloop.sh C/sweep-head-912.jsonl $T/tools/sweep.mjs head 912x1368 C/sweep-head-912.jsonl right,drop-last,cut-last
G1KINDS=right,drop-last $T/tools/runloop.sh C/sweep-head-1368.jsonl $T/tools/sweep.mjs head 1368x912 C/sweep-head-1368.jsonl right,drop-last,cut-last
G1=0 STRIDE=3 $T/tools/runloop.sh C/sweep-head-390-fm.jsonl $T/tools/sweep.mjs head 390x844 C/sweep-head-390-fm.jsonl drop-first,drop-mid
G1=0 STRIDE=3 $T/tools/runloop.sh C/sweep-head-912-fm.jsonl $T/tools/sweep.mjs head 912x1368 C/sweep-head-912-fm.jsonl drop-first,drop-mid
G1=0 STRIDE=3 $T/tools/runloop.sh C/sweep-head-1368-fm.jsonl $T/tools/sweep.mjs head 1368x912 C/sweep-head-1368-fm.jsonl drop-first,drop-mid
