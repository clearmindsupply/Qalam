#!/bin/bash
# Disk runs: head build in app and tab mode for each end, then the ef6729a control.
cd /tmp/ivvb24/scripts
export IVVB_DISPLAY=:143
run() { # label dist end mode restore
  rm -rf /tmp/ivvb24/prof/$1
  if [ "$4" = tab ]; then T=1; else T=; fi
  IVVB_TAB=$T timeout 600 node disk.cjs $2 $3 /tmp/ivvb24/prof/$1 $1 $5 > /tmp/ivvb24/disk-$1.log 2>&1
  echo "$1 exit $?" >> /tmp/ivvb24/disk-runs.txt
}
H=/tmp/ivvb24/install/Qalam.html
C=/tmp/ivvb24/ctl/index.html
run HEAD-tab-term $H term tab 1
run HEAD-tab-kill $H kill tab 1
run HEAD-tab-close $H close tab 1
run HEAD-app-close $H close app 1
run HEAD-app-kill $H kill app 1
run HEAD-tab-term-default $H term tab 0
run CTL-tab-term $C term tab 1
run CTL-tab-kill $C kill tab 1
echo done >> /tmp/ivvb24/disk-runs.txt
