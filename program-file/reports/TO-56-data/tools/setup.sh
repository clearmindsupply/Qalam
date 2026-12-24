#!/bin/bash
# TO-56: recreate the run folders after a host restart (safe to re-run). Builds come from the branch's commits:
# base = ecef2f7's dist (99fe905b), v2 = 64c6015's (602424404), head = the branch head's committed dist.
G="git -C /home/claude/wt/TO-56"
mkdir -p /tmp/to56/base /tmp/to56/v2 /tmp/to56/head-build /home/claude/to56-scratch
[ -s /tmp/to56/base/index.html ] || $G show ecef2f7:dist/index.html > /tmp/to56/base/index.html
[ -s /tmp/to56/v2/index.html ] || $G show 64c6015:dist/index.html > /tmp/to56/v2/index.html
$G show HEAD:dist/index.html > /tmp/to56/head-build/index.html
[ -L /tmp/to56/head ] || [ -d /tmp/to56/head ] || ln -s /tmp/to56/head-build /tmp/to56/head
/home/claude/qalam/program-file/reports/TO-56-data/tools/sync.sh
mkdir -p /tmp/to56/k54 /tmp/to56/ivv
cp /home/claude/qalam/program-file/reports/TO-54-data/tools/{lib.mjs,pen.mjs,ksweep.mjs,k-items.json} /tmp/to56/k54/
ln -sfn /home/claude/wt/TO-56/node_modules /tmp/to56/k54/node_modules
cp /home/claude/qalam/program-file/reports/TO-56-data/tools/ivv/*.mjs /tmp/to56/ivv/
ln -sfn /home/claude/wt/TO-56/node_modules /tmp/to56/ivv/node_modules
sha256sum /tmp/to56/base/index.html /tmp/to56/v2/index.html /tmp/to56/head/index.html | cut -c1-16
