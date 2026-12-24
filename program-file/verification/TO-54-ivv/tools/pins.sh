#!/bin/bash
# pins: run the TO-54 pins on a tree (base with head's tests, or head), one result file each
T=$1; label=$2; OUT=/home/claude/qalam/program-file/verification/TO-54-ivv
cd $T
run() { local name=$1; shift; f=$OUT/pins-$label-$name.txt; [ -s $f ] && return; { echo "# $(date -u +%FT%TZ) load $(cut -d' ' -f1-3 /proc/loadavg) :: $*"; CHROME_PATH=/usr/bin/google-chrome timeout 580 npx playwright test --workers=1 --reporter=line "$@" 2>&1 | grep -v "^\s*$" | tail -60; echo "EXIT ${PIPESTATUS[0]}"; echo "# end $(date -u +%FT%TZ) load $(cut -d' ' -f1-3 /proc/loadavg)"; } > $f.tmp; mv $f.tmp $f; }
run flowA tests/e2e/flow.spec.ts -g "TO-54 A"
run flowB tests/e2e/flow.spec.ts -g "TO-54 B"
run flowCDE tests/e2e/flow.spec.ts -g "TO-54 (C|D|E)"
run padgateG tests/e2e/padgate.spec.ts -g "TO-54 G"
run todayJ tests/e2e/today.spec.ts -g "finished Today played again"
run gamifyL tests/e2e/gamify.spec.ts -g "writing only ak1-c1"
run writingK tests/e2e/writing.spec.ts -g "Copy pad that takes another answer"
f=$OUT/pins-$label-unit.txt; [ -s $f ] || { echo "# $(date -u +%FT%TZ)"; timeout 300 npx vitest run src/course/badges.test.ts src/writing/boundary.test.ts 2>&1 | grep -E "✓|×|FAIL|Tests|Error|expected|toEqual|AssertionError|SyntaxError|does not provide|not a function" | head -60; } > $f
echo done $label
