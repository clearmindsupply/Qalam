#!/bin/bash
# make a scratch copy of head with one mutation, rebuilt: mkmut.sh <name> <file> <python-replace-old> <new>
name=$1; file=$2; old=$3; new=$4
d=/tmp/ivv54m-$name; rm -rf $d; mkdir -p $d
git -C /home/claude/wt/TO-54 archive 87c496b | tar -x -C $d
ln -s /home/claude/wt/FLOW/node_modules $d/node_modules
python3 - "$d/$file" "$old" "$new" <<'PY'
import sys
p,old,new=sys.argv[1:4]; s=open(p).read()
assert s.count(old)==1, ('count',s.count(old))
open(p,'w').write(s.replace(old,new))
PY
(cd $d && timeout 300 npx vite build --logLevel error >/dev/null 2>&1) && echo "$name built $(sha256sum $d/dist/index.html | cut -c1-12)"
(cd $d && git -C /home/claude/wt/TO-54 diff --no-index --stat /dev/null /dev/null >/dev/null 2>&1; diff <(git -C /home/claude/wt/TO-54 show 87c496b:$file) $file | head -8)
