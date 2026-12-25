#!/bin/bash
# TO-57 B, after the head 1368 run already going: the other sizes on head (drop-last and short-middle, with
# lastLetterFit), short-middle inks on base (d6b97e6 names a drop-last miss exactly when TO-56 IV&V's sweep rows have
# `last`, the same inks and seeds), complete words every third word at 390 and 912, and drop-first and drop-mid every
# third word at 1368 on both builds. One lane.
T=/home/claude/qalam/program-file/reports/TO-57-data
export HEAD_APP=$T/apps/head-final-b.html TAILS=دذرزو
cd /tmp
while pgrep -f "runloop.sh B/head-1368.jsonl" > /dev/null; do sleep 20; done
HOOK=1 $T/tools/runloop.sh B/head-1368.jsonl $T/tools/lastink.mjs head 1368x912 B/head-1368.jsonl right,drop-last,short-mid
HOOK=1 $T/tools/runloop.sh B/head-390.jsonl $T/tools/lastink.mjs head 390x844 B/head-390.jsonl drop-last,short-mid
HOOK=1 $T/tools/runloop.sh B/head-912.jsonl $T/tools/lastink.mjs head 912x1368 B/head-912.jsonl drop-last,short-mid
for s in 1368x912 390x844 912x1368; do t=${s%%x*}; $T/tools/runloop.sh B/base-$t.jsonl $T/tools/lastink.mjs base $s B/base-$t.jsonl short-mid; done
STRIDE=3 $T/tools/runloop.sh B/head-1368-fm.jsonl $T/tools/lastink.mjs head 1368x912 B/head-1368-fm.jsonl drop-first,drop-mid
STRIDE=3 $T/tools/runloop.sh B/base-1368-fm.jsonl $T/tools/lastink.mjs base 1368x912 B/base-1368-fm.jsonl drop-first,drop-mid
HOOK=1 STRIDE=3 $T/tools/runloop.sh B/head-390-right.jsonl $T/tools/lastink.mjs head 390x844 B/head-390-right.jsonl right
HOOK=1 STRIDE=3 $T/tools/runloop.sh B/head-912-right.jsonl $T/tools/lastink.mjs head 912x1368 B/head-912-right.jsonl right
