import { launch, sleep } from './lib.mjs';
const [w,h] = process.argv[2].split('x').map(Number);
const words = process.argv.slice(3);
const { browser, page } = await launch({ w, h });
await page.goto('file:///tmp/ivv54apps/head.html#/course/ak1-c8/written'); await sleep(2000);
for (let i=0;i<6;i++){ const ok = await page.evaluate(()=>!!document.querySelector('.inkpad.is-flow')); if (ok) break; await page.locator('button:visible', {hasText:/^Skip$/}).first().click().catch(()=>{}); await sleep(600);}
const r = await page.evaluate((words) => {
  const pad = document.querySelector('.inkpad.is-flow').getBoundingClientRect();
  const Q = window.__qalam; const out = [];
  for (const word of words) for (const S of [1,2,3,4]) {
    const sk = Q.skeletonStrokes(word, Math.round(pad.width*S), Math.round(pad.height*S));
    const L = sk.layout, fs = L.fontSize; const ref = Q.getRefInfo(word, L, Q.arabic);
    const lab = (q) => ref.labels[Math.round(q.y)*ref.w+Math.round(q.x)];
    const comps = ref.main.map(c => { const pts = sk.parts.filter(p=>p.length>2).flat().filter(q=>lab(q)===c.id); const cw=c.box.x1-c.box.x0, ch=c.box.y1-c.box.y0;
      if (!pts.length) return `${Math.round(cw/fs*100)}x${Math.round(ch/fs*100)}:0`;
      const xs=pts.map(q=>q.x), ys=pts.map(q=>q.y); const ew=Math.max(...xs)-Math.min(...xs), eh=Math.max(...ys)-Math.min(...ys);
      return `${Math.round(cw/fs*100)}x${Math.round(ch/fs*100)}:${Math.round(ew/fs*100)}x${Math.round(eh/fs*100)}`; });
    out.push(`${word} S${S} fs${Math.round(fs)} | ${comps.join(' ')}`);
  }
  return out;
}, words);
console.log(r.join('\n'));
await browser.close();
