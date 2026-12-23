#!/bin/bash
# IV&V TO-55 M4: App maps the Runner's places to the wrong items' keys (a permutation). Which pin sees it?
OUT=/home/claude/qalam/program-file/verification/TO-55-ivv/mutations
[ -s "$OUT/M4-place-to-key-permuted.txt" ] && exit 0
S=/tmp/ivv55-mut; cd $S || exit 1
{
echo "# M4: src/App.tsx ($(date -u +%FT%TZ), load $(cut -d' ' -f1-3 /proc/loadavg))"
python3 -c "
p='src/App.tsx'; s=open(p).read(); o='run.wrote.map((i) => itemKey(exercises[i])),'; n='run.wrote.map((i) => itemKey(exercises[exercises.length - 1 - i])),'
assert s.count(o)==1; open(p,'w').write(s.replace(o,n)); print('mutated: -', o); print('         +', n)"
npx vite build > /dev/null 2>&1 && echo "built mutated dist: $(sha256sum dist/index.html | cut -c1-16)"
echo "== vitest (badges, stored, backup, progress)"; timeout 300 npx vitest run src/course/badges.test.ts src/core/stored.test.ts src/core/backup.test.ts 2>&1 | grep -E "Test Files|Tests " 
echo "== gamify spec"; CHROME_PATH=/usr/bin/google-chrome timeout 590 npx playwright test tests/e2e/gamify.spec.ts --workers=1 2>&1 | grep -E "✓|✘|passed|failed"
echo "== IV&V probe penSentenceWrite on the mutated build (1368)"
(cd /home/claude/ivv55-scripts && APP=file:///tmp/ivv55-mut/dist/index.html TAG=-M4 timeout 300 node probe55.mjs 1368 912 penSentenceWrite 2>&1 | cut -c1-200)
python3 -c "
import json
for l in open('/home/claude/qalam/program-file/verification/TO-55-ivv/probe-1368-M4.jsonl'):
    r=json.loads(l); print('record wrote:', json.dumps(r.get('record',{}).get('wrote'), ensure_ascii=False), '| badge:', r.get('sentencesBadge',{}).get('name'))"
git -C /home/claude/wt/TO-55 show f938324:src/App.tsx > src/App.tsx
npx vite build > /dev/null 2>&1
echo "reverted: dist $(sha256sum dist/index.html | cut -c1-64)"
diff -r src /tmp/ivv55/src > /dev/null && echo "reverted: src identical to the f938324 archive" || echo "REVERT FAILED"
echo "end $(date -u +%FT%TZ), load $(cut -d' ' -f1-3 /proc/loadavg)"
} > "$OUT/.M4.part" 2>&1
mv "$OUT/.M4.part" "$OUT/M4-place-to-key-permuted.txt"
