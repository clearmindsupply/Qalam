#!/bin/bash
# specs.sh <label> <spec:shards>...: run each spec slice at --workers=1 against the worktree's dist, one after another,
# each under 10 minutes; the output goes to TO-54-data/specs/<label>-<spec>-<i>of<n>.txt with the load; a slice whose
# file ends in a summary is skipped.
L=$1; shift
OUT=/home/claude/qalam/program-file/reports/TO-54-data/fr1/specs
cd /home/claude/wt/TO-54
for item in "$@"; do
  spec=${item%%:*}; n=${item##*:}
  for i in $(seq 1 $n); do
    f=$OUT/$L-$spec-${i}of$n.txt
    if [ -s $f ] && grep -qE '^ *[0-9]+ (passed|failed)' $f && grep -q '^END' $f; then echo "skip $f"; continue; fi
    { echo "START $(date -u +%FT%TZ) head $(git rev-parse --short HEAD) dist $(sha256sum dist/index.html | cut -c1-12) load $(cat /proc/loadavg)"
      CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test tests/e2e/$spec.spec.ts --shard=$i/$n --workers=1 --reporter=line 2>&1 | grep -vE '^\s+at |^$' | tail -60
      echo "END $(date -u +%FT%TZ) load $(cat /proc/loadavg)"; } > $f
    grep -E '^ *[0-9]+ (passed|failed|flaky|skipped)' $f | tr '\n' ' '; echo " $f"
  done
done
echo SPECS-DONE
