import { writeFileSync } from 'node:fs';
import { ALL_LESSONS, partsOf } from '/tmp/ivv52/src/course/index.ts';
const out: Record<string, unknown> = {};
for (const l of ALL_LESSONS) {
  const parts: Record<string, unknown> = {};
  for (const p of partsOf(l)) {
    parts[p.id] = (l.parts[p.id as 'written'] ?? []).map((e: any, i: number) => ({ i, kind: e.kind, mode: e.mode, prompt: e.prompt, text: e.text, word: e.word, key: e.key, accept: e.accept }));
  }
  out[l.id] = { title: l.title, number: l.number, parts, letters: l.letters };
}
writeFileSync('/tmp/ivv52-tools/course.json', JSON.stringify(out));
console.log(Object.keys(out).length, Object.keys(out).slice(0, 12).join(' '));
