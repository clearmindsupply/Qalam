#!/bin/bash
# onbase.sh <playwright args...>: run specs against 580cb56's dist (src tests at head), then put head's build back
cd /home/claude/wt/TO-54
cp dist/index.html /tmp/to54/head/index.html
cp /tmp/to54/base/index.html dist/index.html
CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test "$@" --workers=1 --output=/tmp/to54/pw-adhoc --reporter=line 2>&1 | tail -25
cp /tmp/to54/head/index.html dist/index.html
