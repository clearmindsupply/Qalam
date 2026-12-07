/** One appearance of a graded item: the learner answers, may try once more at once, and may then see the answer. */
export const RETRY_LIMIT = 1;
export type Phase = 'answering' | 'right' | 'wrong';
export interface Tries {
  /** Answers checked in this appearance: 0, 1 or 2 */
  n: number;
  /** The first answer's result; null until the first check */
  first: boolean | null;
  phase: Phase;
  /** Show answer was pressed (only possible after the retry is used and missed) */
  shown: boolean;
}
export const startTries = (): Tries => ({ n: 0, first: null, phase: 'answering', shown: false });
export function answer(t: Tries, ok: boolean): Tries {
  if (t.phase !== 'answering') return t;
  return { n: t.n + 1, first: t.first ?? ok, phase: ok ? 'right' : 'wrong', shown: t.shown };
}
export const canRetry = (t: Tries) => t.phase === 'wrong' && t.n <= RETRY_LIMIT;
export const retry = (t: Tries): Tries => (canRetry(t) ? { ...t, phase: 'answering' } : t);
export const canShowAnswer = (t: Tries) => t.phase === 'wrong' && !canRetry(t) && !t.shown;
export const showAnswer = (t: Tries): Tries => (canShowAnswer(t) ? { ...t, shown: true } : t);
/** What the appearance reports to Runner (onDone) and so to review: right only when the first answer was right. */
export const reported = (t: Tries) => t.first === true;
/** XP this appearance may earn: itemXp only for a first answer that was right. A retry never earns. */
export const xpFor = (t: Tries, xp: number) => (t.first === true && t.n === 1 ? xp : 0);
/** The Answer row shows at the first miss, and after Show answer. */
export const showsAnswerRow = (t: Tries) => t.phase === 'wrong' && (canRetry(t) || t.shown);
/** Rotate options by one place: the option at place i moves to place (i + 1) mod n. */
export const rotate = <T,>(xs: T[]): T[] => xs.map((_, i) => xs[(i + xs.length - 1) % xs.length]);

/** A word-by-word item (R-55): one Tries per word; the item is decided once, when its last word is set. */
export interface SentenceTries { words: Tries[]; done: boolean }
export const startSentence = (): SentenceTries => ({ words: [startTries()], done: false });
const cur = (s: SentenceTries) => s.words[s.words.length - 1];
const withCur = (s: SentenceTries, t: Tries): SentenceTries => ({ ...s, words: [...s.words.slice(0, -1), t] });
export const answerWord = (s: SentenceTries, ok: boolean) => (s.done ? s : withCur(s, answer(cur(s), ok)));
export const retryWord = (s: SentenceTries) => (s.done ? s : withCur(s, retry(cur(s))));
export const showWord = (s: SentenceTries) => (s.done ? s : withCur(s, showAnswer(cur(s))));
/** The current word is set in the answer line, right or filled in; `last` says the sentence is now complete. */
export function setWord(s: SentenceTries, last: boolean): SentenceTries {
  if (s.done) return s;
  const t = cur(s);
  const w: Tries = t.first === null ? { ...t, n: 1, first: false, phase: 'wrong' } : t;   // filled in unchecked: a miss
  const words = [...s.words.slice(0, -1), w];
  return last ? { words, done: true } : { words: [...words, startTries()], done: false };
}
/** Right first try for the whole item: only once done, and only if every word passed its first check. */
export const sentenceFirst = (s: SentenceTries) => s.done && s.words.every((w) => w.first === true);
export const sentenceXp = (s: SentenceTries, xp: number) => (sentenceFirst(s) ? xp : 0);

/** Match (R-55), the one exception to RETRY_LIMIT: matching goes on after any number of mistakes. */
export const matchReported = (mistakes: number) => mistakes === 0;
export const matchOffersShowAnswer = (mistakes: number, done: boolean) => !done && mistakes >= 2;
