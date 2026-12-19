#!/usr/bin/env bash
# IV&V r3: disk scans on 083ce0e with the N-1 paste shapes. Each run: own profile (path free of the tag), own tag.
cd /tmp/ivvr3/scripts
export IVV_DISPLAY=:173
n=0
run() { # close startup mode tag
  n=$((n+1))
  echo; echo "## disk-r3.cjs $1 $2 $3 (profile /tmp/ivvr3/prof/d$n)"
  timeout 800 node disk-r3.cjs /tmp/ivvr3/app $1 $2 /tmp/ivvr3/prof/d$n $4 $3 2>&1 | grep -v -i 'experimentalwarning\|trace-warnings'
  echo "exit ${PIPESTATUS[0]}"
}
run kill restore tab IVVRTHREEKILLTAB
run normal default app IVVRTHREENORMALAPP
echo done
