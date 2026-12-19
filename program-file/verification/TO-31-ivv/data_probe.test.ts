import { it } from 'vitest';
import { MODULES } from '../src/src/course';
import { splitWords } from '../src/src/writing/sentence';
import { scopeFor, courseIndex } from '../src/src/writing/recognize';
import { arabic } from '../src/src/script/arabic';
import { drillPool } from '../src/src/course/drills';
import type { WriteExercise } from '../src/src/exercises/types';

it('probe', () => {
  const items: WriteExercise[] = [];
  for (const m of MODULES) for (const l of m.lessons) for (const exs of Object.values(l.parts)) for (const ex of exs ?? []) if (ex.kind === 'write') items.push(ex as WriteExercise);
  // 1. single-word items (not multi) whose candidate text differs from its splitWords form
  const bad: string[] = [];
  let singles = 0;
  for (const ex of items) {
    const cands = [ex.text, ...(ex.answers ?? []).map((a) => a.text)];
    const multi = cands.some((c) => splitWords(c).length > 1);
    if (multi) continue;
    singles++;
    for (const c of cands) if (splitWords(c)[0] !== c) bad.push(JSON.stringify(c));
  }
  console.log('single-word write items', singles, 'texts not equal to their split form:', bad.length, [...new Set(bad)].slice(0, 20).join(' '));
  // 2. near-duplicates in the course word list: same after normalize, different strings
  const idx = courseIndex(MODULES);
  const byNorm = new Map<string, string[]>();
  for (const w of idx.course) { const k = arabic.normalize(w); byNorm.set(k, [...(byNorm.get(k) ?? []), w]); }
  const dups = [...byNorm.values()].filter((v) => v.length > 1);
  console.log('course words', idx.course.length, 'normalize-equal groups', dups.length, dups.slice(0, 30).map((d) => d.join('/')).join(' '));
  // 3. words with harakat in the course word list
  const MARKS = /[ً-ْٰـ]/;
  const marked = idx.course.filter((w) => MARKS.test(w));
  console.log('course words with marks', marked.length, marked.slice(0, 20).join(' '));
  // 4. For items with dup variants: does a lesson scope contain a normalize-equal sibling of a target word?
  let hits = 0; const ex1: string[] = [];
  for (const ex of items) {
    const cands = [ex.text, ...(ex.answers ?? []).map((a) => a.text)];
    const scope = scopeFor(cands, MODULES).lesson;
    for (const c of cands) for (const w of splitWords(c)) {
      const sib = scope.filter((s) => s !== w && arabic.normalize(s) === arabic.normalize(w));
      if (sib.length) { hits++; if (ex1.length < 15) ex1.push(`${w}~${sib.join(',')}`); }
    }
  }
  console.log('target words whose lesson scope has a normalize-equal sibling', hits, [...new Set(ex1)].join(' '));
  // 5. scope sizes
  const sizes = items.map((ex) => scopeFor([ex.text, ...(ex.answers ?? []).map((a) => a.text)], MODULES).lesson.length).sort((a, b) => a - b);
  console.log('write items', items.length, 'lesson scope median', sizes[Math.floor(sizes.length / 2)], 'p90', sizes[Math.floor(0.9 * sizes.length)], 'max', sizes.at(-1));
  // 6. drill items: same check on single-word punctuation
  const pool = drillPool('recall', 'all', {}).filter((e) => e.kind === 'write') as WriteExercise[];
  const badD = pool.filter((ex) => { const c = [ex.text, ...(ex.answers ?? []).map((a) => a.text)]; return !c.some((x) => splitWords(x).length > 1) && c.some((x) => splitWords(x)[0] !== x); });
  console.log('drill recall pool', pool.length, 'single-word with punctuation', badD.length, badD.slice(0, 10).map((e) => e.text).join(' '));
});
