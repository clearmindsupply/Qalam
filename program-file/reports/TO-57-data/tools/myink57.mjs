// TO-57 copy of IV&V TO-56's myink.mjs (/home/claude/ivv56tools/myink.mjs), unchanged but for two additions marked
// TO-57 below: padRaw (pad() with a given raw ink, seeded as the whole word's ink) and shortMid (a middle letter cut short).
// IV&V TO-56: learner ink built independently of the seat's tools (and of TO-54 IV&V's ink.mjs).
// Source: the README hook window.__qalam.skeletonStrokes, called on a canvas sized so the font is BIG_FS px (larger than
// every pad's font at every size). Parts check: every body component of the model (getRefInfo at the same layout) is
// tested pixel by pixel for skeleton within 0.8 stroke widths; each uncovered cluster longer than a stroke width is
// drawn in as its own centreline (principal axis, binned) joined to the nearest skeleton point, and reported. Final
// coverage is reported per word. Bodies are written right to left, one stroke per run of touching skeleton pieces;
// dots (the hook's taps, one per model dot), hamzas and madda come after the whole body, right to left.
// Mapping: resampled at 0.02 em like a pen, a smooth wobble of 1% em and 0.3 px noise, seeded.
export const INK_SRC = String.raw`
(() => {
  if (window.__ivv56) return;
  const Q = window.__qalam, A = Q.arabic;
  // the big call: 1.3 x the largest font any pad gives this text (window.__ivv56Pads), at least 480 px
  const PADS = window.__ivv56Pads || [[1144, 567], [358, 405], [856, 1023]];
  const bigFs = (t) => Math.max(480, 1.3 * Math.max(...PADS.map(([w, h]) => Q.layoutLine(w, h, t, A).fontSize)));
  const emPerFs = 780 / Q.layoutLine(100000, 1000, 'ب', A).fontSize; // em height in fs units
  const cache = new Map();
  const bb = (pts) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { if (p.x < x0) x0 = p.x; if (p.y < y0) y0 = p.y; if (p.x > x1) x1 = p.x; if (p.y > y1) y1 = p.y; } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; };
  const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

  function build(text) {
    if (cache.has(text)) return cache.get(text);
    const BIG_FS = bigFs(text);
    const H = Math.ceil((BIG_FS * emPerFs) / 0.78) + 2;
    const W = Math.ceil(Q.textWidth(text, A, BIG_FS) / 0.86) + 40 + 24 + 60;
    const sk = Q.skeletonStrokes(text, W, H);
    const L = sk.layout, fs = L.fontSize;
    const ref = Q.getRefInfo(text, L, A);
    const lab = (q) => { const x = Math.round(q.x), y = Math.round(q.y); return x >= 0 && y >= 0 && x < ref.w && y < ref.h ? ref.labels[y * ref.w + x] : 0; };
    const mains = ref.main;
    // stroke width from the model's own pixels: 2 x area / perimeter over the body components
    let area = 0, per = 0;
    for (const c of mains) for (let y = c.box.y0; y <= c.box.y1; y++) for (let x = c.box.x0; x <= c.box.x1; x++) {
      if (ref.labels[y * ref.w + x] !== c.id) continue; area++;
      if (ref.labels[(y - 1) * ref.w + x] !== c.id || ref.labels[(y + 1) * ref.w + x] !== c.id || ref.labels[y * ref.w + x - 1] !== c.id || ref.labels[y * ref.w + x + 1] !== c.id) per++;
    }
    const sw = per ? (2 * area) / per : 0.08 * fs;
    const taps = sk.parts.filter((p) => p.length === 1).map((p) => p[0]);
    const pieces = sk.parts.filter((p) => p.length > 1).map((pts) => {
      const cnt = new Map(); for (const q of pts) { const l = lab(q); if (l) cnt.set(l, (cnt.get(l) || 0) + 1); }
      let comp = 0, n = 0; for (const [l, c] of cnt) if (c > n) { n = c; comp = l; }
      if (!comp) { // off the bitmap: nearest body component by box
        const b = bb(pts); let bd = 1e18;
        for (const c of mains) { const dx = Math.max(0, c.box.x0 - b.x1, b.x0 - c.box.x1), dy = Math.max(0, c.box.y0 - b.y1, b.y0 - c.box.y1); const dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; comp = c.id; } }
      }
      return { pts, comp };
    });
    // coverage of a component's pixels by points within r
    const r = 0.8 * sw;
    const coverMask = (c, pts) => {
      const { x0, y0, x1, y1 } = c.box, w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h), R = Math.ceil(r);
      let last = null;
      for (const q of pts) {
        if (last && d2(q, last) < (sw / 4) ** 2) continue; last = q;
        const qx = Math.round(q.x) - x0, qy = Math.round(q.y) - y0;
        if (qx < -R || qy < -R || qx > w + R || qy > h + R) continue;
        for (let dy = -R; dy <= R; dy++) { const Y = qy + dy; if (Y < 0 || Y >= h) continue; const span = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
          for (let dx = -span; dx <= span; dx++) { const X = qx + dx; if (X >= 0 && X < w) m[Y * w + X] = 1; } }
      }
      return { m, w, h, x0, y0 };
    };
    const coverOf = (c, pts) => { const { m, w, x0, y0 } = coverMask(c, pts); let t = 0, k = 0; for (let y = c.box.y0; y <= c.box.y1; y++) for (let x = c.box.x0; x <= c.box.x1; x++) if (ref.labels[y * ref.w + x] === c.id) { t++; if (m[(y - y0) * w + (x - x0)]) k++; } return t ? k / t : 1; };
    const allPts = pieces.flatMap((p) => p.pts);
    const repairs = [];
    const extra = new Map(); // comp id -> repair strokes
    for (const c of mains) {
      const { m, w, h, x0, y0 } = coverMask(c, allPts);
      const un = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ref.labels[(y + y0) * ref.w + (x + x0)] === c.id && !m[y * w + x]) un[y * w + x] = 1;
      const seen = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) {
        if (!un[i] || seen[i]) continue;
        const cl = []; const st = [i]; seen[i] = 1;
        while (st.length) { const j = st.pop(); cl.push(j); const x = j % w, y = (j / w) | 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const k = Y * w + X; if (un[k] && !seen[k]) { seen[k] = 1; st.push(k); } } }
        const P = cl.map((j) => ({ x: (j % w) + x0, y: ((j / w) | 0) + y0 }));
        const b = bb(P);
        if (Math.max(b.w, b.h) < 1.0 * sw || P.length < 0.6 * sw * sw) continue;
        // principal axis, binned every half stroke width
        let mx = 0, my = 0; for (const p of P) { mx += p.x; my += p.y; } mx /= P.length; my /= P.length;
        let sxx = 0, syy = 0, sxy = 0; for (const p of P) { sxx += (p.x - mx) ** 2; syy += (p.y - my) ** 2; sxy += (p.x - mx) * (p.y - my); }
        const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), cs = Math.cos(th), sn = Math.sin(th);
        const bins = new Map(), step = Math.max(2, sw / 2);
        for (const p of P) { const t = Math.round(((p.x - mx) * cs + (p.y - my) * sn) / step); const e = bins.get(t) || { x: 0, y: 0, n: 0 }; e.x += p.x; e.y += p.y; e.n++; bins.set(t, e); }
        let line = [...bins.entries()].sort((a, z) => a[0] - z[0]).map(([, e]) => ({ x: e.x / e.n, y: e.y / e.n }));
        if (line.length < 2) continue;
        // join it to the nearest skeleton point of the same component, as a pen carries on from the ink
        const own = pieces.filter((p) => p.comp === c.id).flatMap((p) => p.pts);
        let joined = false;
        if (own.length) {
          let best = null, bd = 1e18, atStart = true;
          for (const q of own) { const a = d2(q, line[0]), z = d2(q, line[line.length - 1]); if (a < bd) { bd = a; best = q; atStart = true; } if (z < bd) { bd = z; best = q; atStart = false; } }
          if (bd < (2.5 * sw) ** 2) { line = atStart ? [best, ...line] : [...line, best].reverse(); joined = true; }
        }
        // right to left (top down for a tall piece)
        const lb = bb(line); const tall = lb.h > 1.6 * lb.w;
        if (!joined && (tall ? line[0].y > line[line.length - 1].y : line[0].x < line[line.length - 1].x)) line.reverse();
        line.joined = joined;
        if (!extra.has(c.id)) extra.set(c.id, []);
        extra.get(c.id).push(line);
        repairs.push({ comp: c.id, px: P.length, ext: Math.round((Math.max(b.w, b.h) / fs) * 100) / 100 });
      }
    }
    // marks: small body components above or below the body (madda, a hamza the model draws as a body part)
    const isMark = (c) => { const cy = (c.box.y0 + c.box.y1) / 2; return Math.max(c.box.x1 - c.box.x0, c.box.y1 - c.box.y0) < 0.3 * fs && (cy < L.baseline - 0.45 * fs || cy > L.baseline + 0.08 * fs); };
    const groups = mains.map((c) => {
      const list = pieces.filter((p) => p.comp === c.id).map((p) => p.pts);
      // one stroke per run of touching pieces, in the hook's order (it walks from the rightmost point)
      const strokes = [];
      for (const p of list) { const prev = strokes[strokes.length - 1]; if (prev && d2(prev[prev.length - 1], p[0]) < (0.06 * fs) ** 2) strokes[strokes.length - 1] = prev.concat(p); else strokes.push(p.slice()); }
      // a repair that carries on from a stroke's end (or start) is part of that stroke; one from inside it is a stroke of its own
      for (const e of extra.get(c.id) || []) {
        const j = e[0]; let done = false;
        if (e.joined) for (let i = 0; i < strokes.length && !done; i++) {
          const st = strokes[i];
          if (d2(st[st.length - 1], j) < 1) { strokes[i] = st.concat(e.slice(1)); done = true; }
          else if (d2(st[0], j) < 1) { strokes[i] = e.slice(1).reverse().concat(st); done = true; }
          else {
            // from inside a stroke: the pen goes out along the missing branch and back, without lifting
            const at = st.findIndex((q) => d2(q, j) < 1);
            if (at >= 0) { strokes[i] = st.slice(0, at + 1).concat(e.slice(1), e.slice(0, -1).reverse(), st.slice(at + 1)); done = true; }
          }
        }
        if (!done) strokes.push(e);
      }
      return { c, mark: isMark(c), strokes, right: c.box.x1 };
    }).filter((g) => g.strokes.length);
    const bodies = groups.filter((g) => !g.mark).sort((a, z) => z.right - a.right);
    const markG = groups.filter((g) => g.mark);
    const marks = [...markG.flatMap((g) => g.strokes.map((s) => ({ pts: s, right: bb(s).x1, tap: false }))), ...taps.map((t) => ({ pts: [t], right: t.x, tap: true }))].sort((a, z) => z.right - a.right);
    // resample like a pen (every 0.02 em)
    const resample = (pts) => { const out = [pts[0]]; let acc = 0; const step = 0.02 * fs;
      for (let i = 1; i < pts.length; i++) { acc += Math.sqrt(d2(pts[i], pts[i - 1])); if (acc >= step) { out.push(pts[i]); acc = 0; } }
      if (out[out.length - 1] !== pts[pts.length - 1]) out.push(pts[pts.length - 1]); return out; };
    const dab = (t) => [{ x: t.x + 0.014 * fs, y: t.y - 0.004 * fs }, { x: t.x, y: t.y }, { x: t.x - 0.014 * fs, y: t.y + 0.004 * fs }];
    const strokes = [
      ...bodies.flatMap((g) => g.strokes.map((s) => ({ mark: false, tap: false, pts: resample(s) }))),
      ...marks.map((m) => ({ mark: true, tap: m.tap, pts: m.tap ? dab(m.pts[0]) : resample(m.pts) })),
    ];
    // final parts check: every body component covered
    const fin = strokes.filter((s) => !s.tap).flatMap((s) => s.pts);
    const cov = mains.map((c) => Math.round(coverOf(c, fin) * 1000) / 1000);
    const shortBody = strokes.filter((st) => !st.mark && st.pts.length > 1 && Math.sqrt(d2(st.pts[0], st.pts[st.pts.length - 1])) < 0.15 * fs && st.pts.length * 0.02 < 0.2).length;
    const res = { text, fs, baseline: L.baseline, centerX: L.centerX, sw, strokes,
      report: { comps: mains.length, dotCount: ref.dotCount, taps: taps.length, repairs, shortBody, minCov: cov.length ? Math.min(...cov) : 1, bodies: bodies.length, markParts: markG.length } };
    if (cache.size > 400) cache.clear();
    cache.set(text, res);
    return res;
  }

  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647);
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 2147483646 + 1; };
  // map raw ink with f(q) -> pad px, then wobble (amplitude a px) and noise
  function place(raw, f, a, s) {
    seed = s; const p1 = rnd() * 6.283, p2 = rnd() * 6.283, l1 = 0.35 + 0.2 * rnd(), l2 = 0.4 + 0.2 * rnd();
    return raw.strokes.map((st) => {
      let arc = 0, prev = null;
      const pts = st.pts.map((q) => { if (prev) arc += Math.sqrt(d2(q, prev)); prev = q; const [x, y] = f(q);
        const u = arc / raw.fs; return { x: x + (st.tap ? 0 : a * Math.sin(p1 + u / l1 * 6.283)) + 0.3 * gauss(), y: y + (st.tap ? 0 : a * Math.sin(p2 + u / l2 * 6.283)) + 0.3 * gauss() }; });
      return { mark: st.mark, tap: st.tap, pts };
    });
  }
  const toApp = (strokes) => { let t = 0; return strokes.map((s, i) => ({ id: i + 1, kind: 'pen', points: s.pts.map((p) => ({ x: p.x, y: p.y, p: 0.5, t: (t += 8) })) })); };

  window.__ivv56 = {
    build,
    // a single-word pad: ink of inkText on word's layout, k x the model's size, placed by a seeded offset within the room
    pad(word, inkText, W, H, k, s) {
      const raw = build(inkText); const L = Q.layoutLine(W, H, word, A); const g = (L.fontSize / raw.fs) * k;
      const b = bb(raw.strokes.flatMap((st) => st.pts)); const cx = (b.x0 + b.x1) / 2;
      seed = hash(word + '|' + inkText + '|' + s);
      const roomX = Math.max(0, (W - b.w * g) / 2 - 10), roomY = Math.max(0, (H - (b.h + 0.1 * raw.fs) * g) / 2 - 10);
      const dx = (rnd() * 1.6 - 0.8) * Math.min(roomX, 0.6 * L.fontSize), dy = (rnd() * 1.6 - 0.8) * Math.min(roomY, 0.15 * L.fontSize);
      const strokes = place(raw, (q) => [L.centerX + dx + (q.x - cx) * g, L.baseline + dy + (q.y - raw.baseline) * g], 0.01 * L.fontSize * k, seed);
      return { strokes: toApp(strokes), dx, dy, report: raw.report };
    },
    // a trace on the word's model, in place; inkText shorter than word is laid on the model's first letters (right edge on its right edge)
    trace(word, inkText, W, H, s) {
      const raw = build(inkText); const L = Q.layoutLine(W, H, word, A); const g = L.fontSize / raw.fs;
      seed = hash('t|' + word + '|' + inkText + '|' + s);
      const kk = 0.97 + 0.06 * rnd(), dx = (rnd() * 2 - 1) * 0.03 * L.fontSize, dy = (rnd() * 2 - 1) * 0.03 * L.fontSize;
      const shift = inkText === word ? 0 : (Q.textWidth(word, A, L.fontSize) - Q.textWidth(inkText, A, L.fontSize)) / 2;
      const strokes = place(raw, (q) => [L.centerX + shift + dx + (q.x - raw.centerX) * g * kk, L.baseline + dy + (q.y - raw.baseline) * g * kk], 0.008 * L.fontSize, seed);
      return { strokes: toApp(strokes), report: raw.report };
    },
    // the sentence line (TO-54 IV&V probe interface): width k x print (k x F / fs), baseline on the line, right edge at R
    raw(word) { return build(word); },
    line(word, W, H, F, base, R, k, s = 1) {
      const raw = build(word); const g = (k * F) / raw.fs;
      const right = Math.max(...raw.strokes.flatMap((st) => st.pts.map((q) => q.x)));
      const strokes = place(raw, (q) => [R - (right - q.x) * g, base + (q.y - raw.baseline) * g], 0.01 * k * F, hash('l|' + word + '|' + s));
      return { strokes, box: bb(strokes.flatMap((st) => st.pts)), report: raw.report };
    },

    // TO-57: pad() with a raw ink given (shortMid's), seeded as the whole word's ink so it lies where that ink lies.
    padRaw(word, raw, W, H, k, s) {
      const L = Q.layoutLine(W, H, word, A); const g = (L.fontSize / raw.fs) * k;
      const b = bb(raw.strokes.flatMap((st) => st.pts)); const cx = (b.x0 + b.x1) / 2;
      seed = hash(word + '|' + word + '|' + s);
      const roomX = Math.max(0, (W - b.w * g) / 2 - 10), roomY = Math.max(0, (H - (b.h + 0.1 * raw.fs) * g) / 2 - 10);
      const dx = (rnd() * 1.6 - 0.8) * Math.min(roomX, 0.6 * L.fontSize), dy = (rnd() * 1.6 - 0.8) * Math.min(roomY, 0.15 * L.fontSize);
      const strokes = place(raw, (q) => [L.centerX + dx + (q.x - cx) * g, L.baseline + dy + (q.y - raw.baseline) * g], 0.01 * L.fontSize * k, seed);
      return { strokes: toApp(strokes), dx, dy, report: raw.report };
    },
    // TO-57: the word's ink with letter i written short, as a pen that stops before the end of a foot or tail: the
    // body ink over the letter's own pixels that lie in its lower 60% and in the left share cut of its width taken off
    // (the foot of د and ذ, the tail of ر, ز and و, which run out to the left and down). The letter's own pixels are
    // those the text up to it draws and the text before it does not, each letter in its form in the word, start on the
    // word's start. Pieces of ink left shorter than 0.12 em are dropped (a hand that stops early leaves no stub). close:
    // when the letter ends its piece, the ink after it moves right by what was cut from the letter's left end, as a hand
    // writes the next piece a normal gap from where it stopped (the old flow pin's هذا had its alif 0.12F from ذ).
    shortMid(word, i, cut = 0.35, close = true) {
      const raw = build(word), fs = raw.fs;
      const letters = word.match(/.[\u064B-\u0652\u0670]*/gu) ?? [];
      const joinsNext = (c) => /[بتثجحخسشصضطظعغفقكلمنهيئىـ]/.test(c);
      const pre = (n) => letters.slice(0, n).join('') + (n > 0 && n < letters.length && joinsNext(letters[n - 1][0]) ? '\u200D' : '');
      const W = Math.ceil(raw.centerX * 2 + 200), H = Math.ceil(raw.baseline + 1.5 * fs);
      const tw = (t) => Q.textWidth(t, A, fs);
      const draw = (t) => {
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const ctx = cv.getContext('2d'); ctx.font = '400 ' + fs + 'px "' + A.font + '"'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.direction = 'rtl'; ctx.fillStyle = '#000';
        if (t) ctx.fillText(t, raw.centerX + (tw(word) - tw(t)) / 2, raw.baseline);
        const d = ctx.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H); for (let j = 0; j < W * H; j++) m[j] = d[4 * j + 3] >= 110 ? 1 : 0; return m;
      };
      const before = draw(pre(i)), upto = draw(pre(i + 1));
      const own = new Uint8Array(W * H); let y0 = 1e9, y1 = -1, lx0 = 1e9, lx1 = -1, n = 0;
      for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const j = y * W + x; if (!upto[j]) continue;
        let near = false; for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2 && !near; dx++) if (before[j + dy * W + dx]) near = true;
        if (!near) { own[j] = 1; n++; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < lx0) lx0 = x; if (x > lx1) lx1 = x; } }
      if (!n) return null;
      const yc = y0 + 0.4 * (y1 - y0), xc = lx0 + cut * (lx1 - lx0), r = Math.ceil(0.7 * raw.sw);
      const nearOwn = (q, inZone) => { const X = Math.round(q.x), Y = Math.round(q.y);
        for (let dy = -r; dy <= r; dy++) { const yy = Y + dy; if (yy < 0 || yy >= H || (inZone && yy < yc)) continue; for (let dx = -r; dx <= r; dx++) { const xx = X + dx; if (xx < 0 || xx >= W || (inZone && xx > xc)) continue; if (own[yy * W + xx]) return true; } } return false; };
      let cutPts = 0, all = 0; let strokes = [];
      const arcOf = (pts) => { let a = 0; for (let j = 1; j < pts.length; j++) a += Math.sqrt(d2(pts[j], pts[j - 1])); return a; };
      const keepRun = (st, run) => { if (run.length > 1 && arcOf(run) >= 0.12 * fs) strokes.push({ ...st, pts: run }); else cutPts += run.length; };
      for (const st of raw.strokes) {
        if (st.mark || st.tap) { strokes.push(st); continue; }
        let run = [];
        for (const q of st.pts) { all++; if (q.x <= xc + r && q.y >= yc - r && nearOwn(q, true)) { cutPts++; keepRun(st, run); run = []; } else run.push(q); }
        keepRun(st, run);
      }
      let dx = 0;
      if (close && !joinsNext(letters[i][0])) {
        // the ink after the letter (wholly left of it), and the letter's ink left after the cut
        const after = (st) => bb(st.pts).x1 < lx0 + 0.02 * fs;
        let nx1 = -1e9, rx0 = 1e9;
        for (const st of strokes) { if (after(st)) nx1 = Math.max(nx1, bb(st.pts).x1); else if (!st.mark && !st.tap) for (const q of st.pts) if (q.x < rx0 && nearOwn(q, false)) rx0 = q.x; }
        // keep the gap the word had, and at least 0.1 em, from whatever is left of the letter at any height
        if (nx1 > -1e9 && rx0 < 1e9) dx = Math.max(0, rx0 - Math.max(0.1 * fs, lx0 - nx1) - nx1);
        if (dx > 0) strokes = strokes.map((st) => (after(st) ? { ...st, pts: st.pts.map((q) => ({ x: q.x + dx, y: q.y })) } : st));
      }
      return { ...raw, strokes, cut: { letter: letters[i], i, share: all ? cutPts / all : 0, px: n, closed: Math.round((dx / fs) * 1000) / 1000 } };
    },
    toApp,
  };
})();
`;
