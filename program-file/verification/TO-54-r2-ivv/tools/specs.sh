#!/bin/bash
# spec slices at --workers=1 in the clean copy of 0d4c532; one file and one --output folder per slice; skips slices on disk
OUT=/home/claude/qalam/program-file/verification/TO-54-r2-ivv/specs
cd ${TREE:-/tmp/ivv54r2}
LIST=${LIST:-"writing:1 today:1 retry:2 gamify:2 recognize:2 padgate:3 answers:5 course:3 course-writing:6 flow:20"}
for e in $LIST; do
  s=${e%%:*}; n=${e##*:}
  for i in $(seq 1 $n); do
    f=$OUT/${PFX:-h}-$s-${i}of$n.txt
    grep -q "^EXIT" $f 2>/dev/null && continue
    while [ -e /tmp/ivv54r2.pause ]; do sleep 5; done
    { echo "# $(date -u +%FT%TZ) load $(cut -d' ' -f1-3 /proc/loadavg) up $(cut -d' ' -f1 /proc/uptime) :: $s $i/$n"
      CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test --workers=1 --reporter=list --output=/tmp/ivv54r2-out/${PFX:-h}-$s-$i --shard=$i/$n tests/e2e/$s.spec.ts 2>&1 | grep -E "✓|✘|passed|failed|skipped|flaky|Error|expect\(|Expected|Received|timed out|Timeout|›.*\(" | grep -v "^\s*at " | head -150
      echo "EXIT ${PIPESTATUS[0]}"; echo "# end $(date -u +%FT%TZ) load $(cut -d' ' -f1-3 /proc/loadavg)"; } > $f.tmp
    mv $f.tmp $f
  done
done
echo specs-done
