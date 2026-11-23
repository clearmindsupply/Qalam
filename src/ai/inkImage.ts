import { getSettings } from '../core/settings';
import { drawStroke } from '../ink/render';
import { strokesBox, type Stroke } from '../ink/types';
import { makeCanvas } from '../writing/raster';
import { resizedSize } from './resize';

export interface InkImage {
  base64: string;
  width: number;
  height: number;
  /** Image pixel = (pad px - origin) * scale */
  scale: number;
  ox: number;
  oy: number;
}

/** Keep each page under this many visual tokens to control cost (well under the model limit). */
const TOKEN_BUDGET = 2400;

/**
 * Render the ink as a clean black-on-white PNG cropped to the writing, with the notebook
 * baselines in light gray so Claude can judge letter placement. The image is sized so
 * Claude will not resize it, which keeps its bounding boxes aligned with the pad.
 */
export function renderInkImage(strokes: Stroke[], baselines: number[], padW: number, padH: number): InkImage | null {
  const box = strokesBox(strokes);
  if (!box) return null;
  const margin = 28;
  const x0 = Math.max(0, box.x0 - margin),
    y0 = Math.max(0, box.y0 - margin);
  const x1 = Math.min(padW, box.x1 + margin),
    y1 = Math.min(padH, box.y1 + margin);
  const bw = Math.max(1, x1 - x0),
    bh = Math.max(1, y1 - y0);

  // Short pages are scaled up so letters have enough pixels to read; large ones are scaled to the budget.
  const up = Math.max(1, Math.min(2.5, 1200 / Math.max(bw, bh)));
  const [w, h] = resizedSize(Math.round(bw * up), Math.round(bh * up), 2576, TOKEN_BUDGET);
  const s = w / bw;

  const { canvas, ctx } = makeCanvas(w, h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#d4d4d4';
  ctx.lineWidth = Math.max(1, 1.5 * s);
  for (const y of baselines) {
    if (y < y0 || y > y1) continue;
    const yy = Math.round((y - y0) * s) + 0.5;
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(w, yy);
    ctx.stroke();
  }
  ctx.setTransform(s, 0, 0, s, -x0 * s, -y0 * s);
  const st = getSettings();
  for (const stroke of strokes)
    drawStroke(ctx, stroke, { color: '#111111', size: st.nibSize, style: st.penStyle, nibAngle: st.nibAngle }, true);

  const base64 = canvas.toDataURL('image/png').split(',')[1];
  return { base64, width: w, height: h, scale: s, ox: x0, oy: y0 };
}

export const imageToPad = (img: InkImage, x: number, y: number): [number, number] => [img.ox + x / img.scale, img.oy + y / img.scale];
