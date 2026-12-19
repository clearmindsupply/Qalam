import type { ScriptConfig } from '../script/types';
import type { PadLine } from './boundary';
import { MARGIN, measureScript, textWidth, type LineLayout, type LineMetrics } from './layout';
import { thin } from './raster';
import type { RefInfo } from './scorer';

/**
 * The flow line (MER-02-flow section 2): in sentence items the pad is one notebook line of a fixed
 * word size F. Words are written from the red margin, each checked as it is finished, typed in
 * place in print, and the learner writes the next one to its left. Everything here is pure and in
 * pad pixels, so the line can be laid out, tested and placed without a canvas.
 *
 * The x values are for a right-margin script written right to left, the only kind Qalam has:
 * `firstRight`, `printRight` and `nextRight` are right edges, and the line fills toward `inset`.
 */

/** The word size: 104 px at viewport widths of 761 px and up, 56 px at 760 and under. */
export const FLOW_F = { wide: 104, narrow: 56 } as const;
/** A learner's handwriting against print, for the room the next word needs (2.5). A design value to tune. */
export const FLOW_ROOM = 1.3;
/** After a miss found on the next word's pen-down, how long the pen rests before a pen-down is Try again (5.2), ms. */
export const FLOW_SETTLE = 600;
/** The gap between typed words, and between the last word and the next slot, in F. */
export const FLOW_GAP = 0.3;
/** The verdict and wait line sits this far under the descender guide, in F. */
export const FLOW_CUE = 0.12;
/** The sweep from ink to print (3.2), ms. */
export const FLOW_SWEEP = 380;
/** The lift of a full line (2.5), ms, and the fade of ink that is dropped (3.2), ms. */
export const FLOW_LIFT = 240;
export const FLOW_FADE = 160;
/** The viewport width at and under which the line takes the narrow size (the app's phone breakpoint). */
export const FLOW_NARROW = '(max-width: 760px)';

export interface FlowLine {
  w: number;
  h: number;
  F: number;
  ascender: number;
  body: number;
  baseline: number;
  descender: number;
  /** y of the wait and verdict line */
  cue: number;
  /** The red margin: w - 40 for a right-margin script (layout.ts MARGIN) */
  marginX: number;
  /** Where the first word's ink starts: marginX - 0.2F */
  firstRight: number;
  /** The left end of the writing room: 24 (12 at 760 and under) */
  inset: number;
}

/** Round up to the next even integer, so the pad's height halves cleanly. */
export const evenCeil = (x: number) => {
  const c = Math.ceil(x - 1e-6);
  return c % 2 ? c + 1 : c;
};

/** The flow line for a pad `w` wide. `m` defaults to the script's measured font metrics. */
export function flowLine(w: number, narrow: boolean, script: ScriptConfig, m: LineMetrics = measureScript(script)): FlowLine {
  const F = narrow ? FLOW_F.narrow : FLOW_F.wide;
  const { above, below } = script.flowAir;
  const ascender = Math.round(above * F);
  const baseline = Math.round(ascender + m.ascent * F);
  const body = Math.round(baseline - m.body * F);
  const descender = Math.round(baseline + m.descent * F);
  const cue = Math.round(descender + FLOW_CUE * F);
  const h = evenCeil((above + m.ascent + m.descent + FLOW_CUE + below) * F);
  const marginX = script.marginSide === 'right' ? w - MARGIN : MARGIN;
  return { w, h, F, ascender, body, baseline, descender, cue, marginX, firstRight: marginX - Math.round(0.2 * F), inset: narrow ? 12 : 24 };
}

/** The pad's height for a word size, without a width (the pad is sized before it is measured). */
export const flowHeight = (narrow: boolean, script: ScriptConfig, m?: LineMetrics) => flowLine(0, narrow, script, m).h;

/** The line's guides as a LineLayout, for drawGuides. */
export function guideLayout(L: FlowLine): LineLayout {
  return {
    w: L.w,
    h: L.h,
    fontSize: L.F,
    baseline: L.baseline,
    centerX: L.firstRight,
    ascender: L.ascender,
    descender: L.descender,
    body: L.body,
    marginX: L.marginX,
  };
}

/**
 * A LineLayout for one word slot whose print starts at `right`, for scoring, drawFeedback, drawGhost
 * and playDemo at the line size. `width` is the word's print width at F (measured when not given).
 */
export function slotLayout(
  L: FlowLine,
  right: number,
  text: string,
  script: ScriptConfig,
  width = textWidth(text, script, L.F),
): LineLayout {
  return { ...guideLayout(L), centerX: right - width / 2 };
}

/**
 * A slot for scoring a word written anywhere on the line: its print is kept inside the pad, so the
 * model the scorer renders is never cut off. The scorer fits the ink freely (except in trace), so
 * where the slot sits does not change the score.
 */
export function inPadSlot(
  L: FlowLine,
  right: number,
  text: string,
  script: ScriptConfig,
  width = textWidth(text, script, L.F),
): LineLayout {
  const r = Math.max(width + 2, Math.min(L.w - 2, right));
  return slotLayout(L, r, text, script, width);
}

/** Line full (2.5): too little room left of the typed words for the widest next word. */
export function needsLift(room: number, nextWidths: number[], F: number): boolean {
  if (!nextWidths.length) return false;
  return room < FLOW_ROOM * Math.max(...nextWidths) + FLOW_GAP * F;
}

/** Where a set word's print ends on the right (3.1): where its ink began, never over the margin or near the word before. */
export function printRight(inkRight: number, L: FlowLine, prevPrintLeft?: number): number {
  return Math.min(inkRight, L.marginX - 8, prevPrintLeft === undefined ? Infinity : prevPrintLeft - FLOW_GAP * L.F);
}

/** Where the next word's slot starts: the first slot, or 0.3F left of the typed words (2.4). */
export const nextRight = (L: FlowLine, lineLeft?: number) => (lineLeft === undefined ? L.firstRight : lineLeft - FLOW_GAP * L.F);

/**
 * The centreline width of a model's body, px (ruling R-87): the x extent of the skeleton of its body
 * as the scorer renders it (`getRefInfo`'s labels and main parts), dots and dot-sized marks such as
 * hamza left out. A pen draws the centreline, so this is the width a print-sized hand covers, a stroke
 * width and the side bearings narrower than the print's advance width.
 */
export function bodyCentreline(info: Pick<RefInfo, 'w' | 'labels' | 'main'>, markPx: number): number {
  const body = info.main.filter((c) => Math.max(c.box.x1 - c.box.x0, c.box.y1 - c.box.y0) >= markPx);
  if (!body.length) return 0;
  const ids = new Set(body.map((c) => c.id));
  const x0 = Math.min(...body.map((c) => c.box.x0)),
    y0 = Math.min(...body.map((c) => c.box.y0));
  const x1 = Math.max(...body.map((c) => c.box.x1)),
    y1 = Math.max(...body.map((c) => c.box.y1));
  // One clear pixel round the crop: thinning leaves the border rows alone.
  const w = x1 - x0 + 2,
    h = y1 - y0 + 2;
  const data = new Uint8Array(w * h);
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) if (ids.has(info.labels[y * info.w + x])) data[(y - y0 + 1) * w + (x - x0 + 1)] = 1;
  const sk = thin({ w, h, data });
  let lo = Infinity,
    hi = -Infinity;
  for (let i = 0; i < w * h; i++)
    if (sk.data[i]) {
      const x = i % w;
      if (x < lo) lo = x;
      if (x > hi) hi = x;
    }
  return hi >= lo ? hi - lo : 0;
}

/** The line as the word-boundary module reads it. */
export function padLine(L: FlowLine, script: ScriptConfig): PadLine {
  return { em: L.F, ascender: L.ascender, baseline: L.baseline, descender: L.descender, dir: script.dir };
}
