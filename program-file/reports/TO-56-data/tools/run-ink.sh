#!/bin/bash
# Build the ink cache (mkink.mjs) in 9-minute runs until every course word and kind is on disk. Resumable.
/home/claude/qalam/program-file/reports/TO-56-data/tools/sync.sh
cd /tmp/to56/run
export QALAM_APP=${QALAM_APP:-/tmp/to56/base/index.html} INK=${INK:-/home/claude/to56-scratch/ink.jsonl}
for i in $(seq 1 30); do
  out=$(LIMIT_MIN=9 timeout 620 node mkink.mjs ${FROM:-0} ${TO:-100000})
  echo "$out"
  echo "$out" | grep -q '"made":0' && break
done
echo ink-done
