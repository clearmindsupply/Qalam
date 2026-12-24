#!/bin/bash
# the cold run's 4 أنا pairs, written as the other accepted answer (round 1's ALT map), head, both sizes, three widths
exec 9>/tmp/ivv54r2-qALT.lock; flock 9
cd /home/claude/ivv54r2tools
export ALT='{"عملت في بنك":"أنا عملت في بنك","أعود إلى البيت الساعة السابعة":"أنا أعود إلى البيت الساعة السابعة","أفضل أن أسكن في بيت":"أنا أفضل أن أسكن في بيت","سأسافر إلى مصر":"أنا سوف أسافر إلى مصر"}'
R="#/course/ak1-c8/written #/course/ak1-c9/written #/course/ak1-c10/written #/course/ak1-c12/written"
for S in 390x844 1368x912; do for ko in 0 1 2; do
  f=bar/ALT-head-${S%%x*}-k$ko.jsonl
  grep -q '"kind":"end"' /home/claude/qalam/program-file/verification/TO-54-r2-ivv/$f 2>/dev/null || LIMIT_MIN=20 node probe2.mjs head $S chain Normal $ko $f $R
done; done
echo qALT-done
