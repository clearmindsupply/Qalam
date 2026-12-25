#!/bin/bash
# TO-57, after the host restart: the spec slices on the final tree (755c68f), one lane.
T=/home/claude/qalam/program-file/reports/TO-57-data; H=/tmp/to57final
for s in scorer lastletter writing recognize padgate; do $T/tools/specs.sh $H final-$s tests/e2e/$s.spec.ts; done
for i in 1 2 3 4 5 6 7 8; do $T/tools/specs.sh $H final-flow-$i-of-8 tests/e2e/flow.spec.ts $i/8; done
for i in 1 2 3 4; do $T/tools/specs.sh $H final-course-writing-$i-of-4 tests/e2e/course-writing.spec.ts $i/4; done
for s in retry course answers; do $T/tools/specs.sh $H final-$s tests/e2e/$s.spec.ts; done
echo laneS-done > $T/specs/laneS.done
