import { MODULES, ALL_LESSONS, partsOf } from '/home/claude/wt/TO-18/src/course/index.ts';
import { writablesOf } from '/home/claude/wt/TO-18/src/course/drills.ts';
let compose = 0, parts = 0; const noWrit: string[] = [];
for (const m of MODULES) for (const l of m.lessons) {
  const ps = partsOf(l); parts += ps.length; if (ps.some(p => p.id === 'compose')) compose++;
  if (!writablesOf([l]).length) noWrit.push(l.id);
}
console.log('TO-18 lessons', ALL_LESSONS.length, 'parts', parts, 'lessons with compose', compose, 'lessons with no writables', JSON.stringify(noWrit));
