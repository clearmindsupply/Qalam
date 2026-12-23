#!/bin/bash
# IV&V TO-53 static checks in the clean copy; skips steps with a .done marker
OUT=/home/claude/qalam/program-file/verification/TO-53-ivv
cd /tmp/ivv53
run() { local name=$1; shift; [ -f $OUT/$name.done ] && return; echo "== $name start $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)" > $OUT/$name.log; local t0=$(date +%s); "$@" >> $OUT/$name.log 2>&1; local rc=$?; echo "== $name exit $rc in $(( $(date +%s)-t0 )) s, load $(cut -d' ' -f1-3 /proc/loadavg)" >> $OUT/$name.log; touch $OUT/$name.done; }
run s01-tsc npx tsc --noEmit
run s02-eslint npx eslint .
run s03-prettier npx prettier --check .
run s04-vitest npx vitest run
build() { git -C /home/claude/wt/TO-53 show 26a42a0:dist/index.html > /tmp/ivv53-committed.html; npx vite build && sha256sum dist/index.html /tmp/ivv53-committed.html && cmp dist/index.html /tmp/ivv53-committed.html && echo SAME; }
run s05-build1 build
run s06-build2 build
