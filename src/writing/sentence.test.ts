import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from '../course';
import type { WriteExercise } from '../exercises/types';
import { offersDone, splitWords } from './sentence';

const words = (ex: WriteExercise) => [ex.text, ...(ex.answers ?? []).map((a) => a.text)].map(splitWords);

/** Every write item in the course. */
const writes = () =>
  ALL_LESSONS.flatMap((l) => Object.values(l.parts).flatMap((p) => p.filter((e): e is WriteExercise => e.kind === 'write')));

describe('offersDone (MER-02-flow 6.2)', () => {
  // m1-l2: "Answer as a man, yes: you are a student." accepts نعم alone and نعم أنا طالب.
  const student = () => writes().find((e) => e.audio && e.text === 'نعم أنا طالب' && e.answers?.some((a) => a.text === 'نعم'))!;

  it('offers Done once نعم is set and a longer answer is still possible', () => {
    const c = words(student());
    expect(offersDone(c, ['نعم'])).toBe(true);
  });

  it('not before a word is set, and not once the longest answer is complete', () => {
    const c = words(student());
    expect(offersDone(c, [])).toBe(false);
    expect(offersDone(c, ['نعم', 'أنا', 'طالب'])).toBe(false);
  });

  it('not when the set words are no complete answer', () => {
    expect(offersDone(words(student()), ['نعم', 'أنا'])).toBe(false);
  });

  it('never for a dictation, which accepts only the sentence it plays', () => {
    const d = writes().find((e) => e.audio && !e.answers?.length && splitWords(e.text).length > 2)!;
    const c = words(d);
    expect(c).toHaveLength(1);
    for (let k = 0; k <= c[0].length; k++) expect(offersDone(c, c[0].slice(0, k))).toBe(false);
  });
});
