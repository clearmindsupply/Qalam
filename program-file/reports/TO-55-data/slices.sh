#!/bin/bash
# TO-55 slice runner: each slice under 10 minutes, --workers=1, system Chrome; skips slices with a result on disk.
cd /home/claude/wt/TO-55 || exit 1
D=/home/claude/qalam/program-file/reports/TO-55-data/specs
export CHROME_PATH=/usr/bin/google-chrome
run() {
  local name=$1; shift
  [ -f "$D/$name.txt" ] && return 0
  local t0=$(date -u +%H:%M:%S) l0=$(cut -d' ' -f1-3 /proc/loadavg)
  timeout 590 npx playwright test "$@" --workers=1 > "$D/.$name.part" 2>&1
  local rc=$?
  { echo "slice $name: npx playwright test $* --workers=1"; echo "head $(git rev-parse --short HEAD), start $t0 UTC load $l0, end $(date -u +%H:%M:%S) UTC load $(cut -d' ' -f1-3 /proc/loadavg), exit $rc"; echo; cat "$D/.$name.part"; } > "$D/$name.txt"
  rm -f "$D/.$name.part"
  echo "$name exit $rc $(grep -Eo '[0-9]+ (passed|failed|flaky|skipped|did not run)' "$D/$name.txt" | tr '\n' ' ')" >> "$D/../slices-summary.txt"
}
for s in "$@"; do
  case $s in
    today|gamify|xp|celebrate|course|path|padgate|recognize|storage|speech) run $s tests/e2e/$s.spec.ts ;;
    words-1) run $s tests/e2e/words.spec.ts --shard=1/2 ;;
    words-2) run $s tests/e2e/words.spec.ts --shard=2/2 ;;
    misc) run $s tests/e2e/compose.spec.ts tests/e2e/wrote.spec.ts tests/e2e/dragdrop.spec.ts ;;
    writing-retry) run $s tests/e2e/writing.spec.ts tests/e2e/retry.spec.ts ;;
    cw-[1-5]) run $s tests/e2e/course-writing.spec.ts --shard=${s#cw-}/5 ;;
    flow-[1-8]) run $s tests/e2e/flow.spec.ts --shard=${s#flow-}/8 ;;
    answers-[1-5]) run $s tests/e2e/answers.spec.ts --shard=${s#answers-}/5 ;;
    *) echo "unknown slice $s" ;;
  esac
done
