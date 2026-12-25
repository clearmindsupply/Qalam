#!/bin/bash
# TO-57: each commit on wt/TO-57 that touches src/, built fresh from a clean archive, against its committed dist.
cd /tmp
for c in "$@"; do
  d=/tmp/to57dist-$c; rm -rf $d; mkdir -p $d
  git -C /home/claude/wt/TO-57 archive $c | tar -x -C $d; ln -s /home/claude/wt/FLOW/node_modules $d/node_modules
  committed=$(sha256sum $d/dist/index.html | cut -c1-16)
  (cd $d && npx vite build > /tmp/to57dist-$c.log 2>&1)
  fresh=$(sha256sum $d/dist/index.html | cut -c1-16)
  echo "$c src-touching: $(git -C /home/claude/wt/TO-57 diff --name-only $c~1 $c -- src | wc -l) files; committed $committed fresh $fresh $([ $committed = $fresh ] && echo EQUAL || echo DIFFERENT)"
  rm -rf $d
done
