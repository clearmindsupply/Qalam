#!/bin/bash
# IV&V TO-53: rests of timed-out or serial-stopped slices, then timing re-runs alone on head and df97194. Resumable.
OUT=/home/claude/qalam/program-file/verification/TO-53-ivv
export CHROME_PATH=/usr/bin/google-chrome
while pgrep -f "ivv53-tools/slices.sh" > /dev/null; do sleep 10; done
run() { local dir=$1 name=$2; shift 2; [ -f $OUT/$name.done ] && return; cd $dir; local l0=$(cut -d' ' -f1-3 /proc/loadavg); local t0=$(date +%s);
  echo "== $name start $(date -u +%T) in $dir load $l0 :: $*" > $OUT/$name.log
  timeout 590 npx playwright test "$@" --workers=1 --reporter=line >> $OUT/$name.log 2>&1; local rc=$?
  echo "== $name exit $rc in $(( $(date +%s)-t0 )) s, load $l0 -> $(cut -d' ' -f1-3 /proc/loadavg)" >> $OUT/$name.log
  echo "$(date -u +%H:%MZ) $name rc=$rc $(( $(date +%s)-t0 ))s load $l0 -> $(cut -d' ' -f1 /proc/loadavg) :: $(grep -E '^\s+[0-9]+ (passed|failed|flaky|skipped|did not run)' $OUT/$name.log | tr -s ' ' | tr '\n' ';')" >> $OUT/slices-summary.txt
  touch $OUT/$name.done; }
H=/tmp/ivv53; B=/tmp/ivv53-base
run $H c01-flow-2-rest tests/e2e/flow.spec.ts:998 tests/e2e/flow.spec.ts:1054 tests/e2e/flow.spec.ts:1106
run $H c02-flow-8-rest tests/e2e/flow.spec.ts:2303 tests/e2e/flow.spec.ts:2360 tests/e2e/flow.spec.ts:2439 tests/e2e/flow.spec.ts:2455 tests/e2e/flow.spec.ts:2483
run $H c03-recognize-rest tests/e2e/recognize.spec.ts:505 tests/e2e/recognize.spec.ts:581 tests/e2e/recognize.spec.ts:621 tests/e2e/recognize.spec.ts:704 tests/e2e/recognize.spec.ts:743 tests/e2e/recognize.spec.ts:758
# timing failures, each alone, head then df97194 (df97194's own tree and tests)
while pgrep -f "probeA.mjs|probeB.mjs|probeC.mjs|probeSlip|probeDFGH" > /dev/null; do sleep 10; done
run $H t01-recognize490-head tests/e2e/recognize.spec.ts:490
run $B t02-recognize490-df97194 tests/e2e/recognize.spec.ts:490
run $H t03-padgate308-head tests/e2e/padgate.spec.ts -g "1368x912.*O-2: أسلوبها on"
run $B t04-padgate308-df97194 tests/e2e/padgate.spec.ts -g "1368x912.*O-2: أسلوبها on"
run $H t05-flow1150-head tests/e2e/flow.spec.ts -g "1368x912.*R-87, IV&V P3: m1-l5"
run $B t06-flow1150-df97194 tests/e2e/flow.spec.ts -g "1368x912.*R-87, IV&V P3: m1-l5"
echo "$(date -u +%H:%MZ) SLICES2 DONE" >> $OUT/slices-summary.txt
