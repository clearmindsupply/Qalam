#!/bin/bash
# IV&V TO-55 mutation runner: one mutation on a scratch copy of the f938324 archive, build, run the named
# specs at --workers=1, then restore the file from git, rebuild and check the tree and dist match f938324.
# Usage: mutate.sh <name> <file> <python-literal-old> <python-literal-new> <playwright args...>
set -u
NAME=$1; FILE=$2; OLD=$3; NEW=$4; shift 4
OUT=/home/claude/qalam/program-file/verification/TO-55-ivv/mutations
mkdir -p "$OUT"
[ -s "$OUT/$NAME.txt" ] && { echo "$NAME on disk"; exit 0; }
S=/tmp/ivv55-mut
if [ ! -d "$S" ]; then mkdir -p $S && git -C /home/claude/wt/TO-55 archive f938324 | tar -x -C $S && ln -s /home/claude/wt/FLOW/node_modules $S/node_modules; fi
cd $S || exit 1
{
echo "# $NAME: $FILE ($(date -u +%FT%TZ), load $(cut -d' ' -f1-3 /proc/loadavg))"
OLD="$OLD" NEW="$NEW" F="$FILE" python3 -c "
import os
p=os.environ['F']; s=open(p).read(); o=os.environ['OLD']; n=os.environ['NEW']
assert s.count(o)==1, ('matches', s.count(o))
open(p,'w').write(s.replace(o,n))
print('mutated: -', o); print('         +', n)"
npx vite build > /dev/null 2>&1 && echo "built mutated dist: $(sha256sum dist/index.html | cut -c1-16)"
CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test "$@" --workers=1 2>&1 | grep -v "^\s*$" | tail -60
echo "playwright exit ${PIPESTATUS[0]}"
git -C /home/claude/wt/TO-55 show f938324:"$FILE" > "$FILE"
npx vite build > /dev/null 2>&1
echo "reverted: dist $(sha256sum dist/index.html | cut -c1-64)"
diff -r src /tmp/ivv55/src > /dev/null && echo "reverted: src identical to the f938324 archive" || echo "REVERT FAILED: src differs"
echo "end $(date -u +%FT%TZ), load $(cut -d' ' -f1-3 /proc/loadavg)"
} > "$OUT/.$NAME.part" 2>&1
mv "$OUT/.$NAME.part" "$OUT/$NAME.txt"
