#!/bin/bash
# IV&V TO-53 browser slices in the clean copy /tmp/ivv53 (26a42a0), --workers=1, each under 10 minutes; resumable.
OUT=/home/claude/qalam/program-file/verification/TO-53-ivv
cd /tmp/ivv53
export CHROME_PATH=/usr/bin/google-chrome
run() { local name=$1; shift; [ -f $OUT/$name.done ] && return; local l0=$(cut -d' ' -f1-3 /proc/loadavg); local t0=$(date +%s);
  echo "== $name start $(date -u +%T) load $l0 :: $*" > $OUT/$name.log
  timeout 590 npx playwright test "$@" --workers=1 --reporter=line >> $OUT/$name.log 2>&1; local rc=$?
  echo "== $name exit $rc in $(( $(date +%s)-t0 )) s, load $l0 -> $(cut -d' ' -f1-3 /proc/loadavg)" >> $OUT/$name.log
  echo "$(date -u +%H:%MZ) $name rc=$rc $(( $(date +%s)-t0 ))s load $l0 -> $(cut -d' ' -f1 /proc/loadavg) :: $(grep -E '^\s+[0-9]+ (passed|failed|flaky|skipped|did not run)' $OUT/$name.log | tr -s ' ' | tr '\n' ';')" >> $OUT/slices-summary.txt
  touch $OUT/$name.done; }
run b01-writing tests/e2e/writing.spec.ts
run b02-retry tests/e2e/retry.spec.ts
run b03-recognize tests/e2e/recognize.spec.ts
run b04-today tests/e2e/today.spec.ts
for i in 1 2; do run b05-padgate-$i tests/e2e/padgate.spec.ts --shard=$i/2; done
for i in 1 2; do run b06-course-$i tests/e2e/course.spec.ts --shard=$i/2; done
for i in 1 2; do run b07-words-$i tests/e2e/words.spec.ts --shard=$i/2; done
for i in 1 2 3 4 5; do run b08-answers-$i tests/e2e/answers.spec.ts --shard=$i/5; done
for i in 1 2 3 4 5 6 7 8; do run b09-flow-$i tests/e2e/flow.spec.ts --shard=$i/8; done
for i in 1 2 3 4 5 6; do run b10-course-writing-$i tests/e2e/course-writing.spec.ts --shard=$i/6; done
echo "$(date -u +%H:%MZ) ALL SLICES DONE" >> $OUT/slices-summary.txt
