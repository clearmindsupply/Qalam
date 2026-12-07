#!/usr/bin/env bash
# TO-24 measurements. Usage: run.sh <worktree> <new commit> <old commit> <log file>
# Lays out /tmp/to24m (app-new and app-old from each commit's dist/index.html, the two pages, these
# scripts with node_modules linked from the worktree), then runs every measurement. Fake keys only;
# the API is mocked. Needs /usr/bin/google-chrome and Node 22.15 or later (zstd, node:sqlite).
set -euo pipefail
WT=$1; NEW=$2; OLD=$3; LOG=$4; HERE=$(cd "$(dirname "$0")" && pwd)
M=/tmp/to24m
mkdir -p $M/app-new $M/app-old $M/pages/Downloads $M/scripts
git -C "$WT" show "$NEW:dist/index.html" > $M/app-new/index.html
git -C "$WT" show "$OLD:dist/index.html" > $M/app-old/index.html
cp "$HERE"/probe.html "$HERE"/hostile.html $M/pages/Downloads/
cp "$HERE"/*.cjs $M/scripts/
ln -sfn "$WT/node_modules" $M/scripts/node_modules
cd $M/scripts
{
  echo "# TO-24 measurements, $(date -u +%FT%TZ), $(/usr/bin/google-chrome --version), node $(node --version)"
  sha256sum $M/app-new/index.html $M/app-old/index.html
  for m in normal term kill; do echo; echo "## disk.cjs new $m"; node disk.cjs new $m $M/prof-new-$m 2>&1 | grep -v -i 'experimentalwarning\|trace-warnings'; done
  echo; echo "## disk.cjs old term (positive control: test build 3 candidate)"; node disk.cjs old term $M/prof-old-term 2>&1 | grep -v -i 'experimentalwarning\|trace-warnings'
  for m in normal term; do echo; echo "## migrate.cjs $m"; node migrate.cjs $m $M/prof-mig-$m 2>&1; done
  echo; echo "## attack.cjs new"; node attack.cjs new 2>&1
  echo; echo "## attack.cjs old (control)"; node attack.cjs old 2>&1
  echo; echo "## pm.cjs"; node pm.cjs $M/prof-pm 2>&1
} > "$LOG"
