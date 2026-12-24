#!/bin/bash
[ "$1" = quiet ] && { /home/claude/ivv54r2tools/qC2b.sh; /home/claude/ivv54r2tools/qC2c.sh; }
# F-5: padgate.spec:416 alone, head (0d4c532) and base (580cb56's dist, head's tests) in turn: qF5.sh <tag> <reps>
OUT=/home/claude/qalam/program-file/verification/TO-54-r2-ivv/F5-padgate416-$1.txt; N=${2:-10}
[ -d /tmp/ivv54r2-base/tests ] || /home/claude/qalam/program-file/verification/TO-54-r2-ivv/tools/mktrees.sh >/dev/null
have=$(grep -c "^# rep" $OUT 2>/dev/null || echo 0)
for i in $(seq 1 $N); do for B in head base; do
  grep -q "^# rep $i $B " $OUT 2>/dev/null && continue
  T=/tmp/ivv54r2; [ $B = base ] && T=/tmp/ivv54r2-base
  r=$(cd $T && CHROME_PATH=/usr/bin/google-chrome timeout 120 npx playwright test --workers=1 --reporter=line --output=/tmp/ivv54r2-out/f5-$B-$i tests/e2e/padgate.spec.ts:416 2>&1 | grep -E "passed|failed|Expected|Received" | head -4)
  { echo "# rep $i $B $(date -u +%T) load $(cut -d' ' -f1 /proc/loadavg)"; echo "$r"; } >> $OUT
done; done
echo "# tally"; grep -A1 "^# rep" $OUT | grep -c passed
