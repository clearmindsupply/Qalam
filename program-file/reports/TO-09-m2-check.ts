/**
 * M2 word-list tie for TO-09: Alif Baa (all units, unit 1 and unit 4 in scope) and Al-Kitaab
 * Part One chapters 1 to 5. Run from the worktree:
 *   cd /home/claude/wt/TO-09 && npx vite-node /home/claude/qalam/program-file/reports/TO-09-m2-check.ts
 * M2 (as IV&V defines it, MER-02-security section 05): lesson text = every dialogue voc plus every
 * Arabic string in the lesson's parts (write text, answers, audio, reveal, word bank tiles and
 * answers, Arabic prompts, match pairs, build-a-word words).
 * STRICT (this seat's own bar for chapters it wrote): the same without match pairs and build-a-word
 * words, so each word sits in a dialogue line or an exercise sentence.
 * Normalization per MER-02-security section 05: strip U+064B to U+065F, U+0670, U+0640; map
 * إ أ آ ٱ to ا; leave ى ة ي alone.
 */
import { MODULE_AB } from '/home/claude/wt/TO-09/src/course/alifbaa';
import { MODULE_AK1 } from '/home/claude/wt/TO-09/src/course/alkitaab1';
import { written } from '/home/claude/wt/TO-09/src/course/vocab';

const norm = (s: string) => s.replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا');

const SCOPE = new Set(['ab-u1', 'ab-u4', 'ak1-c1', 'ak1-c2', 'ak1-c3', 'ak1-c4', 'ak1-c5']);
let total = 0;
let strictTotal = 0;
for (const l of [...MODULE_AB.lessons, ...MODULE_AK1.lessons]) {
  const texts: string[] = l.dialogue.map((d) => d.voc);
  const extra: string[] = [];
  for (const exs of Object.values(l.parts))
    for (const ex of exs) {
      if (ex.kind === 'write') {
        texts.push(ex.text, ...(ex.answers ?? []).map((a) => a.text));
        if (ex.audio) texts.push(ex.audio);
        if (ex.reveal) texts.push(ex.reveal.ar);
      } else if (ex.kind === 'wordbank') {
        if (ex.answerLang === 'ar') texts.push(...ex.answers.map((a) => a.join(' ')));
        if (ex.promptLang === 'ar') texts.push(ex.prompt);
        for (const t of ex.tiles) extra.push(typeof t === 'string' ? t : t.text);
      } else if (ex.kind === 'match') {
        for (const p of ex.pairs) extra.push(p.a, p.b);
      } else if (ex.kind === 'build') {
        extra.push(ex.word);
      }
    }
  const strictText = norm(texts.join(' \n '));
  const fullText = norm([...texts, ...extra].join(' \n '));
  const misses = l.words.filter((k) => !fullText.includes(norm(written(k))));
  const strict = l.words.filter((k) => !strictText.includes(norm(written(k))));
  if (SCOPE.has(l.id)) {
    total += misses.length;
    strictTotal += strict.length;
  }
  console.log(
    `${SCOPE.has(l.id) ? '*' : ' '} ${l.id} (#${l.number}): ${l.words.length} words, ${l.dialogue.length} lines, M2 misses: ${misses.length ? misses.join(', ') : 'none'}; strict: ${strict.length ? strict.join(', ') : 'none'}`,
  );
}
console.log(`M2 MISSES IN SCOPE (*): ${total}`);
console.log(`STRICT MISSES IN SCOPE (*): ${strictTotal}`);
