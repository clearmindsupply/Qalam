#!/bin/bash
# Build twice on the ba1c095 clean copy, and once on a 5cecbd9 extract; SHA-256 against the committed dist.
OUT=/home/claude/qalam/program-file/verification/TO-52-r2-ivv/build.txt
[ -s $OUT ] && grep -q '^DONE' $OUT && { echo skip; exit 0; }
{
for c in ba1c095 5cecbd9 802cb2d 7bd95ff; do echo "committed $c dist: $(git -C /home/claude/wt/TO-52 show $c:dist/index.html | sha256sum | cut -c1-64)"; done
cd /tmp/ivv52r2
for n in 1 2; do
  echo "# ba1c095 build $n start $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
  timeout 560 npm run build > /tmp/ivv52r2-tools/build-$n.log 2>&1; echo "exit $?"
  echo "ba1c095 fresh build $n: $(sha256sum dist/index.html | cut -c1-64)"
done
mkdir -p /tmp/ivv52r2-c1 && git -C /home/claude/wt/TO-52 archive 5cecbd9 | tar -x -C /tmp/ivv52r2-c1 && ln -sfn /home/claude/wt/FLOW/node_modules /tmp/ivv52r2-c1/node_modules
cd /tmp/ivv52r2-c1
echo "# 5cecbd9 build start $(date -u +%T) load $(cut -d' ' -f1-3 /proc/loadavg)"
timeout 560 npm run build > /tmp/ivv52r2-tools/build-c1.log 2>&1; echo "exit $?"
echo "5cecbd9 fresh build: $(sha256sum dist/index.html | cut -c1-64)"
echo "src diff 802cb2d vs 5cecbd9: $(git -C /home/claude/wt/TO-52 diff --stat 5cecbd9 802cb2d -- src dist | tail -1)"
echo "DONE $(date -u +%T)"
} > $OUT.tmp 2>&1; mv $OUT.tmp $OUT
