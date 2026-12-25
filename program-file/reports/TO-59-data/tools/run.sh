#!/bin/bash
# run.sh <label> <spec> [grep] [timeout_s] [shard i/n]: one Playwright slice at --workers=1 against the worktree's committed dist,
# with its own --output folder; output to TO-59-data/runs/specs/<label>.txt with head, dist hash and load at start
# and end. A slice whose file already has its summary and END is skipped (resume after a restart).
L=$1; SPEC=$2; G=$3; T=${4:-590}; SH=$5
OUT=/home/claude/qalam/program-file/reports/TO-59-data/runs/specs; mkdir -p $OUT
f=$OUT/$L.txt
if [ -s $f ] && grep -qE '^ *[0-9]+ (passed|failed)' $f && grep -q '^END' $f; then echo "skip $f"; exit 0; fi
cd /home/claude/wt/TO-59
{ echo "START $(date -u +%FT%TZ) head $(git rev-parse --short HEAD) dirty $(git status --porcelain -- src tests dist | wc -l) dist $(sha256sum dist/index.html | cut -c1-12) load $(cat /proc/loadavg)"
  CHROME_PATH=/usr/bin/google-chrome timeout $T npx playwright test tests/e2e/$SPEC.spec.ts ${G:+-g "$G"} ${SH:+--shard=$SH} --workers=1 --reporter=line --output=/tmp/to59/pw-$L 2>&1 | grep -vE '^\s+at |^$' | tail -80
  echo "END $(date -u +%FT%TZ) load $(cat /proc/loadavg)"; } > $f
grep -E '^ *[0-9]+ (passed|failed|flaky|skipped|did not run)' $f | tr '\n' ' '; echo " $f"
