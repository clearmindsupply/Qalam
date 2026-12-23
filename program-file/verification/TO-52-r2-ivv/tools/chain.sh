#!/bin/bash
T=/tmp/ivv52r2-tools
$T/specs.sh replay
$T/m6.sh
$T/m7.sh
$T/m8.sh
$T/specs.sh official
echo "CHAIN DONE $(date -u +%T)"
