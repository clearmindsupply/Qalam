#!/bin/bash
# IV&V TO-53: the other specs whose Skip clicks moved to skipItem (not in the order's slice list), at head
OUT=/home/claude/qalam/program-file/verification/TO-53-ivv
export CHROME_PATH=/usr/bin/google-chrome
cd /tmp/ivv53
for s in wrote xp path gamify celebrate dragdrop speech; do
  name=d-$s; [ -f $OUT/$name.done ] && continue
  l0=$(cut -d' ' -f1 /proc/loadavg); t0=$(date +%s)
  timeout 590 npx playwright test tests/e2e/$s.spec.ts --workers=1 --reporter=line > $OUT/$name.log 2>&1; rc=$?
  echo "$(date -u +%H:%MZ) $name rc=$rc $(( $(date +%s)-t0 ))s load $l0 -> $(cut -d' ' -f1 /proc/loadavg) :: $(grep -E '^\s+[0-9]+ (passed|failed|flaky|skipped|did not run)' $OUT/$name.log | tr -s ' ' | tr '\n' ';')" >> $OUT/slices-summary.txt
  touch $OUT/$name.done
done
echo "$(date -u +%H:%MZ) SLICES3 DONE" >> $OUT/slices-summary.txt
