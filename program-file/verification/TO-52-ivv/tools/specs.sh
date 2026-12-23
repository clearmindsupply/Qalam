#!/bin/bash
# Spec runs on a clean copy of 7bd95ff at --workers=1, each shard under 10 minutes, each result on disk as it ends.
cd /tmp/ivv52
O=/home/claude/qalam/program-file/verification/TO-52-ivv/specs
mkdir -p $O
run() { # spec shard
  local f=$O/$1-${2/\//of}-7bd95ff.txt
  if [ -s $f ] && grep -qE "^exit " $f; then return; fi
  { echo "head 7bd95ff $1 shard $2 start $(date -u +%H:%M:%S) load $(cut -d' ' -f1-3 /proc/loadavg)";
    CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test tests/e2e/$1.spec.ts --workers=1 --reporter=line --shard=$2 2>&1 | grep -vE "^\s*$" | tail -60;
    echo "end $(date -u +%H:%M:%S) load $(cut -d' ' -f1-3 /proc/loadavg)"; echo "exit ${PIPESTATUS[0]}"; } > $f.tmp
  mv $f.tmp $f
}
run speech 1/1
run storage 1/1
run today 1/2
run today 2/2
run gamify 1/2
run gamify 2/2
run celebrate 1/2
run celebrate 2/2
run xp 1/2
run xp 2/2
run compose 1/1
run path 1/2
run path 2/2
run course 1/2
run course 2/2
run words 1/4
run words 2/4
run words 3/4
run words 4/4
for i in 1 2 3 4 5 6 7 8 9 10; do run course-writing $i/10; done
echo "ALL DONE $(date -u +%H:%M:%S)" > $O/DONE.txt
