// TO-36 evidence script (not part of the app). Copy to src/zz-fingerprint.test.ts and run
//   FP_OUT=/tmp/out.json npx vitest run src/zz-fingerprint.test.ts
// It writes the assembled course (every module, lesson and exercise, undefined values marked),
// every item key by lesson and part, and every drill pool's item keys, then prints their SHA-256.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { MODULES } from './course';
import { DRILLS, drillPool } from './course/drills';
import { itemKey } from './course/review';

it('course fingerprint', () => {
  const mark = (_k: string, v: unknown) => (v === undefined ? '__undefined__' : v);
  const modules = JSON.stringify(MODULES, mark);
  const keys: string[] = [];
  for (const m of MODULES)
    for (const l of m.lessons) for (const [part, exs] of Object.entries(l.parts)) for (const ex of exs) keys.push(`${m.id}|${l.id}|${part}|${itemKey(ex)}`);
  const drills = DRILLS.map((d) => ({ id: d.id, keys: drillPool(d.id, 'all').map(itemKey) }));
  const sha = (s: string) => createHash('sha256').update(s).digest('hex');
  const out = { modules: sha(modules), itemKeys: sha(JSON.stringify(keys)), drills: sha(JSON.stringify(drills)), counts: { modules: MODULES.length, items: keys.length, drillKeys: drills.reduce((n, d) => n + d.keys.length, 0) } };
  writeFileSync(process.env.FP_OUT ?? '/tmp/fingerprint.json', JSON.stringify({ ...out, modulesJson: modules, keys, drills }));
  console.log(JSON.stringify(out));
});
