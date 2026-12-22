import { MODULES } from '../course';
import type { Stroke } from '../ink/types';
import { arabic } from '../script/arabic';
import type { ScriptConfig } from '../script/types';
import { inkShape, nameWord, rankScope, RECOGNIZE, scopeFor, type Naming, type RecognizePolicy, type Scored } from './recognize';
import { missDeps, nextTask } from './recognizeRun';
import type { WriteMode } from './scorer';
import { layoutOf, modelBuildMs, type LayoutFor } from './wordModel';

/**
 * Gate G1 on a single-word pad (ruling R-113, TO-42C). The scorer decides; G1 can only turn an
 * accept into a miss, never a miss into an accept, and never changes a score. When the scorer
 * accepts the ink, the lesson-scope recognizer is asked which course word the ink is, the target
 * not excluded (TO-42A item B's G1: shortlist 3, score 95, margin 10). If it confidently names a
 * course word that is none of the item's accepted answers, the pad refuses the ink as that word.
 * A word that is the target with letters after it is named with a smaller margin (O-2, R-126; see
 * EXTRA_LETTERS_MARGIN).
 *
 * Two holds keep a correct answer from being refused (TO-42C fix round 1, R-135):
 * - A word is named only when it also scores above the target's own accept score. When the prefilter
 *   leaves the target off the shortlist, the shortlist alone could name a word under it (F-1: أمي as في).
 * - Between the two letters of a ScriptConfig baseline pair (ر and د, ز and ذ), a letter is named only when
 *   the ink's body ends on that letter's side of the pad's baseline (F-2: ز with a long flat tail as ذ).
 *
 * The grade never waits more than PAD_GATE_BUDGET ms past the scorer's accept (R-97, R-113): the
 * recognizer runs one step per macrotask (a scorer call, or a word model not built yet), a step is
 * started only when the time it is expected to take still fits before the deadline, and a timer
 * ends the wait at the deadline. When the recognizer has not answered by then, the scorer's grade
 * stands. The flow line never asks: R-113 keeps it ungated.
 *
 * The answer is often known without any scorer call. The target's own score is the accept's (the
 * recognizer scores candidates with the same scorer, without the look-alike letter check, which only
 * ever lowers a score below the pass score), so when the target is on the shortlist and scored more
 * than 100 minus the margin, no other word can be named over it: the grade is given at once.
 *
 * Pure except for what `deps` brings: the models, the scorer, the clock, the yield and the timer.
 */

/** How long a pad grade may wait for G1 past the scorer's accept, ms (R-113). */
export const PAD_GATE_BUDGET = 400;

/** A step is started only if this many times its expected time still fits before the deadline. */
export const STEP_MARGIN = 1.25;

/** The expected time of one word model when none has been timed yet, ms (TO-28: about 27 ms). */
export const DEFAULT_BUILD_MS = 30;

/**
 * O-2 (R-126, TO-42C item E): ink of a course word that is the target with letters after it (أسلوبها
 * for أسلوب) passes the scorer, whose free fit scales the whole ink onto the target, at 86 to 92, and
 * the recognizer scores the longer word 95 to 100: 8 or 9 points, under G1's margin of 10. Such a word
 * is named with this smaller margin. Measured on TO-42A item B's probes at both pad sizes: it refuses
 * every O-2 ink, no correct ink of the 455 targets, and the closest correct ink scored its longer word 3
 * points under its own score.
 */
export const EXTRA_LETTERS_MARGIN = 6;

export interface PadGateDeps {
  /** The word's model, built now (synchronously) when it is not cached */
  model(text: string): import('./recognize').WordModel;
  /** Whether the word's model is cached */
  has(text: string): boolean;
  /** scoreWriting for one candidate (the item's mode and pass score, the word's pad layout) */
  score(strokes: readonly Stroke[], text: string): Scored | null;
  /** Resolves on the next macrotask */
  yieldNow(): Promise<void>;
  /** A clock in ms (performance.now in the app) */
  now(): number;
  /** Run fn once, ms from now; returns a function that stops it */
  after(fn: () => void, ms: number): () => void;
}

export interface PadGateInput {
  strokes: readonly Stroke[];
  /** Every accepted text of the item: G1 never refuses the ink as one of these */
  accepted: readonly string[];
  /** The text the scorer accepted the ink as, with the accept's score, precision and recall */
  target: string;
  score: number;
  precision: number;
  recall: number;
  /** When the scorer accepted, on deps.now()'s clock */
  acceptedAt: number;
  /** How long the accept's scorer call took, ms: what one more scorer call on this ink is expected to take */
  scoreMs: number;
  /** The words compared, nearest first (scopeFor(accepted, MODULES).lesson) */
  scope: readonly string[];
  /** RECOGNIZE unless given (its first scope's list is `scope`) */
  policy?: RecognizePolicy;
  /** EXTRA_LETTERS_MARGIN unless given; null turns the O-2 rule off (G1 alone) */
  extraMargin?: number | null;
  /**
   * How far the ink's body reaches below the target's pad baseline, in ems of the target's layout, and the
   * script's baseline pairs: a letter of a pair is named for the other only from its own side of the line.
   * Left out: no pair check.
   */
  baseline?: { depthEm: number; pairs: ScriptConfig['baselinePairs'] };
  /** PAD_GATE_BUDGET unless given */
  budgetMs?: number;
  /** What building one word model is expected to take, ms (modelBuildMs() in the app) */
  buildMs?: number;
}

/**
 * - refused: the recognizer named another course word; the pad marks the ink wrong.
 * - passed: the recognizer answered within the budget and named no other word.
 * - sure: no other word could be named over the target's score; graded at once, no scorer call.
 * - late: the recognizer did not answer within the budget; the scorer's grade stands.
 */
export type GateOutcome = 'refused' | 'passed' | 'sure' | 'late';

/** Why a grade was given by the scorer alone. */
export type LateWhy =
  /** Models not built yet: building them and scoring would not fit, so nothing was started */
  | 'models'
  /** The next step (a model or a scorer call) would not fit before the deadline */
  | 'step'
  /** The timer ran out while a step waited its turn */
  | 'timer'
  /** The last step ran past the deadline, so its answer came late and was not used */
  | 'overrun'
  /** A step threw */
  | 'error';

/** Why a word the shortlist would name was kept back (fix round 1): under the target's own score, or from the wrong side of a baseline pair. */
export type HeldWhy = 'target' | 'pair';

export interface GateResult extends Naming {
  outcome: GateOutcome;
  late: LateWhy | null;
  /** A naming kept back, and why (the word is then null; best and runnerUp still say what was scored) */
  held: HeldWhy | null;
  /** The word was named as the target with letters after it (EXTRA_LETTERS_MARGIN), not by G1's margin */
  extra: boolean;
  shortlist: string[];
  /** Scorer calls made */
  calls: number;
  /** Word models built during the run */
  built: number;
  /** From the scorer's accept to the decision, ms */
  waitMs: number;
}

export interface GateRun {
  /** The decision, or null when the run was cancelled (the item closed) */
  result: Promise<GateResult | null>;
  cancel(): void;
}

/** Run G1 for one accept. The call returns at once; the result comes by the deadline at the latest. */
export function padGate(input: PadGateInput, deps: PadGateDeps): GateRun {
  const policy = input.policy ?? RECOGNIZE;
  const budget = input.budgetMs ?? PAD_GATE_BUDGET;
  const deadline = input.acceptedAt + budget;
  let settled = false;
  let resolve!: (r: GateResult | null) => void;
  const result = new Promise<GateResult | null>((r) => (resolve = r));
  let calls = 0,
    built = 0,
    shortlist: string[] = [];
  const extraMargin = input.extraMargin === undefined ? EXTRA_LETTERS_MARGIN : input.extraMargin;
  const none: Naming = { word: null, best: null, runnerUp: null, margin: 0 };
  let stopTimer = () => {};
  const end = (outcome: GateOutcome, late: LateWhy | null = null, naming: Naming = none, extra = false, held: HeldWhy | null = null) => {
    if (settled) return;
    settled = true;
    stopTimer();
    resolve({ ...naming, outcome, late, extra, held, shortlist, calls, built, waitMs: deps.now() - input.acceptedAt });
  };
  stopTimer = deps.after(() => end('late', 'timer'), Math.max(0, deadline - deps.now()));
  /** Whether a step expected to take `ms` still fits before the deadline. */
  const fits = (ms: number) => deps.now() + STEP_MARGIN * ms <= deadline;

  const run = async () => {
    const words = [...new Set([input.target, ...input.scope])];
    const missing = words.filter((w) => !deps.has(w));
    let buildEst = Math.max(1, input.buildMs ?? DEFAULT_BUILD_MS);
    let scoreEst = Math.max(1, input.scoreMs);
    // Building every missing model and then scoring would not fit: the scorer's grade stands now.
    if (missing.length && !fits(missing.length * buildEst + (policy.size - 1) * scoreEst)) return end('late', 'models');
    for (const w of missing) {
      if (!fits(buildEst)) return end('late', 'step');
      await deps.yieldNow();
      if (settled) return;
      if (!fits(buildEst)) return end('late', 'step');
      const t0 = deps.now();
      deps.model(w);
      built++;
      buildEst = Math.max(buildEst, deps.now() - t0);
    }
    const ink = inkShape(input.strokes);
    if (!ink) return end('passed');
    shortlist = rankScope(
      ink,
      words.map((w) => deps.model(w)),
      policy,
    )
      .slice(0, policy.size)
      .map((r) => r.text);
    const own: Scored = { text: input.target, score: input.score, precision: input.precision, recall: input.recall };
    // The target is compared by its own accept score; over 100 minus the margin, nothing can be named over
    // it (the smaller O-2 margin when the scope has a word that is the target with letters after it).
    const longer = extraMargin !== null && words.some((w) => w !== input.target && w.startsWith(input.target));
    const margin = longer ? Math.min(policy.minMargin, extraMargin) : policy.minMargin;
    // A word must also score above the target's own score: at 100, nothing can.
    if ((shortlist.includes(input.target) && input.score > 100 - margin) || input.score >= 100) return end('sure');
    const scored: Scored[] = [];
    for (const t of shortlist) {
      if (t === input.target) {
        scored.push(own);
        continue;
      }
      if (!fits(scoreEst)) return end('late', 'step');
      await deps.yieldNow();
      if (settled) return;
      if (!fits(scoreEst)) return end('late', 'step');
      const t0 = deps.now();
      const s = deps.score(input.strokes, t);
      calls++;
      scoreEst = Math.max(scoreEst, deps.now() - t0);
      if (s) scored.push(s);
    }
    let naming = nameWord(scored, policy);
    let extra = false;
    if (!naming.word && longer) {
      // O-2: the target with letters after it, named with the smaller margin.
      const n = nameWord(scored, { minScore: policy.minScore, minMargin: extraMargin ?? policy.minMargin });
      if (n.word && n.word !== input.target && n.word.startsWith(input.target)) {
        naming = n;
        extra = true;
      }
    }
    let held: HeldWhy | null = null;
    if (naming.word && naming.word !== input.target) {
      // F-1: never named under the target's own accept score (the target may be off the shortlist).
      if (!naming.best || naming.best.score <= input.score) held = 'target';
      // F-2: one letter of a baseline pair for the other only from that letter's side of the line.
      else if (input.baseline && !pairSideAgrees(input.target, naming.word, input.baseline)) held = 'pair';
      if (held) {
        naming = { ...naming, word: null };
        extra = false;
      }
    }
    // An answer after the deadline is not used: the grade is the scorer's, as the budget says.
    if (deps.now() > deadline) return end('late', 'overrun', naming, extra, held);
    end(naming.word && !input.accepted.includes(naming.word) ? 'refused' : 'passed', null, naming, extra, held);
  };
  run().catch((e) => {
    console.error('Pad gate failed', e);
    end('late', 'error');
  });
  return {
    result,
    cancel() {
      if (settled) return;
      settled = true;
      stopTimer();
      resolve(null);
    },
  };
}

/**
 * Whether naming `named` for `target` agrees with where the ink's body ends (F-2): true unless the two are
 * the two letters of one baseline pair and the ink ends on the target's side of the line.
 */
export function pairSideAgrees(target: string, named: string, b: { depthEm: number; pairs: ScriptConfig['baselinePairs'] }): boolean {
  const pair = b.pairs.pairs.find(([below, on]) => (target === below && named === on) || (target === on && named === below));
  if (!pair) return true;
  const below = b.depthEm >= b.pairs.depthEm;
  return named === pair[0] ? below : !below;
}

/**
 * How far the ink's body reaches below a baseline, in ems: dot-like strokes (small against the whole ink's
 * height, and short: inkShape's rule) are left out, so a dot written low does not count.
 */
export function bodyDepthEm(strokes: readonly Stroke[], baseline: number, em: number): number {
  const live = strokes.filter((s) => s.points.length);
  if (!live.length || em <= 0) return 0;
  let y0 = Infinity,
    y1 = -Infinity;
  for (const s of live)
    for (const p of s.points) {
      y0 = Math.min(y0, p.y);
      y1 = Math.max(y1, p.y);
    }
  const H = Math.max(1, y1 - y0);
  let bottom = -Infinity;
  for (const s of live) {
    let x0 = Infinity,
      x1 = -Infinity,
      sy0 = Infinity,
      sy1 = -Infinity,
      len = 0;
    s.points.forEach((p, i) => {
      x0 = Math.min(x0, p.x);
      x1 = Math.max(x1, p.x);
      sy0 = Math.min(sy0, p.y);
      sy1 = Math.max(sy1, p.y);
      if (i) len += Math.hypot(p.x - s.points[i - 1].x, p.y - s.points[i - 1].y);
    });
    const dot = Math.max(x1 - x0, sy1 - sy0) < 0.22 * H && len < 0.35 * H;
    if (!dot) bottom = Math.max(bottom, sy1);
  }
  if (bottom === -Infinity) bottom = y1;
  return (bottom - baseline) / em;
}

// ---------- the app's run, and its log ----------

/** One gate decision, for the test hooks and the measurements (TO-42C item C). */
export interface GateLogEntry extends Omit<GateResult, 'best' | 'runnerUp'> {
  target: string;
  score: number;
  scoreMs: number;
  best: string | null;
  bestScore: number | null;
  runnerUp: string | null;
  runnerUpScore: number | null;
  /** performance.now() at the accept */
  at: number;
}

const LOG_MAX = 2000;
/** The last decisions, oldest first (window.__qalam.padGateLog). */
export const padGateLog: GateLogEntry[] = [];

/**
 * The lesson scope's model builds as items open, oldest first (window.__qalam.scopeBuildLog): the
 * scope's size, the models built, and the ms from the item opening to the last model (TO-42C item C).
 */
export const scopeBuildLog: { words: number; built: number; ms: number; at: number }[] = [];

export interface PadCheck {
  strokes: readonly Stroke[];
  /** The item's accepted texts (its text and every answer) */
  accepted: readonly string[];
  target: string;
  score: number;
  precision: number;
  recall: number;
  scoreMs: number;
  /** performance.now() at the accept */
  acceptedAt: number;
  /** The pad's layout: each candidate is laid out on it as the pad lays out a target */
  layout: LayoutFor;
  mode: WriteMode;
  passScore: number;
  script?: ScriptConfig;
  budgetMs?: number;
  /** Replaces the scorer, the models, the yield, the clock or the timer (tests and probes) */
  deps?: Partial<PadGateDeps>;
}

/** Parts of the app's deps a browser test has replaced (window.__qalam.stubPadGate), or null. */
let stubbed: Partial<PadGateDeps> | null = null;

/** Test hook: replace parts of the deps every later pad check uses (a slow recognizer, TO-42C F); null puts them back. */
export function stubPadGate(deps: Partial<PadGateDeps> | null) {
  stubbed = deps;
}

/** G1 as WritingExercise runs it at Check: the real scorer and model cache, the lesson scope of the item's texts. */
export function gatePad(c: PadCheck): GateRun {
  const script = c.script ?? arabic;
  const tl = layoutOf(c.layout, c.target, script);
  const base = missDeps({
    strokes: c.strokes,
    targets: c.accepted,
    exclude: [],
    layout: c.layout,
    mode: c.mode,
    passScore: c.passScore,
    script,
  });
  const deps: PadGateDeps = {
    model: base.model,
    has: base.has ?? (() => false),
    score: base.score,
    yieldNow: nextTask,
    now: () => performance.now(),
    after: (fn, ms) => {
      const h = setTimeout(fn, ms);
      return () => clearTimeout(h);
    },
    ...stubbed,
    ...c.deps,
  };
  const run = padGate(
    {
      strokes: c.strokes,
      accepted: c.accepted,
      target: c.target,
      score: c.score,
      precision: c.precision,
      recall: c.recall,
      acceptedAt: c.acceptedAt,
      scoreMs: c.scoreMs,
      scope: scopeFor(c.accepted, MODULES).lesson,
      budgetMs: c.budgetMs,
      buildMs: modelBuildMs(),
      baseline: { depthEm: bodyDepthEm(c.strokes, tl.baseline, tl.fontSize), pairs: script.baselinePairs },
    },
    deps,
  );
  void run.result.then((r) => {
    if (!r) return;
    padGateLog.push({
      ...r,
      target: c.target,
      score: c.score,
      scoreMs: c.scoreMs,
      best: r.best?.text ?? null,
      bestScore: r.best?.score ?? null,
      runnerUp: r.runnerUp?.text ?? null,
      runnerUpScore: r.runnerUp?.score ?? null,
      at: c.acceptedAt,
    });
    if (padGateLog.length > LOG_MAX) padGateLog.splice(0, padGateLog.length - LOG_MAX);
  });
  return run;
}
