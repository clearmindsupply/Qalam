#!/bin/bash
# distcheck.sh <sha>...: for each commit, export its tree (git archive), link node_modules, run vite build into a scratch
# folder and compare the fresh dist/index.html with the one committed at that commit. Output to TO-60-data/distcheck.txt.
OUT=/home/claude/qalam/program-file/reports/TO-60-data/distcheck.txt
cd /home/claude/wt/TO-60
for c in "$@"; do
  d=/tmp/to60-dc/$c; rm -rf $d; mkdir -p $d
  git archive $c | tar -x -C $d && ln -s /home/claude/wt/TO-60/node_modules $d/node_modules
  committed=$(git show $c:dist/index.html | sha256sum | cut -c1-64)
  (cd $d && rm -rf dist && npx vite build --logLevel error >/dev/null 2>&1)
  fresh=$(sha256sum $d/dist/index.html 2>/dev/null | cut -c1-64)
  touches=$(git diff --name-only $c~1 $c -- src package.json | wc -l)
  echo "$(git log -1 --format='%h %s' $c | cut -c1-70) | src/package.json files changed: $touches | committed $committed | fresh $fresh | $([ "$committed" = "$fresh" ] && echo EQUAL || echo DIFFER) | load $(cut -d' ' -f1 /proc/loadavg)" | tee -a $OUT
  rm -rf $d
done
