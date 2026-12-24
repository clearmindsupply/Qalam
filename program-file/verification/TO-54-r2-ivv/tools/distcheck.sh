#!/bin/bash
OUT=/home/claude/qalam/program-file/verification/TO-54-r2-ivv/distcheck.txt
[ -s $OUT ] && { cat $OUT; exit 0; }
G="git -C /home/claude/wt/TO-54"
: > $OUT.tmp
for c in $($G rev-list --reverse 87c496b..0d4c532); do
  if $G diff --quiet $c~1 $c -- src; then echo "$c no-src-change $($G diff --name-only $c~1 $c | tr '\n' ' ') dist-changed=$($G diff --quiet $c~1 $c -- dist && echo no || echo yes)" >> $OUT.tmp; continue; fi
  d=/tmp/ivv54r2dc/$c; rm -rf $d; mkdir -p $d
  $G archive $c | tar -x -C $d
  ln -s /home/claude/wt/FLOW/node_modules $d/node_modules
  distin=$($G diff --name-only $c~1 $c -- dist/index.html)
  (cd $d && timeout 400 npx vite build --logLevel error --outDir fresh >/dev/null 2>&1)
  a=$(sha256sum $d/fresh/index.html | cut -c1-16); b=$(sha256sum $d/dist/index.html | cut -c1-16)
  [ "$a" = "$b" ] && r=EQUAL || r=DIFFERENT
  echo "$c fresh=$a committed=$b $r dist-in-commit=${distin:-no} load=$(cut -d' ' -f1 /proc/loadavg)" >> $OUT.tmp
  rm -rf $d
done
mv $OUT.tmp $OUT; cat $OUT
