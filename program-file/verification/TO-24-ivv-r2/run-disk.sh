#!/usr/bin/env bash
# IV&V r2: disk scans on 9ba334a (and one ef6729a positive control). Each run: own profile (path free of the tag), own tag.
cd /tmp/ivvr2/scripts
export IVV_DISPLAY=:171
n=0
run() { # app close startup mode tag
  n=$((n+1))
  echo; echo "## disk.cjs $1 $2 $3 $4 (profile /tmp/ivvr2/prof/d$n)"
  timeout 700 node disk.cjs /tmp/ivvr2/$1 $2 $3 /tmp/ivvr2/prof/d$n $5 $4 2>&1 | grep -v -i 'experimentalwarning\|trace-warnings'
  echo "exit ${PIPESTATUS[0]}"
}
run app normal restore tab IVVRTWONORMALTAB
run app kill restore tab IVVRTWOKILLTAB
run app normal default app IVVRTWONORMALAPP
run app kill restore app IVVRTWOKILLAPP
export IVV_NO_WS=1; run app-old kill restore tab IVVRTWOCTLKILL
echo done
