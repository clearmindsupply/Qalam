import type { Box } from '../core/geom';

export type PointerKind = 'pen' | 'touch' | 'mouse';

export interface InkPoint {
  x: number;
  y: number;
  /** Pressure 0..1 (mouse and touch report a constant 0.5) */
  p: number;
  t: number;
}

export interface Stroke {
  id: number;
  kind: PointerKind;
  points: InkPoint[];
}

export function strokeBox(s: Stroke): Box {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const p of s.points) {
    if (p.x < x0) x0 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.x > x1) x1 = p.x;
    if (p.y > y1) y1 = p.y;
  }
  return { x0, y0, x1, y1 };
}

export function strokesBox(strokes: Stroke[]): Box | null {
  const pts = strokes.filter((s) => s.points.length);
  if (!pts.length) return null;
  return pts.map(strokeBox).reduce((a, b) => ({
    x0: Math.min(a.x0, b.x0),
    y0: Math.min(a.y0, b.y0),
    x1: Math.max(a.x1, b.x1),
    y1: Math.max(a.y1, b.y1),
  }));
}

export function strokeLength(s: Stroke): number {
  let len = 0;
  for (let i = 1; i < s.points.length; i++) {
    len += Math.hypot(s.points[i].x - s.points[i - 1].x, s.points[i].y - s.points[i - 1].y);
  }
  return len;
}
