#!/bin/bash
# TO-57 B: after bchain.sh, how often a miss from the last-letter check on ink missing its first or middle letter
# still names the last letter (head; base named it on every such miss), every third word at 1368x912.
T=/home/claude/qalam/program-file/reports/TO-57-data
export HEAD_APP=$T/apps/head-final-b.html
cd /tmp
while pgrep -f "tools/bchain.sh" > /dev/null; do sleep 20; done
STRIDE=3 $T/tools/runloop.sh B/head-1368-fm.jsonl $T/tools/lastink.mjs head 1368x912 B/head-1368-fm.jsonl drop-first,drop-mid
STRIDE=3 $T/tools/runloop.sh B/base-1368-fm.jsonl $T/tools/lastink.mjs base 1368x912 B/base-1368-fm.jsonl drop-first,drop-mid
