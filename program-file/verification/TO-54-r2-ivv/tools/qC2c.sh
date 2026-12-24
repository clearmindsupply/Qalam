#!/bin/bash
# concern 2 with the seat's own pin ink (bodyFirstInk), a scratch copy of flow.spec with the block above; head and base
# trees in turn at each size. Scratch only: /tmp/ivv54r2-headx is a copy of the clean tree.
O=/home/claude/qalam/program-file/verification/TO-54-r2-ivv/C2
B=/home/claude/qalam/program-file/verification/TO-54-r2-ivv/tools/ivvc2-block.ts.txt
[ -d /tmp/ivv54r2-headx/tests ] || { cp -a /tmp/ivv54r2 /tmp/ivv54r2-headx; rm -rf /tmp/ivv54r2-headx/distb*; }
[ -d /tmp/ivv54r2-base/tests ] || /home/claude/qalam/program-file/verification/TO-54-r2-ivv/tools/mktrees.sh >/dev/null
for T in /tmp/ivv54r2-headx /tmp/ivv54r2-base; do
  f=$T/tests/e2e/ivvc2.spec.ts
  [ -s $f ] || { cat $T/tests/e2e/flow.spec.ts > $f; sed -i "s#^import { readFileSync } from 'node:fs';#import { appendFileSync, readFileSync } from 'node:fs';#" $f; cat $B >> $f; }
done
for S in 1368 390; do for b in head base; do
  out=$O/pin-$b-$S-p${PASS:-1}.jsonl; [ -s $out.done ] && continue; rm -f $out
  T=/tmp/ivv54r2-headx; [ $b = base ] && T=/tmp/ivv54r2-base
  (cd $T && IVV_OUT=$out CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test --workers=1 --reporter=line --output=/tmp/ivv54r2-out/c2c-$b-$S tests/e2e/ivvc2.spec.ts -g "IVVC2 at $S" 2>&1 | tail -5) > $out.log
  echo ok > $out.done
done; done
echo qC2c-done
