import { launch, sleep } from './lib.mjs';
const { browser, page } = await launch({ w: 1368, h: 912 });
await page.goto('file:///tmp/to54/fr1/index.html#/'); await sleep(800);
const tolEm = Number(process.env.TOL || 0.046);
for (const word of process.argv.slice(2)) {
  const r = await page.evaluate((t) => {
    const q = window.__qalam;
    const probe = q.layoutLine(4000, 1000, t, q.arabic).fontSize;
    const sk = q.skeletonStrokes(t, 4000, Math.round((1000 * 208) / probe));
    return { fs: sk.layout.fontSize, parts: sk.parts.map((p) => p.map((z) => [z.x, z.y])) };
  }, word);
  const fs = r.fs, tol = tolEm * fs;
  const pieces = r.parts.filter((p) => p.length > 1);
  const near = (a, b) => [a[0], a.at(-1)].some((e) => b.some((q) => Math.hypot(q[0] - e[0], q[1] - e[1]) <= tol)) || [b[0], b.at(-1)].some((e) => a.some((q) => Math.hypot(q[0] - e[0], q[1] - e[1]) <= tol));
  const root = pieces.map((_, i) => i); const find = (i) => (root[i] === i ? i : (root[i] = find(root[i])));
  for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) if (near(pieces[i], pieces[j])) root[find(i)] = find(j);
  const g = new Map(); pieces.forEach((p, i) => g.set(find(i), [...(g.get(find(i)) || []), i]));
  const box = (p) => { const xs = p.map((z) => z[0]), ys = p.map((z) => z[1]); return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)].map((v) => +(v / fs).toFixed(2)); };
  // nearest distance between pieces for diagnosis
  const md = (a, b) => Math.min(...[a[0], a.at(-1)].flatMap((e) => b.map((q) => Math.hypot(q[0] - e[0], q[1] - e[1])))) / fs;
  console.log(word, [...g.values()].map((ix) => `[${ix.join(',')}] ${box(ix.flatMap((i) => pieces[i]))}`).join(' | '));
  console.log('  piece boxes', pieces.map((p, i) => `${i}:${box(p)}`).join(' '));
  const m = pieces.map((a, i) => pieces.map((b, j) => (i === j ? '  -  ' : Math.min(md(a, b), md(b, a)).toFixed(3))).join(' ')); console.log('  ' + m.join('\n  '));
}
await browser.close();
