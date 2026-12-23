#!/bin/bash
# IV&V TO-55: recognize.spec:490 (R-134) alone on f938324 and both parents, interleaved, at the load as it occurs.
D=/home/claude/qalam/program-file/verification/TO-55-ivv/timing
mkdir -p $D
export CHROME_PATH=/usr/bin/google-chrome
for round in 1 2 3; do
  for t in ivv55:f938324 ivv55-8cc5dd4:8cc5dd4 ivv55-26a42a0:26a42a0; do
    dir=/tmp/${t%%:*}; c=${t#*:}; f=$D/r490-$c-$round.txt
    [ -s $f ] && continue
    cd $dir || continue
    l0=$(cut -d' ' -f1-3 /proc/loadavg)
    out=$(timeout 300 npx playwright test tests/e2e/recognize.spec.ts:490 --workers=1 2>&1); rc=$?
    { echo "recognize.spec:490 alone on $c round $round: start load $l0, end load $(cut -d' ' -f1-3 /proc/loadavg), exit $rc"; echo "$out" | grep -E "CPU:|✓|✘|Received|passed|failed"; } > $f
    echo "$c r$round exit $rc $(echo "$out" | grep -o 'CPU: median [0-9]*, p90 [0-9]*, max [0-9]* ms') load $l0" >> $D/summary.txt
  done
done
