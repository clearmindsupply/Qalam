import { launch, shot, APP, save } from './lib.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { browser, page } = await launch({ w: 1368, h: 912 });
const out = {};
for (const [route, name] of [['#/course/ak1-c1/written', 'Show me this word'], ['#/course/ab-u1/written', 'Show me']]) {
  await page.goto(APP + route); await sleep(1800);
  const b = page.getByRole('button', { name, exact: true });
  out[route] = { count: await b.count(), enabled: await b.first().isEnabled() };
  const bb = await b.first().boundingBox();
  await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
  const frames = [];
  for (const t of [200, 600, 1200, 2500]) { await sleep(t - (frames.length ? [200, 600, 1200, 2500][frames.length - 1] : 0)); const p = `C-1368-showme-${name.replace(/ /g, '')}-${t}ms`; await shot(page, p); frames.push(p); }
  out[route].canvases = await page.evaluate(() => [...document.querySelectorAll('canvas')].map((c) => { const r = c.getBoundingClientRect(); let ink = 0; try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4 * 7) if (d[i] > 0) ink++; } catch (e) { ink = -1; } return { w: Math.round(r.width), h: Math.round(r.height), ink, cls: c.className }; }));
  out[route].cls = await page.evaluate(() => [...document.querySelectorAll('[class*=show], [class*=demo], [class*=anim]')].map((e) => e.className).slice(0, 10));
}
save('C-1368-showme.json', out);
console.log(JSON.stringify(out, null, 1));
await browser.close();
