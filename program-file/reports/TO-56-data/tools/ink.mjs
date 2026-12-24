// TO-56 copy of IV&V TO-54 round 2 ink.mjs. Two changes, both off unless set: window.__ivvS (the hook scale, 3 by default)
// and window.__ivvFall (the larger scales tried for a missing part, [2, 4, 5] by default). mkink.mjs sets 1 and [2]
// on a 1430x1280 canvas.
// IV&V TO-54: independent learner ink, built from the README hooks only (window.__qalam.skeletonStrokes, getRefInfo).
// The hook is called at 2, 3 and 4 times the pad's size (the larger the call, the fewer short pieces its 40 px floor
// drops); each skeleton point is assigned to the font component under it (getRefInfo labels), and every body
// component of the model is checked: present, and its skeleton spanning at least 70% of the component's long side.
// A component missing or short at every size is replaced by its own centreline from the font bitmap (getRefInfo
// labels), and flagged. Dots come from the hook as taps. Bodies are written right to left, one stroke per connected
// component (an alif top to bottom); dots, hamzas and madda after the body, right to left.

export const INK_SRC = String.raw`
(() => {
  if (window.__ivv) return;
  const Q = window.__qalam;
  const bb = (pts) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { if (p.x < x0) x0 = p.x; if (p.y < y0) y0 = p.y; if (p.x > x1) x1 = p.x; if (p.y > y1) y1 = p.y; } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; };
  const one = (word, W, H, S) => {
    const sk = Q.skeletonStrokes(word, Math.round(W * S), Math.round(H * S));
    const L = sk.layout, fs = L.fontSize;
    const ref = Q.getRefInfo(word, L, Q.arabic);
    const lab = (q) => { const x = Math.round(q.x), y = Math.round(q.y); return x >= 0 && y >= 0 && x < ref.w && y < ref.h ? ref.labels[y * ref.w + x] : 0; };
    const mainIds = new Set(ref.main.map((c) => c.id));
    const pieces = sk.parts.filter((p) => p.length).map((p) => {
      const cnt = new Map();
      for (const q of p) { const l = lab(q); if (l) cnt.set(l, (cnt.get(l) || 0) + 1); }
      let id = 0, n = 0; for (const [l, c] of cnt) if (c > n) { n = c; id = l; }
      return { pts: p, comp: id, tap: p.length <= 2 };
    });
    const comps = ref.main.map((c) => {
      const pts = pieces.filter((p) => p.comp === c.id && !p.tap).flatMap((p) => p.pts);
      const cw = c.box.x1 - c.box.x0, ch = c.box.y1 - c.box.y0;
      if (pts.length < 2) return { id: c.id, box: c.box, n: pts.length, cov: 0 };
      const b = bb(pts), sw = 0.09 * fs;
      const cov = Math.min(1, cw >= ch ? (b.w + sw) / Math.max(1, cw) : (b.h + sw) / Math.max(1, ch));
      return { id: c.id, box: c.box, n: pts.length, cov };
    });
    const minCov = comps.length ? Math.min(...comps.map((c) => c.cov)) : 1;
    return { S, L, fs, ref, pieces, comps, minCov, mainIds };
  };
  // the component's centreline from the font bitmap: wide parts column by column right to left, tall parts row by row top down
  const centreline = (ref, c, fs) => {
    const { x0, y0, x1, y1 } = c.box; const out = [];
    const step = Math.max(1, Math.round(0.03 * fs));
    if (x1 - x0 >= y1 - y0) {
      for (let x = x1; x >= x0; x -= step) { let s = 0, n = 0; for (let y = y0; y <= y1; y++) if (ref.labels[y * ref.w + x] === c.id) { s += y; n++; } if (n) out.push({ x, y: s / n }); }
    } else {
      for (let y = y0; y <= y1; y += step) { let s = 0, n = 0; for (let x = x0; x <= x1; x++) if (ref.labels[y * ref.w + x] === c.id) { s += x; n++; } if (n) out.push({ x: s / n, y }); }
    }
    return out;
  };

  // pixel coverage of a font component by skeleton points: the share of its pixels within r of one
  const pixCover = (ref, c, pts, r) => {
    const { x0, y0, x1, y1 } = c.box; const W = x1 - x0 + 1, H = y1 - y0 + 1; const g = new Uint8Array(W * H); const R = Math.ceil(r);
    for (const q of pts) { const qx = Math.round(q.x) - x0, qy = Math.round(q.y) - y0; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { if (dx * dx + dy * dy > r * r) continue; const X = qx + dx, Y = qy + dy; if (X >= 0 && Y >= 0 && X < W && Y < H) g[Y * W + X] = 1; } }
    let tot = 0, cov = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (ref.labels[y * ref.w + x] === c.id) { tot++; if (g[(y - y0) * W + (x - x0)]) cov++; }
    return tot ? cov / tot : 1;
  };
  // the component's own skeleton (Zhang-Suen thinning of its font pixels), walked depth first from its rightmost end
  // (the top end for a tall part) as one pen stroke that runs back over itself at a branch
  const ownStroke = (ref, c) => {
    const x0 = c.box.x0 - 1, y0 = c.box.y0 - 1, W = c.box.x1 - c.box.x0 + 3, H = c.box.y1 - c.box.y0 + 3;
    const g = new Uint8Array(W * H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (ref.labels[(y + y0) * ref.w + (x + x0)] === c.id) g[y * W + x] = 1;
    const at = (x, y) => g[y * W + x];
    for (let changed = true; changed; ) { changed = false; for (const pass of [0, 1]) { const del = [];
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { if (!at(x, y)) continue;
        const p = [at(x, y - 1), at(x + 1, y - 1), at(x + 1, y), at(x + 1, y + 1), at(x, y + 1), at(x - 1, y + 1), at(x - 1, y), at(x - 1, y - 1)];
        const B = p.reduce((a, b) => a + b, 0); if (B < 2 || B > 6) continue;
        let A = 0; for (let i = 0; i < 8; i++) if (!p[i] && p[(i + 1) % 8]) A++; if (A !== 1) continue;
        if (pass === 0 ? (p[0] * p[2] * p[4] || p[2] * p[4] * p[6]) : (p[0] * p[2] * p[6] || p[0] * p[4] * p[6])) continue;
        del.push(y * W + x); }
      for (const i of del) g[i] = 0; if (del.length) changed = true; } }
    const nb = (i) => { const x = i % W, y = (i / W) | 0, out = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && g[(y + dy) * W + x + dx]) out.push((y + dy) * W + x + dx); return out; };
    const all = []; for (let i = 0; i < g.length; i++) if (g[i]) all.push(i);
    if (!all.length) return [];
    const tall = H > 1.6 * W;
    const ends = all.filter((i) => nb(i).length === 1); const cand = ends.length ? ends : all;
    const start = cand.reduce((b, i) => (tall ? ((i / W) | 0) < ((b / W) | 0) : i % W > b % W) ? i : b, cand[0]);
    const seen = new Set([start]); const path = []; const stack = [start];
    const walk = (i) => { path.push(i); for (const j of nb(i)) if (!seen.has(j)) { seen.add(j); walk(j); path.push(i); } };
    walk(start);
    // drop the final run back to a branch point
    let k = path.length - 1; const firstAt = new Map(); path.forEach((i, n) => { if (!firstAt.has(i)) firstAt.set(i, n); });
    while (k > 0 && firstAt.get(path[k]) < k) k--;
    return path.slice(0, k + 1).map((i) => ({ x: (i % W) + x0, y: ((i / W) | 0) + y0 }));
  };
  let seed = 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  window.__ivv = {
    // raw ink at the chosen large layout: strokes in that layout's px, with fs and baseline, and a parts report
    raw(word, W, H, s = 1, split = false) {
      // the hook at 3 times the pad's size; a body part with no skeleton there is taken from 2, 4 or 5 times, mapped
      // onto the 3x layout; a part missing at every size (the madda) is drawn as its own centreline from the font
      const best = one(word, W, H, window.__ivvS || 3);
      const { L, fs, ref, pieces, comps } = best;
      const synth = [], borrowed = [], repaired = [];
      const bodyByComp = new Map();
      for (const c of comps) {
        const own = pieces.filter((p) => p.comp === c.id && !p.tap).map((p) => p.pts.slice());
        if (c.n >= 2) {
          const pc = pixCover(ref, ref.main.find((mm) => mm.id === c.id), own.flat(), 0.075 * fs);
          if (pc >= 0.93) { bodyByComp.set(c.id, own); continue; }
          const st = ownStroke(ref, ref.main.find((mm) => mm.id === c.id));
          if (st.length >= 2) { bodyByComp.set(c.id, [st]); repaired.push({ comp: c.id, cover: Math.round(pc * 100) / 100 }); } else bodyByComp.set(c.id, own);
          continue;
        }
        let got = null;
        for (const S2 of (window.__ivvFall || [2, 4, 5])) {
          const B = one(word, W, H, S2); const g = fs / B.fs;
          const m = (q) => ({ x: L.centerX + (q.x - B.L.centerX) * g, y: L.baseline + (q.y - B.L.baseline) * g });
          const e = 0.02 * fs;
          const inBox = (q) => q.x >= c.box.x0 - e && q.x <= c.box.x1 + e && q.y >= c.box.y0 - e && q.y <= c.box.y1 + e;
          const ps = B.pieces.filter((p) => !p.tap).map((p) => p.pts.map(m)).filter((p) => p.length >= 2 && p.filter(inBox).length >= 0.6 * p.length);
          if (ps.length) { got = ps; borrowed.push({ comp: c.id, S: S2 }); break; }
        }
        if (!got) { const rc = ref.main.find((mm) => mm.id === c.id); const line = centreline(ref, rc, fs); if (line.length >= 2) { got = [line]; synth.push({ comp: c.id, w: Math.round(((c.box.x1 - c.box.x0) / fs) * 100) / 100, h: Math.round(((c.box.y1 - c.box.y0) / fs) * 100) / 100 }); } }
        if (got) bodyByComp.set(c.id, got);
      }
      const short = comps.filter((c) => c.n >= 2 && c.cov < 0.6).map((c) => ({ comp: c.id, cov: Math.round(c.cov * 100) / 100 }));
      // pieces on no main component (rare: a skeleton point off the bitmap) join the nearest kept component's list
      const stray = pieces.filter((p) => !p.tap && !bodyByComp.has(p.comp) && p.pts.length >= 2);
      const taps = pieces.filter((p) => p.tap).map((p) => p.pts[0]);
      // marks: taps, small components (hamza) and flat high components (madda)
      const isMarkBox = (b) => Math.max(b.w, b.h) < 0.22 * fs || (b.h < 0.12 * fs && b.y1 < L.baseline - 0.45 * fs);
      const bodies = [], marks = [];
      for (const [id, list0] of bodyByComp) {
        // split: each skeleton piece is its own pen stroke (a hand that lifts inside a joined group), as the cold run's ink did
        if (split && list0.length > 1) { for (const p of list0) { const b = bb(p); const q = p.slice(); const tall = b.h > 1.6 * b.w; if (tall ? q[0].y > q[q.length - 1].y : q[0].x < q[q.length - 1].x) q.reverse(); (isMarkBox(b) && Math.max(b.w, b.h) < 0.12 * fs ? marks : bodies).push({ pts: q, right: b.x1 }); } continue; }
        const list = list0;
        const all = list.flat(); const b = bb(all);
        // one stroke per component: chain its pieces from the rightmost (top for a tall part), nearest end next
        const tall = b.h > 1.6 * b.w;
        const rest = list.map((p) => p.slice());
        const startOf = (p) => (tall ? -Math.min(p[0].y, p[p.length - 1].y) : Math.max(p[0].x, p[p.length - 1].x));
        rest.sort((a, z) => startOf(z) - startOf(a));
        let cur = rest.shift();
        const head = tall ? (cur[0].y > cur[cur.length - 1].y) : (cur[0].x < cur[cur.length - 1].x);
        if (head) cur.reverse();
        while (rest.length) {
          const end = cur[cur.length - 1]; let k = -1, d = 1e9, rev = false;
          rest.forEach((p, i) => { const a = Math.hypot(p[0].x - end.x, p[0].y - end.y), z = Math.hypot(p[p.length - 1].x - end.x, p[p.length - 1].y - end.y); if (a < d) { d = a; k = i; rev = false; } if (z < d) { d = z; k = i; rev = true; } });
          const p = rest.splice(k, 1)[0]; cur = cur.concat(rev ? p.reverse() : p);
        }
        (isMarkBox(b) ? marks : bodies).push({ pts: cur, right: b.x1 });
      }
      for (const p of stray) { const b = bb(p.pts); (isMarkBox(b) ? marks : bodies).push({ pts: p.pts, right: b.x1 }); }
      for (const t of taps) marks.push({ pts: [{ x: t.x + 0.02 * fs, y: t.y - 0.015 * fs }, { x: t.x, y: t.y }, { x: t.x - 0.02 * fs, y: t.y + 0.015 * fs }], right: t.x, tap: true });
      bodies.sort((a, z) => z.right - a.right); marks.sort((a, z) => z.right - a.right);
      // thin the points to about 0.05 em apart, add a smooth wobble of 1.2% of the font size
      seed = 1 + s * 4099 + word.length * 131 + word.charCodeAt(0);
      const ph = rnd() * 6.28, A = 0.012 * fs;
      const thin = (pts) => { const out = [pts[0]]; for (const q of pts.slice(1)) { const l = out[out.length - 1]; if (Math.hypot(q.x - l.x, q.y - l.y) >= 0.05 * fs) out.push(q); } const z = pts[pts.length - 1]; if (out[out.length - 1] !== z) out.push(z); return out; };
      const wob = (q) => ({ x: q.x + A * Math.sin(ph + q.y / (0.4 * fs)), y: q.y + A * Math.cos(ph + q.x / (0.45 * fs)) });
      const strokes = [...bodies.map((b) => ({ mark: false, pts: thin(b.pts).map(wob) })), ...marks.map((m) => ({ mark: true, tap: !!m.tap, pts: (m.tap ? m.pts : thin(m.pts)).map(wob) }))];
      return { fs, baseline: L.baseline, strokes, report: { comps: comps.length, dots: ref.dotCount, taps: taps.length, borrowed, synth, repaired, short, bodies: bodies.length, marks: marks.length } };
    },
    // ink on the sentence line, pad px: width k x print (scale k x F / fs), baseline on the line, right edge at R
    line(word, W, H, F, base, R, k, s = 1, split = false) {
      const r = window.__ivv.raw(word, W, H, s, split);
      const g = (k * F) / r.fs;
      const right = Math.max(...r.strokes.flatMap((st) => st.pts.map((q) => q.x)));
      const strokes = r.strokes.map((st) => ({ mark: st.mark, tap: st.tap, pts: st.pts.map((q) => ({ x: R - (right - q.x) * g + 0.3 * gauss(), y: base + (q.y - r.baseline) * g + 0.3 * gauss() })) }));
      return { strokes, box: bb(strokes.flatMap((st) => st.pts)), report: r.report };
    },
    // ink on a single-word pad at the pad's own layout (k = 1 is the model's size), scaled about its centre and baseline
    pad(word, W, H, k, s = 1) {
      const r = window.__ivv.raw(word, W, H, s);
      const L = Q.layoutLine(W, H, word, Q.arabic);
      const g = L.fontSize / r.fs;
      const b = bb(r.strokes.flatMap((st) => st.pts));
      const cx = (b.x0 + b.x1) / 2;
      const strokes = r.strokes.map((st) => ({ mark: st.mark, tap: st.tap, pts: st.pts.map((q) => ({ x: L.centerX + (q.x - cx) * g * k + 0.3 * gauss(), y: L.baseline + (q.y - r.baseline) * g * k + 0.3 * gauss() })) }));
      return { strokes, box: bb(strokes.flatMap((st) => st.pts)), report: r.report };
    },
  };
})();
`;
