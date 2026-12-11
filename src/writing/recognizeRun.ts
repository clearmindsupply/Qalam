import { MODULES } from '../course';
import type { Stroke } from '../ink/types';
import { arabic } from '../script/arabic';
import type { ScriptConfig } from '../script/types';
import {
  RECOGNIZE,
  recognizeSteps,
  scopeFor,
  type RecognizeDeps,
  type RecognizePolicy,
  type Recognition,
  type RecognizeStep,
  type VocabScope,
} from './recognize';
import { scoreWriting, type WriteMode } from './scorer';
import { cachedModel, layoutOf, wordModel, type LayoutFor } from './wordModel';

/**
 * The recognizer as WritingExercise runs it on a miss (TO-28 Q4, "How TO-31 should run it"): one
 * scorer call per macrotask, with setTimeout(0) between them, so the pen is never held up for more
 * than one call; cancelled when the pen goes down. It resolves to the Naming and nothing else: it
 * never sets, accepts or scores the learner's answer.
 *
 * Wiring (for the PM): after a miss is shown, call recognizeMiss with the missed ink, the item's
 * texts, every target the ink was just scored against, the same layout, mode and pass score; on a
 * pen down, cancel(); when it resolves with a word, pass it to explain() as `wrote`.
 */

export interface MissInput {
  /** The ink that missed */
  strokes: readonly Stroke[];
  /** The item's own texts: its text and every accepted answer (whole sentences are split into words) */
  targets: readonly string[];
  /** The targets the ink was just scored against and missed: never named, never even scored */
  exclude: readonly string[];
  /** The slot layout: the pad's LineLayout, or a function giving each word its slot's layout */
  layout: LayoutFor;
  mode: WriteMode;
  passScore: number;
  /** Arabic unless given */
  script?: ScriptConfig;
  /** scopeFor(targets, MODULES) unless given */
  scope?: VocabScope;
  /** RECOGNIZE unless given */
  policy?: RecognizePolicy;
}

export interface MissResult extends Recognition {
  /** From the call to the result, ms */
  wallMs: number;
  /** Time spent in the run's own steps, ms */
  busyMs: number;
  /** The longest single step, ms: how long the pen could have waited at most */
  maxStepMs: number;
  /** Macrotasks used */
  steps: number;
  /** Word models built during the run (not built in idle time beforehand) */
  built: number;
}

export interface MissRun {
  /** The naming, or null when the run was cancelled or failed */
  result: Promise<MissResult | null>;
  /** Stop the run (the pen went down). Safe to call at any time, more than once. */
  cancel(): void;
}

/** Run fn in a later macrotask; returns a function that stops it. */
export type Next = (fn: () => void) => () => void;

const nextTask: Next = (fn) => {
  const id = setTimeout(fn, 0);
  return () => clearTimeout(id);
};

const ranking = new WeakMap<ScriptConfig, ScriptConfig>();

/**
 * The script the recognizer scores candidates with: the same script, without its look-alike
 * letter check. That check re-fits the ink to every sibling of a single letter (ب, ت, ث) to word
 * a hint and cap a look-alike below the pass score; for ranking candidates it only repeats what
 * the dot check already says (every look-alike group differs in its dots, and a word is named
 * only at 95 or more), and it makes a letter candidate cost three to five fits instead of one.
 * Measured on all 33 written letters of Alif Baa: the same naming with and without it, at a
 * third of the time for the ب and ج groups (TO-31 report). Acceptance never uses this.
 */
export function rankingScript(script: ScriptConfig): ScriptConfig {
  let s = ranking.get(script);
  if (!s) {
    s = { ...script, confusables: [] };
    ranking.set(script, s);
  }
  return s;
}

/** The scorer and the model cache, for one miss. */
export function missDeps(input: MissInput): RecognizeDeps {
  const script = input.script ?? arabic;
  const scoring = rankingScript(script);
  return {
    has: (t) => !!cachedModel(t, script),
    model: (t) => wordModel(t, input.layout, script),
    score: (strokes, t) => {
      const r = scoreWriting({
        strokes: strokes as Stroke[],
        text: t,
        layout: layoutOf(input.layout, t, script),
        script: scoring,
        mode: input.mode,
        passScore: input.passScore,
      });
      return r && { text: t, score: r.score, precision: r.precision, recall: r.recall };
    },
  };
}

/**
 * Name the course word the missed ink shows, if the recognizer is confident, without blocking the
 * pen. Every step (one scorer call, or one word model not yet built) runs in its own macrotask.
 * `env` replaces the scorer, the models and the scheduler (unit tests).
 */
export function recognizeMiss(input: MissInput, env: { deps?: RecognizeDeps; next?: Next; now?: () => number } = {}): MissRun {
  const now = env.now ?? (() => performance.now());
  const next = env.next ?? nextTask;
  const start = now();
  const scope = input.scope ?? scopeFor(input.targets, MODULES);
  const steps = recognizeSteps(input.strokes, scope, input.exclude, env.deps ?? missDeps(input), input.policy ?? RECOGNIZE);
  let stop: (() => void) | null = null;
  let over = false;
  let finish!: (r: MissResult | null) => void;
  const result = new Promise<MissResult | null>((r) => (finish = r));
  const stats = { busyMs: 0, maxStepMs: 0, steps: 0, built: 0 };
  const end = (r: MissResult | null) => {
    if (over) return;
    over = true;
    stop?.();
    stop = null;
    finish(r);
  };
  const tick = () => {
    stop = null;
    if (over) return;
    const t0 = now();
    let r: IteratorResult<RecognizeStep, Recognition>;
    try {
      r = steps.next();
    } catch (e) {
      console.error('Recognizer step failed', e);
      return end(null);
    }
    const ms = now() - t0;
    stats.busyMs += ms;
    stats.maxStepMs = Math.max(stats.maxStepMs, ms);
    stats.steps++;
    if (r.done) return end({ ...r.value, ...stats, wallMs: now() - start });
    if (r.value.kind === 'model') stats.built++;
    stop = next(tick);
  };
  stop = next(tick);
  return {
    result,
    cancel() {
      end(null);
    },
  };
}
