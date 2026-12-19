// TO-12 checks: M2 word-list tie (exact MER-02-security 05 method), structure counts, key clashes.
// Run from the worktree: npx vite-node /home/claude/scratch/TO-12/m2.ts
import { LESSONS_AK3A } from '/home/claude/wt/TO-12/src/course/alkitaab3a';
import { VOCAB, written } from '/home/claude/wt/TO-12/src/course/vocab';
import { VOCAB_AK3A } from '/home/claude/wt/TO-12/src/course/vocab-ak3a';
import { splitWords } from '/home/claude/wt/TO-12/src/writing/sentence';
import type { Exercise } from '/home/claude/wt/TO-12/src/exercises/types';

const norm = (s: string) => s.replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا');
const AR = /[؀-ۿ]/;

function strings(ex: Exercise, sentencesOnly: boolean): string[] {
  const out: string[] = [];
  const add = (s?: string) => s && AR.test(s) && out.push(s);
  switch (ex.kind) {
    case 'write':
      add(ex.text); add(ex.say); add(ex.audio); add(ex.reveal?.ar);
      for (const a of ex.answers ?? []) { add(a.text); add(a.say); }
      break;
    case 'wordbank':
      if (ex.promptLang === 'ar') add(ex.prompt);
      add(ex.promptSay); add(ex.answerSay);
      for (const a of ex.answers) add(a.join(' '));
      if (!sentencesOnly) for (const t of ex.tiles) add(typeof t === 'string' ? t : t.text);
      break;
    case 'match':
      if (!sentencesOnly) for (const p of ex.pairs) { add(p.a); add(p.b); }
      break;
    case 'build':
      if (!sentencesOnly) { add(ex.word); for (const e of ex.extra) add(e); }
      break;
  }
  return out;
}

// Base keys: vocab.ts at merge base 4a5b407 (everything in VOCAB that vocab-ak3a.ts does not add).
const base = new Set(Object.keys(VOCAB).filter((k) => !(k in VOCAB_AK3A)));
let total = 0;
const seen = new Map<string, string>();
for (const l of LESSONS_AK3A) {
  const all = Object.values(l.parts).flat();
  const text = norm([...l.dialogue.map((d) => d.voc), ...all.flatMap((e) => strings(e, false))].join(' | '));
  const sent = norm([...l.dialogue.map((d) => d.voc), ...all.flatMap((e) => strings(e, true))].join(' | '));
  const misses = l.words.filter((k) => !text.includes(norm(written(k))));
  const sentMisses = l.words.filter((k) => !sent.includes(norm(written(k))));
  const unknown = l.words.filter((k) => !VOCAB[k]);
  const repeats = l.words.filter((k) => seen.has(k)).map((k) => `${k}(${seen.get(k)})`);
  l.words.forEach((k) => seen.set(k, l.id));
  const baseWords = l.words.filter((k) => base.has(k));
  const speakers = [...new Set(l.dialogue.map((d) => `${d.speaker}/${d.gender}`))];
  const longestLine = Math.max(...l.dialogue.map((d) => splitWords(d.voc).length));
  const writes = all.filter((e) => e.kind === 'write') as Extract<Exercise, { kind: 'write' }>[];
  const long = new Set(writes.map((w) => w.text).filter((t) => { const n = splitWords(t).length; return n >= 5 && n <= 8; }));
  const parts = Object.entries(l.parts).map(([p, xs]) => `${p}=${xs.length}`).join(' ');
  console.log(
    `${l.id} #${l.number} words=${l.words.length} dialogue=${l.dialogue.length} speakers=${speakers.join(',')} longestLine=${longestLine} ${parts} writing5to8=${long.size} misses=${misses.length}${misses.length ? ' ' + misses.join(',') : ''} sentenceOnlyMisses=${sentMisses.length}${sentMisses.length ? ' ' + sentMisses.join(',') : ''} unknown=${unknown.length} repeatedAcrossLessons=${repeats.length} baseKeysInWords=${baseWords.length}`,
  );
  total += misses.length + unknown.length + repeats.length;
}
// A redefinition would collapse into one key in VOCAB, so compare with the base file's text instead.
const baseSrc = (await import('fs')).readFileSync('/home/claude/wt/TO-12/src/course/vocab.ts', 'utf8');
const shadowed = Object.keys(VOCAB_AK3A).filter((k) => baseSrc.includes(`  ${k}: {`) || baseSrc.includes(`  '${k}': {`));
console.log(`VOCAB_AK3A entries=${Object.keys(VOCAB_AK3A).length} redefines-base=${shadowed.length}${shadowed.length ? ' ' + shadowed.join(',') : ''}`);
console.log(`TOTAL misses/unknown/repeats: ${total}`);
