// IV&V TO-53 item A: Show me's order for a madda and a hamza below, read off a single pad's overlay frame by frame.
import { launch, openItem, logTo } from './lib.mjs';
const [commit] = process.argv.slice(2);
const { browser, page } = await launch(1368, 912);
for (const [route, prompt] of [['ak1-c4/words-1', 'Copy the word for: I eat'], ['ak2-l6/words-3', 'Copy the word for: thousands'], ['ab-u10/words-1', 'Copy the word for: to']]) {
  await openItem(page, commit, route, (i) => i.sub === prompt);
  const r = await page.evaluate(() => new Promise((resolve) => {
    const pad = [...document.querySelectorAll('.inkpad')].find((e) => !e.classList.contains('is-flow') && e.getBoundingClientRect().width > 0);
    const cv = [...pad.querySelectorAll(':scope > canvas')][3]; const ctx = cv.getContext('2d'); const W = cv.width, H = cv.height;
    const first = new Int32Array(W * H).fill(-1);
    const btn = [...document.querySelectorAll('.pad-tools button')].find((b) => /Show me/.test(b.textContent));
    let frame = 0, started = false, idle = 0;
    const step = () => { const d = ctx.getImageData(0, 0, W, H).data;
      for (let i = 0; i < W * H; i++) if (first[i] < 0 && d[i * 4 + 3] > 60 && d[i * 4] < 150) { first[i] = frame; started = true; }
      frame++; if (started && !btn.disabled) idle++;
      if (idle > 3 || frame > 900) {
        // 8-connected parts of the final drawing, with the frame each began
        const seen = new Uint8Array(W * H), parts = [];
        for (let i = 0; i < W * H; i++) { if (first[i] < 0 || seen[i]) continue; const st = [i]; seen[i] = 1; let x0 = W, x1 = 0, y0 = H, y1 = 0, f = 1e9, n = 0;
          while (st.length) { const j = st.pop(); const x = j % W, y = (j / W) | 0; n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); f = Math.min(f, first[j]);
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const k = ny * W + nx; if (first[k] >= 0 && !seen[k]) { seen[k] = 1; st.push(k); } } }
          if (n > 6) parts.push({ f, box: [x0, x1, y0, y1], n }); }
        parts.sort((a, b) => a.f - b.f); resolve(parts); }
      requestAnimationFrame(step); };
    btn.click(); requestAnimationFrame(step); }));
  const desc = r.map((p) => `@${p.f} x${p.box[0]}-${p.box[1]} y${p.box[2]}-${p.box[3]} n${p.n}`).join(' | ');
  logTo(`Madda-${commit}.jsonl`, { commit, route, prompt, parts: r });
  console.log(commit, prompt, '::', desc);
}
await browser.close();
