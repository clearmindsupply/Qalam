import type { ScriptConfig } from '../script/types';
import { bitmapBox, makeCanvas, readBitmap } from './raster';

/** Guide-line positions as fractions of the font size, measured from the actual font. */
export interface LineMetrics {
  ascent: number;
  descent: number;
  body: number;
}

/** Where a line of target text sits on a pad, in pad CSS pixels. */
export interface LineLayout {
  w: number;
  h: number;
  fontSize: number;
  baseline: number;
  centerX: number;
  ascender: number;
  descender: number;
  body: number;
  marginX: number;
}

const metricsCache = new Map<string, LineMetrics>();
let measureCtx: CanvasRenderingContext2D | null = null;

export function setFont(ctx: CanvasRenderingContext2D, script: ScriptConfig, px: number, weight = 400) {
  ctx.font = `${weight} ${px}px "${script.font}"`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.direction = script.dir;
}

export function measureScript(script: ScriptConfig): LineMetrics {
  const hit = metricsCache.get(script.id);
  if (hit) return hit;
  const size = 100,
    W = 360,
    H = 400,
    base = 250;
  const { ctx } = makeCanvas(W, H);
  const extent = (chars: string) => {
    let top = base,
      bottom = base;
    for (const ch of chars) {
      ctx.clearRect(0, 0, W, H);
      setFont(ctx, script, size);
      ctx.fillStyle = '#000';
      ctx.fillText(ch, W / 2, base);
      const b = bitmapBox(readBitmap(ctx));
      if (b) {
        top = Math.min(top, b.y0);
        bottom = Math.max(bottom, b.y1);
      }
    }
    return { top, bottom };
  };
  const asc = extent(script.metrics.ascender);
  const desc = extent(script.metrics.descender);
  const body = extent(script.metrics.body);
  const m: LineMetrics = {
    ascent: (base - asc.top) / size,
    descent: (desc.bottom - base) / size,
    body: (base - body.top) / size,
  };
  metricsCache.set(script.id, m);
  return m;
}

export function textWidth(text: string, script: ScriptConfig, px: number) {
  if (!measureCtx) measureCtx = makeCanvas(4, 4).ctx;
  setFont(measureCtx, script, px);
  return measureCtx.measureText(text).width;
}

/**
 * The ink of a line of text at a size, drawn centred on x = 0 (setFont's alignment): how far it
 * reaches left, right, above and below the alignment point and the baseline, and its advance width.
 */
export function textBox(text: string, script: ScriptConfig, px: number) {
  if (!measureCtx) measureCtx = makeCanvas(4, 4).ctx;
  setFont(measureCtx, script, px);
  const m = measureCtx.measureText(text);
  return {
    width: m.width,
    left: m.actualBoundingBoxLeft,
    right: m.actualBoundingBoxRight,
    ascent: m.actualBoundingBoxAscent,
    descent: m.actualBoundingBoxDescent,
  };
}

/** The notebook margin: its distance from the pad edge on the script's margin side. */
export const MARGIN = 40;

/** Size and place one line of text so it fills the pad like a notebook line. */
export function layoutLine(w: number, h: number, text: string, script: ScriptConfig): LineLayout {
  const m = measureScript(script);
  const em = m.ascent + m.descent;
  const usableW = w - MARGIN - 24;
  let fs = (h * 0.78) / em;
  const tw = textWidth(text, script, fs);
  if (tw > usableW * 0.86) fs *= (usableW * 0.86) / tw;
  const lineH = em * fs;
  const baseline = (h - lineH) / 2 + m.ascent * fs;
  const marginX = script.marginSide === 'right' ? w - MARGIN : MARGIN;
  const centerX = script.marginSide === 'right' ? (w - MARGIN) / 2 + 4 : (w + MARGIN) / 2 - 4;
  return {
    w,
    h,
    fontSize: fs,
    baseline,
    centerX,
    ascender: baseline - m.ascent * fs,
    descender: baseline + m.descent * fs,
    body: baseline - m.body * fs,
    marginX,
  };
}

export function drawText(ctx: CanvasRenderingContext2D, text: string, L: LineLayout, script: ScriptConfig) {
  setFont(ctx, script, L.fontSize);
  ctx.fillText(text, L.centerX, L.baseline);
}
