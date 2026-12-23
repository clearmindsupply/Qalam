import { bdiag, bh, bw, type Box } from '../core/geom';
import type { ScriptConfig } from '../script/types';
import { drawText, textWidth, type LineLayout } from './layout';
import { makeCanvas, readBitmap, type Comp } from './raster';
import { getRefInfo, type RefInfo } from './scorer';

/**
 * "Show me" animation. Reveals each connected part of the model in writing order (right to left for
 * Arabic, top to bottom for tall strokes like alif), each mark such as a hamza straight after the body
 * it sits on, then the dots, with a pen tip riding the leading edge. This shows direction and order of
 * parts, in the order the README asks a learner to write a word on the line: أنا starts with its alif.
 * Exact stroke paths per letter can replace it later as authored data.
 */

/** One part of the model as Show me draws it: a body, a mark written after its body (hamza, madda), or a dot. */
export interface DemoPart {
  comp: Comp;
  kind: 'body' | 'mark' | 'dot';
}

/**
 * The ids of the model's parts that are marks a hand writes after their body (ScriptConfig.bareSeats):
 * the parts the text with its marks off their seats does not draw. The bare text is drawn with its
 * starting edge where the model's is, so the letters before a seat stay in place.
 */
function markIds(ref: RefInfo, text: string, L: LineLayout, script: ScriptConfig): Set<number> {
  const out = new Set<number>();
  const bare = script.bareSeats(text);
  if (bare === text || !ref.main.length) return out;
  const shift = (textWidth(text, script, L.fontSize) - textWidth(bare, script, L.fontSize)) / 2;
  const { ctx } = makeCanvas(L.w, L.h);
  ctx.fillStyle = '#000';
  drawText(ctx, bare, { ...L, centerX: L.centerX + (script.dir === 'rtl' ? shift : -shift) }, script);
  const bm = readBitmap(ctx);
  const on = (x: number, y: number) => {
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const gx = x + dx,
          gy = y + dy;
        if (gx >= 0 && gy >= 0 && gx < bm.w && gy < bm.h && bm.data[gy * bm.w + gx]) return true;
      }
    return false;
  };
  for (const c of ref.main) {
    let n = 0,
      hit = 0;
    for (let y = c.box.y0; y < c.box.y1; y++)
      for (let x = c.box.x0; x < c.box.x1; x++)
        if (ref.labels[y * ref.w + x] === c.id) {
          n++;
          if (on(x, y)) hit++;
        }
    if (n && hit < 0.3 * n) out.add(c.id);
  }
  // A text that is all marks has no body to follow: draw it as it comes.
  if (out.size === ref.main.length) out.clear();
  return out;
}

/**
 * The model's parts in Show me's order: the bodies in writing order, each followed by the marks that sit
 * on it (a mark goes with the body nearest it along the line), then every dot in writing order.
 */
export function demoOrder(ref: RefInfo, text: string, L: LineLayout, script: ScriptConfig): DemoPart[] {
  const rtl = script.flow === 'rtl';
  const byFlow = (a: Comp, b: Comp) => (rtl ? b.box.x1 - a.box.x1 : a.box.x0 - b.box.x0);
  const marks = markIds(ref, text, L, script);
  const bodies = ref.main.filter((c) => !marks.has(c.id)).sort(byFlow);
  const along = (m: Comp, b: Comp) => Math.max(0, b.box.x0 - m.cx, m.cx - b.box.x1);
  const onBody = new Map<Comp, Comp[]>();
  for (const m of ref.main.filter((c) => marks.has(c.id))) {
    const b = bodies.reduce((best, c) => (along(m, c) < along(m, best) ? c : best));
    onBody.set(b, [...(onBody.get(b) ?? []), m]);
  }
  const out: DemoPart[] = [];
  for (const b of bodies) {
    out.push({ comp: b, kind: 'body' });
    for (const m of (onBody.get(b) ?? []).sort(byFlow)) out.push({ comp: m, kind: 'mark' });
  }
  for (const d of [...ref.dots].sort(byFlow)) out.push({ comp: d, kind: 'dot' });
  return out;
}

interface Sprite {
  box: Box;
  canvas: HTMLCanvasElement;
  tall: boolean;
  edge: number[]; // centre of the shape along the reveal axis, one entry per pixel step
  start: number;
  dur: number;
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function makeSprite(c: Comp, ref: RefInfo, text: string, L: LineLayout, script: ScriptConfig, dpr: number, color: string) {
  const pad = 3;
  const x0 = Math.max(0, c.box.x0 - pad),
    y0 = Math.max(0, c.box.y0 - pad);
  const x1 = Math.min(ref.w, c.box.x1 + pad),
    y1 = Math.min(ref.h, c.box.y1 + pad);
  const w = x1 - x0,
    h = y1 - y0;

  // Mask of this component (slightly dilated, for its soft edge), then crisp text clipped to it at device
  // resolution. The dilation stops a pixel short of any other part, so a hamza close above its alif is
  // never drawn with the alif at small sizes.
  const { canvas: mask, ctx: mctx } = makeCanvas(w, h);
  const img = mctx.createImageData(w, h);
  const labelAt = (gx: number, gy: number) => (gx < 0 || gy < 0 || gx >= ref.w || gy >= ref.h ? 0 : ref.labels[gy * ref.w + gx]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let on = false;
      for (let dy = -2; dy <= 2 && !on; dy++)
        for (let dx = -2; dx <= 2 && !on; dx++) if (labelAt(x0 + x + dx, y0 + y + dy) === c.id) on = true;
      for (let dy = -1; dy <= 1 && on; dy++)
        for (let dx = -1; dx <= 1 && on; dx++) {
          const l = labelAt(x0 + x + dx, y0 + y + dy);
          if (l && l !== c.id) on = false;
        }
      if (on) img.data[(y * w + x) * 4 + 3] = 255;
    }
  mctx.putImageData(img, 0, 0);

  const { canvas, ctx } = makeCanvas(w * dpr, h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, -x0 * dpr, -y0 * dpr);
  ctx.fillStyle = color;
  drawText(ctx, text, L, script);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(mask, 0, 0, w * dpr, h * dpr);

  const tall = bh(c.box) > 1.6 * bw(c.box);
  const steps = tall ? h : w;
  const edge = new Array<number>(steps).fill(NaN);
  for (let i = 0; i < steps; i++) {
    let sum = 0,
      n = 0;
    if (tall) {
      const gy = y0 + i;
      for (let gx = c.box.x0; gx < c.box.x1; gx++)
        if (ref.labels[gy * ref.w + gx] === c.id) {
          sum += gx;
          n++;
        }
    } else {
      const gx = x0 + i;
      for (let gy = c.box.y0; gy < c.box.y1; gy++)
        if (ref.labels[gy * ref.w + gx] === c.id) {
          sum += gy;
          n++;
        }
    }
    if (n) edge[i] = sum / n;
  }
  // Fill gaps with the nearest known value.
  let lastVal = edge.find((v) => !Number.isNaN(v)) ?? (tall ? (x0 + x1) / 2 : (y0 + y1) / 2);
  for (let i = 0; i < steps; i++) {
    if (Number.isNaN(edge[i])) edge[i] = lastVal;
    else lastVal = edge[i];
  }

  return { box: { x0, y0, x1, y1 }, canvas, tall, edge };
}

export interface DemoOptions {
  color: string;
  tip: string;
  reduced?: boolean;
  onDone?: () => void;
}

export function playDemo(ctx: CanvasRenderingContext2D, text: string, L: LineLayout, script: ScriptConfig, opts: DemoOptions): () => void {
  const ref = getRefInfo(text, L, script);
  const dpr = window.devicePixelRatio || 1;
  const rtl = script.flow === 'rtl';
  const md = Math.max(1, bdiag(ref.mainBox));

  let t = 0;
  const sprites: Sprite[] = [];
  for (const { comp: c, kind } of demoOrder(ref, text, L, script)) {
    const small = kind !== 'body';
    const sp = makeSprite(c, ref, text, L, script, dpr, opts.color);
    const dur = kind === 'dot' ? 240 : kind === 'mark' ? 320 : 500 + 800 * (bdiag(c.box) / md);
    sprites.push({ ...sp, start: t, dur });
    t += dur + (small ? 140 : 180);
  }
  const total = t;

  const draw = (sp: Sprite, p: number, tip: boolean) => {
    const { box } = sp;
    const w = bw(box),
      h = bh(box);
    ctx.save();
    ctx.beginPath();
    if (sp.tall) ctx.rect(box.x0, box.y0, w, h * p);
    else if (rtl) ctx.rect(box.x1 - w * p, box.y0, w * p, h);
    else ctx.rect(box.x0, box.y0, w * p, h);
    ctx.clip();
    ctx.drawImage(sp.canvas, box.x0, box.y0, w, h);
    ctx.restore();
    if (!tip) return;
    const i = Math.min(sp.edge.length - 1, Math.max(0, Math.round(sp.tall ? p * (h - 1) : rtl ? (1 - p) * (w - 1) : p * (w - 1))));
    const x = sp.tall ? sp.edge[i] : box.x0 + i;
    const y = sp.tall ? box.y0 + i : sp.edge[i];
    ctx.beginPath();
    ctx.fillStyle = opts.tip;
    ctx.arc(x, y, Math.max(4, L.fontSize * 0.022), 0, Math.PI * 2);
    ctx.fill();
  };

  if (opts.reduced) {
    sprites.forEach((sp) => draw(sp, 1, false));
    opts.onDone?.();
    return () => {};
  }

  let raf = 0;
  const t0 = performance.now();
  const frame = (now: number) => {
    const e = now - t0;
    ctx.clearRect(0, 0, L.w, L.h);
    for (const sp of sprites) {
      if (e < sp.start) break;
      const p = Math.min(1, (e - sp.start) / sp.dur);
      draw(sp, ease(p), p < 1);
    }
    if (e < total) raf = requestAnimationFrame(frame);
    else opts.onDone?.();
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
