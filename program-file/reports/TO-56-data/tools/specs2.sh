#!/bin/bash
# specs2.sh <label> [rev] <spec:slices>...: specs.sh with a lock per slice (a mkdir), so two lanes can share a list;
# rev runs each spec's slices from the last. Each slice under 10 minutes, its own --output, results in
# TO-56-data/specs/<label>-<spec>-<i>of<n>.txt with the head, the dist's hash and the load. Done slices are skipped.
L=$1; shift
REV=0; [ "$1" = rev ] && { REV=1; shift; }
OUT=/home/claude/qalam/program-file/reports/TO-56-data/specs
mkdir -p $OUT
cd ${TREE:-/home/claude/wt/TO-56}
for item in "$@"; do
  spec=${item%%:*}; n=${item##*:}
  seq=$(seq 1 $n); [ $REV = 1 ] && seq=$(seq $n -1 1)
  for i in $seq; do
    f=$OUT/$L-$spec-${i}of$n.txt
    if [ -s $f ] && grep -qE '^ *[0-9]+ (passed|failed)' $f && grep -q '^END' $f; then continue; fi
    mkdir /tmp/to56/lock-$L-$spec-$i 2>/dev/null || continue
    { echo "START $(date -u +%FT%TZ) tree $PWD head $(git rev-parse --short HEAD 2>/dev/null) dist $(sha256sum dist/index.html | cut -c1-12) load $(cat /proc/loadavg)"
      CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test tests/e2e/$spec.spec.ts --shard=$i/$n --workers=1 --reporter=line --output=/tmp/to56/pw-$L-$spec-$i 2>&1 | grep -vE '^\s+at |^$' | tail -60
      echo "END $(date -u +%FT%TZ) load $(cat /proc/loadavg)"; } > $f
    rmdir /tmp/to56/lock-$L-$spec-$i
    grep -E '^ *[0-9]+ (passed|failed|flaky|skipped)' $f | tr '\n' ' '; echo " $f"
  done
done
echo SPECS-DONE
