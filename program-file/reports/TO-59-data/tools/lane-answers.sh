#!/bin/bash
# The answers.spec replay, one module at a time (each test is one module).
T=/home/claude/qalam/program-file/reports/TO-59-data/tools/run.sh
for m in ab m1 ak1 ak2 ak3; do $T answers-$m answers "TO-42A J: in $m," 2600; done
echo LANE-ANSWERS-DONE
