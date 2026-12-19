/**
 * M2 word-list tie for Al-Kitaab Part Two lessons 1 to 5 (TO-10), per MER-02-security section 05.
 * Run from the worktree: npx vite-node /home/claude/qalam/program-file/reports/TO-10-m2-check.ts
 * Normalization: strip U+064B..U+065F (harakat, shadda, sukun), U+0670 (dagger alif) and U+0640
 * (tatweel); map إ أ آ ٱ to ا. Lesson text: every dialogue line plus every Arabic string in the
 * lesson's parts. Keys are compared by their written form (a |marker is not written).
 * A second, stricter pass counts only dialogue and sentences (no match pairs, tiles or letters).
 */
import { LESSONS_AK2A } from '/home/claude/wt/TO-10/src/course/alkitaab2a';
import { written } from '/home/claude/wt/TO-10/src/course/vocab';

const norm = (s: string) => s.replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا');
const ARABIC = /[؀-ۿ]/;

function strings(v: unknown, out: string[]) {
  if (typeof v === 'string') {
    if (ARABIC.test(v)) out.push(v);
  } else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out));
}

let total = 0;
let strict = 0;
for (const l of LESSONS_AK2A) {
  const all: string[] = l.dialogue.map((d) => d.voc);
  strings(l.parts, all);
  const sentences: string[] = l.dialogue.map((d) => d.voc);
  for (const ex of Object.values(l.parts).flat()) {
    if (ex.kind === 'write') sentences.push(ex.text, ...(ex.answers ?? []).map((a) => a.text), ex.audio ?? '');
    if (ex.kind === 'wordbank') {
      if (ex.answerLang === 'ar') sentences.push(...ex.answers.map((a) => a.join(' ')));
      if (ex.promptLang === 'ar') sentences.push(ex.prompt);
    }
  }
  const text = norm(all.join(' \n '));
  const sText = norm(sentences.join(' \n '));
  const misses = l.words.filter((k) => !text.includes(norm(written(k))));
  const sMisses = l.words.filter((k) => !sText.includes(norm(written(k))));
  total += misses.length;
  strict += sMisses.length;
  console.log(
    `${l.id}: ${l.words.length} words, ${l.dialogue.length} dialogue lines, misses: ${misses.length ? misses.join(', ') : 'none'}; sentences only: ${sMisses.length ? sMisses.join(', ') : 'none'}`,
  );
}
console.log(`TOTAL MISSES: ${total} (sentences-only pass: ${strict})`);
