import { apply, bcx, bcy, bh, bw, IDENT, invert, type Sim } from '../core/geom';
import { strokeBox, strokeLength, type Stroke } from '../ink/types';
import type { ScriptConfig } from '../script/types';
import { drawText, layoutLine, textWidth, type LineLayout } from './layout';
import { distanceTransform, makeCanvas, readBitmap } from './raster';
import { dotsIn, getRefInfo, scoreWriting, singleDotArea, type ScoreResult, type WriteMode } from './scorer';

/**
 * Sentence writing: the ink is split into words and each word is scored on its own, so the
 * learner hears and sees which word is right and which needs another try.
 */

/** Dot placement allowance, in ems, for a word scored inside a sentence. */
const SENTENCE_DOT_REACH = 0.7;

const PUNCT = /[،؛؟.!,?;:]/g;

/** Words of a line of text, ignoring punctuation. */
export const splitWords = (text: string) => text.replace(PUNCT, ' ').trim().split(/\s+/).filter(Boolean);

export interface WordSlot {
  /** The line layout with its centre moved onto this word */
  layout: LineLayout;
  x0: number;
  x1: number;
}

/** Where each word of a line sits on the pad: same size and baseline, its own centre. */
export function wordSlots(L: LineLayout, text: string, script: ScriptConfig): WordSlot[] {
  const words = splitWords(text);
  const line = words.join(' ');
  const total = textWidth(line, script, L.fontSize);
  const rtl = script.dir === 'rtl';
  return words.map((w, k) => {
    const before = k ? textWidth(`${words.slice(0, k).join(' ')} `, script, L.fontSize) : 0;
    const width = textWidth(w, script, L.fontSize);
    const start = rtl ? L.centerX + total / 2 - before : L.centerX - total / 2 + before;
    const x0 = rtl ? start - width : start;
    return { layout: { ...L, centerX: x0 + width / 2 }, x0, x1: x0 + width };
  });
}

interface Common {
  script: ScriptConfig;
  mode: WriteMode;
  names?: Record<string, string>;
  passScore?: number;
}

export interface WordScore {
  word: string;
  index: number;
  strokeIds: number[];
  /** Null when nothing was written for this word */
  result: ScoreResult | null;
  /** Layout the word was scored against, for drawing its model */
  layout: LineLayout;
  ok: boolean;
}

/**
 * Score one word. Trace keeps the word's place in the line; copy and recall find the best
 * size and position, so a word can be written anywhere and at any size.
 * `word` overrides the word at `index`, to try an alternative answer at the same place.
 */
export function scoreWord(
  strokes: Stroke[],
  words: string[],
  index: number,
  line: LineLayout,
  text: string,
  opt: Common,
  word = words[index],
): WordScore {
  // Each word is drawn at the line's size and in its place in the line, like the model the
  // learner sees. Copy and recall then search size and position from there.
  const layout = words.length === 1 ? line : wordSlots(line, text, opt.script)[index].layout;
  const result = strokes.length
    ? scoreWriting({
        strokes,
        text: word,
        layout,
        script: opt.script,
        mode: opt.mode,
        names: opt.names,
        passScore: opt.passScore,
        // Within a line a browser can place a word's dots a little differently from the word
        // drawn alone, which is what each word is scored against, so allow more room.
        dotReach: words.length > 1 ? SENTENCE_DOT_REACH : undefined,
      })
    : null;
  const pass = opt.passScore ?? 60;
  return { word, index, strokeIds: strokes.map((s) => s.id), result, layout, ok: !!result && result.score >= pass };
}

/**
 * Give each stroke to a word, once the ink is lined up with the model. Body strokes go to
 * the word they sit over. Dots and hamzas go to the word of the nearest model dot, since a
 * dot over the first letter of a word can sit closer to the space than to its own word.
 */
export function groupByWord(strokes: Stroke[], words: string[], first: number, line: LineLayout, text: string, opt: Common): Stroke[][] {
  const rest = words.slice(first);
  if (rest.length <= 1) return [strokes];
  let slots: WordSlot[];
  let toRef: Sim = IDENT;
  let ref;
  if (opt.mode === 'trace') {
    slots = wordSlots(line, text, opt.script).slice(first);
    ref = getRefInfo(text, line, opt.script);
  } else {
    const restText = rest.join(' ');
    const RL = layoutLine(line.w, line.h, restText, opt.script);
    const fit = strokes.length ? scoreWriting({ strokes, text: restText, layout: RL, script: opt.script, mode: opt.mode }) : null;
    if (fit) toRef = invert(fit.refToInk);
    slots = wordSlots(RL, restText, opt.script);
    ref = getRefInfo(restText, RL, opt.script);
  }
  const L = ref.layout;
  // Each word drawn alone in its place, as a distance map: how far any point is from that word's ink.
  const maps = rest.map((w, k) => {
    const { ctx } = makeCanvas(L.w, L.h);
    ctx.fillStyle = '#000';
    drawText(ctx, w, slots[k].layout, opt.script);
    const bm = readBitmap(ctx);
    return { w: bm.w, h: bm.h, dt: distanceTransform(bm) };
  });
  const distTo = (k: number, x: number, y: number) => {
    const m = maps[k];
    const xi = Math.min(m.w - 1, Math.max(0, Math.round(x))),
      yi = Math.min(m.h - 1, Math.max(0, Math.round(y)));
    // Outside the pad the map knows nothing; fall back to straight distance from the word's box.
    const off = Math.hypot(x - xi, y - yi);
    return m.dt[yi * m.w + xi] / 3 + off;
  };
  /** The word whose model ink is closest to these points. */
  const nearestWord = (pts: [number, number][]) => {
    let best = 0,
      bestD = Infinity;
    for (let k = 0; k < rest.length; k++) {
      const d = pts.reduce((a, [x, y]) => a + distTo(k, x, y), 0) / Math.max(1, pts.length);
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    }
    return best;
  };
  const wordAt = (x: number, y: number) => nearestWord([[x, y]]);
  const sample = (s: Stroke): [number, number][] => {
    const step = Math.max(1, Math.floor(s.points.length / 24));
    const out: [number, number][] = [];
    for (let i = 0; i < s.points.length; i += step) out.push(apply(toRef, s.points[i].x, s.points[i].y));
    return out;
  };
  // Model dots that belong to the words being split, with the word each one belongs to.
  // A piece where the font drew dots touching stands for several dots.
  const unit = ref.dots.length ? singleDotArea(ref.layout, opt.script) : 1;
  const dots = ref.dots
    .map((c) => ({ x: c.cx, y: c.cy, k: wordAt(c.cx, c.cy), room: dotsIn(c, unit) }))
    // In a traced line the model also holds words already checked; keep only these words' dots.
    .filter((d) => distTo(d.k, d.x, d.y) < 2);
  const em = ref.layout.fontSize;
  const groups: Stroke[][] = rest.map(() => []);
  const small: { s: Stroke; x: number; y: number }[] = [];
  for (const s of strokes) {
    const b = strokeBox(s);
    const [x, y] = apply(toRef, bcx(b), bcy(b));
    if (Math.max(bw(b), bh(b)) * toRef.s < 0.26 * em && strokeLength(s) * toRef.s < 0.5 * em) small.push({ s, x, y });
    // Body strokes go to the word whose model ink they lie along, not just the word they are
    // centred over: a letter's stroke can reach past its word into the space.
    else groups[nearestWord(sample(s))].push(s);
  }
  // Line up each word's body on its own, which is tighter than lining up the whole line,
  // and judge each written dot by where it falls against each word's own model dots.
  const local = rest.map((w, k) => {
    const lay = slots[k].layout;
    const wref = getRefInfo(w, lay, opt.script);
    if (!groups[k].length || !wref.dots.length) return null;
    const fit = scoreWriting({ strokes: groups[k], text: w, layout: lay, script: opt.script, mode: opt.mode });
    if (!fit) return null;
    const u = singleDotArea(lay, opt.script);
    return { toRef: invert(fit.refToInk), em: lay.fontSize, dots: wref.dots.map((c) => ({ x: c.cx, y: c.cy, room: dotsIn(c, u) })) };
  });
  // Pair written dots with model dots closest first, so each model dot takes one written
  // dot (or as many as it stands for) and a neighbour's dot is not pulled into the wrong word.
  const pairs: { i: number; k: number; j: number; dist: number }[] = [];
  small.forEach((m, i) => {
    const b = strokeBox(m.s);
    local.forEach((lw, k) => {
      if (!lw) return;
      const [x, y] = apply(lw.toRef, bcx(b), bcy(b));
      lw.dots.forEach((d, j) => pairs.push({ i, k, j, dist: Math.hypot(d.x - x, d.y - y) / lw.em }));
    });
  });
  pairs.sort((a, b) => a.dist - b.dist);
  const placed = new Set<number>();
  const room = local.map((lw) => lw?.dots.map((d) => d.room) ?? []);
  for (const p of pairs) {
    if (p.dist >= 0.6 || placed.has(p.i) || room[p.k][p.j] <= 0) continue;
    placed.add(p.i);
    room[p.k][p.j]--;
    groups[p.k].push(small[p.i].s);
  }
  // Extra marks: the nearest model dot's word, or the word they sit over.
  small.forEach((m, i) => {
    if (placed.has(i)) return;
    const near = dots.length ? dots.reduce((a, d) => (Math.hypot(d.x - m.x, d.y - m.y) < Math.hypot(a.x - m.x, a.y - m.y) ? d : a)) : null;
    const k = near && Math.hypot(near.x - m.x, near.y - m.y) < 0.6 * em ? near.k : wordAt(m.x, m.y);
    groups[k].push(m.s);
  });
  // Keep each word's strokes in writing order.
  const order = new Map(strokes.map((s, i) => [s, i]));
  for (const g of groups) g.sort((a, b) => order.get(a)! - order.get(b)!);
  return groups;
}

export interface SentenceScore {
  text: string;
  words: WordScore[];
  score: number;
  passed: boolean;
}

/**
 * Score a whole line. Words the learner already checked one by one keep their strokes;
 * the rest of the ink is split among the remaining words by position.
 */
export function scoreSentence(
  inp: Common & { strokes: Stroke[]; text: string; layout: LineLayout; checked?: number[][] },
): SentenceScore | null {
  const strokes = inp.strokes.filter((s) => s.points.length);
  if (!strokes.length) return null;
  const words = splitWords(inp.text);
  const byId = new Map(strokes.map((s) => [s.id, s]));
  const fixed = (inp.checked ?? []).slice(0, words.length).map((ids) => ids.map((id) => byId.get(id)).filter((s): s is Stroke => !!s));
  const used = new Set(fixed.flat().map((s) => s.id));
  const rest = strokes.filter((s) => !used.has(s.id));
  const groups = fixed.slice();
  if (groups.length < words.length) groups.push(...groupByWord(rest, words, groups.length, inp.layout, inp.text, inp));
  else if (rest.length) groups[groups.length - 1] = [...groups[groups.length - 1], ...rest];

  const scored = words.map((_, k) => scoreWord(groups[k] ?? [], words, k, inp.layout, inp.text, inp));
  const pass = inp.passScore ?? 60;
  // Longer words count for more of the line's score.
  const weight = (w: string) => [...w].length;
  const total = words.reduce((a, w) => a + weight(w), 0) || 1;
  let score = Math.round(scored.reduce((a, s) => a + (s.result?.score ?? 0) * weight(s.word), 0) / total);
  const passed = scored.every((s) => s.ok);
  if (!passed) score = Math.min(score, pass - 1);
  return { text: inp.text, words: scored, score, passed };
}
