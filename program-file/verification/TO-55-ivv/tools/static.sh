#!/bin/bash
# Static checks on the clean archive; results to the IV&V folder; skip any already on disk.
OUT=/home/claude/qalam/program-file/verification/TO-55-ivv
cd /tmp/ivv55
run() { name=$1; shift; [ -s "$OUT/$name.txt" ] && return; { echo "# $* ($(date -u +%FT%TZ), load $(cut -d' ' -f1-3 /proc/loadavg))"; "$@" 2>&1; echo "EXIT $?"; } > "$OUT/$name.tmp"; mv "$OUT/$name.tmp" "$OUT/$name.txt"; }
run static-tsc npx tsc --noEmit
run static-eslint npx eslint .
run static-prettier npx prettier --check .
run static-vitest npx vitest run
