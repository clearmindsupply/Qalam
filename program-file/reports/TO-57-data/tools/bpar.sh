#!/bin/bash
# TO-57 B, a second lane beside bchain3.sh: head 912 (drop-last, short-middle), then base short-middle at the three
# sizes. bchain3.sh reaches these files later and skips them once complete.
T=/home/claude/qalam/program-file/reports/TO-57-data
export HEAD_APP=$T/apps/head-final-b.html TAILS=دذرزو
cd /tmp
HOOK=1 $T/tools/runloop.sh B/head-912.jsonl $T/tools/lastink.mjs head 912x1368 B/head-912.jsonl drop-last,short-mid
for s in 1368x912 390x844 912x1368; do t=${s%%x*}; $T/tools/runloop.sh B/base-$t.jsonl $T/tools/lastink.mjs base $s B/base-$t.jsonl short-mid; done
