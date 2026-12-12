/**
 * TO-13 checks for Al-Kitaab Part Three lessons 6 to 10.
 * Run from the worktree: npx vite-node /home/claude/scratch/TO-13/check.ts
 * M2 per MER-02-security 05: strip U+064B..U+065F, U+0670, U+0640; map إ أ آ ٱ to ا.
 * Lesson text = every dialogue voc + every Arabic string in the lesson's parts.
 */
import fs from 'fs';
import { LESSONS_AK3B } from '/home/claude/wt/TO-13/src/course/alkitaab3b';
import { VOCAB_AK3B } from '/home/claude/wt/TO-13/src/course/vocab-ak3b';
import { VOCAB, written } from '/home/claude/wt/TO-13/src/course/vocab';
import { VOCAB as BASE } from '/home/claude/scratch/TO-13/base-vocab';
import { splitWords } from '/home/claude/wt/TO-13/src/writing/sentence';

const norm = (s: string) => s.replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا');
const ARABIC = /[؀-ۿ]/;
function strings(v: unknown, out: string[]) {
  if (typeof v === 'string') {
    if (ARABIC.test(v)) out.push(v);
  } else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out));
}

let total = 0;
const seenWords = new Map<string, string>();
const used = new Set<string>();
const srcLessons = fs.readFileSync('/home/claude/wt/TO-13/src/course/alkitaab3b.ts', 'utf8');
for (const k of Object.keys(VOCAB_AK3B)) if (srcLessons.includes(`'${k}'`)) used.add(k);
for (const l of LESSONS_AK3B) {
  const all: string[] = l.dialogue.map((d) => d.voc);
  strings(l.parts, all);
  const text = norm(all.join(' \n '));
  const misses = l.words.filter((k) => !text.includes(norm(written(k))));
  const unknown = l.words.filter((k) => !VOCAB[k]);
  const fromBase = l.words.filter((k) => BASE[k]);
  for (const k of l.words) {
    if (seenWords.has(k)) console.log(`  word ${k} listed in ${seenWords.get(k)} and ${l.id}`);
    seenWords.set(k, l.id);
  }
  const longest = Math.max(...l.dialogue.map((d) => d.voc.split(/\s+/).filter((w) => ARABIC.test(w)).length));
  const speakers = new Set(l.dialogue.map((d) => `${d.speaker}/${d.gender}`));
  const writes = Object.values(l.parts)
    .flat()
    .filter((e) => e.kind === 'write')
    .flatMap((e) => (e.kind === 'write' ? [e.text, ...(e.answers ?? []).map((a) => a.text)] : []));
  const long = new Set(writes.filter((t) => splitWords(t).length >= 5 && splitWords(t).length <= 8));
  const parts = Object.entries(l.parts).map(([p, xs]) => `${p}=${xs.length}`).join(' ');
  total += misses.length + unknown.length;
  console.log(
    `${l.id} #${l.number} words=${l.words.length} dialogue=${l.dialogue.length} (longest ${longest} words; ${[...speakers].join(', ')}) ${parts} long-sentences=${long.size} misses=${misses.length ? misses.join(',') : 0} unknown=${unknown.length ? unknown.join(',') : 0} words-from-base=${fromBase.length ? fromBase.join(',') : 0}`,
  );
}
const overrides = Object.keys(VOCAB_AK3B).filter((k) => BASE[k]);
const unused = Object.keys(VOCAB_AK3B).filter((k) => !used.has(k));
console.log(`VOCAB_AK3B entries: ${Object.keys(VOCAB_AK3B).length}; overrides of base vocab.ts: ${overrides.length ? overrides.join(',') : 0}; unused: ${unused.length ? unused.join(',') : 0}`);

// Known duplicates with other seats' vocab files (uncommitted worktrees).
const others = ['TO-08/src/course/vocab-ak1b.ts', 'TO-09/src/course/vocab-ak1a.ts', 'TO-10/src/course/vocab-ak2a.ts', 'TO-11/src/course/vocab-ak2b.ts', 'TO-12/src/course/vocab-ak3a.ts'];
const re = /^\s*(?:'([^']+)'|([^\s:'{]+)):\s*\{\s*voc:\s*'([^']*)',\s*tr:\s*'([^']*)',\s*en:\s*(?:'([^']*)'|"([^"]*)")/gm;
const dups: string[] = [];
for (const f of others) {
  const p = `/home/claude/wt/${f}`;
  if (!fs.existsSync(p)) {
    console.log(`(no file ${f})`);
    continue;
  }
  const src = fs.readFileSync(p, 'utf8');
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const key = m[1] ?? m[2];
    const mine = VOCAB_AK3B[key];
    if (!mine) continue;
    const en = m[5] ?? m[6];
    const same = mine.voc === m[3] && mine.tr === m[4] && mine.en === en;
    dups.push(`${key} (${f.split('/')[0]}${same ? ', identical' : `, differs: theirs ${m[3]} / ${m[4]} / ${en}`})`);
  }
}
console.log(`Known duplicates (${dups.length}):\n  ${dups.join('\n  ')}`);
console.log(`TOTAL M2 misses + unknown keys: ${total}`);
