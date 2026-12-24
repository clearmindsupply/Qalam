#!/bin/bash
OUT=/home/claude/qalam/program-file/verification/TO-54-ivv
run() { local name=$1 tree=$2; shift 2; f=$OUT/mut-$name.txt; [ -s $f ] && return; ( cd $tree; { echo "# $(date -u +%FT%TZ) load $(cut -d' ' -f1-3 /proc/loadavg) :: $tree $*"; CHROME_PATH=/usr/bin/google-chrome timeout 580 npx playwright test --workers=1 --reporter=line "$@" 2>&1 | grep -E "passed|failed|Error:|Expected|Received|›.*TO-54|›.*writing only" | grep -v "test-results" | head -40; echo "EXIT ${PIPESTATUS[0]}"; } > $f.tmp; mv $f.tmp $f ); }
run L /tmp/ivv54m-L tests/e2e/gamify.spec.ts -g "writing only ak1-c1"
run SB /tmp/ivv54m-SB tests/e2e/flow.spec.ts -g "TO-54 A"
run C /tmp/ivv54m-C tests/e2e/flow.spec.ts -g "TO-54 C"
run E /tmp/ivv54m-E tests/e2e/flow.spec.ts -g "TO-54 E"
run B /tmp/ivv54m-B tests/e2e/flow.spec.ts -g "TO-54 B"
f=$OUT/mut-SB-unit.txt; [ -s $f ] || (cd /tmp/ivv54m-SB && timeout 300 npx vitest run src/writing/boundary.test.ts 2>&1 | grep -E "^\s+×|Tests |→" | head -20 > $f)
echo mut-done
