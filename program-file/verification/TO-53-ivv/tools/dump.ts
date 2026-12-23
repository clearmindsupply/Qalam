// IV&V TO-53: dump the assembled course of a tree (ROOT env) to JSON (OUT env)
import { writeFileSync } from 'node:fs';
const ROOT = process.env.ROOT!;
const OUT = process.env.OUT!;
const idx = await import(`${ROOT}/src/course/index.ts`);
const rev = await import(`${ROOT}/src/course/review.ts`);
const out: any[] = [];
for (const m of idx.MODULES) {
  for (const l of m.lessons) {
    for (const p of idx.partsOf(l)) {
      const exs = l.parts[p.id] ?? [];
      out.push({ module: m.id, lesson: l.id, part: p.id, label: p.label, items: exs.map((ex: any) => ({ key: rev.itemKey(ex), ex })) });
    }
  }
}
// also the AS_WRITTEN form (before the pool)
const asw: any[] = [];
for (const m of idx.AS_WRITTEN) for (const l of m.lessons) for (const p of idx.partsOf(l)) asw.push({ lesson: l.id, part: p.id, items: (l.parts[p.id] ?? []).map((ex: any) => ex) });
writeFileSync(OUT, JSON.stringify({ parts: out, asWritten: asw }, null, 1));
console.log('parts', out.length, 'items', out.reduce((a, p) => a + p.items.length, 0));
