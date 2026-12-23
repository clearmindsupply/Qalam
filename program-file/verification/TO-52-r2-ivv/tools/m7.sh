#!/bin/bash
# F-4: mutation M7 on ba1c095 (the drawer never picks the short form); xp.spec's 96 px pin must fail.
O=/home/claude/qalam/program-file/verification/TO-52-r2-ivv/M7-short.txt
[ -s $O ] && grep -q '^DONE' $O && { echo skip; exit 0; }
D=/tmp/ivv52r2-m7
{
rm -rf $D; mkdir -p $D && git -C /home/claude/wt/TO-52 archive ba1c095 | tar -x -C $D && ln -s /home/claude/wt/FLOW/node_modules $D/node_modules
cd $D
sed -i 's/setShort(g.getBoundingClientRect().width > room);/setShort(false \&\& g.getBoundingClientRect().width > room);/' src/screens/StatsBar.tsx
echo "# mutation diff:"; git -C /home/claude/wt/TO-52 show ba1c095:src/screens/StatsBar.tsx | diff - src/screens/StatsBar.tsx
echo "# build start $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
timeout 400 npx vite build > /tmp/ivv52r2-tools/m7-build.log 2>&1; echo "build exit $?"
echo "# xp 390 drawer test start $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
CHROME_PATH=/usr/bin/google-chrome timeout 500 npx playwright test tests/e2e/xp.spec.ts --workers=1 --reporter=line -g "at 390x844 the narrow goal drawer" > /tmp/ivv52r2-tools/m7-pw.log 2>&1; rc=$?
grep -vE "^\s*$" /tmp/ivv52r2-tools/m7-pw.log | grep -E "passed|failed|Error|expect|Expected|Received|›|toBeVisible|Keep writing:" | head -30
echo "playwright exit $rc  end $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
echo DONE
} > $O.tmp 2>&1; mv $O.tmp $O
