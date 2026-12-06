/**
 * M2 word-list tie for Al-Kitaab Part Two lessons 1 to 5 (TO-10).
 * Run from the worktree: npx vite-node /home/claude/qalam/program-file/reports/TO-10-m2-check.ts
 * Lesson text = dialogue lines + every sentence in the parts (write text, other answers, audio;
 * word bank answers and Arabic prompts). Match pairs and build-a-word letters are not counted.
 */
import { LESSONS_AK2A } from '/home/claude/wt/TO-10/src/course/alkitaab2a';
import { written } from '/home/claude/wt/TO-10/src/course/vocab';

const norm = (s: string) =>
  s
    .replace(/[ً-ْٰـ]/g, '')
    .replace(/[إأآ]/g, 'ا');

let total = 0;
for (const l of LESSONS_AK2A) {
  const texts: string[] = l.dialogue.map((d) => d.voc);
  for (const exs of Object.values(l.parts))
    for (const ex of exs) {
      if (ex.kind === 'write') {
        texts.push(ex.text, ...(ex.answers ?? []).map((a) => a.text));
        if (ex.audio) texts.push(ex.audio);
      } else if (ex.kind === 'wordbank') {
        if (ex.answerLang === 'ar') texts.push(...ex.answers.map((a) => a.join(' ')));
        if (ex.promptLang === 'ar') texts.push(ex.prompt);
      }
    }
  const text = norm(texts.join(' \n '));
  const misses = l.words.filter((k) => !text.includes(norm(written(k))));
  total += misses.length;
  console.log(`${l.id}: ${l.words.length} words, ${l.dialogue.length} dialogue lines, misses: ${misses.length ? misses.join(', ') : 'none'}`);
}
console.log(`TOTAL MISSES: ${total}`);
