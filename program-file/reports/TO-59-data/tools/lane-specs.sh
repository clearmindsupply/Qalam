#!/bin/bash
# The order's spec list after the answers replay: the TO-59 pen pin, course, today, xp, gamify, then course-writing in
# eight shards. Each slice at --workers=1, resumable (run.sh skips finished slices).
T=/home/claude/qalam/program-file/reports/TO-59-data/tools/run.sh
$T answers-pin answers "TO-59:" 900
$T course course "" 2400
$T today today "" 2400
$T xp xp "" 2400
$T gamify gamify "" 2400
for i in 1 2 3 4 5 6 7 8; do $T course-writing-${i}of8 course-writing "" 2400 $i/8; done
echo LANE-SPECS-DONE
