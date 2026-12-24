#!/bin/bash
cd /home/claude/ivv54tools
for S in 1368x912 390x844; do for B in head base; do for PL in chain restchain; do
  f=diag-$PL-$B-${S%%x*}-sasafir.jsonl
  grep -q '"kind":"end"' /home/claude/qalam/program-file/verification/TO-54-ivv/$f 2>/dev/null && continue
  ONLY='السنة القادمة سأسافر' FORCE_N=21 FORCE_K=1.3 LIMIT_MIN=4 node probe.mjs $B $S $PL Normal 0 $f '#/course/ak1-c12/written'
done; done; done
