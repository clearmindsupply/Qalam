import type { ScriptConfig } from '../script/types';
import { drawText, type LineLayout } from './layout';
import type { ScoreResult } from './scorer';

export const PAD_COLORS = {
  rule: 'rgba(84, 140, 122, 0.55)',
  ruleFaint: 'rgba(84, 140, 122, 0.32)',
  baseline: 'rgba(28, 37, 65, 0.55)',
  margin: 'rgba(192, 57, 43, 0.35)',
  ghost: 'rgba(28, 37, 65, 0.13)',
  model: 'rgba(46, 125, 79, 0.24)',
  miss: 'rgba(192, 57, 43, 0.9)',
};

/** Notebook guides: ascender and descender dashed, body line dotted, baseline solid, margin on the script's side. */
export function drawGuides(ctx: CanvasRenderingContext2D, L: LineLayout) {
  const line = (y: number, color: string, width: number, dash: number[]) => {
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(L.w, Math.round(y) + 0.5);
    ctx.stroke();
  };
  ctx.save();
  ctx.beginPath();
  ctx.setLineDash([]);
  ctx.strokeStyle = PAD_COLORS.margin;
  ctx.lineWidth = 1.5;
  ctx.moveTo(Math.round(L.marginX) + 0.5, 0);
  ctx.lineTo(Math.round(L.marginX) + 0.5, L.h);
  ctx.stroke();
  line(L.ascender, PAD_COLORS.rule, 1, [7, 7]);
  line(L.descender, PAD_COLORS.rule, 1, [7, 7]);
  line(L.body, PAD_COLORS.ruleFaint, 1, [2, 6]);
  line(L.baseline, PAD_COLORS.baseline, 2, []);
  ctx.restore();
}

export function drawGhost(ctx: CanvasRenderingContext2D, text: string, L: LineLayout, script: ScriptConfig) {
  ctx.save();
  ctx.fillStyle = PAD_COLORS.ghost;
  drawText(ctx, text, L, script);
  ctx.restore();
}

/** Model letter laid over the learner's ink in green, with uncovered parts marked in red. */
export function drawFeedback(ctx: CanvasRenderingContext2D, r: ScoreResult, text: string, L: LineLayout, script: ScriptConfig) {
  ctx.save();
  const m = r.refToInk;
  ctx.transform(m.s, 0, 0, m.s, m.tx, m.ty);
  ctx.fillStyle = PAD_COLORS.model;
  drawText(ctx, text, L, script);
  ctx.restore();
  ctx.save();
  ctx.fillStyle = PAD_COLORS.miss;
  const rad = Math.max(2, L.fontSize * 0.012);
  for (const [x, y] of r.missed) {
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
