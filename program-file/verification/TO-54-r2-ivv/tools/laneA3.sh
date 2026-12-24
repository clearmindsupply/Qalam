#!/bin/bash
# third probe lane after the alone window: the bar at 390
while [ -e /tmp/ivv54r2.pause ] || pgrep -f "qC2|qF5" >/dev/null; do sleep 10; done
sleep 45
cd /home/claude/ivv54r2tools; SIZES=390x844 ./qBar.sh
echo laneA3-done
