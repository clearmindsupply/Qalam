import { arabic, ARABIC_LETTER_NAMES } from './script/arabic';
import { layoutLine } from './writing/layout';
import { getRefInfo, scoreWriting } from './writing/scorer';
import { scoreSentence } from './writing/sentence';
import { components, makeCanvas, readBitmap, thin } from './writing/raster';
import { drawText } from './writing/layout';

/**
 * Test hooks on window.__qalam. Used by the automated checks, and handy in the
 * Edge dev console (F12) when tuning the scorer.
 */
export function installDebug() {
  (window as unknown as Record<string, unknown>).__qalam = {
    arabic,
    names: ARABIC_LETTER_NAMES,
    layoutLine,
    getRefInfo,
    scoreWriting,
    scoreSentence,
    /** Ordered skeleton paths of the model text at pad scale, one array per connected part. */
    skeletonStrokes(text: string, w: number, h: number) {
      const L = layoutLine(w, h, text, arabic);
      const { ctx } = makeCanvas(w, h);
      drawText(ctx, text, L, arabic);
      const bm = readBitmap(ctx);
      const sk = thin(bm);
      const { labels, comps } = components(sk);
      const solid = components(bm);
      const out: { x: number; y: number }[][] = [];
      for (const c of comps) {
        const pts: { x: number; y: number }[] = [];
        for (let y = c.box.y0; y < c.box.y1; y++)
          for (let x = c.box.x0; x < c.box.x1; x++) if (labels[y * sk.w + x] === c.id) pts.push({ x, y });
        const isDot = Math.hypot(c.box.x1 - c.box.x0, c.box.y1 - c.box.y0) < 0.24 * L.fontSize;
        // Two dots the font drew touching are written by a person as two taps.
        const blob = solid.comps.find((b) => b.id === solid.labels[pts[0].y * sk.w + pts[0].x]);
        if (isDot && blob && blob.box.x1 - blob.box.x0 > 1.6 * (blob.box.y1 - blob.box.y0)) {
          const q = (blob.box.x1 - blob.box.x0) / 4;
          out.push([{ x: blob.box.x0 + q, y: blob.cy }], [{ x: blob.box.x1 - q, y: blob.cy }]);
          continue;
        }
        // Greedy nearest-neighbour walk starting from the rightmost point (Arabic flow).
        pts.sort((a, b) => b.x - a.x);
        let path = [pts.shift()!];
        // Short body fragments left by thinning are dropped: kept, they would look like dots.
        const minLen = Math.max(40, 0.32 * L.fontSize);
        const keep = (p: { x: number; y: number }[]) => {
          if (isDot || p.length >= minLen) out.push(p);
        };
        while (pts.length) {
          const last = path[path.length - 1];
          let bi = 0,
            bd = Infinity;
          for (let i = 0; i < pts.length; i++) {
            const d = (pts[i].x - last.x) ** 2 + (pts[i].y - last.y) ** 2;
            if (d < bd) {
              bd = d;
              bi = i;
            }
          }
          if (bd > 144 && !isDot) {
            keep(path);
            path = [pts.splice(bi, 1)[0]];
            continue;
          }
          path.push(pts.splice(bi, 1)[0]);
        }
        keep(path);
      }
      return { layout: L, parts: out };
    },
  };
}
