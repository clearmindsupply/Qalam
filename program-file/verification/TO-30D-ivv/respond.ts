// IV&V TO-30D: Listen and answer items (the ones that get a Hint): longest candidate in words and the
// widest at the narrow answer-line size, to see whether a hinted item's answer line can wrap at 390.
import { ALL_LESSONS } from '/home/claude/qalam/src/course/index';
import { splitWords } from '/home/claude/qalam/src/writing/sentence';
const rows: { n: number; text: string; id: string }[] = [];
for (const l of ALL_LESSONS) for (const exs of Object.values(l.parts)) for (const ex of exs as any[]) {
  if (ex.kind !== 'write' || ex.title !== 'Listen and answer') continue;
  for (const t of [ex.text, ...(ex.answers ?? []).map((a: any) => a.text)]) rows.push({ n: splitWords(t).length, text: t, id: l.id });
}
rows.sort((a, b) => b.n - a.n || b.text.length - a.text.length);
console.log('respond items candidates', rows.length);
console.log(rows.slice(0, 6));
