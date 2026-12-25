#!/bin/bash
# after2.sh: waits for after.sh (one browser lane at a time), then reruns wrote shard 2's failed test and recognize
# shard 1 whole (a CPU-time check failed in it and its serial tests after it did not run).
D=/home/claude/qalam/program-file/reports/TO-60-data
while pgrep -f "tools/after.sh" >/dev/null; do sleep 30; done
$D/tools/rerun.sh h2r $D/specs/h2-wrote-2of2.txt
cd /home/claude/wt/TO-60
f=$D/specs/h2r-recognize-1of2.txt
if ! { [ -s $f ] && grep -q '^END' $f && grep -qE '^ *[0-9]+ (passed|failed)' $f; }; then
  { echo "START $(date -u +%FT%TZ) tree $PWD head $(git rev-parse --short HEAD) dist $(sha256sum dist/index.html | cut -c1-12) load $(cat /proc/loadavg) (recognize shard 1/2 again, whole)"
    CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test tests/e2e/recognize.spec.ts --shard=1/2 --workers=1 --reporter=line --output=/tmp/to60/pw-h2r-recognize-1 2>&1 | grep -vE '^\s+at |^$' | grep -vE '^│|^├|^└|^┌' | tail -60
    echo "END $(date -u +%FT%TZ) load $(cat /proc/loadavg)"; } > $f
  grep -E '^ *[0-9]+ (passed|failed|did not run)' $f | tr '\n' ' '; echo " $f"
fi
echo AFTER2-DONE
