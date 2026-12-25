#!/bin/bash
# rerun.sh <label> <slicefile>...: for each slice result file that has failures, rerun only its failed tests
# (--last-failed against the slice's own output folder) at --workers=1; output to specs/<label>-<name>.txt with the head,
# dist hash and load. A rerun file that already has its summary and END is skipped.
OUT=/home/claude/qalam/program-file/reports/TO-60-data/specs
L=$1; shift
cd ${TREE:-/home/claude/wt/TO-60}
for f in "$@"; do
  b=$(basename $f .txt); pre=${b%%-*}; name=${b#*-}; spec=${name%-*}; i=$(echo $name | sed -E 's/.*-([0-9]+)of[0-9]+$/\1/')
  o=$OUT/$L-$name.txt
  if [ -s $o ] && grep -qE '^ *[0-9]+ (passed|failed)' $o && grep -q '^END' $o; then echo "skip $o"; continue; fi
  dir=/tmp/to60/pw-$pre-$spec-$i
  [ -f $dir/.last-run.json ] || { echo "no last run for $f"; continue; }
  { echo "START $(date -u +%FT%TZ) tree $PWD head $(git rev-parse --short HEAD) dist $(sha256sum dist/index.html | cut -c1-12) load $(cat /proc/loadavg) (rerun of the failed tests in $b)"
    CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test tests/e2e/$spec.spec.ts --last-failed --workers=1 --reporter=line --output=$dir 2>&1 | grep -vE '^\s+at |^$' | tail -80
    echo "END $(date -u +%FT%TZ) load $(cat /proc/loadavg)"; } > $o
  grep -E '^ *[0-9]+ (passed|failed|flaky|skipped)' $o | tr '\n' ' '; echo " $o"
done
echo RERUN-DONE
