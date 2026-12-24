#!/bin/bash
# F-1 named words with round 1's seeds and width (1.3), written on (chain) and left to rest (restchain), both sizes,
# on head (0d4c532), base (580cb56) and old (87c496b). One probe at a time.
cd /home/claude/ivv54r2tools
O=/home/claude/qalam/program-file/verification/TO-54-r2-ivv/F1; mkdir -p $O
run() { local f=$1; shift; grep -q '"kind":"end"' $O/$f 2>/dev/null && return; env "$@" LIMIT_MIN=6 node probe2.mjs $B $S $PL Normal 0 F1/$f $R; }
for S in 1368x912 390x844; do for B in head base old; do for PL in chain restchain; do
  t=${S%%x*}
  R='#/course/ak1-c12/written'; run F1-$B-$t-$PL-sanati.jsonl ONLY='^السنة القادمة سأسافر' FORCE_N=21 FORCE_K=1.3
  R='#/course/ak1-c12/written'; run F1-$B-$t-$PL-sasafir.jsonl ONLY='^سأسافر إلى مصر$' FORCE_N=22 FORCE_K=1.3
  R='#/course/ak1-c13/written'; run F1-$B-$t-$PL-lam.jsonl ONLY='^لم أسافر إلى مصر' FORCE_N=24 FORCE_K=1.3
  R='#/course/ak1-c13/written'; run F1-$B-$t-$PL-ashtaq.jsonl ONLY='^أشتاق إلى بلدي' FORCE_N=66 FORCE_K=1.3
done; done; done
echo qF1-done
