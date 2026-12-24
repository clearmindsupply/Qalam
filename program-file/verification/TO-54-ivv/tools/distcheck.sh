#!/bin/bash
OUT=/home/claude/qalam/program-file/verification/TO-54-ivv/distcheck.txt
[ -s $OUT ] && { cat $OUT; exit 0; }
G="git -C /home/claude/wt/TO-54"
: > $OUT.tmp
for c in $($G rev-list --reverse 580cb56..87c496b); do
  s=$($G show --stat --format=%h $c | grep -c " src/")
  if $G diff --quiet $c~1 $c -- src; then echo "$c no-src-change $($G diff --name-only $c~1 $c | tr '\n' ' ')" >> $OUT.tmp; continue; fi
  d=/tmp/ivv54dc/$c; rm -rf $d; mkdir -p $d
  $G archive $c | tar -x -C $d
  ln -s /home/claude/wt/FLOW/node_modules $d/node_modules
  distin=$($G diff --name-only $c~1 $c -- dist/index.html)
  (cd $d && timeout 400 npx vite build --logLevel error --outDir fresh >/dev/null 2>&1)
  a=$(sha256sum $d/fresh/index.html | cut -c1-16); b=$(sha256sum $d/dist/index.html | cut -c1-16)
  [ "$a" = "$b" ] && r=EQUAL || r=DIFFERENT
  echo "$c fresh=$a committed=$b $r dist-in-commit=${distin:-no}" >> $OUT.tmp
  rm -rf $d
done
mv $OUT.tmp $OUT; cat $OUT
