/**
 * Tries (gamify addendum 3.3, rulings R-51, R-52, R-55): one appearance of a graded item. The learner
 * answers, may try once more at once, and may then see the answer. Only the first answer counts:
 * it is what Runner, review and XP see, so a retry never earns and never counts as first-try right.
 * A word-by-word item keeps one Tries per word and is decided once, when its last word is set.
 * Match is the one exception to the retry count. Pure, so every rule is unit tested.
 */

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
export const rotate = <T>(xs: T[]): T[] => xs.map((_, i) => xs[(i + xs.length - 1) % xs.length]);

/** A word-by-word item (R-55): one Tries per word; the item is decided once, when its last word is set. */
export interface SentenceTries {
  words: Tries[];
  done: boolean;
}
export const startSentence = (): SentenceTries => ({ words: [startTries()], done: false });
const cur = (s: SentenceTries) => s.words[s.words.length - 1];
const withCur = (s: SentenceTries, t: Tries): SentenceTries => ({ ...s, words: [...s.words.slice(0, -1), t] });
export const currentWord = cur;
export const answerWord = (s: SentenceTries, ok: boolean) => (s.done ? s : withCur(s, answer(cur(s), ok)));
export const retryWord = (s: SentenceTries) => (s.done ? s : withCur(s, retry(cur(s))));
export const showWord = (s: SentenceTries) => (s.done ? s : withCur(s, showAnswer(cur(s))));
/** The current word is set in the answer line, right or filled in; `last` says the sentence is now complete. */
export function setWord(s: SentenceTries, last: boolean): SentenceTries {
  if (s.done) return s;
  const t = cur(s);
  // Filled in before any check: a miss.
  const w: Tries = t.first === null ? { ...t, n: 1, first: false, phase: 'wrong' } : t;
  const words = [...s.words.slice(0, -1), w];
  return last ? { words, done: true } : { words: [...words, startTries()], done: false };
}
/**
 * Done (MER-02-flow 6.2, AF-6): the sentence ends with the words already set, when they form a full
 * answer and a longer one is still possible. The untouched current word is dropped. Not for an
 * empty sentence (`[].every` would make it first-try right), a word in W1, R, W2 or S, or a
 * sentence already decided (R-55: decided once).
 */
export function endSentence(s: SentenceTries): SentenceTries {
  if (s.done) return s;
  if (s.words.length < 2) return s;
  const t = cur(s);
  if (t.n !== 0) return s;
  return { words: s.words.slice(0, -1), done: true };
}
/** Right first try for the whole item: only once done, and only if every word passed its first check. */
export const sentenceFirst = (s: SentenceTries) => s.done && s.words.every((w) => w.first === true);
export const sentenceXp = (s: SentenceTries, xp: number) => (sentenceFirst(s) ? xp : 0);

/** Match (R-55), the one exception to RETRY_LIMIT: matching goes on after any number of mistakes. */
export const matchReported = (mistakes: number) => mistakes === 0;
export const matchOffersShowAnswer = (mistakes: number, done: boolean) => !done && mistakes >= 2;

/**
 * The run of right first answers in a set (addendum 4.1): changed only when a first appearance gives
 * its first answer. +1 when right, back to 0 when wrong or ended without an answer.
 */
export const nextCombo = (combo: number, ok: boolean) => (ok ? combo + 1 : 0);

/** What an exercise is told about a first answer: the XP it earned and the run it extends. */
export interface Reward {
  xp: number;
  combo: number;
  /** Keep writing: text added to the result line instead of the pop (" +4 XP") */
  note?: string;
  /** Whether the XP pop shows (Keep writing has its own float) */
  pop?: boolean;
  /** This answer crossed the daily goal */
  goalMet?: boolean;
}
