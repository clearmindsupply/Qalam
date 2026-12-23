// Substitute learner ink (ruling R-139): built only from the README hook window.__qalam.skeletonStrokes(text, W, H),
// then chained into pen strokes, dots and hamzas moved after the body, scaled to k x the print's width, jittered.
// TO-54: as TO-51's, plus the parts the hook drops at pad size, taken from the hook at a larger size (see __mkParts).

export const INK_SRC = String.raw`
(() => {
  if (window.__mk) return;
  let seed = 1;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const bb = (pts) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; };
  // order: 'learner' = bodies right to left, then dots and hamzas; 'markFirst' = the first mark (hamza) before the body
  // TO-54 (R-145): the hook at the pad's size drops body pieces under 40 px (the alif of أنا, هذا and أكبر at 390, the
  // body of إذا, the madda of آدم). The ink is the cold run's, made from the hook at the pad's size, but each part of
  // the model (getRefInfo main parts at the pad's layout) that has no skeleton point over it is taken from the hook
  // called at SC = 2, 3, ... 6 times the pad's size, mapped back onto the pad's layout. A word with every part present
  // at pad size gets the cold run's ink exactly. 'missing' counts parts still absent after SC 6.
  const partsAt = (text, W, H) => {
    const sk = window.__qalam.skeletonStrokes(text, W, H);
    const ref = window.__qalam.getRefInfo(text, sk.layout, window.__qalam.arabic);
    const over = (c, pts) => pts.some((q) => q.x >= c.box.x0 - 1 && q.x <= c.box.x1 + 1 && q.y >= c.box.y0 - 1 && q.y <= c.box.y1 + 1);
    return { sk, ref, over };
  };
  window.__mkParts = (text, W, H) => {
    const a = partsAt(text, W, H);
    const pts = a.sk.parts.flat();
    let miss = a.ref.main.filter((c) => !a.over(c, pts));
    const added = [];
    let SC = 1;
    for (SC = 2; miss.length && SC <= 6; SC++) {
      const b = partsAt(text, W * SC, H * SC);
      const g = a.sk.layout.fontSize / b.sk.layout.fontSize;
      const toPad = (q) => ({ x: a.sk.layout.centerX + (q.x - b.sk.layout.centerX) * g, y: a.sk.layout.baseline + (q.y - b.sk.layout.baseline) * g });
      const step = Math.max(1, Math.round(1 / g));
      miss = miss.filter((c) => {
        const inBox = (q) => q.x >= c.box.x0 - 1.5 && q.x <= c.box.x1 + 1.5 && q.y >= c.box.y0 - 1.5 && q.y <= c.box.y1 + 1.5;
        const got = b.sk.parts.map((p) => p.map(toPad).filter(inBox)).filter((p) => p.length >= 2);
        if (!got.length) return true;
        for (const p of got) added.push(p.filter((_, i) => i % step === 0 || i === p.length - 1));
        return false;
      });
    }
    return { sk: a.sk, parts: [...a.sk.parts, ...added], added: added.length, missing: miss.length, mains: a.ref.main.length, dots: a.ref.dotCount, sc: added.length ? SC - 1 : 1 };
  };
  window.__mk = (text, W, H, { s = 7, order = 'learner', jitter = 1 } = {}) => {
    seed = s * 7919 + text.length * 31 + 1;
    const got = window.__mkParts(text, W, H);
    const sk = { layout: got.sk.layout, parts: got.parts };
    const fs = sk.layout.fontSize;
    const parts = sk.parts.filter((p) => p.length);
    const ends = (p) => [p[0], p[p.length - 1]];
    const near = (a, b, d) => Math.hypot(a.x - b.x, a.y - b.y) <= d;
    const isMark = parts.map((p, i) => {
      const b = bb(p);
      if (Math.max(b.w, b.h) >= 0.17 * fs) return false;
      if (p.length <= 3) return true;
      // small and not joined to another piece
      return !parts.some((q, j) => j !== i && ends(p).some((e) => q.some((pt) => near(e, pt, 3))));
    });
    const body = parts.filter((p, i) => !isMark[i]).map((p) => p.slice());
    const marks = parts.filter((p, i) => isMark[i]).map((p) => p.slice());
    const orient = (p) => { const a = p[0], z = p[p.length - 1]; const b = bb(p); const tall = b.h > b.w * 1.5; if (tall ? a.y > z.y : a.x < z.x) p.reverse(); return p; };
    const strokes = [];
    const used = new Set();
    while (used.size < body.length) {
      let k = -1, best = -1e9;
      body.forEach((p, i) => { if (!used.has(i)) { const b = bb(p); if (b.x1 > best) { best = b.x1; k = i; } } });
      used.add(k);
      let cur = orient(body[k]).slice();
      for (;;) {
        const end = cur[cur.length - 1];
        let nk = -1, rev = false;
        body.forEach((p, i) => { if (used.has(i) || nk >= 0) return; if (near(end, p[0], 5)) { nk = i; rev = false; } else if (near(end, p[p.length - 1], 5)) { nk = i; rev = true; } });
        if (nk < 0) break;
        used.add(nk);
        const add = rev ? body[nk].slice().reverse() : body[nk];
        cur = cur.concat(add);
      }
      strokes.push(cur);
    }
    const markStrokes = marks.sort((a, b) => bb(b).x1 - bb(a).x1).map((p) => {
      if (p.length > 3) return orient(p);
      const c = p[0];
      return [{ x: c.x - 1.5, y: c.y - 1 }, { x: c.x, y: c.y }, { x: c.x + 1.5, y: c.y + 1 }, { x: c.x + 2, y: c.y + 2 }];
    });
    let all = order === 'markFirst' && markStrokes.length ? [markStrokes[0], ...strokes, ...markStrokes.slice(1)] : [...strokes, ...markStrokes];
    // every third point, smooth wobble and small noise
    const amp = 0.01 * fs * jitter, nz = 0.5 * jitter;
    const ph = rnd() * 6.28;
    let t = 0, id = 1;
    const out = all.map((p) => {
      const pts = p.filter((_, i) => i % 3 === 0 || i === p.length - 1);
      const r = pts.map((q, i) => ({ x: q.x + amp * Math.sin(ph + q.y / (0.3 * fs)) + nz * gauss(), y: q.y + amp * Math.cos(ph + q.x / (0.35 * fs)) + nz * gauss(), p: 0.45 + 0.1 * rnd(), t: (t += 4) }));
      return { id: id++, kind: 'pen', points: r, mark: p.length <= 3 || Math.max(bb(p).w, bb(p).h) < 0.17 * fs };
    });
    return { layout: sk.layout, strokes: out, sc: got.sc, added: got.added, missing: got.missing };
  };
})();
`;

export async function installInk(page) { await page.evaluate(INK_SRC); }

export function bbox(strokes) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of strokes) for (const q of s.points) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}
export const xform = (strokes, f) => strokes.map((s) => ({ ...s, points: s.points.map((p) => ({ ...p, ...f(p) })) }));

// print box of a word at the flow line's font size, in the app's font
export async function printBox(page, word, f) {
  return page.evaluate(([w, f]) => {
    const el = document.querySelector('.answer-line bdi') || document.body;
    const ff = getComputedStyle(el).fontFamily;
    const c = document.createElement('canvas').getContext('2d');
    c.font = `${f}px ${ff}`;
    const m = c.measureText(w);
    return { w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, asc: m.actualBoundingBoxAscent, desc: m.actualBoundingBoxDescent };
  }, [word, f]);
}

// ink for a word on the sentence line, in pad px: right edge at rightLocal, sitting on the line, width k x print width
export async function lineInk(page, word, { k = 1, rightLocal, s = 7, order = 'learner' } = {}) {
  const info = await page.evaluate(() => { const pad = document.querySelector('.inkpad.is-flow'); const r = pad.getBoundingClientRect(); return { W: r.width, H: r.height, fl: { ...document.querySelector('.flow-layer').dataset } }; });
  const f = Number(info.fl.f), base = Number(info.fl.baseline);
  const raw = await page.evaluate(([w, W, H, s, order]) => window.__mk(w, W, H, { s, order }), [word, info.W, info.H, s, order]);
  const b = bbox(raw.strokes);
  const pb = await printBox(page, word, f);
  const g = (k * pb.w) / Math.max(b.w, 1);
  let st = xform(raw.strokes, (p) => ({ x: b.x1 + (p.x - b.x1) * g, y: b.y1 + (p.y - b.y1) * g }));
  const b2 = bbox(st);
  const dy = base + pb.desc * k - b2.y1;
  st = xform(st, (p) => ({ x: p.x + (rightLocal - b2.x1), y: p.y + dy }));
  return { strokes: st, box: bbox(st), g, print: pb, f, sc: raw.sc, added: raw.added, missing: raw.missing };
}

// ink for a single-word pad at the pad's own layout (k = 1 is the model's size), scaled about the layout's center and baseline
export async function padInk(page, word, { k = 1, s = 7, order = 'learner' } = {}) {
  const info = await page.evaluate(() => { const pad = [...document.querySelectorAll('.inkpad')].find((e) => !e.classList.contains('is-flow') && !e.classList.contains('free-pad') && e.getBoundingClientRect().width > 0); const r = pad.getBoundingClientRect(); return { W: r.width, H: r.height, x: r.x, y: r.y }; });
  const raw = await page.evaluate(([w, W, H, s, order]) => window.__mk(w, W, H, { s, order }), [word, info.W, info.H, s, order]);
  const b = bbox(raw.strokes);
  const cx = (b.x0 + b.x1) / 2, by = raw.layout.baseline;
  const st = xform(raw.strokes, (p) => ({ x: cx + (p.x - cx) * k, y: by + (p.y - by) * k }));
  return { strokes: st, box: bbox(st), pad: info, layout: raw.layout, sc: raw.sc, added: raw.added, missing: raw.missing };
}

// real pen events through CDP
export async function pen(page) {
  const cdp = await page.context().newCDPSession(page);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const ev = (type, x, y, down, p = 0.5) => cdp.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !down ? 'none' : 'left', buttons: down ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1, pointerType: 'pen', force: down ? p : 0, tiltX: 12, tiltY: 8 });
  async function stroke(pts, ox, oy, stepMs) {
    await ev('mouseMoved', ox + pts[0].x, oy + pts[0].y, false);
    await ev('mousePressed', ox + pts[0].x, oy + pts[0].y, true, pts[0].p);
    for (let i = 1; i < pts.length; i++) { await ev('mouseMoved', ox + pts[i].x, oy + pts[i].y, true, pts[i].p); if (stepMs) await sleep(stepMs); }
    const l = pts[pts.length - 1];
    await ev('mouseReleased', ox + l.x, oy + l.y, false);
  }
  // writes strokes (pad px) at page offset ox, oy; slow writer: a longer pause before each mark
  async function write(strokes, ox, oy, { stepMs = 4, gapMs = 140, markGapMs = 220 } = {}) {
    for (let i = 0; i < strokes.length; i++) {
      if (i) await sleep(strokes[i].mark ? markGapMs : gapMs);
      await stroke(strokes[i].points, ox, oy, strokes[i].mark ? 12 : stepMs);
    }
  }
  return { write, ev, cdp };
}

// page-side probe: pen events and answer-line class changes with timestamps
export const PROBE_SRC = String.raw`
(() => {
  if (window.__probe) return; window.__probe = true;
  window.__ev = [];
  const T = () => performance.now();
  document.addEventListener('pointerdown', (e) => window.__ev.push({ t: T(), k: 'down', x: Math.round(e.clientX), pt: e.pointerType }), true);
  document.addEventListener('pointerup', (e) => window.__ev.push({ t: T(), k: 'up', pt: e.pointerType }), true);
  const mo = new MutationObserver((ms) => {
    const t = T();
    for (const m of ms) {
      const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      if (!el) continue;
      const cls = String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className);
      if (m.type === 'attributes' && /\baword\b/.test(cls)) { const li = el; const idx = [...li.parentElement.children].indexOf(li); window.__ev.push({ t, k: 'aword', idx, cls: cls.replace(/\s+/g, ' ').trim() }); }
      if (m.type === 'childList') for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; const c = String(n.className && n.className.baseVal !== undefined ? n.className.baseVal : n.className); if (c && /flow|slip|miss|cue/.test(c)) window.__ev.push({ t, k: 'add', cls: c, word: (n.dataset && n.dataset.word) || '' }); }
    }
  });
  mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
})();
`;
export async function installProbe(page) { await page.evaluate(PROBE_SRC); }
export async function takeEv(page) { return page.evaluate(() => ({ ev: window.__ev.splice(0), now: performance.now() })); }
