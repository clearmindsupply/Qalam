// IV&V TO-30D: recount multi-word write items and prefix-answer (Done) items in the course data.
import { ALL_LESSONS } from '/home/claude/qalam/src/course/index';
import { splitWords } from '/home/claude/qalam/src/writing/sentence';
const texts = new Map<string, number>();
const byLen: Record<number, number> = {};
let allWrite = 0, multiAll = 0;
const done: string[] = [];
for (const l of ALL_LESSONS) {
  for (const [pid, exs] of Object.entries(l.parts)) {
    for (const ex of exs as any[]) {
      if (ex.kind !== 'write') continue;
      allWrite++;
      const cands = [ex.text, ...(ex.answers ?? []).map((a: any) => a.text)].map((t: string) => splitWords(t));
      const multi = cands.some((c) => c.length > 1);
      if (!multi) continue;
      multiAll++;
      const key = ex.text;
      if (!texts.has(key)) { texts.set(key, cands[0].length); byLen[cands[0].length] = (byLen[cands[0].length] ?? 0) + 1; }
      // Done case: some candidate is a strict prefix of another candidate
      const pref = cands.some((a) => cands.some((b) => b.length > a.length && a.every((w, i) => b[i] === w)));
      if (pref) done.push(`${l.id}/${pid}: ${ex.prompt ?? ''} | ${cands.map((c) => c.join(' ')).join(' / ')}`);
    }
  }
}
console.log({ allWrite, multiAll, distinct: texts.size, byLen });
console.log('prefix (Done) items', done.length, [...new Set(done)].length);
for (const d of [...new Set(done)]) console.log('  ', d);
