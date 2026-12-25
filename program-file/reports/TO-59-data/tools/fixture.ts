// Builds src/course/natural-TO59.json for the TO-59 unit tests.
// BASE tree (d6b97e6) gives each Listen and answer item's accepted answers before TO-59 and the dictation digest;
// the worktree gives the forms added, in each item and in other lesson items (through the answer pool).
import { writeFileSync } from 'node:fs';
const BASE = process.env.BASE ?? '/tmp/to59/base';
const HEAD = process.env.HEAD_TREE ?? '/home/claude/wt/TO-59';
type Row = { lesson: string; part: string; at: number; title: string; prompt: string; accepted: string[] };
async function rows(tree: string) {
  const { MODULES } = await import(`${tree}/src/course/index`);
  const { asMode, writablesOf } = await import(`${tree}/src/course/drills`);
  const out: Row[] = [];
  const dict: string[] = [];
  for (const m of MODULES)
    for (const l of m.lessons) {
      for (const [part, exs] of Object.entries(l.parts) as [string, any[]][])
        (exs ?? []).forEach((ex: any, at: number) => {
          if (ex.kind !== 'write') return;
          out.push({ lesson: l.id, part, at, title: ex.title ?? ex.mode, prompt: ex.prompt, accepted: [ex.text, ...(ex.answers ?? []).map((a: any) => a.text)] });
          if (ex.title === 'Listen and write') dict.push(`${l.id}|${part}|${at}|${ex.text}|${ex.audio}|${(ex.answers ?? []).length}`);
        });
      for (const ex of writablesOf([l]) as any[]) {
        const d: any = asMode(ex, 'dictation');
        dict.push(`${l.id}|made|${d.text}|${d.audio}|${(d.answers ?? []).length}`);
      }
    }
  return { out, dict };
}
// FNV-1a over the lines, joined by newlines: the same function as natural.test.ts.
const fnv = (s: string) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(16);
};
const base = await rows(BASE);
const head = await rows(HEAD);
if (base.out.length !== head.out.length) throw new Error('item count differs');
const respond: unknown[] = [];
const others: unknown[] = [];
base.out.forEach((b, i) => {
  const h = head.out[i];
  if (b.lesson !== h.lesson || b.part !== h.part || b.at !== h.at || b.accepted[0] !== h.accepted[0]) throw new Error(`item ${i} moved`);
  const added = h.accepted.filter((t) => !b.accepted.includes(t));
  const removed = b.accepted.filter((t) => !h.accepted.includes(t));
  if (removed.length) throw new Error(`${b.lesson} ${b.part} ${b.at}: removed ${removed}`);
  if (b.title === 'Listen and answer') respond.push({ lesson: b.lesson, part: b.part, at: b.at, prompt: b.prompt, before: b.accepted, added });
  else if (added.length) others.push({ lesson: b.lesson, part: b.part, at: b.at, kind: b.title, text: b.accepted[0], added });
});
const fixture = {
  about: 'TO-59: each Listen and answer item as it was at d6b97e6 (before) and the natural forms TO-59 added; other writing items that took them through the answer pool; and a digest of every dictation at d6b97e6, which TO-59 must not change. Regenerate only on purpose.',
  respond,
  others,
  dictations: { count: base.dict.length, digest: fnv(base.dict.join('\n')), headDigest: fnv(head.dict.join('\n')) },
};
writeFileSync(`${HEAD}/src/course/natural-TO59.json`, JSON.stringify(fixture, null, 1) + '\n');
console.log(respond.length, 'respond items,', others.length, 'other items, dictations', fixture.dictations);
