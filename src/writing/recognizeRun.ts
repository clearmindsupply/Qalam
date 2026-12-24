import { MODULES } from '../course';
import type { Stroke } from '../ink/types';
import { arabic } from '../script/arabic';
import type { ScriptConfig } from '../script/types';
import { RECOGNIZE, recognize, scopeFor, type RecognizeDeps, type RecognizePolicy, type Recognition, type VocabScope } from './recognize';
import { scoreWriting, type WriteMode } from './scorer';
import { cachedModel, layoutOf, wordModel, type LayoutFor } from './wordModel';

/**
 * The recognizer as WritingExercise runs it on a miss (TO-28 Q4, "How TO-31 should run it"):
 * recognize() with the real scorer, the cached word models and a yield to the next macrotask
 * (setTimeout 0) before every scorer call, so the pen is never held up for more than one call;
 * cancelled when the pen goes down. It resolves to the Naming and nothing else: it never sets,
 * accepts or scores the learner's answer.
 *
 * Wiring (for the PM), either way:
 * - `recognize(strokes, scopeFor(texts, MODULES), missed, missDeps(input), RECOGNIZE, controller.signal)`
 *   with an AbortController the pad aborts on pen down, or
 * - `recognizeMiss(input)`, which does the same and gives `cancel()` and timings.
 * Call it after a miss is shown, with the missed ink, the item's texts, every target the ink was
 * just scored against, the same layout, mode and pass score; when it resolves with a word, pass
 * it to explain() as `wrote`. Start buildModelsIdle(scopeFor(texts, MODULES).lesson, ...) when the
 * item opens, so the models are ready by the first miss.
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

/** Resolves on the next macrotask. */
export const nextTask = () => new Promise<void>((r) => setTimeout(r, 0));

const ranking = new WeakMap<ScriptConfig, ScriptConfig>();

/**
 * The script the recognizer scores candidates with: the same script, without its look-alike
 * letter check. That check re-fits the ink to every sibling of a single letter (ب, ت, ث) to word
 * a hint and cap a look-alike below the pass score; for ranking candidates it only repeats what
 * the dot check already says (every look-alike group differs in its dots, and a word is named
 * only at 95 or more), and it makes a letter candidate cost three to five fits instead of one.
 * Measured on all 33 written letters of Alif Baa: the same naming with and without it, at a
 * third of the time for the ب and ج groups (TO-31 report). Acceptance never uses this.
 * It also leaves out the last-letter check (TO-56), which re-fits passing ink to the word without its last
 * letter: G1 then weighs every candidate as it did before that check, against the target's accept score,
 * and a candidate costs one fit, so the gate's 400 ms budget is spent as before.
 */
export function rankingScript(script: ScriptConfig): ScriptConfig {
  let s = ranking.get(script);
  if (!s) {
    s = { ...script, confusables: [], withoutLastLetter: () => null };
    ranking.set(script, s);
  }
  return s;
}

/** The scorer and the model cache, for one miss. */
export function missDeps(input: MissInput): RecognizeDeps {
  const script = input.script ?? arabic;
  const scoring = rankingScript(script);
  return {
    yieldNow: nextTask,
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
 * pen. The call returns at once; every step after it (one scorer call, or one word model not yet
 * built) runs in its own macrotask. `env.deps` replaces the scorer, the models and the yield (tests).
 */
export function recognizeMiss(input: MissInput, env: { deps?: RecognizeDeps; now?: () => number } = {}): MissRun {
  const now = env.now ?? (() => performance.now());
  const base = env.deps ?? missDeps(input);
  const start = now();
  const stats = { busyMs: 0, maxStepMs: 0, steps: 0, built: 0 };
  let stepStart = start;
  const endStep = () => {
    const ms = now() - stepStart;
    stats.busyMs += ms;
    stats.maxStepMs = Math.max(stats.maxStepMs, ms);
    stats.steps++;
  };
  const deps: RecognizeDeps = {
    ...base,
    model: (t) => {
      if (base.has && !base.has(t)) stats.built++;
      return base.model(t);
    },
    yieldNow: async () => {
      endStep();
      await base.yieldNow();
      stepStart = now();
    },
  };
  const controller = new AbortController();
  const run = async (): Promise<MissResult | null> => {
    // Nothing runs inside the call itself: a pen down right after the miss costs nothing.
    await base.yieldNow();
    stepStart = now();
    const r = await recognize(
      input.strokes,
      input.scope ?? scopeFor(input.targets, MODULES),
      input.exclude,
      deps,
      input.policy ?? RECOGNIZE,
      controller.signal,
    );
    if (!r) return null;
    endStep();
    return { ...r, ...stats, wallMs: now() - start };
  };
  const result = run().catch((e) => {
    console.error('Recognizer run failed', e);
    return null;
  });
  return { result, cancel: () => controller.abort() };
}
