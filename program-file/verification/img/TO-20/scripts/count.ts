import { MODULES, ALL_LESSONS, partsOf } from '/home/claude/wt/TO-17/src/course/index.ts';
import { wordsParts, lessonWords } from '/home/claude/wt/TO-17/src/course/words.ts';
import { written } from '/home/claude/wt/TO-17/src/course/vocab.ts';
import { isGraded } from '/home/claude/wt/TO-17/src/exercises/run.ts';

const wc = (t: string) => t.split(/\s+/).filter(Boolean).length;
const itemXp = (ex: any) => ex.kind === 'intro' || ex.kind === 'compose' ? 0 : ex.kind === 'write' ? Math.min(6, 1 + wc(ex.text)) : 1;

console.log('modules', MODULES.map(m => `${m.id}:${m.title}:${m.focus}:${m.lessons.length}`).join(' | '));
console.log('units (lessons)', ALL_LESSONS.length);
let parts = 0, partXp: number[] = [], pen = 0, sentences = 0, sentencesSplit = 0, graded = 0;
let wordKeysTotal = 0; const keySet = new Set<string>(); const writtenSet = new Set<string>();
let sentencesNonWords = 0;
for (const m of MODULES) for (const l of m.lessons) {
  for (const p of partsOf(l)) {
    parts++;
    const exs = l.parts[p.id] ?? [];
    let xp = 0;
    for (const ex of exs) {
      if (!isGraded(ex)) continue;
      graded++; xp += itemXp(ex);
      if (ex.kind === 'write') { pen++; if (wc(ex.text) >= 2) { sentences++; if (!p.id.startsWith('words-')) sentencesNonWords++; } }
    }
    partXp.push(xp + 5); // finish bonus, not perfect
  }
  for (const wp of wordsParts(l, m)) { wordKeysTotal += wp.words.length; wp.words.forEach(k => { keySet.add(k); writtenSet.add(written(k)); }); }
}
partXp.sort((a,b)=>a-b);
const q = (f: number) => partXp[Math.floor(f*(partXp.length-1))];
const sum = partXp.reduce((a,b)=>a+b,0);
const sumPerfect = sum + 5*partXp.length;
const xpForLevel = (n: number) => 25*(n-1)*(n+2);
const levelOf = (t: number) => { let n=1; while (xpForLevel(n+1) <= t) n++; return n; };
console.log('parts', parts, 'graded', graded, 'pen items', pen);
console.log('part XP incl +5 finish: min', partXp[0], 'q1', q(.25), 'median', q(.5), 'q3', q(.75), 'max', partXp.at(-1));
console.log('course XP (finish only)', sum, 'with perfect bonus everywhere', sumPerfect, 'level', levelOf(sum), levelOf(sumPerfect));
console.log('New words keys (sum over parts)', wordKeysTotal, 'distinct keys', keySet.size, 'distinct written', writtenSet.size);
console.log('write items wordCount>=2 (all parts)', sentences, 'outside New words parts', sentencesNonWords);
// thresholds
const t = { words: [25,100,250,500,800], sentences: [10,50,150,400,800], units: [1,5,15,30], perfect: [1,10,50,150] };
console.log('words top tier / distinct keys', (800/keySet.size*100).toFixed(1)+'%');
console.log('sentences top tier / course sentences', (800/sentences*100).toFixed(1)+'%');
console.log('units top tier / units', (30/ALL_LESSONS.length*100).toFixed(1)+'%');
console.log('perfect top tier / parts', (150/parts*100).toFixed(1)+'%');
// letter groups
const AL = 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي'.split(' ');
const lm = MODULES.find(m => m.focus === 'letters')!;
console.log('letters module first?', MODULES[0].focus, lm.id, 'lessons', lm.lessons.length);
const union = new Set<string>(); let gi = 0;
for (const l of lm.lessons) {
  const g = (l.letters ?? []).filter(c => AL.includes(c));
  if (!g.length) { console.log('  lesson', l.number, 'no base letters', JSON.stringify(l.letters ?? [])); continue; }
  gi++; g.forEach(c => union.add(c));
  console.log('  group', gi, 'unit', l.number, l.id, g.join(' '), 'has written:', !!l.parts.written?.length, 'parts:', partsOf(l).map(p=>p.id).join(','));
}
console.log('groups', gi, 'union', union.size, 'missing', AL.filter(c => !union.has(c)).join(' '));
// keys appearing in more than one lesson's New words
const cnt = new Map<string, number>();
for (const m of MODULES) for (const l of m.lessons) for (const wp of wordsParts(l, m)) for (const k of wp.words) cnt.set(k, (cnt.get(k) ?? 0) + 1);
console.log('keys in >1 New words part', [...cnt.values()].filter(v => v > 1).length);
console.log('conversation lessons', MODULES.filter(m=>m.focus==='conversation').reduce((a,m)=>a+m.lessons.length,0));
console.log('lessons per module', MODULES.map(m=>m.lessons.length).join(','));
