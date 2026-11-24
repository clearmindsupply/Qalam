/**
 * Sentences are written one word at a time, so the scorer only ever sees a single word.
 * This splits a line of text into the words the learner writes.
 */

const PUNCT = /[،؛؟.!,?;:]/g;

/** Words of a line of text, ignoring punctuation. */
export const splitWords = (text: string) => text.replace(PUNCT, ' ').trim().split(/\s+/).filter(Boolean);
