#!/bin/bash
# ab.sh <label> <rounds> <spec:line>...: the tests at each spec line, run on head (wt/TO-60) and then on d6b97e6
# (/tmp/to60base-run: d6b97e6's tree, config and dist), back to back, <rounds> times, at --workers=1, one browser at a
# time. Output to specs/<label>-<spec>-<line>-<tree>-r<n>.txt with the head, dist hash and load.
OUT=/home/claude/qalam/program-file/reports/TO-60-data/specs
L=$1; R=$2; shift 2
for item in "$@"; do
  spec=${item%%:*}; line=${item##*:}
  for r in $(seq 1 $R); do
    for t in head base; do
      [ $t = head ] && tree=/home/claude/wt/TO-60 || tree=/tmp/to60base-run
      f=$OUT/$L-$spec-$line-$t-r$r.txt
      if [ -s $f ] && grep -qE '^ *[0-9]+ (passed|failed)' $f && grep -q '^END' $f; then echo "skip $f"; continue; fi
      { cd $tree; echo "START $(date -u +%FT%TZ) tree $tree head $(git -C /home/claude/wt/TO-60 rev-parse --short HEAD) dist $(sha256sum dist/index.html | cut -c1-12) load $(cat /proc/loadavg)"
        CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test tests/e2e/$spec.spec.ts:$line --workers=1 --reporter=line --output=/tmp/to60/ab-$L-$t 2>&1 | grep -vE '^\s+at |^$' | grep -E 'passed|failed|flaky|Error|Expected|Received|›' | tail -40
        echo "END $(date -u +%FT%TZ) load $(cat /proc/loadavg)"; } > $f
      grep -E '^ *[0-9]+ (passed|failed|flaky)' $f | tr '\n' ' '; echo " $f"
    done
  done
done
echo AB-DONE
