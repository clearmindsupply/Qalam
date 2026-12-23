#!/bin/bash
# every spec slice on the final dist (8cfe365), after the F probe's replay ends
while pgrep -f 'gate-run.sh|queue-F2.sh' >/dev/null; do sleep 20; done
/tmp/to54/specs.sh h3 flow:20 answers:5 padgate:3 writing:1 retry:2 recognize:2 course-writing:6 today:1 gamify:2
