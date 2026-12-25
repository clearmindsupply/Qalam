// Every write item of the course (after the pool) and every dictation asMode makes: one line per item with
// its accepted texts. Run from a tree: npx vite-node <this> -- <out.tsv>; TREE env picks the tree's src.
import { writeFileSync } from 'node:fs';
const tree = process.env.TREE ?? '/home/claude/wt/TO-59';
const { MODULES } = await import(`${tree}/src/course/index`);
const { asMode, writablesOf } = await import(`${tree}/src/course/drills`);
const out = process.argv[process.argv.length - 1];
const rows: string[] = [];
for (const m of MODULES)
  for (const l of m.lessons) {
    for (const [part, exs] of Object.entries(l.parts) as [string, any[]][])
      (exs ?? []).forEach((ex: any, at: number) => {
        if (ex.kind !== 'write') return;
        const acc = [ex.text, ...(ex.answers ?? []).map((a: any) => a.text)];
        rows.push([l.id, part, at + 1, ex.title ?? ex.mode, ex.audio ?? '', ex.text, acc.slice(1).join(' | ')].join('\t'));
      });
    for (const ex of writablesOf([l]) as any[])
      for (const id of ['trace', 'copy', 'recall', 'dictation']) {
        const e: any = asMode(ex, id);
        rows.push([l.id, `asMode-${id}`, ex.text, e.title ?? e.mode, e.audio ?? '', e.text, (e.answers ?? []).map((a: any) => a.text).join(' | ')].join('\t'));
      }
  }
writeFileSync(out, rows.join('\n') + '\n');
console.log(rows.length, 'rows');
