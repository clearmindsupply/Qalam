#!/bin/bash
# IV&V TO-54 r2: static checks in the clean copy /tmp/ivv54r2 (0d4c532). Skips steps whose result file exists.
OUT=/home/claude/qalam/program-file/verification/TO-54-r2-ivv
cd /tmp/ivv54r2
run() { local name=$1; shift; [ -s $OUT/static-$name.txt ] && return; { echo "# $(date -u +%FT%TZ) load $(cut -d' ' -f1-3 /proc/loadavg) :: $*"; timeout 560 "$@" 2>&1 | tail -40; echo "EXIT ${PIPESTATUS[0]}"; echo "# end $(date -u +%FT%TZ) load $(cut -d' ' -f1-3 /proc/loadavg)"; } > $OUT/static-$name.tmp; mv $OUT/static-$name.tmp $OUT/static-$name.txt; }
run tsc npx tsc --noEmit
run eslint npx eslint .
run prettier npx prettier --check .
run vitest npx vitest run
if [ ! -s $OUT/static-build.txt ]; then
  { for i in 1 2; do echo "# build $i $(date -u +%FT%TZ) load $(cut -d' ' -f1-3 /proc/loadavg)"; rm -rf /tmp/ivv54r2/distb$i; timeout 400 npx vite build --logLevel error --outDir /tmp/ivv54r2/distb$i 2>&1 | tail -5; sha256sum /tmp/ivv54r2/distb$i/index.html; done; echo "committed:"; sha256sum /tmp/ivv54r2/dist/index.html; } > $OUT/static-build.tmp; mv $OUT/static-build.tmp $OUT/static-build.txt
fi
echo static-done
