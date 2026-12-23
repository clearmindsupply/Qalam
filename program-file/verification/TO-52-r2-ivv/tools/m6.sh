#!/bin/bash
# F-1: round 1 mutation M6 on ba1c095 (KeepRunner never counts a written and passed item); the new pin must fail.
O=/home/claude/qalam/program-file/verification/TO-52-r2-ivv/M6.txt
[ -s $O ] && grep -q '^DONE' $O && { echo skip; exit 0; }
D=/tmp/ivv52r2-m6
{
rm -rf $D; mkdir -p $D && git -C /home/claude/wt/TO-52 archive ba1c095 | tar -x -C $D && ln -s /home/claude/wt/FLOW/node_modules $D/node_modules
cd $D
sed -i 's/items: k.items + (ok ? 1 : 0),/items: k.items + (ok ? 0 : 0),/; s/const written = session.written + (passedWithPen(cur, ok) ? 1 : 0);/const written = session.written + (passedWithPen(cur, ok) ? 0 : 0);/' src/exercises/KeepRunner.tsx
echo "# mutation diff:"; git -C /home/claude/wt/TO-52 show ba1c095:src/exercises/KeepRunner.tsx | diff - src/exercises/KeepRunner.tsx
echo "# build start $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
timeout 400 npx vite build > /tmp/ivv52r2-tools/m6-build.log 2>&1; echo "build exit $?"
echo "# gamify Keep writing test start $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
CHROME_PATH=/usr/bin/google-chrome timeout 500 npx playwright test tests/e2e/gamify.spec.ts --workers=1 --reporter=line -g "Keep writing runs past 20" > /tmp/ivv52r2-tools/m6-pw.log 2>&1; rc=$?
grep -vE "^\s*$" /tmp/ivv52r2-tools/m6-pw.log | grep -E "passed|failed|Error|expect|Expected|Received|›|toBeVisible|Keep writing:" | head -30
echo "playwright exit $rc  end $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
echo DONE
} > $O.tmp 2>&1; mv $O.tmp $O
