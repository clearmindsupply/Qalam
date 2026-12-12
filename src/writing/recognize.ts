import type { CourseModule } from '../course/types';
import { written } from '../course/vocab';
import type { Stroke } from '../ink/types';
import { splitWords } from './sentence';

/**
 * Names the course word a learner actually wrote, offline, when a written word misses its target
 * ("You wrote X", Charter A-3 AF-9). Interface and values from the TO-28 findings, Q4.
 *
 * It only ever names a word. It never sets, accepts or scores an answer: acceptance stays with the
 * per-target scorer in WritingExercise. It runs only after a miss, and the targets just missed are
 * never named.
 *
 * Recognition is two steps. A cheap shape prefilter ranks every word in scope by how its body
 * outline, proportions and dot count compare with the ink, and keeps a shortlist. The real scorer
 * then scores the shortlist, and a word is named only when the best score and its margin over the
 * runner-up clear the policy. On real handwriting that will be rare at first: it fails toward
 * saying nothing.
 *
 * Pure: no DOM, no canvas, no clock, no timers, no scorer inside. What needs the browser is passed
 * in (RecognizeDeps): the word models (wordModel.ts), the scorer and the yield to the next macrotask
 * (recognizeRun.ts builds them for the app). recognize() is async and cancellable (TO-28 fix round 1,
 * IV&V F-6): one scorer call per macrotask, stopped by an abort signal when the pen goes down.
 */

export type Pt = [number, number];

/** One course word as the recognizer knows it. Built from the font once per word and cached (wordModel.ts). */
export interface WordModel {
  text: string;
  /** Dots the scorer expects: getRefInfo(text, layout, script).dotCount */
  dots: number;
  /** Body box width over height */
  aspect: number;
  /** About 96 body skeleton points, normalised to the body box, packed x0 y0 x1 y1 ...: x and y in 0..1 */
  outline: Float32Array;
}

/** The same description, measured from the learner's ink. */
export interface InkShape {
  aspect: number;
  outline: Float32Array;
  /** Fewest and most dots the dot-like strokes can stand for (a dash may be two) */
  dots: [number, number];
}

/** Candidate words, nearest first. */
export interface VocabScope {
  lesson: readonly string[];
  module: readonly string[];
  course: readonly string[];
}

/** What scoreWriting says about one candidate, reduced to what ranking needs. */
export interface Scored {
  text: string;
  score: number;
  precision: number;
  recall: number;
}

export interface ShortlistPolicy {
  /** Scorer calls per scope tried */
  size: number;
  /** Cost per unit of log aspect difference */
  aspectWeight: number;
  /** Cost per dot outside the ink's dot range */
  dotWeight: number;
}

export interface NamePolicy {
  /** The best word's score must reach this */
  minScore: number;
  /** And beat the runner-up by this many score points */
  minMargin: number;
}

export interface RecognizePolicy extends ShortlistPolicy, NamePolicy {
  /** Scopes tried in order; the first that names a word wins */
  scopes: readonly (keyof VocabScope)[];
}

/** Shortlist values as pinned in RECOGNIZE (TO-28 fix round 1: size 3). */
export const DEFAULT_SHORTLIST: ShortlistPolicy = { size: 3, aspectWeight: 0.12, dotWeight: 0.06 };

/**
 * TO-28 "Recommended values for TO-31". The kill criterion fired on time (a whole lesson takes
 * about 1.5 s), so recognition is pruned to 3 scorer calls and names a word only above a high
 * margin. These are measured on synthetic ink; the cold run may lower them on Cal's own ink.
 */
export const RECOGNIZE: RecognizePolicy = {
  scopes: ['lesson'], // module and course: lower recall, more wrong namings, more time
  size: 3, // scorer calls: 97.2% recall at medium, 110 ms median, 164 ms max on the spike's host
  aspectWeight: 0.12,
  dotWeight: 0.06,
  minScore: 95, // the floor is what keeps words outside the scope from being named
  minMargin: 10, // the kill criterion's "high margin"
};

export interface RecognizeDeps {
  /** Cached WordModel for a word (canvas work lives in wordModel.ts) */
  model(text: string): WordModel;
  /** scoreWriting for one candidate: the item's mode and pass score, the word's slot layout */
  score(strokes: readonly Stroke[], text: string): Scored | null;
  /** Resolves on the next macrotask: () => new Promise((r) => setTimeout(r, 0)); awaited before every scorer call */
  yieldNow(): Promise<void>;
  /**
   * Whether the word's model is already built (TO-31's addition, optional). When given, recognize
   * also yields before each model it would have to build, so a model not built in idle time is
   * built one per macrotask too.
   */
  has?(text: string): boolean;
}

export interface Naming {
  /** The word named, or null when the recognizer is not confident */
  word: string | null;
  best: Scored | null;
  runnerUp: Scored | null;
  /** Best score minus runner-up score, in score points (100 when there is no runner-up) */
  margin: number;
}

export interface Recognition extends Naming {
  scope: keyof VocabScope | null;
  shortlist: string[];
  /** Scorer calls made */
  calls: number;
}

/** Points sampled along the body, per word. Enough to tell letters apart, cheap to compare. */
export const OUTLINE_POINTS = 96;

const boxOf = (pts: readonly Pt[]) => {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const [x, y] of pts) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  return { x0, y0, x1, y1 };
};

const pathLength = (p: readonly Pt[]) => {
  let l = 0;
  for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  return l;
};

/** Resample a set of paths to about n points spread evenly by length, normalised to their joint box. */
export function normaliseOutline(paths: readonly (readonly Pt[])[], n = OUTLINE_POINTS): { outline: Float32Array; aspect: number } | null {
  const live = paths.filter((p) => p.length);
  const all = live.flat();
  if (!all.length) return null;
  const b = boxOf(all);
  const w = Math.max(1e-6, b.x1 - b.x0),
    h = Math.max(1e-6, b.y1 - b.y0);
  const total = live.reduce((a, p) => a + pathLength(p), 0);
  const out: Pt[] = [];
  const step = total > 0 ? total / n : 1;
  for (const p of live) {
    out.push([(p[0][0] - b.x0) / w, (p[0][1] - b.y0) / h]);
    if (p.length === 1 || total === 0) continue;
    let carry = 0;
    for (let i = 1; i < p.length; i++) {
      const seg = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      let t = step - carry;
      while (t <= seg) {
        const f = t / seg;
        out.push([(p[i - 1][0] + f * (p[i][0] - p[i - 1][0]) - b.x0) / w, (p[i - 1][1] + f * (p[i][1] - p[i - 1][1]) - b.y0) / h]);
        t += step;
      }
      carry = (carry + seg) % step;
    }
  }
  return { outline: Float32Array.from(out.flat()), aspect: w / h };
}

/**
 * Describes ink the way a reader would before reading the word: dot-like strokes (small against
 * the whole ink's height, and short) are counted, the rest is the body outline.
 */
export function inkShape(strokes: readonly Stroke[]): InkShape | null {
  const live = strokes.filter((s) => s.points.length);
  if (!live.length) return null;
  const paths = live.map((s) => s.points.map((p): Pt => [p.x, p.y]));
  const all = boxOf(paths.flat());
  const H = Math.max(1, all.y1 - all.y0);
  const body: Pt[][] = [];
  let lo = 0,
    hi = 0;
  for (const pts of paths) {
    const b = boxOf(pts);
    const w = b.x1 - b.x0,
      h = b.y1 - b.y0;
    if (Math.max(w, h) < 0.22 * H && pathLength(pts) < 0.35 * H) {
      lo += 1;
      // A flat dash may be two dots written in one stroke.
      hi += w > 2 * h && w > 0.08 * H ? 2 : 1;
    } else body.push(pts);
  }
  const n = normaliseOutline(body.length ? body : paths);
  if (!n) return null;
  return { aspect: n.aspect, outline: n.outline, dots: [lo, hi] };
}

/** Mean nearest-point distance both ways, with x stretched to the model's own proportions. */
function chamfer(a: Float32Array, b: Float32Array, ax: number) {
  const ax2 = ax * ax;
  const one = (p: Float32Array, q: Float32Array) => {
    let sum = 0;
    for (let i = 0; i < p.length; i += 2) {
      const x = p[i],
        y = p[i + 1];
      let best = Infinity;
      for (let j = 0; j < q.length; j += 2) {
        const dx = x - q[j],
          dy = y - q[j + 1];
        const d = dx * dx * ax2 + dy * dy;
        if (d < best) best = d;
      }
      sum += Math.sqrt(best);
    }
    return sum / Math.max(1, p.length / 2);
  };
  return (one(a, b) + one(b, a)) / 2;
}

/** How far the ink is from a word's model: lower is closer, in units of body height. */
export function prefilterCost(ink: InkShape, m: WordModel, policy: ShortlistPolicy = DEFAULT_SHORTLIST) {
  const shape = chamfer(ink.outline, m.outline, m.aspect);
  const asp = Math.abs(Math.log(Math.max(1e-3, ink.aspect) / Math.max(1e-3, m.aspect)));
  const [lo, hi] = ink.dots;
  const dotMiss = Math.max(0, lo - m.dots) + Math.max(0, m.dots - hi);
  return shape + policy.aspectWeight * asp + policy.dotWeight * dotMiss;
}

/** The words ranked by prefilter cost, cheapest first (stable for equal costs). */
export function rankScope(
  ink: InkShape,
  words: readonly WordModel[],
  policy: ShortlistPolicy = DEFAULT_SHORTLIST,
): { text: string; cost: number }[] {
  return words.map((m) => ({ text: m.text, cost: prefilterCost(ink, m, policy) })).sort((a, b) => a.cost - b.cost);
}

/** Shape agreement without the dot cap: breaks ties between capped scores. */
const shapeF = (s: Scored) => (s.precision + s.recall > 0 ? (2 * s.precision * s.recall) / (s.precision + s.recall) : 0);

/** Rank key: the score first, then raw shape agreement. */
export const rankKey = (s: Scored) => s.score + shapeF(s) / 100;

/** Decide whether to name a word from the scored shortlist. A tie never names. */
export function nameWord(scored: readonly Scored[], policy: NamePolicy): Naming {
  const sorted = [...scored].sort((a, b) => rankKey(b) - rankKey(a));
  const best = sorted[0] ?? null;
  const runnerUp = sorted[1] ?? null;
  if (!best) return { word: null, best, runnerUp, margin: 0 };
  const margin = runnerUp ? best.score - runnerUp.score : 100;
  const word = best.score >= policy.minScore && margin >= policy.minMargin ? best.text : null;
  return { word, best, runnerUp, margin };
}

/**
 * Name the course word the ink shows, or nothing. `exclude` holds words never to name (the targets
 * the ink just missed): they are not even scored. One scorer call per macrotask: `deps.yieldNow()` is
 * awaited before each (and before each word model not built yet, when `deps.has` is given), so the
 * pen is never blocked for more than one of them; when `signal` is aborted (the pen went down) the
 * run stops before its next call and resolves to null. At most `size` scorer calls per scope tried.
 * It only names: nothing here sets, scores or accepts the learner's answer.
 */
export async function recognize(
  strokes: readonly Stroke[],
  scope: VocabScope,
  exclude: readonly string[],
  deps: RecognizeDeps,
  policy: RecognizePolicy = RECOGNIZE,
  signal?: { readonly aborted: boolean },
): Promise<Recognition | null> {
  const none: Recognition = { word: null, best: null, runnerUp: null, margin: 0, scope: null, shortlist: [], calls: 0 };
  if (signal?.aborted) return null;
  const ink = inkShape(strokes);
  if (!ink) return none;
  const skip = new Set(exclude);
  let calls = 0,
    last = none;
  for (const name of policy.scopes) {
    const models: WordModel[] = [];
    for (const w of new Set(scope[name])) {
      if (skip.has(w)) continue;
      if (deps.has && !deps.has(w)) {
        await deps.yieldNow();
        if (signal?.aborted) return null;
      }
      models.push(deps.model(w));
    }
    const shortlist = rankScope(ink, models, policy)
      .slice(0, policy.size)
      .map((r) => r.text);
    const scored: Scored[] = [];
    for (const t of shortlist) {
      await deps.yieldNow();
      if (signal?.aborted) return null;
      calls++;
      const s = deps.score(strokes, t);
      if (s) scored.push(s);
    }
    last = { ...nameWord(scored, policy), scope: name, shortlist, calls };
    if (last.word) return last;
  }
  return { ...last, word: null, calls };
}

// ---------- scope ----------

/** Where each written word of the course is taught, built once per MODULES array. */
export interface CourseIndex {
  /** Lessons in course order: id, module id, and their distinct written words */
  lessons: { id: string; module: string; words: string[] }[];
  /** Word to the indexes (into `lessons`) of the lessons that teach it */
  teach: Map<string, number[]>;
  /** Module id to its distinct written words */
  modules: Map<string, string[]>;
  /** Every distinct written word, in course order */
  course: string[];
}

const indexes = new WeakMap<readonly CourseModule[], CourseIndex>();

/**
 * The written words of the course (the TO-28 measure): a lesson's words are its `words` list
 * (VOCAB keys, written form, split into words) and every word of every write item's text and
 * accepted answers. A word is taught by the lessons whose `words` list has it; a word no list has
 * (an inflected form only met in sentences) is taught by the first lesson that writes it.
 */
export function courseIndex(modules: readonly CourseModule[]): CourseIndex {
  const hit = indexes.get(modules);
  if (hit) return hit;
  const lessons: CourseIndex['lessons'] = [];
  const listed = new Map<string, number[]>();
  const first = new Map<string, number>();
  const moduleWords = new Map<string, string[]>();
  const course: string[] = [];
  const courseSeen = new Set<string>();
  for (const m of modules) {
    const mw: string[] = moduleWords.get(m.id) ?? [];
    const mSeen = new Set(mw);
    for (const l of m.lessons) {
      const i = lessons.length;
      const lw: string[] = [];
      const lSeen = new Set<string>();
      const take = (w: string) => {
        if (!lSeen.has(w)) {
          lSeen.add(w);
          lw.push(w);
        }
        if (!mSeen.has(w)) {
          mSeen.add(w);
          mw.push(w);
        }
        if (!courseSeen.has(w)) {
          courseSeen.add(w);
          course.push(w);
        }
        if (!first.has(w)) first.set(w, i);
      };
      for (const key of l.words)
        for (const w of splitWords(written(key))) {
          take(w);
          const at = listed.get(w) ?? [];
          if (!at.includes(i)) at.push(i);
          listed.set(w, at);
        }
      for (const exs of Object.values(l.parts))
        for (const ex of exs ?? [])
          if (ex.kind === 'write')
            for (const t of [ex.text, ...(ex.answers ?? []).map((a) => a.text)]) for (const w of splitWords(t)) take(w);
      lessons.push({ id: l.id, module: m.id, words: lw });
    }
    moduleWords.set(m.id, mw);
  }
  const teach = new Map<string, number[]>();
  for (const w of course) teach.set(w, listed.get(w) ?? [first.get(w)!]);
  const index: CourseIndex = { lessons, teach, modules: moduleWords, course };
  indexes.set(modules, index);
  return index;
}

const addAll = (out: string[], seen: Set<string>, words: Iterable<string>) => {
  for (const w of words)
    if (!seen.has(w)) {
      seen.add(w);
      out.push(w);
    }
};

/**
 * The words a learner may have written instead of an item's targets, nearest first. Pure over the
 * course data. `targets` are the item's own texts (its text and every accepted answer, or single
 * words); they are split into words here.
 *
 * - lesson: the item's own words, then every word of the lessons that teach them, in course order.
 *   Items in drills, Today and Keep writing carry no lesson id, so the scope always comes from
 *   the target words, never from where the item was opened.
 * - module: every word of those lessons' modules (the item's own words first).
 * - course: every written word of the course (the item's own words first).
 */
export function scopeFor(targets: readonly string[], modules: readonly CourseModule[]): VocabScope {
  const idx = courseIndex(modules);
  const own = [...new Set(targets.flatMap((t) => splitWords(t)))];
  const at = [...new Set(own.flatMap((w) => idx.teach.get(w) ?? []))].sort((a, b) => a - b);
  const lesson: string[] = [],
    lSeen = new Set<string>();
  addAll(lesson, lSeen, own);
  for (const i of at) addAll(lesson, lSeen, idx.lessons[i].words);
  const module: string[] = [],
    mSeen = new Set<string>();
  addAll(module, mSeen, lesson);
  for (const id of new Set(at.map((i) => idx.lessons[i].module))) addAll(module, mSeen, idx.modules.get(id) ?? []);
  const course: string[] = [],
    cSeen = new Set<string>();
  addAll(course, cSeen, own);
  addAll(course, cSeen, idx.course);
  return { lesson, module, course };
}
