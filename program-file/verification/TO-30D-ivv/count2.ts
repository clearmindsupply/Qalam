// IV&V TO-30D: try the keys under which the spec's "861 distinct" could have been counted.
import { ALL_LESSONS } from '/home/claude/qalam/src/course/index';
import { splitWords } from '/home/claude/qalam/src/writing/sentence';
const keys: Record<string, Map<string, number>> = { text: new Map(), modeText: new Map(), modeTextAns: new Map(), lessonText: new Map(), lessonModeText: new Map(), allCands: new Map() };
for (const l of ALL_LESSONS) for (const [pid, exs] of Object.entries(l.parts)) for (const ex of exs as any[]) {
  if (ex.kind !== 'write') continue;
  const cands = [ex.text, ...(ex.answers ?? []).map((a: any) => a.text)];
  const sw = cands.map((t: string) => splitWords(t));
  if (!sw.some((c) => c.length > 1)) continue;
  const n = sw[0].length;
  keys.text.set(ex.text, n);
  keys.modeText.set(ex.mode + '|' + ex.text, n);
  keys.modeTextAns.set(ex.mode + '|' + cands.join('/'), n);
  keys.lessonText.set(l.id + '|' + ex.text, n);
  keys.lessonModeText.set(l.id + '|' + ex.mode + '|' + ex.text + '|' + (ex.audio ?? ''), n);
}
for (const [k, m] of Object.entries(keys)) {
  const by: Record<number, number> = {};
  for (const n of m.values()) by[n] = (by[n] ?? 0) + 1;
  console.log(k, m.size, JSON.stringify(by));
}
