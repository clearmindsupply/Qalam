#!/bin/bash
# scratch trees for pins: head's tests with base's or old's dist; mutant B (nextWordCut off) rebuilt. Never committed.
G="git -C /home/claude/wt/TO-54"
mk() { local d=$1; [ -d $d/tests ] && return; rm -rf $d; mkdir -p $d; $G archive 0d4c532 | tar -x -C $d; ln -s /home/claude/wt/FLOW/node_modules $d/node_modules; }
mk /tmp/ivv54r2-old; $G show 87c496b:dist/index.html > /tmp/ivv54r2-old/dist/index.html
mk /tmp/ivv54r2-base; $G show 580cb56:dist/index.html > /tmp/ivv54r2-base/dist/index.html
d=/tmp/ivv54r2m-B
if [ ! -s $d/.built ]; then
  rm -rf $d; mk $d
  python3 - $d/src/exercises/WritingExercise.tsx <<'PY'
import sys
p=sys.argv[1]; s=open(p).read()
old="const cut = plain ? nextWordCut(ink, pens, v.targets, FL, policy) : null;"
assert s.count(old)==1
s=s.replace(old,"const cut: number | null = plain && false ? nextWordCut(ink, pens, v.targets, FL, policy) : null;")
open(p,'w').write(s)
PY
  (cd $d && timeout 400 npx vite build --logLevel error >/dev/null 2>&1) && sha256sum $d/dist/index.html > $d/.built
fi
sha256sum /tmp/ivv54r2-old/dist/index.html /tmp/ivv54r2-base/dist/index.html | cut -c1-16; cat $d/.built
