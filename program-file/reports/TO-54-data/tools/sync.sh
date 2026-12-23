#!/bin/sh
# copy the canonical tools (program-file/reports/TO-54-data/tools) to the run folder, where node_modules resolves
mkdir -p /tmp/to54/run && cp /home/claude/qalam/program-file/reports/TO-54-data/tools/*.mjs /home/claude/qalam/program-file/reports/TO-54-data/tools/*.py /home/claude/qalam/program-file/reports/TO-54-data/tools/*.json /tmp/to54/run/ 2>/dev/null; true
