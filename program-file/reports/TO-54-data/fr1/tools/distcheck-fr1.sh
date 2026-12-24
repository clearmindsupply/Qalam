#!/bin/bash
# For each commit on wt/TO-54 after 580cb56 that touches src/: export the tree, build it fresh, compare with its dist.
cd /home/claude/wt/TO-54
OUT=/home/claude/qalam/program-file/reports/TO-54-data/fr1/distcheck.txt
: > $OUT
for c in $(git rev-list --reverse 580cb56..HEAD); do
  if git diff --quiet $c~1 $c -- src; then echo "$c no src change" >> $OUT; continue; fi
  d=/tmp/to54/dc/$c; rm -rf $d; mkdir -p $d
  git archive $c | tar -x -C $d
  ln -s /home/claude/wt/TO-54/node_modules $d/node_modules
  (cd $d && git -C /home/claude/wt/TO-54 show $c:dist/index.html > committed.html && timeout 400 npx vite build --logLevel error >/dev/null 2>&1)
  a=$(sha256sum $d/dist/index.html | cut -c1-16); b=$(sha256sum $d/committed.html | cut -c1-16)
  if [ "$a" = "$b" ]; then r=EQUAL; else r=DIFFERENT; fi
  echo "$c $(git log -1 --format=%s $c | cut -c1-60) | fresh $a committed $b $r" >> $OUT
  rm -rf $d
done
cat $OUT
