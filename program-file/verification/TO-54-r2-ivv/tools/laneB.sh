#!/bin/bash
# lane B: static, dist check, scratch trees, pins on head/old/base, mutant B, then the spec slices
D=/home/claude/qalam/program-file/verification/TO-54-r2-ivv/tools
$D/static.sh; $D/distcheck.sh; $D/mktrees.sh
$D/pins.sh /tmp/ivv54r2 head; $D/pins.sh /tmp/ivv54r2-old old; $D/pins.sh /tmp/ivv54r2m-B mutB
$D/specs.sh
$D/pins.sh /tmp/ivv54r2-base base
echo laneB-done
