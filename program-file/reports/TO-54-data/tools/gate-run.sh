#!/bin/bash
cd /home/claude/wt/TO-54
export GATE_LOG=/home/claude/qalam/program-file/reports/TO-54-data/F2-answers-gate.jsonl
for i in 1 2 3 4 5; do
  f=/home/claude/qalam/program-file/reports/TO-54-data/specs/F2-answers-gate-${i}of5.txt
  if [ -s $f ] && grep -q '^END' $f; then continue; fi
  { echo "START $(date -u +%FT%TZ) load $(cat /proc/loadavg)"; CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test tests/e2e/zz-answers-gate.spec.ts --shard=$i/5 --workers=1 --output=/tmp/to54/pw-gate --reporter=line 2>&1 | grep -vE '^\s+at |^$' | tail -30; echo "END $(date -u +%FT%TZ) load $(cat /proc/loadavg)"; } > $f
done
echo GATE-DONE
