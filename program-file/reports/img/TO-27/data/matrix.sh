#!/bin/sh
# matrix.sh <copy dir> <out dir> [chrome path]
CP=${3:-/usr/bin/google-chrome}
cd $1
for f in inter ci liberation freesans fira carlito mono; do
  case $f in inter) FC=/etc/fonts/fonts.conf;; ci) FC=/tmp/to27-fc/fonts.conf;; *) FC=/tmp/to27-fc-$f/fonts.conf;; esac
  OUT=$2 TAG=$f FONTCONFIG_FILE=$FC CHROME_PATH=$CP npx playwright test -c /tmp/to27-diag/pw.config.ts --workers=1 2>&1 | grep -E "passed|failed" | tr '\n' ' '; echo $f
done
