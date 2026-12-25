#!/bin/bash
# For every commit on wt/TO-59 after d6b97e6 that touches src/: build its own tree fresh (npm run build) and compare
# with the dist/index.html committed in it. One line per commit.
G="git -C /home/claude/wt/TO-59"
for c in $($G rev-list --reverse d6b97e6..HEAD); do
  if [ -z "$($G diff --name-only $c^ $c -- src)" ]; then echo "$($G log -1 --format='%h %s' $c) | no src change"; continue; fi
  T=/tmp/to59/distcheck-$c; rm -rf $T; mkdir -p $T
  $G archive $c | tar -x -C $T; ln -s /home/claude/wt/TO-59/node_modules $T/node_modules
  (cd $T && npm run build >/dev/null 2>&1)
  a=$(sha256sum $T/dist/index.html | cut -c1-16); b=$($G show $c:dist/index.html | sha256sum | cut -c1-16)
  echo "$($G log -1 --format='%h %s' $c) | fresh $a committed $b | $([ $a = $b ] && echo EQUAL || echo DIFFERENT)"
  rm -rf $T
done
