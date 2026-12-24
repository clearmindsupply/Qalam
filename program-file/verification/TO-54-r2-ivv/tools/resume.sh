#!/bin/bash
# after the host restart: finish item G at 390 (run b), the last ALT item, flow slices 15 to 20, then base pins; one at a time
D=/home/claude/qalam/program-file/verification/TO-54-r2-ivv/tools
cd /home/claude/ivv54r2tools
./qG.sh; ./qALT.sh
$D/specs.sh
$D/pins.sh /tmp/ivv54r2-base base
echo resume-done
