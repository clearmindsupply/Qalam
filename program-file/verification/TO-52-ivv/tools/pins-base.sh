#!/bin/bash
cd /tmp/ivv52p
O=/home/claude/qalam/program-file/verification/TO-52-ivv
run() { # name spec grep
  f=$O/pins-e2e-on-df97194-$1.txt
  [ -s $f ] && grep -q "passed\|failed" $f && return
  { echo "load: $(cat /proc/loadavg)"; CHROME_PATH=/usr/bin/google-chrome timeout 580 npx playwright test tests/e2e/$2 --workers=1 --reporter=line --grep "$3" 2>&1; echo "exit $?"; } > $f
}
run gamify-letters gamify.spec.ts "skipping every item of Write earns no letters badge"
run gamify-keep gamify.spec.ts "Keep writing runs past 20 items"
run gamify-pill gamify.spec.ts "daily goal pill shows its number"
run celebrate-E celebrate.spec.ts "an item that opens under a level page"
run xp-B xp.spec.ts "a part with every item skipped"
run today-C today.spec.ts "new words never come from a finished New words part"
run today-D today.spec.ts "after Today is done the card says so"
run storage-F storage.spec.ts "a second window does not turn"
run storage-G15 storage.spec.ts "a key Claude refuses"
run speech-G16 speech.spec.ts "Match cards that say a sound"
echo DONE > $O/pins-e2e-on-df97194-DONE.txt
