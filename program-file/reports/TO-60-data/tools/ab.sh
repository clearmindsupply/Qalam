#!/bin/bash
# ab.sh <label> <rounds> <spec|grep|name>...: the tests of a spec whose title matches grep, run on head (wt/TO-60) and then
# on d6b97e6 (/tmp/to60base-run: d6b97e6's tree, playwright config and dist), back to back, <rounds> times, at
# --workers=1, one browser at a time. Output: specs/<label>-<name>-<tree>-r<n>.txt with the head, dist hash and load.
OUT=/home/claude/qalam/program-file/reports/TO-60-data/specs
L=$1; R=$2; shift 2
for item in "$@"; do
  IFS='|' read -r spec grep name <<< "$item"
  for r in $(seq 1 $R); do
    for t in head base; do
      [ $t = head ] && tree=/home/claude/wt/TO-60 || tree=/tmp/to60base-run
      f=$OUT/$L-$name-$t-r$r.txt
      if [ -s $f ] && grep -qE '^ *[0-9]+ (passed|failed)' $f && grep -q '^END' $f; then echo "skip $f"; continue; fi
      { cd $tree; echo "START $(date -u +%FT%TZ) tree $tree dist $(sha256sum dist/index.html | cut -c1-12) load $(cat /proc/loadavg) grep: $grep"
        CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test tests/e2e/$spec.spec.ts -g "$grep" --workers=1 --reporter=line --output=/tmp/to60/ab-$L-$t 2>&1 | grep -vE '^\s+at |^$' | grep -E 'passed|failed|flaky|Error|Expected|Received|›' | tail -40
        echo "END $(date -u +%FT%TZ) load $(cat /proc/loadavg)"; } > $f
      grep -E '^ *[0-9]+ (passed|failed|flaky)' $f | tr '\n' ' '; echo " $f"
    done
  done
done
echo AB-DONE
