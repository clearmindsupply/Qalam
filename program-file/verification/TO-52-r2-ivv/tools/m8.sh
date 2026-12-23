#!/bin/bash
# F-7: mutation M8 on ba1c095 (a skipped Today is marked done, heading kept); today.spec's F-7 pin must fail on the card.
O=/home/claude/qalam/program-file/verification/TO-52-r2-ivv/M8-todaydone.txt
[ -s $O ] && grep -q '^DONE' $O && { echo skip; exit 0; }
D=/tmp/ivv52r2-m8
{
rm -rf $D; mkdir -p $D && git -C /home/claude/wt/TO-52 archive ba1c095 | tar -x -C $D && ln -s /home/claude/wt/FLOW/node_modules $D/node_modules
cd $D
sed -i 's/if (run.answered > 0) markTodayDone(today.day);/markTodayDone(today.day);/' src/App.tsx
echo "# mutation diff:"; git -C /home/claude/wt/TO-52 show ba1c095:src/App.tsx | diff - src/App.tsx
echo "# build start $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
timeout 400 npx vite build > /tmp/ivv52r2-tools/m8-build.log 2>&1; echo "build exit $?"
echo "# today F-7 test start $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
CHROME_PATH=/usr/bin/google-chrome timeout 500 npx playwright test tests/e2e/today.spec.ts --workers=1 --reporter=line -g "every item skipped is not done" > /tmp/ivv52r2-tools/m8-pw.log 2>&1; rc=$?
grep -vE "^\s*$" /tmp/ivv52r2-tools/m8-pw.log | grep -E "passed|failed|Error|expect|Expected|Received|›|Locator|>" | head -30
echo "playwright exit $rc  end $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
echo DONE
} > $O.tmp 2>&1; mv $O.tmp $O
