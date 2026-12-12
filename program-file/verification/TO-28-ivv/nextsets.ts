import { courseWords } from '/home/claude/wt/TO-28/tests/spike/course-words';
const cw = courseWords();
const sizes = Object.values(cw.lesson).map((l) => l.length);
const mods = Object.entries(cw.module).map(([k, v]) => [k, v.length] as const).sort((a, b) => a[1] - b[1]);
console.log('words', cw.all.length, 'lessons', sizes.length, 'lesson size min', Math.min(...sizes), 'max', Math.max(...sizes), 'mean', (sizes.reduce((a, b) => a + b, 0) / sizes.length).toFixed(1));
console.log('module sizes', JSON.stringify(mods));
console.log('next sets', cw.nextSets.length, 'distinct words', new Set(cw.nextSets.flat()).size);
console.log(JSON.stringify(cw.nextSets.filter((s) => s.includes('نعم') || s.includes('ما') || s.includes('لا'))));
