import { bh, bw, unionAll as union0, type Box } from '../core/geom';

/**
 * When a word written on the flow line is finished (MER-02-flow sections 4 and 13; TO-28 Q3 and Q4,
 * revised in its fix round 1). Lifted whole from the spike prototype (tests/spike/proto/boundary.ts
 * on wt/TO-28 at f64a6ea) with its values and rules unchanged; only the box helpers come from
 * core/geom. Pure: it reads pen events and the pad's line, never the clock, the DOM
 * or the scorer. The caller (the writing pad) calls it at every pen down, at every pen up, and
 * when the timer it asked for runs out, and acts on the answer.
 *
 * A word is finished in one of two ways:
 * - next word: a stroke that is not a dot mark starts beyond the leading edge of the ink before it
 *   (to its left in Arabic) by more than 0.5 em, on the line, and that ink passes one of the targets
 *   (the caller's `passes`, the item's own scorer) and has every mark and part the most demanding
 *   target has. Decided at that stroke's pen up. Otherwise the stroke joins the word and the pause
 *   decides; at the pause, ink that does not pass as a whole is split at the latest stroke started
 *   0.25 em or more beyond the ink before it, if that ink passes and is whole. A gap between the
 *   parts of one word cuts it only if the part before also passes and counts whole (TO-28 fix
 *   round 1, IV&V F-1 c: 3 of 101 synthetic cuts at medium).
 * - pause: the pen has been up for the pause, and longer while the ink has fewer dot marks or
 *   fewer parts than the most any possible word has (dots and hamza are often added after the body). Marks and parts are counted the same way on the ink and on the targets
 *   (`expectationFor`): a mark is anything under 0.3 em, hamza included; parts on the ink are
 *   body strokes grouped along the line, so a part written letter by letter is still one part.
 * Ink too small to be the whole word is never judged automatically: a word written in parts at
 * non-joining letters (ا د ذ ر ز و) leaves the pen up between parts.
 */

/** One pen stroke as the pad sees it. Times in ms on one clock (PointerEvent.timeStamp). */
export interface PenStroke {
  down: number;
  /** Null while the pen is still down */
  up: number | null;
  /** Where the pen went down, pad px */
  start: { x: number; y: number };
  /** Box of the stroke so far, pad px */
  box: Box;
  /** Path length so far, pad px */
  length: number;
}

/** The flow line on the pad (flowLine.ts `padLine`): F and the guide y values, pad px. */
export interface PadLine {
  /** One em of the guide font, pad px */
  em: number;
  ascender: number;
  baseline: number;
  descender: number;
  dir: 'rtl' | 'ltr';
}

/**
 * What the next word can be, from the targets still possible. Build it with `expectationFor`.
 * Without it only the size of the ink is checked and the next-word rule is off.
 */
export interface WordExpectation {
  /** Narrowest possible word, ems at the pad's font size: the size floor */
  minWidthEm: number;
  /** Most dot marks any possible word has: its dots plus its dot-sized parts such as hamza */
  marks: number;
  /** Most body parts any possible word has, marks not counted */
  parts: number;
  /**
   * Does the ink made of the first `count` unchecked strokes pass one of the targets with the
   * item's scorer? Asked for the strokes before a stroke that ended far beyond the ink, and for all
   * strokes when the pause comes with such a stroke present. Cache it per stroke count.
   * Without it there is no next-word rule: only the pause ends a word, and it ends all of it.
   */
  passes?: (count: number) => boolean;
}

/** One possible target as the pad's model draws it at the line's size. */
export interface TargetShape {
  /** Print width at F, ems: textWidth(t, script, F) / F */
  widthEm: number;
  /** getRefInfo(t, layout, script).dotCount */
  dotCount: number;
  /** getRefInfo(t, layout, script).main boxes, px */
  mains: readonly Box[];
  /** That layout's font size, px */
  fontSize: number;
}

export interface BoundaryPolicy {
  /** Pen-up time that ends a word */
  pauseMs: number;
  /** Extra wait while the ink has fewer marks or parts than the most any possible word has */
  dotGraceMs: number;
  /** A stroke starting this many ems beyond the leading edge of the ink before it starts the next word at once (if that ink passes and is whole) */
  gapEm: number;
  /** At the pause, ink that does not pass as a whole may be split at a stroke started this many ems beyond the ink before it */
  splitGapEm: number;
  /** Body strokes whose spans along the line come within this many ems are one part of the ink */
  partJoinEm: number;
  /** Ink narrower than this share of the narrowest possible word is too small to judge */
  minWidthShare: number;
  /** And the longest stroke must reach this many ems (a lone dot or hamza is never a word) */
  minBodyEm: number;
  /** A next-word start must lie within the guide band widened by this many ems (on a pad taller than the line) */
  bandEm: number;
  /** A stroke smaller than this many ems that is also short counts as a dot mark */
  dotEm: number;
  /** A pen hovering this close to the unchecked ink (ems) holds the timer, up to holdMaxMs past the usual deadline */
  hoverEm: number;
  holdMaxMs: number;
}

/** The pen's last hover sample over the pad (Edge reports a Surface Pen in range as pointer moves with no button). */
export interface Hover {
  x: number;
  y: number;
  t: number;
}

export type PauseSetting = 'short' | 'normal' | 'long';

/** Pause values for the Settings choice. Reasons in the TO-28 memo. */
export const PAUSE_MS: Record<PauseSetting, number> = { short: 700, normal: 1200, long: 2000 };

/**
 * Split gap at the pause, ems (fix round 1): above the font's widest part gap (0.147 em), below the
 * flow line's print word gap (0.3F), so words spaced like print are still told apart at the pause.
 */
export const SPLIT_GAP_EM = 0.25;

export function boundaryPolicy(pause: PauseSetting = 'normal'): BoundaryPolicy {
  const pauseMs = PAUSE_MS[pause];
  return {
    pauseMs,
    dotGraceMs: Math.round(pauseMs * 0.75),
    gapEm: 0.5,
    splitGapEm: SPLIT_GAP_EM,
    partJoinEm: 0.08,
    minWidthShare: 0.6,
    minBodyEm: 0.25,
    bandEm: 0.5,
    dotEm: 0.3,
    hoverEm: 0.5,
    holdMaxMs: pauseMs,
  };
}

export type Boundary =
  /** Nothing written */
  | { kind: 'empty' }
  /** The pen is down on the current word */
  | { kind: 'writing' }
  /** Pen up, word not finished. Call again at `until` (null: no timer, only Check word or more ink can finish it) */
  | { kind: 'wait'; reason: 'pause' | 'dots' | 'parts' | 'small'; until: number | null }
  /** The first `count` strokes are a finished word */
  | { kind: 'finish'; reason: 'pause' | 'next-word'; count: number };

/** The box around some boxes (never called with none). */
const unionAll = (bs: Box[]): Box => union0(bs)!;

export const isDotMark = (s: PenStroke, line: PadLine, p: BoundaryPolicy) =>
  Math.max(bw(s.box), bh(s.box)) < p.dotEm * line.em && s.length < 2 * p.dotEm * line.em;

/** A mark on the model: a dot-sized piece, judged by the same size rule as `isDotMark`. */
const isMarkBox = (b: Box, fontSize: number, p: BoundaryPolicy) => Math.max(bw(b), bh(b)) < p.dotEm * fontSize;

/**
 * The expectation for the targets still possible: the size floor from the narrowest, the marks and
 * parts from the most any target has, so a short or dotless alternative never takes the protection
 * away from a longer one (IV&V F-1 b). Hamza is a dot-sized part on the model and a dot-sized stroke
 * on the ink, so it counts as a mark on both sides (F-1 d).
 */
export function expectationFor(
  targets: readonly TargetShape[],
  policy: BoundaryPolicy,
  passes?: (count: number) => boolean,
): WordExpectation {
  return {
    minWidthEm: Math.min(...targets.map((t) => t.widthEm)),
    marks: Math.max(...targets.map((t) => t.dotCount + t.mains.filter((b) => isMarkBox(b, t.fontSize, policy)).length)),
    parts: Math.max(...targets.map((t) => t.mains.filter((b) => !isMarkBox(b, t.fontSize, policy)).length)),
    passes,
  };
}

/**
 * Marks and parts of the ink. A mark is a dot-sized stroke (a dash-shaped one stands for two dots).
 * Parts are the body strokes grouped by their spans along the line, joined when they come within
 * `partJoinEm`: a part written letter by letter is one part (F-1 a). Parts that sit closer than
 * that, or overlap, count as one, so the count errs low and the grace stays on: slower, never early.
 */
export function inkCounts(strokes: readonly PenStroke[], line: PadLine, p: BoundaryPolicy) {
  let marks = 0;
  const spans: [number, number][] = [];
  for (const s of strokes)
    if (isDotMark(s, line, p)) marks += bw(s.box) > 2 * bh(s.box) && bw(s.box) > 0.08 * line.em ? 2 : 1;
    else spans.push([s.box.x0, s.box.x1]);
  spans.sort((a, b) => a[0] - b[0]);
  let parts = 0,
    end = -Infinity;
  for (const [x0, x1] of spans) {
    if (x0 > end + p.partJoinEm * line.em) parts++;
    end = Math.max(end, x1);
  }
  return { marks, parts };
}

/** Is this ink big enough to be the whole word? */
export function judgeable(strokes: readonly PenStroke[], line: PadLine, p: BoundaryPolicy, expect?: WordExpectation) {
  if (!strokes.length) return false;
  const longest = Math.max(...strokes.map((s) => Math.max(bw(s.box), bh(s.box))));
  if (longest < p.minBodyEm * line.em) return false;
  if (!expect) return true;
  return bw(unionAll(strokes.map((s) => s.box))) >= p.minWidthShare * expect.minWidthEm * line.em;
}

/** How far a point lies beyond the leading edge of a box, in the writing direction (positive: beyond). */
const beyond = (x: number, b: Box, dir: PadLine['dir']) => (dir === 'rtl' ? b.x0 - x : x - b.x1);

/** Is the ink short of the marks or parts the most demanding target has? (Then a grace applies and it cannot split at once.) */
function isShort(strokes: readonly PenStroke[], line: PadLine, p: BoundaryPolicy, expect?: WordExpectation) {
  if (!expect) return false;
  const ink = inkCounts(strokes, line, p);
  return ink.marks < expect.marks || ink.parts < expect.parts;
}

export function wordBoundary(
  strokes: readonly PenStroke[],
  now: number,
  line: PadLine,
  policy: BoundaryPolicy,
  expect?: WordExpectation,
  hover?: Hover | null,
): Boundary {
  if (!strokes.length) return { kind: 'empty' };
  const passes = expect?.passes;

  // Strokes that may start the next word: finished, not a dot mark (a stray tap, a far dot), on the
  // line, starting past `gap` beyond the ink before them, after ink big enough to be a word.
  const top = line.ascender - policy.bandEm * line.em,
    bottom = line.descender + policy.bandEm * line.em;
  const startsPast = (gapEm: number) => {
    const out: number[] = [];
    for (let j = 1; j < strokes.length; j++) {
      const before = strokes.slice(0, j);
      const s = strokes[j];
      if (s.up === null || isDotMark(s, line, policy)) continue;
      if (s.start.y < top || s.start.y > bottom) continue;
      if (beyond(s.start.x, unionAll(before.map((b) => b.box)), line.dir) <= gapEm * line.em) continue;
      if (judgeable(before, line, policy, expect)) out.push(j);
    }
    return out;
  };
  // A split needs the ink before to pass a target and to have every mark and part the most demanding
  // target has. A word cut before its last part passes its own word 21% of the time (fix round 1),
  // but it is counted short of a part 90% of the time, so few such cuts can ever split.
  const splits = (j: number) => !!passes && !isShort(strokes.slice(0, j), line, policy, expect) && passes(j);

  // At once, at the pen up of a stroke started past the gap.
  for (const j of startsPast(policy.gapEm)) if (splits(j)) return { kind: 'finish', reason: 'next-word', count: j };

  const last = strokes[strokes.length - 1];
  if (last.up === null) return { kind: 'writing' };
  if (!judgeable(strokes, line, policy, expect)) return { kind: 'wait', reason: 'small', until: null };

  const lastUp = Math.max(...strokes.map((s) => s.up ?? -Infinity));
  const ink = inkCounts(strokes, line, policy);
  // The grace follows the most demanding target and is never skipped because the ink passes some
  // target: a word missing its last part can pass (fix round 1), and a learner may still be on it.
  const dotsPending = !!expect && ink.marks < expect.marks;
  const partsPending = !!expect && !dotsPending && ink.parts < expect.parts;
  let need = policy.pauseMs + (dotsPending || partsPending ? policy.dotGraceMs : 0);
  // A pen held just over the ink is about to add something (a dot, a hamza): wait while it stays, up to a limit.
  if (hover && now - hover.t < 150) {
    const box = unionAll(strokes.map((s) => s.box));
    const r = policy.hoverEm * line.em;
    const near = hover.x >= box.x0 - r && hover.x <= box.x1 + r && hover.y >= box.y0 - r && hover.y <= box.y1 + r;
    if (near) need = Math.min(Math.max(need, now - lastUp + 150), need + policy.holdMaxMs);
  }
  if (now - lastUp < need) return { kind: 'wait', reason: dotsPending ? 'dots' : partsPending ? 'parts' : 'pause', until: lastUp + need };

  // The pause has come. If the whole ink does not pass but the ink before a far stroke splits, the
  // learner went on to the next word without the pause: finish at the latest such stroke, and the
  // strokes after it start the next word (a slower check, not a merge). Otherwise all of it is the word.
  if (passes && !passes(strokes.length)) {
    const js = startsPast(policy.splitGapEm);
    for (let i = js.length - 1; i >= 0; i--) if (splits(js[i])) return { kind: 'finish', reason: 'pause', count: js[i] };
  }
  return { kind: 'finish', reason: 'pause', count: strokes.length };
}
