// IV&V TO-55: dump a few parts of the merged course (items in order: kind, mode, text, prompt, reveal?).
import { findLesson, partSet } from '/tmp/ivv55/src/course';
import { itemKey } from '/tmp/ivv55/src/course/review';
for (const [id, part] of [['m1-l1', 'written'], ['ab-u1', 'written'], ['ak1-c1', 'written'], ['ak1-c1', 'listen'], ['m1-l1', 'compose']] as const) {
  const f = findLesson(id)!;
  const set = partSet(f.lesson, part as never);
  console.log(`## ${id}/${part}: ${set.exercises.length} items`);
  set.exercises.forEach((ex, i) => {
    const e = ex as unknown as Record<string, unknown>;
    console.log(i, ex.kind, e.mode ?? '', JSON.stringify(e.text ?? e.word ?? ''), JSON.stringify(e.prompt ?? ''), e.reveal ? 'REVEAL' : '', ex.kind === 'write' ? itemKey(ex) : '');
  });
}
