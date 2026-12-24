#!/bin/bash
D=/home/claude/qalam/program-file/verification/TO-54-r2-ivv/tools
$D/setup.sh >/dev/null; cd /home/claude/ivv54r2tools
./qF1.sh; ./qF2.sh
./alone.sh bash -c './qC2.sh; ./qF5.sh quiet 10'
./qBar.sh; ./qM1.sh; ./qC1.sh; ./qG.sh
echo laneA-done
