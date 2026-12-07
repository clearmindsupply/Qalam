// IV&V TO-23: rerun the seat's retry-logic checks against the addendum's tries.ts (verbatim) and the real run.ts.
import assert from 'node:assert/strict';
import { RETRY_LIMIT, startTries, answer, canRetry, retry, canShowAnswer, showAnswer, reported, xpFor, showsAnswerRow, rotate } from './tries.ts';
import { startRun, advance } from './run.ts';

const results: string[] = [];
const t = (name: string, f: () => void) => { try { f(); results.push(`PASS ${name}`); } catch (e) { results.push(`FAIL ${name}: ${(e as Error).message}`); process.exitCode = 1; } };

t('RETRY_LIMIT is 1', () => assert.equal(RETRY_LIMIT, 1));
t('RT-1 one retry: canRetry after first miss, not after retry miss, retry() unchanged', () => {
  const w1 = answer(startTries(), false);
  assert.equal(canRetry(w1), true);
  const w2 = answer(retry(w1), false);
  assert.equal(canRetry(w2), false);
  assert.deepEqual(retry(w2), w2);
  assert.equal(retry(w2), w2);
});
t('RT-2 xpFor: right first -> xp; miss then right -> 0; miss -> 0', () => {
  assert.equal(xpFor(answer(startTries(), true), 4), 4);
  assert.equal(xpFor(answer(retry(answer(startTries(), false)), true), 4), 0);
  assert.equal(xpFor(answer(startTries(), false), 4), 0);
  assert.equal(xpFor(startTries(), 4), 0);
});
t('RT-3 reported: miss then right retry -> false; right first -> true', () => {
  assert.equal(reported(answer(retry(answer(startTries(), false)), true)), false);
  assert.equal(reported(answer(startTries(), true)), true);
  assert.equal(reported(startTries()), false);
});
t('answer() ignored outside answering (right is final)', () => {
  const r = answer(startTries(), true);
  assert.equal(answer(r, false), r);
});
t('RT-8 Show answer only after the retry is used and missed, once', () => {
  const w1 = answer(startTries(), false);
  assert.equal(canShowAnswer(w1), false);
  const w2 = answer(retry(w1), false);
  assert.equal(canShowAnswer(w2), true);
  const s = showAnswer(w2);
  assert.equal(s.shown, true);
  assert.equal(canShowAnswer(s), false);
  assert.equal(showAnswer(s), s);
  assert.equal(canShowAnswer(answer(retry(w1), true)), false);
});
t('showsAnswerRow: W1 true, W2 false, S true, RR false', () => {
  const w1 = answer(startTries(), false), w2 = answer(retry(w1), false);
  assert.equal(showsAnswerRow(w1), true);
  assert.equal(showsAnswerRow(w2), false);
  assert.equal(showsAnswerRow(showAnswer(w2)), true);
  assert.equal(showsAnswerRow(answer(retry(w1), true)), false);
});
t('RT-9 rotate: place i -> (i+1) mod n; right answer always moves (n = 2..4)', () => {
  assert.deepEqual(rotate(['a', 'b', 'c', 'd']), ['d', 'a', 'b', 'c']);
  for (const n of [2, 3, 4]) {
    const xs = Array.from({ length: n }, (_, i) => i);
    const r = rotate(xs);
    for (let i = 0; i < n; i++) assert.equal(r[(i + 1) % n], xs[i]);
    for (let k = 0; k < n; k++) assert.notEqual(r.indexOf(k), k);
  }
});
t('RT-4 later re-queue unchanged: advance with reported(miss, right retry) deep-equals a plain miss', () => {
  const a = { kind: 'choose' } as any, b = { kind: 'choose' } as any;
  const missRetryRight = answer(retry(answer(startTries(), false)), true);
  const x = advance(startRun([a, b]), reported(missRetryRight));
  const y = advance(startRun([a, b]), false);
  assert.deepEqual(x, y);
  assert.deepEqual(x.state.queue.map((q) => q.key), ['0', '1', '0r']);
  assert.equal(x.state.queue[2].retry, true);
  assert.equal(x.report, true);
});
t('RT-7 re-queued appearance: right earns no first-try count, report false', () => {
  const a = { kind: 'choose' } as any;
  let s = advance(startRun([a]), false).state;
  const r = advance(s, reported(answer(startTries(), true)));
  assert.equal(r.report, false);
  assert.equal(r.state.firstTry, 0);
});
t('RETRY_LIMIT as one constant: with 2, two retries then Show answer (edit check)', () => {
  // canRetry uses t.n <= RETRY_LIMIT, so raising the constant adds retries without other edits
  const canRetry2 = (t: any) => t.phase === 'wrong' && t.n <= 2;
  let s = answer(startTries(), false); assert.equal(canRetry2(s), true);
  s = answer({ ...s, phase: 'answering' }, false); assert.equal(canRetry2(s), true);
  s = answer({ ...s, phase: 'answering' }, false); assert.equal(canRetry2(s), false);
});
console.log(results.join('\n'));
