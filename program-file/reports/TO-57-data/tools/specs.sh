#!/bin/bash
# TO-57 spec slices at --workers=1 with the system Chrome (copied from TO-56 IV&V's specs.sh; paths changed, timeout
# 3000 s a slice). Args: <tree> <label> <spec> [shard i/n] [grep] [repeat]. Writes specs/<label>.txt with the tree, dist
# hash, loads and the list output; skips a slice already finished.
S=/home/claude/qalam/program-file/reports/TO-57-data/specs
tree=$1; label=$2; spec=$3; shard=$4; grep=$5; rep=$6
f=$S/$label.txt
[ -f $f ] && grep -q '^EXIT' $f && exit 0
cd $tree
args=(test $spec --workers=1 --output=/tmp/to57-out-$label)
[ -n "$shard" ] && args+=(--shard=$shard)
[ -n "$grep" ] && args+=(-g "$grep")
[ -n "$rep" ] && args+=(--repeat-each=$rep)
{ echo "# $(date -u +%FT%TZ) tree $tree ($(cat .extracted 2>/dev/null)) dist $(sha256sum dist/index.html | cut -c1-16) load $(cut -d' ' -f1-3 /proc/loadavg)"
  echo "# npx playwright ${args[*]}"
  CHROME_PATH=/usr/bin/google-chrome timeout 3000 npx playwright "${args[@]}" 2>&1 | grep -v '^\s*$' | tail -400
  echo "EXIT ${PIPESTATUS[0]} at $(date -u +%FT%TZ) load $(cut -d' ' -f1-3 /proc/loadavg)"; } > $f.tmp
mv $f.tmp $f
