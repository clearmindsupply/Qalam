#!/bin/bash
# Copy the tools to the run folder, which resolves the worktree's node_modules (playwright-core).
mkdir -p /tmp/to56/run /home/claude/to56-scratch
ln -sfn /home/claude/wt/TO-56/node_modules /tmp/to56/run/node_modules
cp /home/claude/qalam/program-file/reports/TO-56-data/tools/*.mjs /home/claude/qalam/program-file/reports/TO-56-data/tools/*.json /tmp/to56/run/
