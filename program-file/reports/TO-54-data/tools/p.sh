#!/bin/bash
# p.sh <build> <WxH> <tag> <per> <routes...>: one pad measure run, skipped if on disk
B=$1; WH=$2; TAG=$3; PER=$4; shift 4
OUTD=/home/claude/qalam/program-file/reports/TO-54-data
if [ -s $OUTD/$TAG.jsonl ] && grep -q '"kind":"end"' $OUTD/$TAG.jsonl; then echo "skip $TAG (on disk)"; exit 0; fi
rm -f $OUTD/$TAG.jsonl; rm -rf /tmp/to54/prof/$TAG
/tmp/to54/sync.sh
cd /tmp/to54/run
QALAM_APP=/tmp/to54/$B/index.html timeout 560 node pad54.mjs $WH /tmp/to54/prof/$TAG $TAG $PER "$@"
