#!/bin/bash
# runp.sh <build> <WxH> <plan> <koff> <out> <routes...>: runs probe.mjs in slices of at most 8 min (each under 10 min
# with its last item) until its run ends complete; env (ONLY, FORCE_K, ...) passes through. Max 12 slices.
cd /tmp/to54/ivv
B=$1; S=$2; P=$3; K=$4; O=$5; shift 5
F=${OUTDIR:-/home/claude/qalam/program-file/reports/TO-54-data/fr1}/$O
for i in $(seq 1 12); do
  tail -1 "$F" 2>/dev/null | grep -q '"complete":true' && break
  LIMIT_MIN=8 timeout 590 node probe.mjs $B $S $P Normal $K $O "$@" > /dev/null 2>&1
  echo "$(date -u +%H:%M:%S) $O slice $i: $(grep -c '"kind":"item"' $F) items, load $(cut -d' ' -f1 /proc/loadavg)"
done
