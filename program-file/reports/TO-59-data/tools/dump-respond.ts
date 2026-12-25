// Dump every Listen and answer item: lesson, part, position, audio, prompt, model, answers (as written, before the pool, and after).
// Run from the worktree: npx vite-node <this file> -- <out.tsv>
import { writeFileSync } from 'node:fs';
import { AS_WRITTEN, MODULES } from '/home/claude/wt/TO-59/src/course/index';

const out = process.argv[process.argv.length - 1];
const rows: string[] = ['lesson\tpart\tat\taudio\tprompt\tmodel\ten\tanswers_written\tanswers_pool'];
for (let mi = 0; mi < MODULES.length; mi++) {
  const m = MODULES[mi], w = AS_WRITTEN[mi];
  for (let li = 0; li < m.lessons.length; li++) {
    const l = m.lessons[li], lw = w.lessons[li];
    for (const [part, exs] of Object.entries(l.parts)) {
      (exs ?? []).forEach((ex, at) => {
        if (ex.kind !== 'write' || ex.title !== 'Listen and answer') return;
        const exw = (lw.parts as Record<string, typeof exs>)[part]![at];
        const aw = exw.kind === 'write' ? (exw.answers ?? []).map((a) => a.text) : [];
        const ap = (ex.answers ?? []).map((a) => a.text).filter((t) => !aw.includes(t));
        rows.push([l.id, part, at + 1, ex.audio, ex.prompt, ex.text, ex.en, aw.join(' | '), ap.join(' | ')].join('\t'));
      });
    }
  }
}
writeFileSync(out, rows.join('\n') + '\n');
console.log(rows.length - 1, 'items');
