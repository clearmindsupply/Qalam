// IV&V TO-55: items C checks: m1-l1 Write about it cues, ab-u4 and ab-u7 Write order, ak1-c13 New words card for إن.
import { findLesson, partSet } from '/tmp/ivv55/src/course';
const l1 = findLesson('m1-l1')!.lesson;
console.log('m1-l1 compose:', JSON.stringify((partSet(l1, 'compose' as never).exercises[0] as unknown as { cues?: unknown }).cues ?? partSet(l1, 'compose' as never).exercises[0]).slice(0, 600));
for (const id of ['ab-u4', 'ab-u7']) {
  const ex = partSet(findLesson(id)!.lesson, 'written' as never).exercises as unknown as { mode: string; text: string }[];
  console.log(id, ex.map((e) => `${e.mode[0]}:${e.text}`).join(' '));
}
const c13 = findLesson('ak1-c13')!.lesson;
for (const p of ['words-1', 'words-2', 'words-3', 'words-4']) {
  const ex = (partSet(c13, p as never)?.exercises ?? []) as unknown as Record<string, unknown>[];
  for (const e of ex) if (e.kind === 'intro' && String(e.word).includes('إن')) console.log('ak1-c13', p, JSON.stringify(e).slice(0, 400));
}
const w = partSet(c13, 'written' as never).exercises as unknown as { mode: string; text: string }[];
console.log('ak1-c13 written:', w.map((e) => `${e.mode[0]}:${e.text}`).join(' | '));
