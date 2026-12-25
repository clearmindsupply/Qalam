#!/bin/bash
# specs.sh <label> <spec:slices>...: each spec slice at --workers=1 against the tree's committed dist, one after another,
# each under 10 minutes, with its own --output folder. Output: TO-60-data/specs/<label>-<spec>-<i>of<n>.txt with the head,
# the dist's hash and the load at start and end. A slice whose file has its summary and END is skipped (resumable after
# a host restart). TREE defaults to /home/claude/wt/TO-60.
L=$1; shift
OUT=/home/claude/qalam/program-file/reports/TO-60-data/specs
mkdir -p $OUT
cd ${TREE:-/home/claude/wt/TO-60}
for item in "$@"; do
  spec=${item%%:*}; n=${item##*:}
  for i in $(seq 1 $n); do
    f=$OUT/$L-$spec-${i}of$n.txt
    if [ -s $f ] && grep -qE '^ *[0-9]+ (passed|failed)' $f && grep -q '^END' $f; then echo "skip $f"; continue; fi
    { echo "START $(date -u +%FT%TZ) tree $PWD head $(git rev-parse --short HEAD 2>/dev/null) dist $(sha256sum dist/index.html | cut -c1-12) load $(cat /proc/loadavg)"
      CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test tests/e2e/$spec.spec.ts --shard=$i/$n --workers=1 --reporter=line --output=/tmp/to60/pw-$L-$spec-$i 2>&1 | grep -vE '^\s+at |^$' | tail -60
      echo "END $(date -u +%FT%TZ) load $(cat /proc/loadavg)"; } > $f
    grep -E '^ *[0-9]+ (passed|failed|flaky|skipped)' $f | tr '\n' ' '; echo " $f"
  done
done
echo SPECS-DONE
