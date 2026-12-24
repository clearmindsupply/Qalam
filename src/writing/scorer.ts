import { apply, bcx, bcy, bdiag, bh, bw, compose, IDENT, invert, union, unionAll, type Box, type Sim } from '../core/geom';
import { strokeBox, strokeLength, strokesBox, type InkPoint, type Stroke } from '../ink/types';
import type { ScriptConfig } from '../script/types';
import { drawText, layoutLine, textWidth, type LineLayout } from './layout';
import { components, distanceTransform, makeCanvas, readBitmap, thin, type Bitmap, type Comp } from './raster';

/**
 * Handwriting scorer.
 *
 * The target text is rendered from the bundled font and compared with the learner's ink on a
 * small grid. Precision asks "is the ink on the letter?", recall asks "is every part of the
 * letter covered?". Dots, look-alike letters, and stroke direction get their own checks because
 * those are the mistakes that matter most in Arabic. Nothing here is Arabic-specific beyond
 * what the ScriptConfig provides.
 */

export type WriteMode = 'trace' | 'copy' | 'recall';
type Side = 'above' | 'below' | 'inside';

interface DotCheck {
  expected: number;
  got: number;
  ok: boolean;
  hint: string | null;
}

export interface ScoreResult {
  score: number;
  precision: number;
  recall: number;
  /** Maps the reference layout onto the learner's ink, for the feedback overlay */
  refToInk: Sim;
  /** Parts of the reference the ink did not cover, in pad coordinates */
  missed: [number, number][];
  hints: string[];
  confusedWith: string | null;
  dots: DotCheck | null;
  /**
   * Of this call's time, the ms the last-letter check took (TO-56; 0 when it did not run). The rest is what a scorer
   * call that ranks candidates takes, since ranking leaves the check out: the pad gate plans its steps by that.
   */
  lastLetterMs?: number;
}

export interface RefInfo {
  text: string;
  layout: LineLayout;
  w: number;
  h: number;
  labels: Int32Array;
  box: Box;
  main: Comp[];
  dots: Comp[];
  mainBox: Box;
  /** Area-weighted vertical centre of the letter body */
  massY: number;
  /** Number of dots in the model. Can be more than dots.length when the font draws two dots touching. */
  dotCount: number;
}

const N = 80;
const refCache = new Map<string, RefInfo>();
const dotAreaCache = new Map<string, number>();

/** Area of one dot in this font at this size, measured from the dot of ب. */
export function singleDotArea(L: LineLayout, script: ScriptConfig): number {
  const key = `${script.id}|${Math.round(L.fontSize)}`;
  const hit = dotAreaCache.get(key);
  if (hit) return hit;
  const side = Math.ceil(L.fontSize * 1.6);
  const { ctx } = makeCanvas(side, side);
  ctx.fillStyle = '#000';
  drawText(ctx, 'ب', { ...L, w: side, h: side, centerX: side / 2, baseline: side * 0.55 }, script);
  const { comps } = components(readBitmap(ctx));
  const solid = comps.filter((c) => c.area > 3).sort((a, b) => a.area - b.area);
  const area = solid.length > 1 ? solid[0].area : Math.max(1, (0.09 * L.fontSize) ** 2);
  dotAreaCache.set(key, area);
  return area;
}

/**
 * How many dots one dot-sized piece of the model stands for. At some sizes the font's two
 * dots touch and render as one piece (wide), and three dots as one larger piece.
 */
export function dotsIn(c: Comp, unit: number) {
  if (bw(c.box) > 1.6 * bh(c.box)) return 2;
  if (c.area > 2.4 * unit) return 3;
  return 1;
}

export function getRefInfo(text: string, L: LineLayout, script: ScriptConfig): RefInfo {
  const key = `${script.id}|${text}|${L.w}x${L.h}|${L.fontSize.toFixed(3)}|${L.centerX.toFixed(1)}`;
  const hit = refCache.get(key);
  if (hit) return hit;
  const { ctx } = makeCanvas(L.w, L.h);
  ctx.fillStyle = '#000';
  drawText(ctx, text, L, script);
  const bm = readBitmap(ctx);
  const { labels, comps } = components(bm);
  const solid = comps.filter((c) => c.area > 3);
  // Naskh dots are fat, so tell them apart by size relative to the font, not by area.
  const isDot = (c: Comp) => {
    const w = bw(c.box),
      h = bh(c.box);
    return bdiag(c.box) < 0.24 * L.fontSize && Math.max(w, h) < 2.5 * Math.max(1, Math.min(w, h));
  };
  const dots = solid.filter(isDot);
  const main = solid.filter((c) => !isDot(c));
  const mainBox = unionAll(main.map((c) => c.box)) ?? { x0: 0, y0: 0, x1: 1, y1: 1 };
  const box = unionAll(solid.map((c) => c.box)) ?? mainBox;
  const totalA = main.reduce((a, c) => a + c.area, 0) || 1;
  const massY = main.reduce((a, c) => a + c.cy * c.area, 0) / totalA;
  const unit = dots.length ? singleDotArea(L, script) : 1;
  const dotCount = dots.reduce((a, c) => a + dotsIn(c, unit), 0);
  if (refCache.size > 200) refCache.clear();
  const info: RefInfo = { text, layout: L, w: bm.w, h: bm.h, labels, box, main, dots, mainBox, massY, dotCount };
  refCache.set(key, info);
  return info;
}

// ---------- grid rendering ----------

function gridFor(box: Box, margin = 0.12): Sim {
  const side = Math.max(bw(box), bh(box), 1) * (1 + 2 * margin);
  const s = N / side;
  return { s, tx: N / 2 - bcx(box) * s, ty: N / 2 - bcy(box) * s };
}

interface RefGrid {
  bm: Bitmap;
  dt: Float32Array;
  skel: number[];
  /** Average font stroke width in grid pixels */
  sw: number;
}

function refGrid(text: string, L: LineLayout, script: ScriptConfig, G: Sim): RefGrid {
  const { ctx } = makeCanvas(N, N);
  ctx.setTransform(G.s, 0, 0, G.s, G.tx, G.ty);
  ctx.fillStyle = '#000';
  drawText(ctx, text, L, script);
  const bm = readBitmap(ctx);
  const sk = thin(bm);
  const skel: number[] = [];
  for (let i = 0; i < N * N; i++) if (sk.data[i]) skel.push(i);
  // Thinning can erase very small blobs such as dots: keep one pixel for each.
  const { labels, comps } = components(bm);
  const covered = new Set<number>(skel.map((i) => labels[i]));
  for (const c of comps) if (!covered.has(c.id)) skel.push(Math.min(N - 1, c.cy | 0) * N + Math.min(N - 1, c.cx | 0));
  let area = 0;
  for (let i = 0; i < N * N; i++) area += bm.data[i];
  return { bm, dt: distanceTransform(bm), skel, sw: Math.max(1, area / Math.max(1, skel.length)) };
}

function inkGrid(strokes: Stroke[], T: Sim): Bitmap {
  const { ctx } = makeCanvas(N, N);
  ctx.strokeStyle = '#000';
  ctx.fillStyle = '#000';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const s of strokes) {
    const pts = s.points.map((p) => apply(T, p.x, p.y));
    if (pts.length === 1 || strokeLength(s) * T.s < 1.5) {
      ctx.beginPath();
      ctx.arc(pts[0][0], pts[0][1], 1.6, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
  return readBitmap(ctx, 60);
}

interface Eval {
  P: number;
  R: number;
  F: number;
  missed: number[];
}

const credit = (d: number, tol: number) => (d <= tol ? 1 : Math.max(0, 1 - (d - tol) / tol));

function evaluate(ref: RefGrid, ink: Bitmap): Eval {
  const tolP = 0.35 * ref.sw + 0.75;
  const tolR = 0.5 * ref.sw + 1.25;
  let pSum = 0,
    pN = 0;
  for (let i = 0; i < N * N; i++)
    if (ink.data[i]) {
      pSum += credit(ref.dt[i], tolP);
      pN++;
    }
  const inkDT = distanceTransform(ink);
  let rSum = 0;
  const missed: number[] = [];
  for (const i of ref.skel) {
    const c = credit(inkDT[i], tolR);
    rSum += c;
    if (c < 0.35) missed.push(i);
  }
  const P = pN ? pSum / pN : 0;
  const R = ref.skel.length ? rSum / ref.skel.length : 0;
  // Economy: far more ink than the letter needs (scribbling over it) should not score well.
  const inkSkel = thin(ink).data.reduce((a, v) => a + v, 0);
  const ratio = inkSkel / Math.max(1, ref.skel.length);
  const econ = ratio <= 1.3 ? 1 : Math.max(0, 1 - (ratio - 1.3) * 0.9);
  const F = P + R > 0 ? ((2 * P * R) / (P + R)) * econ : 0;
  return { P, R, F, missed };
}

/** Free writing: find the scale and offset that best lines the ink up with the reference. */
function fitFree(strokes: Stroke[], inkBox: Box, ref: RefInfo, G: Sim, rg: RefGrid) {
  const rd = bdiag(ref.box);
  const s0 = rd / Math.max(bdiag(inkBox), 1);
  const best: { v: { T: Sim; ev: Eval; k: number; dx: number; dy: number } | null } = { v: null };
  const tryOne = (k: number, dx: number, dy: number) => {
    const s = s0 * k;
    const T: Sim = { s, tx: bcx(ref.box) + dx * rd - bcx(inkBox) * s, ty: bcy(ref.box) + dy * rd - bcy(inkBox) * s };
    const ev = evaluate(rg, inkGrid(strokes, compose(G, T)));
    if (!best.v || ev.F > best.v.ev.F) best.v = { T, ev, k, dx, dy };
  };
  for (const k of [0.88, 1, 1.12]) for (const dx of [-0.06, 0, 0.06]) for (const dy of [-0.06, 0, 0.06]) tryOne(k, dx, dy);
  const { k, dx, dy } = best.v!;
  for (const k2 of [k * 0.95, k * 1.05])
    for (const dx2 of [dx - 0.025, dx, dx + 0.025]) for (const dy2 of [dy - 0.025, dy, dy + 0.025]) tryOne(k2, dx2, dy2);
  for (const dx2 of [dx - 0.025, dx + 0.025]) for (const dy2 of [dy - 0.025, dy, dy + 0.025]) tryOne(k, dx2, dy2);
  return best.v!;
}

// ---------- dots ----------

/**
 * Decides which strokes are dots. A short stroke counts as a dot unless it lies on the
 * model's body once the ink is lined up with the model: then it is a piece of the letter
 * written with a pen lift (for example the teeth of س written separately). A tiny mark is
 * a touch-up only when it also sits on the learner's own writing.
 */
function dotClassifier(ref: RefInfo, T: Sim, strokes: Stroke[]) {
  const E = ref.layout.fontSize / T.s; // one em in ink coordinates
  const mainIds = new Set(ref.main.map((c) => c.id));
  const r = Math.max(2, Math.round(0.05 * ref.layout.fontSize));
  const onBody = (s: Stroke, rad: number, share: number) => {
    const step = Math.max(1, Math.floor(s.points.length / 24));
    const stepPx = Math.max(1, rad >> 1);
    let on = 0,
      n = 0;
    for (let i = 0; i < s.points.length; i += step) {
      const [x, y] = apply(T, s.points[i].x, s.points[i].y);
      const cx = Math.round(x),
        cy = Math.round(y);
      n++;
      let hit = false;
      for (let dy = -rad; dy <= rad && !hit; dy += stepPx)
        for (let dx = -rad; dx <= rad && !hit; dx += stepPx) {
          const gx = cx + dx,
            gy = cy + dy;
          if (gx < 0 || gy < 0 || gx >= ref.w || gy >= ref.h) continue;
          if (mainIds.has(ref.labels[gy * ref.w + gx])) hit = true;
        }
      if (hit) on++;
    }
    return on >= share * n;
  };
  const segDist = (px: number, py: number, a: InkPoint, b: InkPoint) => {
    const dx = b.x - a.x,
      dy = b.y - a.y;
    const l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l2)) : 0;
    return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy));
  };
  /** Does this mark rest on the learner's own longer strokes? */
  const onOwnInk = (s: Stroke) => {
    const others = strokes.filter((o) => o !== s && strokeLength(o) >= 0.12 * E);
    const tol = 0.04 * E;
    const step = Math.max(1, Math.floor(s.points.length / 12));
    let on = 0,
      n = 0;
    for (let i = 0; i < s.points.length; i += step) {
      const p = s.points[i];
      n++;
      if (others.some((o) => o.points.some((q, j) => segDist(p.x, p.y, o.points[Math.max(0, j - 1)], q) <= tol))) on++;
    }
    return n > 0 && on >= 0.85 * n;
  };
  // A tiny mark right where the model has a dot is that dot, even when it touches the letter.
  const atModelDot = (s: Stroke) => {
    const b = strokeBox(s);
    const [x, y] = apply(T, bcx(b), bcy(b));
    return ref.dots.some((c) => Math.hypot(c.cx - x, c.cy - y) <= 0.1 * ref.layout.fontSize);
  };
  return {
    E,
    isDot(s: Stroke) {
      const b = strokeBox(s);
      const len = strokeLength(s);
      if (Math.max(bw(b), bh(b)) >= 0.26 * E || len >= 0.5 * E) return false;
      // Longer short strokes on the body are pieces of it. Tiny ones are touch-ups only if they
      // sit squarely on the model's body and on the learner's own strokes, away from any model dot.
      if (len >= 0.12 * E) return !onBody(s, r, 0.6);
      return !(onBody(s, Math.max(1, r >> 1), 0.85) && onOwnInk(s)) || atModelDot(s);
    },
  };
}

/** The strokes taken as dots, in writing order, and one em in ink coordinates. */
interface DotSplit {
  E: number;
  dots: Stroke[];
}

/** Classify every stroke once (TO-33 Q-13): the dot check and the stroke hints read the same split. */
function splitDots(ref: RefInfo, T: Sim, strokes: Stroke[]): DotSplit {
  const { E, isDot } = dotClassifier(ref, T, strokes);
  return { E, dots: strokes.filter(isDot) };
}

/** How many dots one small stroke could stand for: a dash is often two dots, a caret three. */
function dotRange(s: Stroke, E: number): [number, number] {
  const b = strokeBox(s);
  const w = bw(b),
    h = bh(b),
    len = strokeLength(s);
  if (Math.max(w, h) < 0.08 * E) return [1, 1];
  const first = s.points[0],
    last = s.points[s.points.length - 1];
  const caret =
    w > 1.2 * h && len > 1.25 * w && Math.abs(last.x - first.x) > 0.6 * w && first.y > b.y0 + 0.55 * h && last.y > b.y0 + 0.55 * h;
  if (caret) return [3, 3];
  if (w > 2 * h && w > 0.16 * E) return [1, 2];
  return [1, 1];
}

function sideOf(cy: number, massY: number, h: number): Side {
  if (cy < massY - 0.08 * h) return 'above';
  if (cy > massY + 0.08 * h) return 'below';
  return 'inside';
}

function majority(sides: Side[]): Side | null {
  if (!sides.length) return null;
  const n = { above: 0, below: 0, inside: 0 };
  sides.forEach((s) => n[s]++);
  return (Object.keys(n) as Side[]).sort((a, b) => n[b] - n[a])[0];
}

/** How far, in ems, a dot in a word may sit from the model's dot and still count. */
const DOT_REACH = 0.45;

const SIDE_WORD: Record<Side, string> = { above: 'above', below: 'below', inside: 'inside the curve' };
const dotsWord = (n: number) => (n === 1 ? 'dot' : 'dots');

function checkDots(
  strokes: Stroke[],
  ref: RefInfo,
  T: Sim,
  single: boolean,
  reachEm = DOT_REACH,
  split: DotSplit = splitDots(ref, T, strokes),
): DotCheck {
  const { E, dots: dotStrokes } = split;
  const expected = ref.dotCount;
  let lo = 0,
    hi = 0;
  dotStrokes.forEach((s) => {
    const [a, b] = dotRange(s, E);
    lo += a;
    hi += b;
  });
  const countOk = expected >= lo && expected <= hi;
  const got = countOk ? expected : expected < lo ? lo : hi;

  if (!single) {
    if (!countOk) return { expected, got, ok: false, hint: `This word has ${expected} ${dotsWord(expected)}. You wrote ${got}.` };
    // In a word the dots also say which letters these are (ت versus ق), so each dot written
    // must sit near one of the model's dots once the ink is lined up, and the other way round.
    const reach = reachEm * ref.layout.fontSize;
    const inkPts = dotStrokes.map((s) => apply(T, bcx(strokeBox(s)), bcy(strokeBox(s))));
    const refPts = ref.dots.map((c): [number, number] => [c.cx, c.cy]);
    const near = (p: [number, number], set: [number, number][]) => set.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= reach);
    const placed = inkPts.every((p) => near(p, refPts)) && refPts.every((p) => near(p, inkPts));
    if (placed) return { expected, got, ok: true, hint: null };
    return { expected, got, ok: false, hint: 'Some dots are not where the model has them. Compare with the green model.' };
  }

  const refH = bh(ref.mainBox);
  const refSide = majority(ref.dots.map((c) => sideOf(c.cy, ref.massY, refH)));
  // Judge the learner's dots against the model body lined up with their ink, so an
  // unfinished body does not flip the answer.
  const toInk = invert(T);
  const inkMass = ref.massY * toInk.s + toInk.ty;
  const inkSide = majority(dotStrokes.map((s) => sideOf(bcy(strokeBox(s)), inkMass, refH * toInk.s)));

  if (expected === 0 && got > 0) return { expected, got, ok: false, hint: 'This letter has no dots.' };
  if (expected > 0 && got === 0)
    return { expected, got, ok: false, hint: `Add the ${expected === 1 ? 'dot' : `${expected} dots`} ${SIDE_WORD[refSide ?? 'above']}.` };
  if (!countOk)
    return {
      expected,
      got,
      ok: false,
      hint: `This letter has ${expected} ${dotsWord(expected)} ${SIDE_WORD[refSide ?? 'above']}. You wrote ${got}.`,
    };
  if (refSide && inkSide && refSide !== inkSide && refSide !== 'inside' && inkSide !== 'inside')
    return {
      expected,
      got,
      ok: false,
      hint: `The ${expected === 1 ? 'dot goes' : 'dots go'} ${SIDE_WORD[refSide]}, not ${SIDE_WORD[inkSide]}.`,
    };
  return { expected, got, ok: true, hint: null };
}

// ---------- main entry ----------

export interface ScoreInput {
  strokes: Stroke[];
  text: string;
  layout: LineLayout;
  script: ScriptConfig;
  mode: WriteMode;
  /** Optional display names for look-alike hints */
  names?: Record<string, string>;
  /** Score needed to pass. Wrong dots or a look-alike letter keep the score below it. */
  passScore?: number;
  /** How far, in ems, a dot in a word may sit from the model's dot. Defaults to 0.45. */
  dotReach?: number;
}

interface Fit {
  T: Sim;
  G: Sim;
  ev: Eval;
  ref: RefInfo;
}

function fitTarget(strokes: Stroke[], inkBox: Box, text: string, L: LineLayout, script: ScriptConfig, mode: WriteMode): Fit {
  const ref = getRefInfo(text, L, script);
  if (mode === 'trace') {
    const G = gridFor(union(ref.box, inkBox));
    const rg = refGrid(text, L, script, G);
    return { T: IDENT, G, ev: evaluate(rg, inkGrid(strokes, G)), ref };
  }
  const G = gridFor(ref.box);
  const rg = refGrid(text, L, script, G);
  const f = fitFree(strokes, inkBox, ref, G, rg);
  return { T: f.T, G, ev: f.ev, ref };
}

const shapeScore = (F: number) => Math.round(100 * Math.pow(F, 0.75));

/** The share of the ink, by length, that lands on the grid once mapped by M (ink to grid); the score never sees the rest. */
function onGrid(strokes: Stroke[], M: Sim): number {
  let all = 0,
    on = 0;
  for (const s of strokes)
    for (let i = 1; i < s.points.length; i++) {
      const [x0, y0] = apply(M, s.points[i - 1].x, s.points[i - 1].y);
      const [x1, y1] = apply(M, s.points[i].x, s.points[i].y);
      const l = Math.hypot(x1 - x0, y1 - y0);
      const mx = (x0 + x1) / 2,
        my = (y0 + y1) / 2;
      all += l;
      if (mx >= 0 && my >= 0 && mx < N && my < N) on += l;
    }
  return all > 0 ? on / all : 1;
}

const harmonic = (P: number, R: number) => (P + R > 0 ? (2 * P * R) / (P + R) : 0);

/**
 * A fit's F with the ink it leaves off the grid counted as ink off the letter. The grid covers the model and a margin,
 * so a fit can place ink that has no letter under it off the grid, and precision never sees it: the whole word fitted
 * to the word without its last letter would leave that letter off the grid and keep its precision.
 */
function seenF(strokes: Stroke[], f: Fit): number {
  const base = harmonic(f.ev.P, f.ev.R);
  return base > 0 ? (f.ev.F * harmonic(f.ev.P * onGrid(strokes, compose(f.G, f.T)), f.ev.R)) / base : 0;
}

/** How well ink fits a word and the word without its last letter (TO-56), as lastLetterMissing weighs them. */
export interface LastLetterFit {
  shorter: string;
  /** F of the word's fit and of the shorter word's, each with ink off the grid counted as off the letter */
  own: number;
  fit: number;
  /** Whether the ink has the shorter word's dots */
  dots: boolean;
}

/**
 * Where the shorter text is fitted: at its own layout, for the free fit; in trace, on the model's first letters, at the
 * word's size with its start on the word's start, since trace compares the ink in place.
 */
function shorterLayout(inp: ScoreInput, shorter: string): LineLayout {
  const { layout: L, script, text } = inp;
  if (inp.mode !== 'trace') return layoutLine(L.w, L.h, shorter, script);
  const shift = (textWidth(text, script, L.fontSize) - textWidth(shorter, script, L.fontSize)) / 2;
  return { ...L, centerX: L.centerX + (script.dir === 'rtl' ? shift : -shift) };
}

function lastLetterFit(strokes: Stroke[], inkBox: Box, inp: ScoreInput, full: Fit, shorter: string, allDots = false): LastLetterFit {
  const { script, mode } = inp;
  const sf = fitTarget(strokes, inkBox, shorter, shorterLayout(inp, shorter), script, mode);
  const own = seenF(strokes, full),
    fit = seenF(strokes, sf);
  const single = [...shorter.replace(/\s/g, '')].length === 1;
  // The dots matter only when the shorter word fits better (allDots: always, for the tuning hook).
  const dots = (!allDots && fit <= own) || !script.checkDots || checkDots(strokes, sf.ref, sf.T, single, inp.dotReach).ok;
  return { shorter, own, fit, dots };
}

/**
 * The last letter the ink leaves out, or null (TO-56, R-147). A word written without its last letter often still
 * passes: the free fit scales the ink up until it spans most of the model, and one letter is a small share of the
 * word's outline, so the shape score loses only a few points (أصب scores 91 as أصبح, الحم 93 as الحمد); a trace
 * that stops one letter early keeps most of the model covered too. Ink that passes is therefore also fitted to the
 * word without its last letter (ScriptConfig.withoutLastLetter; in trace, in place on the model's first letters, with
 * the letter before in its joining form and as it ends the shorter word); when it fits that better than the word,
 * and has that word's dots, it is that shorter word. Asked only for ink that
 * passes, so it can only turn a pass into a miss.
 */
function lastLetterMissing(strokes: Stroke[], inkBox: Box, inp: ScoreInput, full: Fit): string | null {
  const plain = inp.script.withoutLastLetter(inp.text);
  if (!plain) return null;
  // A trace may stop with the letter before in its joining form, as on the model, or ended as in the shorter word.
  const joined = inp.mode === 'trace' ? inp.script.withoutLastLetter(inp.text, true) : null;
  for (const shorter of joined && joined !== plain ? [joined, plain] : [plain]) {
    const f = lastLetterFit(strokes, inkBox, inp, full, shorter);
    const need = [...shorter.replace(/[\s\u200D]/g, '')].length === 1 ? ONE_LETTER_MARGIN : 0;
    if (f.fit > f.own + need && f.dots) return inp.text.trim().slice(plain.length).trim() || null;
  }
  return null;
}

/**
 * How much better, in F, ink must fit a shorter text of one letter than the two-letter word before it counts as that
 * letter alone. A letter on its own is drawn whole, with the full ending it never has inside a word (the bowl of ق
 * alone, much like قد's joined د), so a two-letter word fits its first letter alone almost as well as itself when its
 * last letter is written short: the font's skeleton of قد with the foot of its د missing fits ق better by 0.013. In
 * TO-56's ink of every course word, whole two-letter words fit their first letter alone 0.08 or more worse than
 * themselves, and the same words written without their last letter fit it 0.14 or more better.
 */
const ONE_LETTER_MARGIN = 0.05;

/**
 * The last-letter check's numbers for ink against a word and a shorter text (window.__qalam.lastLetterFit, for
 * tuning): by default the word without its last letter.
 */
export function lastLetterFitFor(inp: ScoreInput, shorter?: string): LastLetterFit | null {
  const strokes = inp.strokes.filter((s) => s.points.length);
  const inkBox = strokesBox(strokes);
  const sh = shorter ?? inp.script.withoutLastLetter(inp.text, inp.mode === 'trace');
  if (!inkBox || !sh) return null;
  const full = fitTarget(strokes, inkBox, inp.text, inp.layout, inp.script, inp.mode);
  return lastLetterFit(strokes, inkBox, inp, full, sh, true);
}

export function scoreWriting(inp: ScoreInput): ScoreResult | null {
  const { text, layout: L, script, mode } = inp;
  const strokes = inp.strokes.filter((s) => s.points.length);
  const inkBox = strokesBox(strokes);
  if (!inkBox) return null;
  const single = [...text.replace(/\s/g, '')].length === 1;

  const fit = fitTarget(strokes, inkBox, text, L, script, mode);
  const hints: string[] = [];
  let score = shapeScore(fit.ev.F);

  const pass = inp.passScore ?? 60;
  const split = splitDots(fit.ref, fit.T, strokes);
  const dots = script.checkDots ? checkDots(strokes, fit.ref, fit.T, single, inp.dotReach, split) : null;
  // In Arabic, wrong dots make a different letter, so the attempt cannot pass.
  if (dots && !dots.ok) score = Math.min(Math.round(score * 0.85), pass - 1);

  // Look-alike letters: does the ink match a sibling better than the target?
  let confusedWith: string | null = null;
  const group = single && mode !== 'trace' ? script.confusables.find((g) => g.includes(text)) : undefined;
  if (group) {
    let bestSib: { ch: string; F: number } | null = null;
    for (const ch of group) {
      if (ch === text) continue;
      const sl = layoutLine(L.w, L.h, ch, script);
      const sf = fitTarget(strokes, inkBox, ch, sl, script, mode);
      const sDots = checkDots(strokes, sf.ref, sf.T, true);
      const dotsFavourSibling = dots && !dots.ok && sDots.ok && sf.ev.F >= fit.ev.F - 0.08;
      const shapeFavoursSibling = sf.ev.F > fit.ev.F + 0.06 && sDots.ok;
      if ((dotsFavourSibling || shapeFavoursSibling) && (!bestSib || sf.ev.F > bestSib.F)) bestSib = { ch, F: sf.ev.F };
    }
    if (bestSib) {
      confusedWith = bestSib.ch;
      score = Math.min(score, pass - 15);
      const name = inp.names?.[bestSib.ch];
      hints.push(`This looks more like ${bestSib.ch}${name ? ` (${name})` : ''}. Check the dots.`);
    }
  }
  if (dots?.hint && !confusedWith) hints.push(dots.hint);

  // A word without its last letter does not pass (TO-56): checked only once the ink passes.
  const t0 = score >= pass ? performance.now() : 0;
  const missingLast = score >= pass ? lastLetterMissing(strokes, inkBox, inp, fit) : null;
  const lastLetterMs = score >= pass ? performance.now() - t0 : 0;
  if (missingLast) {
    score = Math.min(Math.round(score * 0.85), pass - 1);
    hints.push(`The last letter, ${missingLast}, is missing. Finish the word.`);
  }

  // Stroke direction and order.
  const dotSet = new Set(split.dots);
  const mains = strokes.filter((s) => !dotSet.has(s));
  if (mains.length) {
    const longest = mains.reduce((a, b) => (strokeLength(b) > strokeLength(a) ? b : a));
    const b = strokeBox(longest);
    if (bw(b) > 2 * bh(b) && longest.points.length > 3) {
      const dx = longest.points[longest.points.length - 1].x - longest.points[0].x;
      if (script.flow === 'rtl' && dx > 0.4 * bw(b)) hints.push('Arabic is written right to left. Start this stroke on the right.');
      if (script.flow === 'ltr' && dx < -0.4 * bw(b)) hints.push('Start this stroke on the left.');
    }
    if (script.checkDots && dotSet.has(strokes[0]) && strokes.indexOf(mains[0]) > 0) hints.push('Write the body first, then add the dots.');
  }
  if (!hints.length && fit.ev.R < 0.7 && fit.ev.P >= 0.7) hints.push('Part of the shape is missing. The red marks show where.');
  if (!hints.length && fit.ev.P < 0.6 && fit.ev.R >= 0.7) hints.push('Some strokes wander off the letter. Keep the shape tighter.');

  const toInk = compose(invert(fit.T), invert(fit.G));
  const missed = fit.ev.missed.map((i) => apply(toInk, (i % N) + 0.5, Math.floor(i / N) + 0.5));

  return {
    score: Math.max(0, Math.min(100, score)),
    precision: fit.ev.P,
    recall: fit.ev.R,
    refToInk: invert(fit.T),
    missed,
    hints,
    confusedWith,
    dots,
    lastLetterMs,
  };
}

export function verdictFor(score: number, pass: number) {
  if (score >= 88) return 'Excellent';
  if (score >= 75) return 'Nice work';
  if (score >= pass) return 'Good enough';
  if (score >= pass - 15) return 'Close';
  return 'Not quite';
}
