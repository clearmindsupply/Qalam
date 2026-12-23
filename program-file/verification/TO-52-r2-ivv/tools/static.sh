#!/bin/bash
# static checks on clean copy; skip results on disk
OUT=/home/claude/qalam/program-file/verification/TO-52-r2-ivv
cd /tmp/ivv52r2
run() { name=$1; shift; f=$OUT/static-$name.txt; [ -s $f ] && grep -q '^EXIT' $f && { echo "skip $name"; return; }; { echo "# $(date -u +%FT%TZ) load: $(cut -d' ' -f1-3 /proc/loadavg) cmd: $*"; timeout 560 "$@" 2>&1 | tail -60; echo "EXIT ${PIPESTATUS[0]} at $(date -u +%FT%TZ) load: $(cut -d' ' -f1-3 /proc/loadavg)"; } > $f.tmp; mv $f.tmp $f; }
run tsc npx tsc --noEmit
run eslint npx eslint .
run prettier npx prettier --check .
run vitest npx vitest run
