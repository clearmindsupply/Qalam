#!/bin/bash
cd /tmp/ivvb24/scripts
export IVVB_DISPLAY=:143
run() { rm -rf /tmp/ivvb24/prof/$1; if [ "$4" = tab ]; then T=1; else T=; fi
  IVVB_TAB=$T timeout 600 node disk.cjs $2 $3 /tmp/ivvb24/prof/$1 $1 $5 > /tmp/ivvb24/disk-$1.log 2>&1
  echo "$1 exit $?" >> /tmp/ivvb24/disk-runs2.txt; }
run HEAD-tab-term2 /tmp/ivvb24/install/Qalam.html term tab 1
run CTL-tab-term2 /tmp/ivvb24/ctl/index.html term tab 1
run CTL-tab-kill2 /tmp/ivvb24/ctl/index.html kill tab 1
run HEAD-app-term /tmp/ivvb24/install/Qalam.html term app 1
echo done >> /tmp/ivvb24/disk-runs2.txt
