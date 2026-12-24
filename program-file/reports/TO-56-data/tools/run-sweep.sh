#!/bin/bash
# Run sweep.mjs in 9-minute chunks until every course word is in the file. Usage: run-sweep.sh <build> <WxH> <tag>
# build: base (ecef2f7's dist) or a folder name under /tmp/to56. Waits for ink still being built.
/home/claude/qalam/program-file/reports/TO-56-data/tools/sync.sh
cd /tmp/to56/run
b=$1; S=$2; tag=$3
f=sweep-$tag-${S%%x*}.jsonl
for i in $(seq 1 40); do
  out=$(QALAM_APP=/tmp/to56/$b/index.html NOPRE=$NOPRE NOLLJ=$NOLLJ KINDS=$KINDS KS=$KS LIMIT_MIN=9 timeout 620 node sweep.mjs $S $f 0 100000)
  echo "$out"
  echo "$out" | grep -q '"done":1166' && break
  if echo "$out" | grep -q '"words":0'; then
    grep -q ink-done /home/claude/to56-scratch/run-ink.log && break
    sleep 60
  fi
done
echo sweep-done $f
