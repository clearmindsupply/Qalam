import { bdiag, bh, bw, type Box } from '../core/geom';
import type { ScriptConfig } from '../script/types';
import { drawText, type LineLayout } from './layout';
import { makeCanvas, type Comp } from './raster';
import { getRefInfo, type RefInfo } from './scorer';

/**
 * "Show me" animation. Reveals each connected part of the model in writing order
 * (right to left for Arabic, top to bottom for tall strokes like alif), then the dots,
 * with a pen tip riding the leading edge. This shows direction and order of parts.
 * Exact stroke paths per letter can replace it later as authored data.
 */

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

  // Mask of this component (slightly dilated), then crisp text clipped to it at device resolution.
  const { canvas: mask, ctx: mctx } = makeCanvas(w, h);
  const img = mctx.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let on = false;
      for (let dy = -2; dy <= 2 && !on; dy++)
        for (let dx = -2; dx <= 2 && !on; dx++) {
          const gx = x0 + x + dx,
            gy = y0 + y + dy;
          if (gx < 0 || gy < 0 || gx >= ref.w || gy >= ref.h) continue;
          if (ref.labels[gy * ref.w + gx] === c.id) on = true;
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
  const byFlow = (a: Comp, b: Comp) => (rtl ? b.box.x1 - a.box.x1 : a.box.x0 - b.box.x0);
  const parts = [...ref.main].sort(byFlow);
  const dots = [...ref.dots].sort(byFlow);
  const md = Math.max(1, bdiag(ref.mainBox));

  let t = 0;
  const sprites: Sprite[] = [];
  for (const c of [...parts, ...dots]) {
    const isDot = ref.dots.includes(c);
    const sp = makeSprite(c, ref, text, L, script, dpr, opts.color);
    const dur = isDot ? 240 : 500 + 800 * (bdiag(c.box) / md);
    sprites.push({ ...sp, start: t, dur });
    t += dur + (isDot ? 140 : 180);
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
