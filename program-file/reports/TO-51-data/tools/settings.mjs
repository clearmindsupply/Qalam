import { launch, shot, APP, save, uptime, logLine, OUT } from './lib.mjs';
import { state, click } from './walker.mjs';
import fs from 'node:fs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [w, h] = process.argv[2].split('x').map(Number);
const profile = process.argv[3], tag = process.argv[4];
const L = (o) => logLine(`${tag}.jsonl`, o);
let { browser, context, page } = await launch({ w, h, profile, claude: 'ok' });
L({ kind: 'run', u0: uptime() });
const grading = async () => page.evaluate(() => {
  const row = (txt) => { const el = [...document.querySelectorAll('label, div, p, span')].find((e) => e.childElementCount < 6 && e.textContent.trim().startsWith(txt)); return el; };
  const cb = (() => { const lab = [...document.querySelectorAll('label')].find((l) => /Check words as I write/.test(l.textContent)); return lab ? lab.querySelector('input[type=checkbox]') || document.getElementById(lab.htmlFor) : null; })();
  const pauseBtns = [...document.querySelectorAll('button')].filter((b) => /^(Short|Normal|Long)$/.test(b.innerText.trim())).map((b) => ({ t: b.innerText.trim(), on: b.getAttribute('aria-pressed') || b.getAttribute('aria-checked') || b.className }));
  return { check: cb ? cb.checked : null, cbFound: !!cb, pauseBtns };
});
const toggleCheck = async () => page.evaluate(() => { const lab = [...document.querySelectorAll('label')].find((l) => /Check words as I write/.test(l.textContent)); const cb = lab.querySelector('input[type=checkbox]') || document.getElementById(lab.htmlFor); cb.click(); return cb.checked; });
await page.goto(APP + '#/settings'); await sleep(1500);
const sec = page.getByText('Grading', { exact: true }).first();
await sec.scrollIntoViewIfNeeded().catch(() => {});
await sleep(300);
await shot(page, `${tag}-01-grading`);
L({ kind: 'grading-initial', g: await grading() });
// Check words off, pause Short; reload and check it stuck
const off = await toggleCheck(); await sleep(300);
L({ kind: 'short-click', ok: await click(page, /^Short$/) });
await sleep(400);
await shot(page, `${tag}-02-check-off-short`);
L({ kind: 'set-off-short', off, g: await grading() });
await page.reload(); await sleep(1500);
await page.getByText('Grading', { exact: true }).first().scrollIntoViewIfNeeded().catch(() => {});
L({ kind: 'after-reload', g: await grading() });
await shot(page, `${tag}-03-after-reload`);
// a sentence item with the automatic check off
await page.goto(APP + '#/course/ak1-c1/written'); await sleep(1500);
await shot(page, `${tag}-04-copy-item-check-off`);
let st = await state(page);
L({ kind: 'copy-check-off', text: st.text.slice(0, 500), btns: st.btns.map((b) => b.t + (b.d ? '(off)' : '')).filter(Boolean) });
// Long, Normal
await page.goto(APP + '#/settings'); await sleep(1200);
for (const p of ['Long', 'Normal']) {
  await click(page, new RegExp('^' + p + '$'));
  await sleep(300);
  L({ kind: 'pause-' + p, g: await grading() });
}
await toggleCheck(); await sleep(300);
L({ kind: 'back-on', g: await grading() });
await page.getByText('Grading', { exact: true }).first().scrollIntoViewIfNeeded().catch(() => {});
await shot(page, `${tag}-05-back-on-normal`);
// Save my progress
const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }).catch(() => null), click(page, /^Save my progress$/)]);
let saved = null;
if (dl) { const p = `${OUT}/${tag}-progress.json`; await dl.saveAs(p); saved = { name: dl.suggestedFilename(), size: fs.statSync(p).size }; const j = JSON.parse(fs.readFileSync(p, 'utf8')); saved.keys = Object.keys(j); saved.version = j.version; saved.settingsSample = JSON.stringify(j.settings || j.data?.settings || '').slice(0, 800); saved.hasKey = /sk-ant/.test(fs.readFileSync(p, 'utf8')); }
await sleep(600);
await shot(page, `${tag}-06-after-save`);
L({ kind: 'saved', saved });
// change settings, then load progress back
await click(page, /^Long$/);
await click(page, /^90 XP a day/);
await sleep(300);
L({ kind: 'changed-before-load', g: await grading() });
page.once('dialog', async (d) => { L({ kind: 'dialog', type: d.type(), msg: d.message() }); await d.accept(); });
const fileInput = page.locator('input[type=file]');
await fileInput.setInputFiles(`${OUT}/${tag}-progress.json`);
await sleep(1500);
await shot(page, `${tag}-07-load-confirm`);
st = await state(page);
L({ kind: 'load-ui', text: st.text.split('Progress').slice(-1)[0].slice(0, 800), btns: st.btns.map((b) => b.t).filter(Boolean).slice(-12) });
// confirm if the app shows its own confirm
const conf = await click(page, /^(Load|Replace|Load it|Yes, load|Replace my progress|Load progress)$/);
await sleep(1500);
await shot(page, `${tag}-08-after-load`);
st = await state(page);
L({ kind: 'after-load', conf, g: await grading(), text: st.text.split('Progress').slice(-1)[0].slice(0, 600) });
// Claude key and Test connection (mocked)
await page.locator('input[type=password]').fill('sk-ant-cold-run-fake-key');
await click(page, /^Test connection$/); await sleep(2500);
await page.getByText('Test connection').first().scrollIntoViewIfNeeded().catch(() => {});
await shot(page, `${tag}-09-test-connection-ok-mock`);
st = await state(page);
L({ kind: 'test-ok', text: st.text.match(/API key[\s\S]{0,900}/)?.[0], claude: page.__claude.splice(0) });
L({ kind: 'end', u1: uptime(), log: page.__log.slice(0, 20) });
await browser.close();
// a fresh window: key gone?
({ browser, page } = await launch({ w, h, profile, claude: 'auth-error' }));
await page.goto(APP + '#/settings'); await sleep(1200);
const keyVal = await page.locator('input[type=password]').inputValue();
await page.locator('input[type=password]').fill('sk-ant-bad');
await click(page, /^Test connection$/); await sleep(2500);
await page.getByText('Test connection').first().scrollIntoViewIfNeeded().catch(() => {});
await shot(page, `${tag}-10-test-connection-401-mock`);
st = await state(page);
L({ kind: 'test-401', keyAfterReopen: keyVal, text: st.text.match(/API key[\s\S]{0,900}/)?.[0], claude: page.__claude.splice(0) });
await browser.close();
console.log(fs.readFileSync(`${OUT}/${tag}.jsonl`, 'utf8').slice(0, 6000));
