#!/bin/bash
# IV&V TO-55 slice runner on the clean archive /tmp/ivv55 (f938324): --workers=1, system Chrome,
# each slice capped at 590 s; a slice with a result on disk is skipped.
cd /tmp/ivv55 || exit 1
D=/home/claude/qalam/program-file/verification/TO-55-ivv/specs
mkdir -p "$D"
export CHROME_PATH=/usr/bin/google-chrome
run() {
  local name=$1; shift
  [ -f "$D/$name.txt" ] && return 0
  local t0=$(date -u +%H:%M:%S) l0=$(cut -d' ' -f1-3 /proc/loadavg)
  timeout 590 npx playwright test "$@" --workers=1 > "$D/.$name.part" 2>&1
  local rc=$?
  { echo "slice $name: npx playwright test $* --workers=1 (tree /tmp/ivv55 = git archive f938324)"; echo "start $t0 UTC load $l0, end $(date -u +%H:%M:%S) UTC load $(cut -d' ' -f1-3 /proc/loadavg), exit $rc"; echo; cat "$D/.$name.part"; } > "$D/$name.txt"
  rm -f "$D/.$name.part"
  echo "$name exit $rc $(grep -Eo '[0-9]+ (passed|failed|flaky|skipped|did not run)' "$D/$name.txt" | tr '\n' ' ')" >> "$D/summary.txt"
}
for s in "$@"; do
  case $s in
    today|gamify|xp|celebrate|course|path|padgate|recognize|storage|speech|writing|retry|compose|wrote|dragdrop) run $s tests/e2e/$s.spec.ts ;;
    words-1) run $s tests/e2e/words.spec.ts --shard=1/2 ;;
    words-2) run $s tests/e2e/words.spec.ts --shard=2/2 ;;
    cw-[1-6]) run $s tests/e2e/course-writing.spec.ts --shard=${s#cw-}/6 ;;
    flow-[0-9]*) run $s tests/e2e/flow.spec.ts --shard=${s#flow-}/10 ;;
    answers-[1-5]) run $s tests/e2e/answers.spec.ts --shard=${s#answers-}/5 ;;
    *) echo "unknown slice $s" ;;
  esac
done
