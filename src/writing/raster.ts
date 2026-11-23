import type { Box } from '../core/geom';

/** Binary image, 1 = ink */
export interface Bitmap {
  w: number;
  h: number;
  data: Uint8Array;
}

export function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(w));
  canvas.height = Math.max(1, Math.ceil(h));
  const ctx = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  return { canvas, ctx };
}

export function readBitmap(ctx: CanvasRenderingContext2D, threshold = 110): Bitmap {
  const w = ctx.canvas.width,
    h = ctx.canvas.height;
  const img = ctx.getImageData(0, 0, w, h).data;
  const data = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) data[i] = img[i * 4 + 3] >= threshold ? 1 : 0;
  return { w, h, data };
}

export function bitmapBox(bm: Bitmap): Box | null {
  let x0 = bm.w,
    y0 = bm.h,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < bm.h; y++)
    for (let x = 0; x < bm.w; x++)
      if (bm.data[y * bm.w + x]) {
        if (x < x0) x0 = x;
        if (y < y0) y0 = y;
        if (x > x1) x1 = x;
        if (y > y1) y1 = y;
      }
  return x1 < 0 ? null : { x0, y0, x1: x1 + 1, y1: y1 + 1 };
}

export interface Comp {
  id: number;
  area: number;
  box: Box;
  cx: number;
  cy: number;
}

/** 8-connected component labelling */
export function components(bm: Bitmap): { labels: Int32Array; comps: Comp[] } {
  const { w, h, data } = bm;
  const labels = new Int32Array(w * h);
  const comps: Comp[] = [];
  const stack: number[] = [];
  let next = 0;
  for (let i = 0; i < w * h; i++) {
    if (!data[i] || labels[i]) continue;
    next++;
    let area = 0,
      sx = 0,
      sy = 0,
      x0 = w,
      y0 = h,
      x1 = 0,
      y1 = 0;
    labels[i] = next;
    stack.push(i);
    while (stack.length) {
      const j = stack.pop()!;
      const x = j % w,
        y = (j / w) | 0;
      area++;
      sx += x;
      sy += y;
      if (x < x0) x0 = x;
      if (y < y0) y0 = y;
      if (x > x1) x1 = x;
      if (y > y1) y1 = y;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = x + dx,
            ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const k = ny * w + nx;
          if (data[k] && !labels[k]) {
            labels[k] = next;
            stack.push(k);
          }
        }
    }
    comps.push({ id: next, area, box: { x0, y0, x1: x1 + 1, y1: y1 + 1 }, cx: sx / area + 0.5, cy: sy / area + 0.5 });
  }
  return { labels, comps };
}

/** Zhang-Suen thinning to a one-pixel skeleton */
export function thin(bm: Bitmap): Bitmap {
  const { w, h } = bm;
  const d = new Uint8Array(bm.data);
  const rm: number[] = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (let pass = 0; pass < 2; pass++) {
      rm.length = 0;
      for (let y = 1; y < h - 1; y++)
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          if (!d[i]) continue;
          const p2 = d[i - w],
            p3 = d[i - w + 1],
            p4 = d[i + 1],
            p5 = d[i + w + 1];
          const p6 = d[i + w],
            p7 = d[i + w - 1],
            p8 = d[i - 1],
            p9 = d[i - w - 1];
          const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (B < 2 || B > 6) continue;
          const A =
            (!p2 && p3 ? 1 : 0) +
            (!p3 && p4 ? 1 : 0) +
            (!p4 && p5 ? 1 : 0) +
            (!p5 && p6 ? 1 : 0) +
            (!p6 && p7 ? 1 : 0) +
            (!p7 && p8 ? 1 : 0) +
            (!p8 && p9 ? 1 : 0) +
            (!p9 && p2 ? 1 : 0);
          if (A !== 1) continue;
          if (pass === 0 ? p2 * p4 * p6 || p4 * p6 * p8 : p2 * p4 * p8 || p2 * p6 * p8) continue;
          rm.push(i);
        }
      if (rm.length) {
        changed = true;
        for (const i of rm) d[i] = 0;
      }
    }
  }
  return { w, h, data: d };
}

/** Approximate Euclidean distance (in pixels) from each pixel to the nearest set pixel. Chamfer 3-4. */
export function distanceTransform(bm: Bitmap): Float32Array {
  const { w, h, data } = bm;
  const INF = 1e9;
  const d = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) d[i] = data[i] ? 0 : INF;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let v = d[i];
      if (v === 0) continue;
      if (x > 0) v = Math.min(v, d[i - 1] + 3);
      if (y > 0) {
        v = Math.min(v, d[i - w] + 3);
        if (x > 0) v = Math.min(v, d[i - w - 1] + 4);
        if (x < w - 1) v = Math.min(v, d[i - w + 1] + 4);
      }
      d[i] = v;
    }
  for (let y = h - 1; y >= 0; y--)
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      let v = d[i];
      if (v === 0) continue;
      if (x < w - 1) v = Math.min(v, d[i + 1] + 3);
      if (y < h - 1) {
        v = Math.min(v, d[i + w] + 3);
        if (x < w - 1) v = Math.min(v, d[i + w + 1] + 4);
        if (x > 0) v = Math.min(v, d[i + w - 1] + 4);
      }
      d[i] = v;
    }
  for (let i = 0; i < w * h; i++) d[i] /= 3;
  return d;
}
