import { getStroke } from 'perfect-freehand';
import type { PenStyle } from '../core/settings';
import type { InkPoint, Stroke } from './types';

export interface InkStyle {
  color: string;
  size: number;
  style: PenStyle;
  nibAngle: number;
}

export const INK_COLOR = '#1C2541';

/** The pen's ink style from the settings, as the pad draws it. */
export const padInkStyle = (s: { nibSize: number; penStyle: PenStyle; nibAngle: number }): InkStyle => ({
  color: INK_COLOR,
  size: s.nibSize,
  style: s.penStyle,
  nibAngle: s.nibAngle,
});

/** Draw one stroke. `alpha` below 1 draws it faded (flow writing's held strokes, MER-02-flow 2.3). */
export function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke, st: InkStyle, done: boolean, alpha = 1) {
  if (!stroke.points.length) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = st.color;
  ctx.strokeStyle = st.color;
  if (st.style === 'qalam') drawQalam(ctx, stroke, st);
  else drawRound(ctx, stroke, st, done);
  ctx.restore();
}

/** Pressure-sensitive round pen (perfect-freehand). */
function drawRound(ctx: CanvasRenderingContext2D, stroke: Stroke, st: InkStyle, done: boolean) {
  const isPen = stroke.kind === 'pen';
  const outline = getStroke(
    stroke.points.map((p) => [p.x, p.y, p.p]),
    {
      size: st.size,
      thinning: isPen ? 0.55 : 0.35,
      smoothing: 0.5,
      streamline: 0.4,
      simulatePressure: !isPen,
      last: done,
      start: { cap: true, taper: 0 },
      end: { cap: true, taper: 0 },
    },
  );
  if (!outline.length) return;
  ctx.fill(new Path2D(outlineToPath(outline)));
}

function outlineToPath(points: number[][]): string {
  const d: (string | number)[] = ['M', points[0][0], points[0][1], 'Q'];
  for (let i = 0; i < points.length; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[(i + 1) % points.length];
    d.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
  }
  d.push('Z');
  return d.join(' ');
}

/**
 * Chisel nib held at a fixed angle, the way a reed qalam is used for Naskh.
 * Width comes from the angle between the stroke direction and the nib edge.
 */
function drawQalam(ctx: CanvasRenderingContext2D, stroke: Stroke, st: InkStyle) {
  const pts = smooth(stroke.points);
  const a = (st.nibAngle * Math.PI) / 180;
  const ex = Math.cos(a),
    ey = -Math.sin(a);
  const nibW = st.size * 1.7;
  const isPen = stroke.kind === 'pen';
  const half = (p: InkPoint) => (nibW * (isPen ? 0.6 + 0.4 * p.p : 0.85)) / 2;

  ctx.beginPath();
  const quad = (q: number[][]) => {
    // Keep a consistent winding so overlapping quads union instead of cancelling.
    let area = 0;
    for (let i = 0; i < q.length; i++) {
      const [x0, y0] = q[i],
        [x1, y1] = q[(i + 1) % q.length];
      area += x0 * y1 - x1 * y0;
    }
    const poly = area < 0 ? q.slice().reverse() : q;
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
    ctx.closePath();
  };

  if (pts.length === 1) {
    const p = pts[0],
      h = half(p),
      t = nibW * 0.18;
    const nx = -ey * t,
      ny = ex * t;
    quad([
      [p.x + ex * h + nx, p.y + ey * h + ny],
      [p.x + ex * h - nx, p.y + ey * h - ny],
      [p.x - ex * h - nx, p.y - ey * h - ny],
      [p.x - ex * h + nx, p.y - ey * h + ny],
    ]);
  }
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1],
      p1 = pts[i];
    const h0 = half(p0),
      h1 = half(p1);
    quad([
      [p0.x + ex * h0, p0.y + ey * h0],
      [p1.x + ex * h1, p1.y + ey * h1],
      [p1.x - ex * h1, p1.y - ey * h1],
      [p0.x - ex * h0, p0.y - ey * h0],
    ]);
  }
  ctx.fill('nonzero');

  // Hairline so strokes parallel to the nib edge never vanish.
  ctx.lineWidth = Math.max(1, st.size * 0.2);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  if (pts.length === 1) ctx.lineTo(pts[0].x + 0.01, pts[0].y);
  ctx.stroke();
}

function smooth(points: InkPoint[]): InkPoint[] {
  if (points.length < 3) return points;
  const out: InkPoint[] = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1],
      b = points[i],
      c = points[i + 1];
    out.push({ x: (a.x + 2 * b.x + c.x) / 4, y: (a.y + 2 * b.y + c.y) / 4, p: b.p, t: b.t });
  }
  out.push(points[points.length - 1]);
  return out;
}
