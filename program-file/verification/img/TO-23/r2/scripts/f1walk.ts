// IV&V TO-23 r2 (F-1, F-4): walk addendum v2's sentence-level machine (tries.ts extracted verbatim from 3.3)
// through the 3.3 component prose and the 4.1 Runner rules, with TO-21's real run.ts, itemXp and nextEntry.
import assert from 'node:assert/strict';
import * as T from '/tmp/ivv23r2/rt/tries';
import { startRun, advance, type RunState } from './src/exercises/run';
import { itemXp } from './src/course/stats';
import { nextEntry } from './src/course/review';
import { MODULES, partsOf } from './src/course/index';
import { splitWords } from './src/writing/sentence';
import type { Exercise, WriteExercise } from './src/exercises/types';

// A real three-word recall sentence from the course, and a one-tap item after it.
let sentence: WriteExercise | undefined;
let tap: Exercise | undefined;
for (const m of MODULES) for (const l of m.lessons) for (const p of partsOf(l)) for (const ex of l.parts[p.id] ?? []) {
  if (!sentence && ex.kind === 'write' && ex.mode === 'recall' && !ex.answers?.length && splitWords(ex.text).length === 3) sentence = ex;
  if (!tap && ex.kind === 'choose') tap = ex;
}
assert(sentence && tap);
const XP = itemXp(sentence);

/** Runner per 4.1: App's onAnswer only for a first appearance; combo per set run; session.xp from onAnswer (F-9). */
class RunnerModel {
  state: RunState; combo: number; sessionXp = 0; appCalls: boolean[] = []; review: unknown[] = []; pops = 0;
  constructor(set: Exercise[], combo: number) { this.state = startRun(set); this.combo = combo; }
  get cur() { return this.state.queue[this.state.pos]; }
  /** The exercise's onAnswer(ok) prop */
  onAnswer = (ok: boolean) => {
    if (this.cur.retry) return null;                         // re-queued appearance: no grant, combo as it is
    this.appCalls.push(ok);
    const xp = ok ? itemXp(this.cur.ex) : 0;                  // App: rewardAnswer
    this.sessionXp += xp;
    this.combo = ok ? this.combo + 1 : 0;
    if (xp > 0) this.pops++;                                 // 4.2: pop only when reward.xp > 0
    return { xp, combo: this.combo };
  };
  /** The exercise's onDone(ok) */
  onDone = (ok: boolean) => {
    const ex = this.cur.ex;
    const r = advance(this.state, ok);
    this.state = r.state;
    if (r.report) this.review.push(nextEntry(undefined, ok, 0)); // onResult: review only
    void ex;
  };
}

/** WritingExercise, two or more words, per addendum 3.3 (second paragraph) and the 3.7 Sentence word row. */
class SentenceModel {
  s = T.startSentence(); calls: { ok: boolean; at: string }[] = []; log: string[] = [];
  constructor(private words: number, private runner: RunnerModel) {}
  private set(at: string) {
    const last = this.s.words.length === this.words;           // the word completes the candidate
    const was = this.s.done;
    this.s = T.setWord(this.s, last);
    if (!was && this.s.done) { const ok = T.sentenceFirst(this.s); this.calls.push({ ok, at }); this.runner.onAnswer(ok); }
  }
  /** Check word: answerWord; a word right on its check is set at once (today's flow). */
  check(ok: boolean) { const k = this.s.words.length; this.s = T.answerWord(this.s, ok); this.log.push(`w${k} check ${ok ? 'right' : 'wrong'} -> ${T.canRetry(this.s.words[k - 1]) ? 'W1' : this.s.words[k - 1].phase === 'wrong' ? 'W2' : this.s.words[k - 1].n > 1 ? 'RR' : 'RF'}`); if (ok) this.set(`w${k} check`); }
  tryAgain() { this.s = T.retryWord(this.s); }
  showAnswer() { this.s = T.showWord(this.s); }
  skipWord() { this.set(`w${this.s.words.length} skip`); }
  continueFill() { this.set(`w${this.s.words.length} continue`); }  // W2 or S: Continue fills the word in
  finish() { this.runner.onDone(T.sentenceFirst(this.s)); }
}

type Out = { scenario: string; onAnswerCalls: string; appCalls: string; xp: number; sentenceXp: number; combo: number; firstTry: number; requeued: boolean; review: string; pops: number; words: string };
const out: Out[] = [];
function walk(name: string, comboBefore: number, steps: (c: SentenceModel) => void, requeuedAppearance = false) {
  const r = new RunnerModel([sentence!, tap!], comboBefore);
  if (requeuedAppearance) { r.onAnswer(false); r.onDone(false); r.onAnswer(true); r.onDone(true); r.appCalls = []; r.sessionXp = 0; r.review = []; r.combo = comboBefore; r.pops = 0; }
  const c = new SentenceModel(3, r);
  steps(c);
  const extra = c.calls.length; c.continueFill(); c.skipWord(); assert.equal(c.calls.length, extra, 'no second onAnswer after done');
  c.finish();
  out.push({ scenario: name, onAnswerCalls: JSON.stringify(c.calls), appCalls: JSON.stringify(r.appCalls), xp: r.sessionXp, sentenceXp: T.sentenceXp(c.s, XP), combo: r.combo,
    firstTry: r.state.firstTry, requeued: r.state.queue.some((q, i) => i >= 2 && q.ex === sentence), review: JSON.stringify(r.review), pops: r.pops,
    words: c.s.words.map((w) => `${w.first}/${w.n}${w.shown ? '/shown' : ''}`).join(' ') });
}

walk('A all words right first', 4, (c) => { c.check(true); c.check(true); c.check(true); });
walk('B word 2 wrong, right on its retry', 4, (c) => { c.check(true); c.check(false); c.tryAgain(); c.check(true); c.check(true); });
walk('C word 2 wrong twice, Show answer, Continue', 4, (c) => { c.check(true); c.check(false); c.tryAgain(); c.check(false); c.showAnswer(); c.continueFill(); c.check(true); });
walk("B' last word wrong, right on its retry", 4, (c) => { c.check(true); c.check(true); c.check(false); c.tryAgain(); c.check(true); });
walk("C' last word wrong twice, Show answer, Continue", 4, (c) => { c.check(true); c.check(true); c.check(false); c.tryAgain(); c.check(false); c.showAnswer(); c.continueFill(); });
walk('D word 1 Skip word before any check', 4, (c) => { c.skipWord(); c.check(true); c.check(true); });
walk('E re-queued appearance, all right', 4, (c) => { c.check(true); c.check(true); c.check(true); }, true);
for (const o of out) console.log(JSON.stringify(o));

// RT-13 as stated, and RT-16.
const res: string[] = [];
const t = (n: string, f: () => void) => { try { f(); res.push('PASS ' + n); } catch (e) { res.push('FAIL ' + n + ': ' + (e as Error).message); process.exitCode = 1; } };
t('RT-13 done false until last setWord; then sentenceFirst false, sentenceXp 0; second setWord unchanged', () => {
  let s = T.startSentence();
  s = T.setWord(T.answerWord(s, true), false); assert.equal(s.done, false);
  s = T.answerWord(s, false); s = T.retryWord(s); s = T.answerWord(s, true); s = T.setWord(s, false); assert.equal(s.done, false);
  s = T.answerWord(s, true); assert.equal(s.done, false); s = T.setWord(s, true); assert.equal(s.done, true);
  assert.equal(T.sentenceFirst(s), false); assert.equal(T.sentenceXp(s, 4), 0); assert.equal(T.setWord(s, true), s);
});
t('RT-13 every word passing: sentenceFirst true, item XP', () => {
  let s = T.startSentence();
  for (const last of [false, false, true]) s = T.setWord(T.answerWord(s, true), last);
  assert.equal(T.sentenceFirst(s), true); assert.equal(T.sentenceXp(s, 4), 4);
});
t('RT-13 missed, retried, missed, shown, filled in: false', () => {
  let s = T.startSentence(); s = T.answerWord(s, false); s = T.retryWord(s); s = T.answerWord(s, false); s = T.showWord(s); s = T.setWord(s, true);
  assert.equal(T.sentenceFirst(s), false); assert.equal(s.words[0].shown, true);
});
t('RT-13 one retry per word: retryWord after its retry is missed leaves it wrong', () => {
  let s = T.startSentence(); s = T.answerWord(s, false); s = T.retryWord(s); s = T.answerWord(s, false);
  const s2 = T.retryWord(s); assert.equal(s2.words[0].phase, 'wrong'); assert.equal(T.canShowAnswer(s2.words[0]), true);
});
t('sentenceFirst false before done even if all words so far right', () => { let s = T.startSentence(); s = T.setWord(T.answerWord(s, true), false); assert.equal(T.sentenceFirst(s), false); });
t('RT-16 matchReported only at 0; matchOffersShowAnswer only for >=2 while open', () => {
  assert.equal(T.matchReported(0), true); for (const m of [1, 2, 5]) assert.equal(T.matchReported(m), false);
  assert.equal(T.matchOffersShowAnswer(0, false), false); assert.equal(T.matchOffersShowAnswer(1, false), false);
  assert.equal(T.matchOffersShowAnswer(2, false), true); assert.equal(T.matchOffersShowAnswer(5, false), true); assert.equal(T.matchOffersShowAnswer(5, true), false);
});
console.log(res.join('\n'));
console.log('sentence', JSON.stringify(sentence.text), 'itemXp', XP);
