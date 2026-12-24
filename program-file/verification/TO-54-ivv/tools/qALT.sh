#!/bin/bash
cd /home/claude/ivv54tools
export ALT='{"عملت في بنك":"أنا عملت في بنك","أعود إلى البيت الساعة السابعة":"أنا أعود إلى البيت الساعة السابعة","أفضل أن أسكن في بيت":"أنا أفضل أن أسكن في بيت","سأسافر إلى مصر":"أنا سوف أسافر إلى مصر"}'
R="#/course/ak1-c8/written #/course/ak1-c9/written #/course/ak1-c10/written #/course/ak1-c12/written"
for S in $*; do for B in head base; do for ko in 0 1 2; do
  f=ALT-$B-${S%%x*}-k$ko.jsonl
  grep -q '"kind":"end"' /home/claude/qalam/program-file/verification/TO-54-ivv/$f 2>/dev/null || LIMIT_MIN=20 node probe.mjs $B $S chain Normal $ko $f $R
done; done; done
