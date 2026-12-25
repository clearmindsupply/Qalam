#!/bin/bash
# TO-57: the order's spec slices on the final head tree, once the measurement lanes are done (load lower). Slices
# finished earlier on the 57d58a4 tree (scorer, lastletter, writing, retry, answers, course) run again on the final
# tree under new labels; recognize runs again whole.
T=/home/claude/qalam/program-file/reports/TO-57-data; H=/tmp/to57final
while pgrep -f "tools/lane2.sh" > /dev/null || pgrep -f "tools/bchain3.sh" > /dev/null || pgrep -f "tools/sweeps.sh" > /dev/null; do sleep 30; done
for s in scorer lastletter writing retry recognize padgate course answers; do $T/tools/specs.sh $H final-$s tests/e2e/$s.spec.ts; done
for i in 1 2 3 4; do $T/tools/specs.sh $H final-course-writing-$i-of-4 tests/e2e/course-writing.spec.ts $i/4; done
for i in 1 2 3 4 5 6 7 8; do $T/tools/specs.sh $H final-flow-$i-of-8 tests/e2e/flow.spec.ts $i/8; done
echo specq2-done > $T/specs/specq2.done
