// IV&V TO-55: review keys and order per part of a tree's course (path in ROOT), as JSON on stdout.
const root = process.env.ROOT!;
const { ALL_LESSONS, partSet, partsOf } = await import(`${root}/src/course/index.ts`);
const { itemKey } = await import(`${root}/src/course/review.ts`);
const out: Record<string, string[]> = {};
for (const l of ALL_LESSONS) for (const p of partsOf(l)) out[`${l.id}|${p.id}`] = partSet(l, p.id).exercises.filter((e: { kind: string }) => e.kind !== 'intro').map((e: never) => itemKey(e));
console.log(JSON.stringify(out));
