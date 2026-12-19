/**
 * Sentences are written one word at a time, so the scorer only ever sees a single word.
 * This splits a line of text into the words the learner writes.
 */

const PUNCT = /[،؛؟.!,?;:]/g;

/** Words of a line of text, ignoring punctuation. */
export const splitWords = (text: string) => text.replace(PUNCT, ' ').trim().split(/\s+/).filter(Boolean);

/**
 * Done (MER-02-flow 6.2, AF-6): the words set so far form a complete answer, and a longer accepted
 * answer still begins with them. `candidates` are the accepted answers as word lists, `set` the
 * words set so far. Needs at least one word set.
 */
export function offersDone(candidates: string[][], set: string[]): boolean {
  if (!set.length) return false;
  const live = candidates.filter((c) => set.every((w, i) => c[i] === w));
  return live.some((c) => c.length === set.length) && live.some((c) => c.length > set.length);
}
