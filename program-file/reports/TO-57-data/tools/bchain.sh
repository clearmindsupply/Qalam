#!/bin/bash
# TO-57 B: last-letter naming measurements, head (with lastLetterFit, HOOK=1) and base (score and hint only), one lane.
T=/home/claude/qalam/program-file/reports/TO-57-data
export HEAD_APP=$T/apps/head-final-b.html TAILS=دذرزو
cd /tmp
HOOK=1 $T/tools/runloop.sh B/head-1368.jsonl $T/tools/lastink.mjs head 1368x912 B/head-1368.jsonl right,drop-last,short-mid
HOOK=1 $T/tools/runloop.sh B/head-390.jsonl $T/tools/lastink.mjs head 390x844 B/head-390.jsonl drop-last,short-mid
HOOK=1 $T/tools/runloop.sh B/head-912.jsonl $T/tools/lastink.mjs head 912x1368 B/head-912.jsonl drop-last,short-mid
$T/tools/runloop.sh B/base-1368.jsonl $T/tools/lastink.mjs base 1368x912 B/base-1368.jsonl drop-last,short-mid
$T/tools/runloop.sh B/base-390.jsonl $T/tools/lastink.mjs base 390x844 B/base-390.jsonl drop-last,short-mid
$T/tools/runloop.sh B/base-912.jsonl $T/tools/lastink.mjs base 912x1368 B/base-912.jsonl drop-last,short-mid
HOOK=1 STRIDE=3 $T/tools/runloop.sh B/head-390-right.jsonl $T/tools/lastink.mjs head 390x844 B/head-390-right.jsonl right
HOOK=1 STRIDE=3 $T/tools/runloop.sh B/head-912-right.jsonl $T/tools/lastink.mjs head 912x1368 B/head-912-right.jsonl right
