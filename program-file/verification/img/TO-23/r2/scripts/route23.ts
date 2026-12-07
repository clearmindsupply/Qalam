// IV&V TO-23 r2 (F-2): run addendum v2 3.5's routing rule over every pen item in the course (TO-21 code),
// count items per template, and list any field a routed template reads that its items lack.
import { MODULES, partsOf } from './src/course/index';
import { splitWords } from './src/writing/sentence';
import { VOCAB, written } from './src/course/vocab';
import type { WriteExercise } from './src/exercises/types';

// v2 3.5 routing, first match wins.
function route(ex: WriteExercise): string {
  if (ex.reveal) return ex.audio === ex.say ? 'Dictation: Listen and write' : 'Dictation: Listen and answer';
  if (ex.mode === 'recall') return 'Recall';
  if (ex.mode === 'copy' || ex.mode === 'trace') return 'Copy';
  return 'NO TEMPLATE';
}
// Today's WritingExercise `multi`: any candidate (text or an accepted answer) of more than one word.
const multiOf = (ex: WriteExercise) => [ex.text, ...(ex.answers ?? []).map((a) => a.text)].some((t) => splitWords(t).length > 1);
const isLetter = (t: string) => [...t].length === 1;
const byWritten = new Map<string, string[]>();
for (const k of Object.keys(VOCAB)) { const w = written(k); byWritten.set(w, [...(byWritten.get(w) ?? []), k]); }

type Row = { n: number; multi: number; letter: number; lacks: Record<string, number>; ex: Record<string, string> };
const rows: Record<string, Row> = {};
let total = 0, multiByText = 0, multiByCode = 0, multiAnswerOnly = 0, copyWithAudio = 0, revealNoAudio = 0;
const lack = (r: Row, f: string, ex: WriteExercise) => { r.lacks[f] = (r.lacks[f] ?? 0) + 1; r.ex[f] ??= `${ex.mode} "${ex.text}" ${ex.prompt.slice(0, 40)}`; };

for (const m of MODULES) for (const l of m.lessons) for (const p of partsOf(l)) for (const ex of l.parts[p.id] ?? []) {
  if (ex.kind !== 'write') continue;
  total++;
  const t = route(ex);
  const r = (rows[t] ??= { n: 0, multi: 0, letter: 0, lacks: {}, ex: {} });
  r.n++;
  const multi = multiOf(ex);
  if (splitWords(ex.text).length > 1) multiByText++;
  if (multi) { multiByCode++; r.multi++; }
  if (multi && splitWords(ex.text).length === 1) multiAnswerOnly++;
  if (isLetter(ex.text)) r.letter++;
  if ((ex.mode === 'copy' || ex.mode === 'trace') && ex.audio) copyWithAudio++;
  if (ex.reveal && !ex.audio) revealNoAudio++;
  // Fields each row reads (3.5): required ones first, then the ones 3.4's fallbacks cover.
  if (t.startsWith('Dictation')) {
    if (!ex.reveal?.ar) lack(r, 'reveal.ar (required)', ex);
    if (!ex.reveal?.en) lack(r, 'reveal.en (required)', ex);
    if (t.endsWith('answer')) { if (!ex.say) lack(r, 'say (3.4 rule 3 fallback)', ex); if (!ex.en) lack(r, 'en (3.4 rule 2 fallback)', ex); }
  } else if (t === 'Recall' || t === 'Copy') {
    if (!ex.en) lack(r, 'en (3.4 rules 1-2 fallback)', ex);
    if (!isLetter(ex.text) && !ex.say) lack(r, 'say (3.4 rule 3 fallback)', ex);
  }
  if (multi) {
    // Sentence word row: candidate.says[k-1] and entry(keys[k-1]) for every word.
    const words = splitWords(ex.text), says = ex.say ? splitWords(ex.say) : [];
    if (says.length !== words.length) lack(r, 'sentence word: candidate.says (3.4 rule 3 fallback)', ex);
    if (!words.every((w) => byWritten.has(w))) lack(r, 'sentence word: a word with no VOCAB key (3.4 key rule)', ex);
  }
}
console.log(JSON.stringify({ total, multiByText, multiByCode, multiAnswerOnly, copyWithAudio, revealNoAudio }));
for (const [t, r] of Object.entries(rows)) console.log(t.padEnd(30), JSON.stringify(r));
console.log('sum of template counts', Object.values(rows).reduce((a, r) => a + r.n, 0));
