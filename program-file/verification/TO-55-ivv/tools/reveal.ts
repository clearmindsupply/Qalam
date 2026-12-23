// IV&V TO-55: which parts hold items with a Skipped step (writing items with a reveal), per part id.
import { ALL_LESSONS, partSet, partsOf } from '/tmp/ivv55/src/course';
const per: Record<string, { items: number; reveal: number }> = {};
let firstTrace = 0, writeParts = 0;
for (const l of ALL_LESSONS) {
  for (const p of partsOf(l)) {
    const ex = partSet(l, p.id).exercises;
    const r = (per[p.id] ??= { items: 0, reveal: 0 });
    r.items += ex.length;
    r.reveal += ex.filter((e) => e.kind === 'write' && (e as { reveal?: unknown }).reveal).length;
    if (p.id === 'written') { writeParts++; if (ex[0]?.kind === 'write' && (ex[0] as { mode?: string }).mode === 'trace') firstTrace++; }
  }
}
console.log(JSON.stringify(per));
console.log(`Write parts: ${writeParts}, starting with a Trace: ${firstTrace}`);
