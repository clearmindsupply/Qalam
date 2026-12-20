import { bh, bw, unionAll as union0, type Box } from '../core/geom';

/**
 * When a word written on the flow line is finished (MER-02-flow sections 4 and 13; TO-28 Q3 and Q4
 * after its fix round 2, rulings R-75 to R-77). Lifted whole from the spike prototype
 * (tests/spike/proto/boundary.ts on wt/TO-28 at 58f71f7) with its values and rules unchanged, but
 * for three things: the box helpers come from core/geom; (R-77, IV&V F-13) the next-word gap is
 * measured from the edge of the far stroke's box nearest the unchecked ink, not from its start
 * point, since the decision is taken at its pen up; and (R-87 as narrowed by R-90, TO-30 IV&V F-1)
 * the size floor is taken from each target's centreline width, and at the next-word split ink that
 * passes a live target counts as a word whatever its width.
 * Pure: it reads pen events and the pad's line, never the clock, the DOM or the scorer (the caller
 * passes in the score and the pass test). The caller (the writing pad) calls it at every pen down, at every pen up, and
 * when the timer it asked for runs out, and acts on the answer.
 *
 * A word is finished in one of two ways (TO-28 fix round 2, ruling R-75):
 * - next word: at the pen up of a stroke S that is not a dot mark and starts beyond the leading edge
 *   of the ink A before it (to its left in Arabic) by more than the gap, on the line, the caller's
 *   `score` gives the best score of A and of A+S over the live targets. If A+S beats A by the join
 *   margin, S is part of the word (the next part of a word written with a wide gap); otherwise A is
 *   finished at once, pass or miss, and S starts the next word.
 * - pause: the pen has been up for the pause, and longer while the ink has fewer marks or parts than
 *   the most any possible word has (dots and hamza are often added after the body). Marks and parts
 *   are counted the same way on the ink and on the targets (`expectationFor`): a mark is anything
 *   under 0.3 em (a flat one, such as a dash or a madda, stands for two), hamza included; parts on
 *   the ink are body strokes grouped along the line, so a part written letter by letter is one part.
 *   Marks and parts lengthen the wait; they never decide a split.
 * Ink too small to be the whole word is never judged by the pause: a word written in parts at
 * non-joining letters (ا د ذ ر ز و) leaves the pen up between parts. The size floor is 0.6 of the
 * narrowest possible word's centreline width, the width a pen covers writing it at print size, not
 * its print advance (R-87 part 1; TO-30 IV&V F-1: لا written at print size was never judged). At the
 * next-word split, ink under the floor that passes a possible word with the item's scorer counts as
 * a word, and the score comparison decides (R-87 part 2 as narrowed by R-90): a part of a short word
 * can pass as the word, so a pass never ends a word at the pause. There, after the rest a check would
 * take, ink under the floor that passes cues Check word instead, so a small short word is never a
 * silent dead end (R-91).
 *
 * TO-42A (40A-01, 40C-01): a short stroke written within the word's reach belongs to that word when it
 * raises the score by 2 points (1 while the ink before it passes no possible word), even if not by the
 * join margin. The piece after a non-joining letter (the final alif of هذا and جدا, the ي of جريدة, the م
 * of يستخدم) is a small share of the word, so it raises the score by only 4 to 8 points and was taken as
 * the next word. The reach is the widest possible word's print width, scaled by the room a hand takes
 * against print (1.3, as FLOW_ROOM), measured from where the word began; the stroke must be no wider than
 * 0.85 em (the last ت of والمستشفيات at 1.3x is 0.78 em).
 *
 * TO-42A fix round 1 (IV&V F-1): a stroke after a right word does not always lift its score less than
 * that. The scorer fits ink to the model's box, so a stroke beyond a whole word can raise its score: آدم
 * passes at a low 71, and the alif of أنا written at once 0.26F to 0.32F away raised it by 2.5 to 9.6
 * points, so the reach took it, and at 1.1x and 0.32F so did R-75's margin, on 5114e65 too. So ink that
 * passes a live target takes a stroke past the gap, by the margin or within the reach, only while it may
 * be unfinished: it fits a start of a word it passes (ScriptConfig.starts) at least as well as that word.
 * Ink that passes nothing keeps both rules as they were. On every course word pair at 0.8x, 1x and 1.3x
 * and both sizes, with the next word's first stroke 0.3F and 0.39F away, no right word takes it that
 * 5114e65 split off, and no right word is cut while written (TO-42A report, fix round 1).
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
 * Without it only the size of the ink is checked and there is no next-word rule.
 */
export interface WordExpectation {
  /** Narrowest possible word's centreline width, ems at the pad's font size: the size floor (R-87) */
  minWidthEm: number;
  /** Widest possible word's print width, ems: the word's reach (TO-42A). Without it there is no reach rule. */
  widthEm?: number;
  /** Most dot marks any possible word has: its dots plus its dot-sized parts such as hamza */
  marks: number;
  /** Most body parts any possible word has, marks not counted */
  parts: number;
  /**
   * The best score of the ink made of the first `count` unchecked strokes over the live targets,
   * with the item's scorer at each target's slot layout: the shape score, 100 x F^0.75 with
   * F = 2PR / (P + R) from the scorer's precision and recall, so a part whose dots are not written yet
   * is not capped at the pass score minus one. Asked at the pen up of a stroke started past the gap,
   * for the strokes before it and with it. Cache it per stroke count; drop the cache when strokes
   * change. Without it there is no next-word rule: only the pause ends a word.
   */
  score?: (count: number) => number;
  /**
   * Does the ink made of the first `count` unchecked strokes pass a live target with the item's
   * scorer? At the next-word split, for the ink before a stroke started past the gap: ink that passes
   * may be ended there whatever its width, and the score comparison decides (R-87 part 2, narrowed by
   * R-90). At the pause, only for ink under the floor once the rest is over: a pass cues Check word
   * and judges nothing (R-91). Without it only the size floor decides.
   */
  passes?: (count: number) => boolean;
  /** Each live target's shape score for the first `count` strokes, in target order (TO-42A item J) */
  scoreEach?: (count: number) => readonly number[];
  /** Whether the first `count` strokes pass each live target, in target order (TO-42A item J) */
  passEach?: (count: number) => readonly boolean[];
  /**
   * For each live target the first `count` strokes pass, whether they fit one of its first STARTS_TRIED
   * starts (ScriptConfig.starts: هذ of هذا, آد of آدم) with a shape score at least the whole word's, in
   * target order (false for a target they do not pass): ink that may still be unfinished (TO-42A fix
   * round 1, F-1). Asked only at the next-word split. Without it the split does not ask.
   */
  unfinishedEach?: (count: number) => readonly boolean[];
}

/** One possible target as the pad's model draws it at the line's size. */
export interface TargetShape {
  /** Centreline width at F, ems: flowLine.ts `bodyCentreline` of the model at F, over F (R-87) */
  centreEm: number;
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
  /** A stroke starting this many ems beyond the leading edge of the ink before it is weighed as the next word's start */
  gapEm: number;
  /** It joins the word only if the best score with it beats the best score without it by this many points */
  joinMargin: number;
  /**
   * A short stroke within the word's reach joins it if it raises the best score by this many points
   * (TO-42A): the last piece of a word after a non-joining letter
   */
  reachMargin: number;
  /** The same while the ink before it passes no possible word (ink that passes one takes a stroke only while it may be unfinished) */
  reachMarginOpen: number;
  /** The word's reach: the widest possible word's print width times this, from where the word began */
  reachRoom: number;
  /** A stroke no wider than this many ems counts as short for the reach rule */
  shortEm: number;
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
 * Next-word gap, ems, and join margin, shape-score points, chosen in fix round 2 from split.spike.ts
 * (memo, Q3). At 0.3F and medium distortion a margin of 8 split 100% of whole words (compact hands
 * and shorter alternatives included) from the next word, kept 83% of last parts written past the gap
 * in their word, and split 87% of wrong words from the next word.
 */
export const GAP_EM = 0.25;
export const JOIN_MARGIN = 8;
/** The reach rule's margins (ink that passes a possible word, and ink that passes none), its room and its short-stroke width (TO-42A item A). */
export const REACH_MARGIN = 2;
export const REACH_MARGIN_OPEN = 1;
export const REACH_ROOM = 1.3;
export const SHORT_EM = 0.85;
/**
 * How many starts of a word are tried, longest first, to tell whether ink that passes may be unfinished
 * (TO-42A fix round 1, F-1). Each is a full scorer fit, 30 to 90 ms on a busy test host, so a whole long
 * word would cost up to ten. Inside every course word written at 0.8x, 1x and 1.3x at both sizes, the
 * start that fitted was always the first, the word without its last letter.
 */
export const STARTS_TRIED = 3;

export function boundaryPolicy(pause: PauseSetting = 'normal'): BoundaryPolicy {
  const pauseMs = PAUSE_MS[pause];
  return {
    pauseMs,
    dotGraceMs: Math.round(pauseMs * 0.75),
    gapEm: GAP_EM,
    joinMargin: JOIN_MARGIN,
    reachMargin: REACH_MARGIN,
    reachMarginOpen: REACH_MARGIN_OPEN,
    reachRoom: REACH_ROOM,
    shortEm: SHORT_EM,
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
  | { kind: 'finish'; reason: 'pause' | 'next-word'; count: number }
  /**
   * The pen has rested for the pause on ink under the size floor that passes a live target: nothing
   * is judged, and the caller points to Check word (R-91). More ink, or the next word, goes on as usual.
   */
  | { kind: 'cue' };

/** The box around some boxes (never called with none). */
const unionAll = (bs: Box[]): Box => union0(bs)!;

export const isDotMark = (s: PenStroke, line: PadLine, p: BoundaryPolicy) =>
  Math.max(bw(s.box), bh(s.box)) < p.dotEm * line.em && s.length < 2 * p.dotEm * line.em;

/** A mark on the model: a dot-sized piece, judged by the same size rule as `isDotMark`. */
const isMarkBox = (b: Box, fontSize: number, p: BoundaryPolicy) => Math.max(bw(b), bh(b)) < p.dotEm * fontSize;

/** How many dots a mark stands for: a flat one (a dash, a madda) two, others one. The same rule on ink and model (fix round 2, F-9). */
const markWeight = (b: Box, em: number) => (bw(b) > 2 * bh(b) && bw(b) > 0.08 * em ? 2 : 1);

/**
 * The expectation for the targets still possible: the size floor from the narrowest, the marks and
 * parts from the most any target has, so a short or dotless alternative never takes the protection
 * away from a longer one (IV&V F-1 b). Hamza is a dot-sized part on the model and a dot-sized stroke
 * on the ink, so it counts as a mark on both sides (F-1 d).
 */
export function expectationFor(
  targets: readonly TargetShape[],
  policy: BoundaryPolicy,
  score?: (count: number) => number,
  passes?: (count: number) => boolean,
): WordExpectation {
  return {
    minWidthEm: Math.min(...targets.map((t) => t.centreEm)),
    widthEm: Math.max(...targets.map((t) => (t.mains.length ? bw(unionAll([...t.mains])) / t.fontSize : 0))),
    marks: Math.max(
      ...targets.map(
        (t) => t.dotCount + t.mains.filter((b) => isMarkBox(b, t.fontSize, policy)).reduce((n, b) => n + markWeight(b, t.fontSize), 0),
      ),
    ),
    parts: Math.max(...targets.map((t) => t.mains.filter((b) => !isMarkBox(b, t.fontSize, policy)).length)),
    score,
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
    if (isDotMark(s, line, p)) marks += markWeight(s.box, line.em);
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

/** Is this ink big enough to be the whole word: a body stroke, and 0.6 of the narrowest possible word's centreline (R-87 part 1)? */
export function judgeable(strokes: readonly PenStroke[], line: PadLine, p: BoundaryPolicy, expect?: WordExpectation) {
  if (!strokes.length) return false;
  const longest = Math.max(...strokes.map((s) => Math.max(bw(s.box), bh(s.box))));
  if (longest < p.minBodyEm * line.em) return false;
  if (!expect) return true;
  return bw(unionAll(strokes.map((s) => s.box))) >= p.minWidthShare * expect.minWidthEm * line.em;
}

/**
 * Can this ink, the first `strokes.length` unchecked strokes, be ended by the next word? It is big
 * enough, or it passes a live target (R-87 part 2 as narrowed by R-90: the next-word split only).
 */
export function splittable(strokes: readonly PenStroke[], line: PadLine, p: BoundaryPolicy, expect?: WordExpectation) {
  if (!strokes.length) return false;
  return judgeable(strokes, line, p, expect) || expect?.passes?.(strokes.length) === true;
}

/**
 * How far a stroke lies beyond the leading edge of the ink before it, in the writing direction
 * (positive: beyond), from the edge of its box nearest that ink (R-77, IV&V F-13): a last letter
 * drawn from its far end is measured where it meets the word, not where the pen went down.
 */
const beyond = (s: Box, b: Box, dir: PadLine['dir']) => (dir === 'rtl' ? b.x0 - s.x1 : s.x0 - b.x1);

/**
 * Is stroke `s` a short stroke within the reach of the word begun by the ink `before` (TO-42A)? It is no
 * wider than `shortEm`, and its far edge lies within the widest possible word's print width, times
 * `reachRoom`, of where that ink began (its right edge in Arabic).
 */
export function withinReach(before: readonly PenStroke[], s: PenStroke, line: PadLine, p: BoundaryPolicy, expect?: WordExpectation) {
  if (!expect?.widthEm || !before.length || bw(s.box) > p.shortEm * line.em) return false;
  const b = unionAll(before.map((x) => x.box));
  const reach = p.reachRoom * expect.widthEm * line.em;
  return line.dir === 'rtl' ? s.box.x0 >= b.x1 - reach : s.box.x1 <= b.x0 + reach;
}

/**
 * TO-42A item J (40C-02, 40C-03): with several live targets (an item whose answers start with different
 * words), the best score of the ink A can come from another answer's word that A happens to look like
 * (عند, written as the start of عندي, scores 97 as غدا), which hides the rise the stroke gives the word
 * being written. So while A passes no live target, a stroke also joins when it raises one target's own
 * score by the join margin, or by the reach margin within the word's reach. Ink that passes a target may
 * be a whole word, so it is left to R-75's best-score test and the reach, both only while it may be
 * unfinished, and never takes the next word's first stroke this way. With one target this is R-75's test.
 */
function joinsOwnTarget(j: number, reach: boolean, policy: BoundaryPolicy, expect?: WordExpectation): boolean {
  if (!expect?.scoreEach || !expect.passEach || expect.passEach(j).some(Boolean)) return false;
  const without = expect.scoreEach(j),
    withS = expect.scoreEach(j + 1);
  return without.some((a, i) => {
    const rise = withS[i] - a;
    return rise >= policy.joinMargin || (reach && rise >= policy.reachMarginOpen);
  });
}

/**
 * May the ink of the first `j` strokes, which passes a live target, still be unfinished (TO-42A fix round
 * 1, F-1)? It fits a start of a word it passes (ScriptConfig.starts) as well as that word. A whole word
 * fits itself better than any start of it (آدم 71, آد at most 42), and هذ fits هذ better than هذا. The
 * scorer fits ink to the model's box, so a stroke beyond a whole word can still raise its score (the alif
 * of أنا raised آدم's by 2.5 to 9.6 points); this asks what the ink is, not what the stroke does to it.
 * Without the starts' fits it is not asked (true).
 */
export function unfinished(j: number, expect?: WordExpectation): boolean {
  if (!expect?.unfinishedEach) return true;
  const each = expect.unfinishedEach(j),
    pass = expect.passEach?.(j);
  return each.some((u, i) => u && (!pass || pass[i]));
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

  // Next word (R-75): at the pen up of a stroke S that is not a dot mark (a stray tap, a far dot),
  // starts on the line past the gap beyond the ink A before it, after A is big enough to be a word.
  // S joins A only if the best score with S beats the best score without it by the margin.
  const score = expect?.score;
  if (score) {
    const top = line.ascender - policy.bandEm * line.em,
      bottom = line.descender + policy.bandEm * line.em;
    for (let j = 1; j < strokes.length; j++) {
      const before = strokes.slice(0, j);
      const s = strokes[j];
      if (s.up === null || isDotMark(s, line, policy)) continue;
      if (s.start.y < top || s.start.y > bottom) continue;
      if (beyond(s.box, unionAll(before.map((b) => b.box)), line.dir) <= policy.gapEm * line.em) continue;
      if (!splittable(before, line, policy, expect)) continue;
      const gain = score(j + 1) - score(j);
      // Ink that passes a live target may be a whole word: a stroke past the gap joins it only while
      // it may still be unfinished, by the margin or within the reach (TO-42A fix round 1, F-1).
      const open = expect?.passes?.(j) !== true;
      let grows: boolean | undefined;
      const mayGrow = () => (grows ??= open || unfinished(j, expect));
      if (gain >= policy.joinMargin && mayGrow()) continue;
      // A short stroke within the word's reach that raises the score is the word's last piece (TO-42A).
      const reach = withinReach(before, s, line, policy, expect);
      if (reach && gain >= (open ? policy.reachMarginOpen : policy.reachMargin) && mayGrow()) continue;
      if (joinsOwnTarget(j, reach, policy, expect)) continue;
      return { kind: 'finish', reason: 'next-word', count: j };
    }
  }

  const last = strokes[strokes.length - 1];
  if (last.up === null) return { kind: 'writing' };
  // The pause judges ink by its size alone (R-90): a pass never finishes a word here.
  const big = judgeable(strokes, line, policy, expect);
  if (!big && !expect?.passes) return { kind: 'wait', reason: 'small', until: null };

  const lastUp = Math.max(...strokes.map((s) => s.up ?? -Infinity));
  const ink = inkCounts(strokes, line, policy);
  // The grace follows the most demanding target: it lengthens the wait, never decides a split.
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
  if (!big) {
    // Under the floor (R-91): after the same rest a check would take, a pass cues Check word; a fail
    // waits on with no timer, as before. The pass test is asked once the rest is over, never before.
    if (now - lastUp < need) return { kind: 'wait', reason: 'small', until: lastUp + need };
    return expect?.passes?.(strokes.length) ? { kind: 'cue' } : { kind: 'wait', reason: 'small', until: null };
  }
  if (now - lastUp < need) return { kind: 'wait', reason: dotsPending ? 'dots' : partsPending ? 'parts' : 'pause', until: lastUp + need };
  return { kind: 'finish', reason: 'pause', count: strokes.length };
}
