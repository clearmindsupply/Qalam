#!/usr/bin/env bash
cd /tmp/ivva/scripts
n=10
run() { n=$((n+1)); echo; echo "## disk.cjs $1 $2 $3 $4 (profile /tmp/ivva/prof/d$n)"; timeout 600 node disk.cjs /tmp/ivva/$1 $2 $3 /tmp/ivva/prof/d$n $5 $4 2>&1 | grep -v -i 'experimentalwarning\|trace-warnings'; echo "exit ${PIPESTATUS[0]}"; }
run app-new quit restore tab IVVATABQUITRESTORE
run app-new quit default tab IVVATABQUITDEFAULT
run app-new quit restore app IVVAAPPQUITRESTORE
