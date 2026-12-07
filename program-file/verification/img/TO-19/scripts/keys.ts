// IV&V TO-19: do all real review keys and progress ids pass the new storage checks?
import { MODULES } from '/home/claude/wt/TO-19/src/course';
import { DRILLS, drillPool } from '/home/claude/wt/TO-19/src/course/drills';
import { itemKey } from '/home/claude/wt/TO-19/src/course/review';
import { isGraded } from '/home/claude/wt/TO-19/src/exercises/run';
import { isSafeKey } from '/home/claude/wt/TO-19/src/core/stored';
const keys = new Set<string>();
for (const m of MODULES) for (const l of m.lessons) for (const ex of Object.values(l.parts).flat()) if (isGraded(ex)) keys.add(itemKey(ex));
for (const d of DRILLS) for (const ex of drillPool(d.id, 'all')) if (isGraded(ex)) keys.add(itemKey(ex));
let max = 0; const bad: string[] = [];
for (const k of keys) { max = Math.max(max, k.length); if (!isSafeKey(k, 4000)) bad.push(k.slice(0, 80)); }
const badIds: string[] = [];
let lessons = 0, parts = 0;
for (const m of MODULES) for (const l of m.lessons) { lessons++; if (!isSafeKey(l.id)) badIds.push(l.id); for (const p of Object.keys(l.parts)) { parts++; if (!isSafeKey(p, 40)) badIds.push(`${l.id}/${p}`); } }
console.log(JSON.stringify({ reviewKeys: keys.size, maxKeyLength: max, keysFailingCheck: bad.length, badSample: bad.slice(0, 3), lessons, parts, idsFailingCheck: badIds }));
