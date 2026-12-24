#!/bin/bash
# second probe lane after the alone window: measure 1 recount, then concern 1
while [ -e /tmp/ivv54r2.pause ] || pgrep -f "qC2|qF5" >/dev/null; do sleep 10; done
sleep 30
cd /home/claude/ivv54r2tools; ./qM1.sh; ./qC1.sh
echo laneA2-done
