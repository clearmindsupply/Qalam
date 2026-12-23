// Dump every course part's items with their review keys, for one tree given as ROOT.
import { writeFileSync } from 'node:fs';
const root = process.env.ROOT!;
const out = process.env.OUT!;
const { ALL_LESSONS, partsOf } = await import(`${root}/src/course/index.ts`);
const { itemKey } = await import(`${root}/src/course/review.ts`);
const res: Record<string, unknown> = {};
for (const l of ALL_LESSONS) {
  for (const p of partsOf(l)) {
    const items = (l.parts[p.id] ?? []) as any[];
    res[`${l.id}|${p.id}`] = items.map((e, i) => ({ i, kind: e.kind, mode: e.mode, title: e.title, text: e.text, key: itemKey(e) }));
  }
}
writeFileSync(out, JSON.stringify(res));
console.log(root, Object.keys(res).length, 'parts');
