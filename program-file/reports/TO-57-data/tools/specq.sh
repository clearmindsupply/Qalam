#!/bin/bash
# TO-57: the order's spec slices on head (57d58a4 tree), one after another.
T=/home/claude/qalam/program-file/reports/TO-57-data; H=/tmp/to57head
for s in scorer lastletter writing retry answers recognize course padgate; do $T/tools/specs.sh $H head-$s tests/e2e/$s.spec.ts; done
for i in 1 2 3 4; do $T/tools/specs.sh $H head-course-writing-$i-of-4 tests/e2e/course-writing.spec.ts $i/4; done
for i in 1 2 3 4 5 6 7 8; do $T/tools/specs.sh $H head-flow-$i-of-8 tests/e2e/flow.spec.ts $i/8; done
echo specq-done > $T/specs/specq.done
