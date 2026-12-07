#!/usr/bin/env bash
# IV&V A: disk matrix. Each run: own profile (path free of the tag), own tag.
cd /tmp/ivva/scripts
n=0
run() { # app close startup mode tag
  n=$((n+1)); echo; echo "## disk.cjs $1 $2 $3 $4 (profile /tmp/ivva/prof/d$n)"
  timeout 600 node disk.cjs /tmp/ivva/$1 $2 $3 /tmp/ivva/prof/d$n $5 $4 2>&1 | grep -v -i 'experimentalwarning\|trace-warnings'
  echo "exit ${PIPESTATUS[0]}"
}
run app-old term restore tab IVVAOLDTERMR
for c in normal term kill; do for s in restore default; do run app-new $c $s tab IVVATAB${c^^}${s^^}; done; done
for c in normal term kill; do run app-new $c restore app IVVAAPP${c^^}RESTORE; done
