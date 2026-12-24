#!/bin/bash
# pins and named specs on a tree, one result file each, own --output folder: pins.sh <tree> <label>
T=$1; label=$2; OUT=/home/claude/qalam/program-file/verification/TO-54-r2-ivv/pins; mkdir -p $OUT
cd $T
run() { local name=$1; shift; f=$OUT/$label-$name.txt; [ -s $f ] && return; while [ -e /tmp/ivv54r2.pause ]; do sleep 5; done; { echo "# $(date -u +%FT%TZ) load $(cut -d' ' -f1-3 /proc/loadavg) :: $T $*"; CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test --workers=1 --reporter=list --output=/tmp/ivv54r2-out/$label-$name "$@" 2>&1 | grep -E "✓|✘|passed|failed|skipped|flaky|Error|Expected|Received|timed out|Timeout" | grep -v "^\s*at " | head -60; echo "EXIT ${PIPESTATUS[0]}"; echo "# end $(date -u +%FT%TZ) load $(cut -d' ' -f1-3 /proc/loadavg)"; } > $f.tmp; mv $f.tmp $f; }
case $label in
  mutB) run flowB tests/e2e/flow.spec.ts -g "TO-54 (B|C: بنك)" ;;
  *) run F1 tests/e2e/flow.spec.ts -g "TO-54 IV&V F-1"
     run F2 tests/e2e/flow.spec.ts -g "TO-54 IV&V F-2"
     run course237 tests/e2e/course.spec.ts:237
     run flow1634 tests/e2e/flow.spec.ts:1634 ;;
esac
echo pins-done $label
