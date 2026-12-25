#!/bin/bash
# TO-57: after a host restart, rebuild the spec trees and start the one lane again; every step skips what is on disk.
T=/home/claude/qalam/program-file/reports/TO-57-data
for d in to57final:77df5d1 to57base:d6b97e6; do n=${d%%:*}; c=${d##*:}; [ -d /tmp/$n ] && continue; mkdir -p /tmp/$n; git -C /home/claude/wt/TO-57 archive $c | tar -x -C /tmp/$n; ln -s /home/claude/wt/FLOW/node_modules /tmp/$n/node_modules; echo $c > /tmp/$n/.extracted; done
[ "$(cat /tmp/to57base/.extracted)" = d6b97e6 ] && { cp /home/claude/wt/TO-57/tests/e2e/*.ts /tmp/to57base/tests/e2e/; echo "d6b97e6 app + 755c68f tests/e2e" > /tmp/to57base/.extracted; }
grep -q laneTwo-done $T/C/laneTwo.log 2>/dev/null || pgrep -f tools/laneTwo.sh >/dev/null || (nohup $T/tools/laneTwo.sh > /dev/null 2>&1 &)
echo resumed $(date -u +%T)
