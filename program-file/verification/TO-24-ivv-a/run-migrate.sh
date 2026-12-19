#!/usr/bin/env bash
# IV&V A: real earlier builds store a key; this version replaces the file and loads in that tab.
cd /tmp/ivva/scripts
n=0
run() { # old remember close startup tag
  n=$((n+1)); echo; echo "## migrate.cjs $1 remember=$2 close=$3 startup=$4 (profile /tmp/ivva/prof/m$n)"
  timeout 600 node migrate.cjs /tmp/ivva/$1 $2 $3 $4 /tmp/ivva/prof/m$n $5 2>&1 | grep -v -i 'experimentalwarning\|trace-warnings'
  echo "exit ${PIPESTATUS[0]}"
}
run app-010 on normal default IVVAMIGA
run app-b1 off normal default IVVAMIGB
run app-b2 on kill default IVVAMIGC
run app-b2 off kill default IVVAMIGD
run app-old na kill default IVVAMIGE
run app-old na normal restore IVVAMIGF
export FLOW=restore-update; run app-b2 off term restore IVVAMIGG
