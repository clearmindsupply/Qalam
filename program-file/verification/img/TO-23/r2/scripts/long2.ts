// IV&V TO-23 r2 (F-7): how long a sentence word's Answer row and dot map get, over every word of every multi-word pen item.
import { MODULES, partsOf } from './src/course/index';
import { splitWords } from './src/writing/sentence';
import { VOCAB, written, entry } from './src/course/vocab';
const DOTS: Record<string, string> = { 'ب': '1 below', 'ت': '2 above', 'ث': '3 above', 'ج': '1 below', 'خ': '1 above', 'ذ': '1 above', 'ز': '1 above', 'ش': '3 above', 'ض': '1 above', 'ظ': '1 above', 'غ': '1 above', 'ف': '1 above', 'ق': '2 above', 'ن': '1 above', 'ي': '2 below', 'ة': '2 above' };
const byWritten = new Map<string, string>();
for (const k of Object.keys(VOCAB)) if (!byWritten.has(written(k))) byWritten.set(written(k), k);
const rows: { len: number; ar: string; tr: string; en: string; dots: string; dotCount: number }[] = [];
for (const m of MODULES) for (const l of m.lessons) for (const p of partsOf(l)) for (const ex of l.parts[p.id] ?? []) {
  if (ex.kind !== 'write') continue;
  const words = splitWords(ex.text); if (words.length < 2) continue;
  const says = ex.say ? splitWords(ex.say) : [];
  words.forEach((w, i) => {
    const k = byWritten.get(w); if (!k) return;
    const e = entry(k); const ar = says.length === words.length ? says[i] : e.voc;
    const dl = [...w].filter((c) => DOTS[c]); const dots = dl.map((c) => `${c} ${DOTS[c]}`).join(', ') + '.';
    const text = `Word ${i + 1} is ${ar} (${e.tr}), “${e.en}”.`;
    rows.push({ len: text.length, ar, tr: e.tr, en: e.en, dots, dotCount: dl.length });
  });
}
rows.sort((a, b) => a.len - b.len);
const pick = (q: number) => rows[Math.min(rows.length - 1, Math.floor(rows.length * q))];
console.log('words', rows.length);
for (const q of [0.5, 0.9, 1]) { const r = pick(q); console.log(q, r.len, JSON.stringify({ ar: r.ar, tr: r.tr, en: r.en, dots: r.dots, dotCount: r.dotCount })); }
const byDots = [...rows].sort((a, b) => a.dotCount - b.dotCount);
console.log('dotted letters p90', byDots[Math.floor(byDots.length * 0.9)].dotCount, 'max', byDots[byDots.length - 1].dotCount, JSON.stringify(byDots[byDots.length - 1].dots));
