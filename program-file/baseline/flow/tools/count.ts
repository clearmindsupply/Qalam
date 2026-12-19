// Course counts quoted in MER-02-flow-design.md 2.5 (TO-30D F-13). Run from the repo root: npx vite-node program-file/baseline/flow/tools/count.ts
import { ALL_LESSONS } from '/home/claude/qalam/src/course/index';
import { splitWords } from '/home/claude/qalam/src/writing/sentence';
let all = 0, multi = 0; const byText = new Set<string>(); const byTMA = new Map<string, number>();
for (const l of ALL_LESSONS) for (const exs of Object.values(l.parts)) for (const ex of exs as any[]) {
  if (ex.kind !== 'write') continue; all++;
  const cands = [ex.text, ...(ex.answers ?? []).map((a: any) => a.text)].map((t: string) => splitWords(t));
  if (cands.some((c) => c.length > 1)) { multi++; byText.add(ex.text); }
  const n = splitWords(ex.text).length;
  if (n > 1) byTMA.set(ex.text + '|' + ex.mode + '|' + (ex.audio ?? ''), n);
}
const d: Record<number, number> = {}; for (const n of byTMA.values()) d[n] = (d[n] ?? 0) + 1;
console.log(JSON.stringify({ all, multi, distinctText: byText.size, textModeAudio: byTMA.size, byLen: d }));
