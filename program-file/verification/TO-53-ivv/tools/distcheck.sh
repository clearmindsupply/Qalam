#!/bin/bash
OUT=/home/claude/qalam/program-file/verification/TO-53-ivv/s07-dist-per-commit.txt
[ -f $OUT.done ] && exit 0
: > $OUT
cd /home/claude/wt/TO-53
for c in $(git rev-list --reverse df97194..26a42a0); do
  s=$(git show --stat --format= $c | grep -c " src/")
  d=$(git show --stat --format= $c | grep -c "dist/index.html")
  rm -rf /tmp/ivv53-dc; mkdir -p /tmp/ivv53-dc; git archive $c | tar -x -C /tmp/ivv53-dc; ln -s /home/claude/wt/FLOW/node_modules /tmp/ivv53-dc/node_modules
  git show $c:dist/index.html > /tmp/ivv53-dc-committed.html
  (cd /tmp/ivv53-dc && npx vite build > /tmp/ivv53-dc-build.log 2>&1)
  a=$(sha256sum /tmp/ivv53-dc/dist/index.html | cut -c1-16); b=$(sha256sum /tmp/ivv53-dc-committed.html | cut -c1-16)
  r=$([ "$a" = "$b" ] && echo EQUAL || echo DIFFER)
  echo "$(git log -1 --format=%h $c) src-files:$s dist-in-commit:$d committed:$b fresh:$a $r" >> $OUT
done
rm -rf /tmp/ivv53-dc /tmp/ivv53-dc-committed.html /tmp/ivv53-dc-build.log
touch $OUT.done
