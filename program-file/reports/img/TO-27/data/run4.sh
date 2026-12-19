#!/bin/sh
# Usage: run4.sh <outdir> ; runs the diag in 4 configs from the worktree
cd /home/claude/wt/TO-27
HS=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=$1
OUT=$OUT TAG=chrome-host CHROME_PATH=/usr/bin/google-chrome npx playwright test -c /tmp/to27-diag/pw.config.ts --workers=1 2>&1 | tail -2
OUT=$OUT TAG=chrome-ci FONTCONFIG_FILE=/tmp/to27-fc/fonts.conf CHROME_PATH=/usr/bin/google-chrome npx playwright test -c /tmp/to27-diag/pw.config.ts --workers=1 2>&1 | tail -2
OUT=$OUT TAG=hs-host CHROME_PATH=$HS npx playwright test -c /tmp/to27-diag/pw.config.ts --workers=1 2>&1 | tail -2
OUT=$OUT TAG=hs-ci FONTCONFIG_FILE=/tmp/to27-fc/fonts.conf CHROME_PATH=$HS npx playwright test -c /tmp/to27-diag/pw.config.ts --workers=1 2>&1 | tail -2
