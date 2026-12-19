import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { loadReview, recordResult, resetReview, itemKey } from '../course/review';
import { advance, startRun } from './run';
import {
  answer,
  answerWord,
  canRetry,
  canShowAnswer,
  endSentence,
  matchOffersShowAnswer,
  matchReported,
  nextCombo,
  reported,
  retry,
  retryWord,
  rotate,
  sentenceFirst,
  sentenceXp,
  setWord,
  showAnswer,
  showsAnswerRow,
  showWord,
  startSentence,
  startTries,
  xpFor,
  type Tries,
} from './tries';
import type { Exercise } from './types';

/** Gamify addendum 3.2: each retry rule as a statement. */

const missThenRight = (): Tries => answer(retry(answer(startTries(), false)), true);

describe('one appearance (RT-1, RT-2, RT-3, RT-8)', () => {
  it('RT-1: one immediate retry, then none', () => {
    const w1 = answer(startTries(), false);
    expect(canRetry(w1)).toBe(true);
    const w2 = answer(retry(w1), false);
    expect(canRetry(w2)).toBe(false);
    expect(retry(w2)).toBe(w2);
  });

  it('RT-2: a retry earns no XP', () => {
    expect(xpFor(answer(startTries(), true), 4)).toBe(4);
    expect(xpFor(missThenRight(), 4)).toBe(0);
    expect(xpFor(answer(startTries(), false), 4)).toBe(0);
    expect(xpFor(startTries(), 4)).toBe(0);
  });

  it('RT-3: a retry never counts as first-try right', () => {
    expect(reported(missThenRight())).toBe(false);
    expect(reported(answer(startTries(), true))).toBe(true);
    // Answering again once decided changes nothing.
    const right = answer(startTries(), true);
    expect(answer(right, false)).toBe(right);
  });

  it('RT-8: Show answer only after the retry is used and missed, once', () => {
    const w1 = answer(startTries(), false);
    expect(canShowAnswer(w1)).toBe(false);
    expect(showAnswer(w1)).toBe(w1);
    const w2 = answer(retry(w1), false);
    expect(canShowAnswer(w2)).toBe(true);
    const s = showAnswer(w2);
    expect(s.shown).toBe(true);
    expect(canShowAnswer(s)).toBe(false);
  });

  it('shows the Answer row at the first miss and after Show answer, not in W2', () => {
    const w1 = answer(startTries(), false);
    const w2 = answer(retry(w1), false);
    expect(showsAnswerRow(w1)).toBe(true);
    expect(showsAnswerRow(w2)).toBe(false);
    expect(showsAnswerRow(showAnswer(w2))).toBe(true);
    expect(showsAnswerRow(answer(startTries(), true))).toBe(false);
  });

  it('RT-9: rotate moves place i to (i + 1) mod n, so the right answer always moves', () => {
    expect(rotate(['a', 'b', 'c', 'd'])).toEqual(['d', 'a', 'b', 'c']);
    for (let right = 0; right < 4; right++) {
      const xs = [0, 1, 2, 3];
      expect(rotate(xs).indexOf(right)).toBe((right + 1) % 4);
    }
  });
});

describe('the re-queue and review do not change (RT-4, RT-5)', () => {
  const a: Exercise = { kind: 'build', word: 'باب', gloss: 'door', extra: [] };
  const b: Exercise = { kind: 'build', word: 'بيت', gloss: 'house', extra: [] };

  it('RT-4: a miss then a right retry advances the run exactly as a plain miss', () => {
    const viaRetry = advance(startRun([a, b]), reported(missThenRight()));
    const plain = advance(startRun([a, b]), false);
    expect(viaRetry).toEqual(plain);
    expect(viaRetry.report).toBe(true);
    expect(viaRetry.state.queue.map((q) => [q.key, q.retry])).toEqual([
      ['0', false],
      ['1', false],
      ['0r', true],
    ]);
  });

  beforeEach(() => {
    localStorage.clear();
    resetReview();
  });

  it('RT-5: review records a miss then a right retry as a plain miss', () => {
    const now = 1_800_000_000_000;
    recordResult(a, reported(missThenRight()), now);
    const viaRetry = loadReview()[itemKey(a)];
    resetReview();
    recordResult(a, false, now);
    expect(viaRetry).toEqual(loadReview()[itemKey(a)]);
    expect(viaRetry).toEqual({ step: 1, due: now, misses: 1 });
  });
});

describe('word-by-word items (RT-13, R-55)', () => {
  it('decides once, when the last word is set: a word right only on its retry makes the sentence a miss', () => {
    let s = startSentence();
    s = setWord(answerWord(s, true), false);
    s = answerWord(s, false);
    s = retryWord(s);
    s = answerWord(s, true);
    s = setWord(s, false);
    expect(s.done).toBe(false);
    s = setWord(answerWord(s, true), true);
    expect(s.done).toBe(true);
    expect(sentenceFirst(s)).toBe(false);
    expect(sentenceXp(s, 4)).toBe(0);
    // Decided once: setting again changes nothing.
    expect(setWord(s, true)).toBe(s);
  });

  it('gives the item its XP when every word passes its first check', () => {
    let s = startSentence();
    for (const last of [false, false, true]) s = setWord(answerWord(s, true), last);
    expect(sentenceFirst(s)).toBe(true);
    expect(sentenceXp(s, 4)).toBe(4);
  });

  it('a word missed, retried, missed, shown and filled in is a miss; each word has one retry', () => {
    let s = startSentence();
    s = answerWord(s, false);
    s = answerWord(retryWord(s), false);
    expect(retryWord(s).words.at(-1)!.phase).toBe('wrong');
    s = showWord(s);
    s = setWord(s, true);
    expect(sentenceFirst(s)).toBe(false);
  });

  it('a word filled in before any check counts as a miss', () => {
    const s = setWord(startSentence(), true);
    expect(s.words[0]).toMatchObject({ first: false, n: 1 });
    expect(sentenceFirst(s)).toBe(false);
  });
});

describe('Done: endSentence (MER-02-flow 6.2, AF-6)', () => {
  /** One word right on its first check, and the next word not yet written. */
  const oneSet = () => setWord(answerWord(startSentence(), true), false);

  it('drops the untouched current word and decides the sentence', () => {
    const s = endSentence(oneSet());
    expect(s.done).toBe(true);
    expect(s.words).toHaveLength(1);
    expect(sentenceFirst(s)).toBe(true);
    expect(sentenceXp(s, 10)).toBe(10);
  });

  it('leaves an empty sentence as it is: not done, not first-try right', () => {
    const s = startSentence();
    expect(endSentence(s)).toBe(s);
    expect(endSentence(s).done).toBe(false);
    expect(sentenceFirst(endSentence(s))).toBe(false);
  });

  it('is not offered while the current word has an answer (W1, R, W2 or S)', () => {
    const w1 = answerWord(oneSet(), false);
    expect(endSentence(w1)).toBe(w1);
    const r = retryWord(w1);
    expect(endSentence(r)).toBe(r);
    const w2 = answerWord(r, false);
    expect(endSentence(w2)).toBe(w2);
    const shown = showWord(w2);
    expect(endSentence(shown)).toBe(shown);
  });

  it('is first-try right only if every set word passed its first check', () => {
    const fixed = setWord(answerWord(retryWord(answerWord(startSentence(), false)), true), false);
    const s = endSentence(fixed);
    expect(s.done).toBe(true);
    expect(sentenceFirst(s)).toBe(false);
    expect(sentenceXp(s, 10)).toBe(0);
    const twoRight = endSentence(setWord(answerWord(oneSet(), true), false));
    expect(twoRight.words).toHaveLength(2);
    expect(sentenceFirst(twoRight)).toBe(true);
  });

  it('decides once: a second endSentence or a setWord changes nothing (R-55)', () => {
    const s = endSentence(oneSet());
    expect(endSentence(s)).toBe(s);
    expect(setWord(s, true)).toBe(s);
    expect(answerWord(s, false)).toBe(s);
  });
});

describe('match (RT-16, R-55)', () => {
  it('is right only with no mistakes, and offers Show answer from the second mistake while the board is open', () => {
    expect(matchReported(0)).toBe(true);
    expect(matchReported(1)).toBe(false);
    expect([0, 1, 2, 5].map((m) => matchOffersShowAnswer(m, false))).toEqual([false, false, true, true]);
    expect(matchOffersShowAnswer(5, true)).toBe(false);
  });
});

describe('combo (addendum 4.1)', () => {
  it('adds one for a right first answer and goes back to 0 for a miss', () => {
    expect(nextCombo(0, true)).toBe(1);
    expect(nextCombo(4, true)).toBe(5);
    expect(nextCombo(7, false)).toBe(0);
  });
});

describe('no Claude API in explanations (RT-15)', () => {
  it('explain.ts and ExplainSlip.tsx import nothing from src/ai and make no request', () => {
    for (const f of ['explain.ts', 'ExplainSlip.tsx']) {
      const src = readFileSync(`src/exercises/${f}`, 'utf8');
      const imports = [...src.matchAll(/from '([^']+)'/g)].map((m) => m[1]);
      expect(
        imports.filter((i) => i.includes('/ai')),
        f,
      ).toEqual([]);
      expect(src, f).not.toMatch(/\bfetch\(|XMLHttpRequest|anthropic/);
    }
  });
});
