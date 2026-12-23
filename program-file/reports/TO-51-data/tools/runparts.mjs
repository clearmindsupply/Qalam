import { launch, APP, OUT, uptime, logLine } from './lib.mjs';
import { walkPart } from './walker.mjs';
import fs from 'node:fs';
const [w, h] = process.argv[2].split('x').map(Number);
const profile = process.argv[3];
const parts = process.argv.slice(4); // tag=route=wrongcsv
const T0 = Date.now();
const { browser, page } = await launch({ w, h, profile });
for (const p of parts) {
  const [tag, route, wr] = p.split('=');
  const f = `${OUT}/${tag}.jsonl`;
  if (fs.existsSync(f) && /"kind":"(summary|free)"/.test(fs.readFileSync(f, 'utf8'))) { console.log('skip done', tag); continue; }
  if (Date.now() - T0 > 7 * 60e3) { console.log('out of time before', tag); break; }
  if (fs.existsSync(f)) fs.unlinkSync(f);
  const u0 = uptime();
  await page.goto(APP + '#/'); await page.waitForTimeout(600);
  await page.goto(APP + route); await page.waitForTimeout(1800);
  const r = await walkPart(page, { tag, wrongAt: new Set((wr || '').split(',').filter(Boolean).map(Number)), logFile: `${tag}.jsonl`, deadline: T0 + 9 * 60e3 });
  logLine(`${tag}.jsonl`, { kind: 'run', route, w, h, u0, u1: uptime(), log: page.__log.splice(0).slice(0, 30), claude: page.__claude.splice(0) });
  const last = r.events[r.events.length - 1];
  console.log(tag, r.events.length, 'last:', last.kind, JSON.stringify(last).slice(0, 300));
}
await browser.close();
