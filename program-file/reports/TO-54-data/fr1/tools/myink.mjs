// The flow.spec F-1 pin's ink, for comparison with IV&V's: README hook at 208 px, pieces joined per touching group,
// bodies right to left, then small groups, then dots. THIN=em spaces points at that many em instead of lineInk's step.
export const MYINK_SRC = String.raw`
window.__myink = (t, F, base, R, k, opt) => {
  const q = window.__qalam;
  const probe = q.layoutLine(4000, 1000, t, q.arabic).fontSize;
  const sk = q.skeletonStrokes(t, 4000, Math.round((1000 * 208) / probe));
  const s = (F * k) / sk.layout.fontSize;
  const maxX = Math.max(...sk.parts.flat().map((p) => p.x));
  const step = Math.max(1, Math.round(4 / s));
  const at = (p) => [R - (maxX - p.x) * s, base + (p.y - sk.layout.baseline) * s];
  const thinEm = opt.thin || 0;
  const thin = (part) => { if (!thinEm) return part.filter((_, i) => i % step === 0 || i === part.length - 1); const out = [part[0]]; for (const p of part.slice(1)) { const l = out[out.length - 1]; if (Math.hypot(p.x - l.x, p.y - l.y) >= thinEm * sk.layout.fontSize) out.push(p); } if (out[out.length - 1] !== part[part.length - 1]) out.push(part[part.length - 1]); return out; };
  const bodies = sk.parts.filter((p) => p.length > 1).sort((a, b) => Math.max(...b.map((p) => p.x)) - Math.max(...a.map((p) => p.x))).map((p) => thin(p).map(at));
  const dots = sk.parts.filter((p) => p.length === 1).map((p) => p.map(at));
  const boxOf = (ps) => { const xs = ps.flat().map((p) => p[0]), ys = ps.flat().map((p) => p[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
  const tol = 0.06 * F;
  const near = (a, b) => [a[0], a[a.length - 1]].some((e) => b.some((z) => Math.hypot(z[0] - e[0], z[1] - e[1]) <= tol)) || [b[0], b[b.length - 1]].some((e) => a.some((z) => Math.hypot(z[0] - e[0], z[1] - e[1]) <= tol));
  const root = bodies.map((_, i) => i); const find = (i) => (root[i] === i ? i : (root[i] = find(root[i])));
  for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) if (near(bodies[i], bodies[j])) root[find(i)] = find(j);
  const groups = new Map(); bodies.forEach((p, i) => groups.set(find(i), [...(groups.get(find(i)) || []), p.slice()]));
  const joined = [...groups.values()].map((rest) => { rest.sort((a, b) => Math.max(b[0][0], b[b.length - 1][0]) - Math.max(a[0][0], a[a.length - 1][0])); let cur = rest.shift(); if (cur[0][0] < cur[cur.length - 1][0]) cur = cur.reverse(); while (rest.length) { const e = cur[cur.length - 1]; let kk = 0, d = 1e9, rev = false; rest.forEach((p, i) => { const a = Math.hypot(p[0][0] - e[0], p[0][1] - e[1]), z = Math.hypot(p[p.length - 1][0] - e[0], p[p.length - 1][1] - e[1]); if (a < d) { d = a; kk = i; rev = false; } if (z < d) { d = z; kk = i; rev = true; } }); const p = rest.splice(kk, 1)[0]; cur = cur.concat(rev ? p.reverse() : p); } return cur; }).sort((a, b) => boxOf([b]).x1 - boxOf([a]).x1);
  const small = (p) => { const b = boxOf([p]); return Math.max(b.x1 - b.x0, b.y1 - b.y0) < 0.3 * F; };
  const tapOf = (p) => opt.slash ? [[p[0][0] + 0.02 * F * k, p[0][1] - 0.015 * F * k], p[0], [p[0][0] - 0.02 * F * k, p[0][1] + 0.015 * F * k]] : p;
  const st = [...joined.filter((p) => !small(p)).map((p) => ({ mark: false, pts: p })), ...joined.filter(small).map((p) => ({ mark: true, pts: p })), ...dots.map((p) => ({ mark: true, tap: true, pts: tapOf(p) }))];
  const strokes = st.map((x) => ({ ...x, pts: x.pts.map(([x0, y0]) => ({ x: x0, y: y0 })) }));
  return { strokes, box: boxOf(st.map((x) => x.pts)), report: { n: strokes.length, sizes: st.map((x) => { const b = boxOf([x.pts]); return [+((b.x1 - b.x0) / F).toFixed(2), +((b.y1 - b.y0) / F).toFixed(2), x.pts.length]; }) } };
};
`;
