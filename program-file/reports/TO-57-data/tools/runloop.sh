#!/bin/bash
# TO-57: run a resumable tool in chunks until its output holds a "complete" line (each chunk under 9 minutes).
# Usage: runloop.sh <out.jsonl relative to TO-57-data> <node tool args...>   (env passes through)
T=/home/claude/qalam/program-file/reports/TO-57-data
out=$1; shift
for n in $(seq 1 40); do
  grep -q '"kind":"complete"' "$T/$out" 2>/dev/null && { echo "complete $out"; exit 0; }
  while [ -f /tmp/to57.pause ]; do sleep 5; done
  LIMIT_MIN=${LIMIT_MIN:-8} timeout 580 node "$@" || echo "chunk exit $? $out"
done
