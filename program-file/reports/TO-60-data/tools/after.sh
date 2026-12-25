#!/bin/bash
# after.sh: waits until lane 2 (specs.sh) is done, so only one browser lane runs, then the remaining flow-4 tests on
# head and the A/B timing runs (ab.sh).
D=/home/claude/qalam/program-file/reports/TO-60-data
while pgrep -f "tools/specs.sh h2" >/dev/null; do sleep 30; done
f=$D/specs/h1-flow-4b-1of1.txt
if ! { [ -s $f ] && grep -q '^END' $f && grep -qE '^ *[0-9]+ (passed|failed)' $f; }; then
  cd /home/claude/wt/TO-60
  { echo "START $(date -u +%FT%TZ) tree $PWD head $(git rev-parse --short HEAD) dist $(sha256sum dist/index.html | cut -c1-12) load $(cat /proc/loadavg) (flow shard 4/20 tests 7 and 8, not reached in 590 s)"
    CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test tests/e2e/flow.spec.ts -g 'at 1368x912 TO-42A J.*ak2-l(9|1)/listen' --workers=1 --reporter=line --output=/tmp/to60/pw-h1-flow-4b 2>&1 | grep -vE '^\s+at |^$' | tail -40
    echo "END $(date -u +%FT%TZ) load $(cat /proc/loadavg)"; } > $f
fi
$D/tools/ab.sh ab 2 \
  'flow|at 1368x912 R-87, R-90, R-91, IV&V F-1: لم at|lam-1368' \
  'flow|R-87, IV&V P3: m1-l5|la-hadha-kitab' \
  'flow|TO-54 B: a wrong word that kept|to54b' \
  'flow|at 390x844 R-90 \(stated residual\): the Long pause|r90-long-390'
