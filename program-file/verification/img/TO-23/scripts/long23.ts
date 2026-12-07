import { MODULES, partsOf } from './src/course/index';
import { entry } from './src/course/vocab';
let best: { len: number; en: string; say: string; tr: string; words: number } | null = null;
const lens: number[] = [];
for (const m of MODULES) for (const l of m.lessons) for (const p of partsOf(l)) for (const ex of l.parts[p.id] ?? []) {
  if (ex.kind !== 'write' || !ex.en || !ex.say) continue;
  const words = ex.text.split(/\s+/).length; if (words < 2) continue;
  // transliteration is not on the item today; rebuild it by looking each written word up where it is a key
  const tr = ex.text.split(/\s+/).map((w) => { try { return entry(w).tr; } catch { return '?'; } }).join(' ');
  const len = ex.en.length + ex.say.length + tr.length;
  lens.push(len);
  if (!best || len > best.len) best = { len, en: ex.en, say: ex.say, tr, words };
}
const all: any[] = []; for (const m of MODULES) for (const l of m.lessons) for (const p of partsOf(l)) for (const ex of l.parts[p.id] ?? []) { if (ex.kind === "write" && ex.en && ex.say && ex.text.split(/\s+/).length > 1) { const tr = ex.text.split(/\s+/).map((w) => { try { return entry(w).tr; } catch { return "?"; } }).join(" "); all.push({ len: ex.en.length + ex.say.length + tr.length, en: ex.en, say: ex.say, tr }); } } all.sort((a, b) => a.len - b.len); for (const q of [0.5, 0.75, 0.9]) console.log(q, JSON.stringify(all[Math.floor(all.length * q)]));
lens.sort((a, b) => a - b);
console.log(JSON.stringify(best));
console.log('median', lens[Math.floor(lens.length / 2)], 'p90', lens[Math.floor(lens.length * 0.9)]);
