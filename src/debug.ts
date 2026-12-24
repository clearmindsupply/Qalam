import { MODULES } from './course';
import { bitsText, explain, explainText } from './exercises/explain';
import { arabic, ARABIC_LETTER_NAMES } from './script/arabic';
import { boundaryPolicy, expectationFor, inkCounts, lastPiece, wordBoundary } from './writing/boundary';
import { bodyCentreline, flowLine, inPadSlot, padLine } from './writing/flowLine';
import { drawText, layoutLine, textBox, textWidth } from './writing/layout';
import { inkShape, RECOGNIZE, rankScope, recognize, scopeFor } from './writing/recognize';
import { missDeps, recognizeMiss } from './writing/recognizeRun';
import { gatePad, PAD_GATE_BUDGET, padGate, padGateLog, scopeBuildLog, stubPadGate } from './writing/padGate';
import { buildModelsIdle, buildWordModel, cachedModel, clearWordModels, wordModels } from './writing/wordModel';
import { dotsIn, getRefInfo, lastLetterFitFor, scoreWriting, singleDotArea } from './writing/scorer';
import { components, makeCanvas, readBitmap, thin } from './writing/raster';
import { demoOrder } from './writing/demo';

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
    // The last-letter check's fits (TO-56): the word and the word without its last letter, or another shorter text.
    lastLetterFit: lastLetterFitFor,
    // The recognizer behind "You wrote X" (TO-31): its policy, scope, word models and miss runner.
    RECOGNIZE,
    scopeFor: (targets: string[]) => scopeFor(targets, MODULES),
    inkShape,
    rankScope,
    recognize,
    buildWordModel,
    wordModels,
    cachedModel,
    clearWordModels,
    buildModelsIdle,
    recognizeMiss,
    missDeps,
    // G1 on a single word's pad (R-113, TO-42C): the gate, the app's run of it, and the logs of its decisions and of the scope builds.
    PAD_GATE_BUDGET,
    padGate,
    gatePad,
    padGateLog,
    scopeBuildLog,
    stubPadGate,
    explain,
    explainText,
    bitsText,
    // The flow line's word-boundary rules and line geometry, for probes that replay pen strokes (TO-42A).
    boundary: { wordBoundary, expectationFor, boundaryPolicy, inkCounts, lastPiece },
    flow: { flowLine, inPadSlot, bodyCentreline, padLine },
    textWidth,
    textBox,
    /** Show me's order for a text at a pad size: each part's kind (body, mark, dot) and box, in the order it is drawn. */
    demoOrder(text: string, w: number, h: number) {
      const L = layoutLine(w, h, text, arabic);
      return demoOrder(getRefInfo(text, L, arabic), text, L, arabic).map((p) => ({
        kind: p.kind,
        box: p.comp.box,
        cx: p.comp.cx,
        cy: p.comp.cy,
      }));
    },
    /** Ordered skeleton paths of the model text at pad scale, one array per connected part. */
    skeletonStrokes(text: string, w: number, h: number) {
      const L = layoutLine(w, h, text, arabic);
      const { ctx } = makeCanvas(w, h);
      drawText(ctx, text, L, arabic);
      const bm = readBitmap(ctx);
      const sk = thin(bm);
      const { labels, comps } = components(sk);
      const solid = components(bm);
      const ref = getRefInfo(text, L, arabic);
      const out: { x: number; y: number }[][] = [];
      for (const c of comps) {
        const pts: { x: number; y: number }[] = [];
        for (let y = c.box.y0; y < c.box.y1; y++)
          for (let x = c.box.x0; x < c.box.x1; x++) if (labels[y * sk.w + x] === c.id) pts.push({ x, y });
        const isDot = Math.hypot(c.box.x1 - c.box.x0, c.box.y1 - c.box.y0) < 0.24 * L.fontSize;
        // Dots are written as taps below, one per dot of the model, the way a person writes them.
        const blob = solid.comps.find((b) => b.id === solid.labels[pts[0].y * sk.w + pts[0].x]);
        if (isDot && blob && ref.dots.some((d) => d.box.x0 === blob.box.x0 && d.box.y0 === blob.box.y0)) continue;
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
      // One tap per dot. Where the font drew dots touching, tap each of them.
      const unit = singleDotArea(L, arabic);
      for (const d of ref.dots) {
        const n = dotsIn(d, unit);
        const w = d.box.x1 - d.box.x0;
        if (n === 1) out.push([{ x: d.cx, y: d.cy }]);
        else if (n === 2) out.push([{ x: d.box.x0 + w / 4, y: d.cy }], [{ x: d.box.x1 - w / 4, y: d.cy }]);
        else {
          const h = d.box.y1 - d.box.y0;
          out.push(
            [{ x: d.cx, y: d.box.y0 + h / 4 }],
            [{ x: d.box.x0 + w / 4, y: d.box.y1 - h / 4 }],
            [{ x: d.box.x1 - w / 4, y: d.box.y1 - h / 4 }],
          );
        }
      }
      return { layout: L, parts: out };
    },
  };
}
