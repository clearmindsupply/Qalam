// IV&V r3 (TO-24, N-1 after R-60): a key pasted anywhere in the Workspace ID field, stored N-1 shapes,
// and a progress file. Fake keys only; api.anthropic.com is mocked, every other http(s) request is aborted.
// Every store check looks for a fragment of the key body (FRAG), not only the whole key, in every
// localStorage and sessionStorage key and value, from Qalam and from a probe page in another folder.
// Usage: node n1r3.cjs <appDir> <probeDir> <profileRoot>
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const fs = require('node:fs');
const [, , appDir, probeDir, profRoot] = process.argv;
const APP = `file://${appDir}/index.html`;
const PROBE = `file://${probeDir}/probe.html`;
const FRAG = 'IVVR3FRAG';
const KEY = `sk-ant-api03-IVVR3APIKEY${'Mn5Tq8Lw2Zr6'.repeat(8)}`.slice(0, 108); // the API key field
const WSKEY = `sk-ant-api03-${FRAG}${'Jd4Vx9Hk3Bp7'.repeat(8)}`.slice(0, 108); // pasted into Workspace ID
const ID = 'wrkspc_01IVVR3validWorkspace9';
let fails = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}`);
  if (!cond) fails++;
};
const info = (m) => console.log(`INFO  ${m}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NOTE_BAD = 'That looks like an API key. Paste it in the API key field.';
const dump = (p) => p.evaluate(() => [localStorage, sessionStorage].flatMap((s) => Object.keys(s).map((k) => `${k}=${s.getItem(k)}`)).join('\n'));
const hasFrag = (s) => s.includes(FRAG) || s.includes(WSKEY.slice(24, 44)) || s.includes(WSKEY.slice(-20));
const v1 = async (p) => JSON.parse((await p.evaluate(() => localStorage.getItem('qalam.claude.v1'))) || 'null');
const ready = (p) => p.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');

async function open(name) {
  const dir = `${profRoot}/${name}`;
  fs.rmSync(dir, { recursive: true, force: true });
  const ctx = await chromium.launchPersistentContext(dir, { executablePath: '/usr/bin/google-chrome', headless: true, viewport: { width: 1400, height: 950 } });
  const reqs = [];
  await ctx.route(/^https?:/, async (route) => {
    const r = route.request();
    if (r.url() === 'https://api.anthropic.com/v1/messages') {
      reqs.push({ headers: r.headers(), body: r.postData() || '' });
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify({ content: [{ type: 'text', text: 'جاهز' }], stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1 } }),
      });
    }
    reqs.push({ other: r.url() });
    return route.abort();
  });
  const probe = await ctx.newPage();
  await probe.goto(PROBE);
  return { ctx, reqs, probe };
}
async function testConn(p, reqs) {
  const n = reqs.length;
  await p.getByRole('button', { name: 'Test connection' }).click();
  await p.getByText('Connected. Claude replied').waitFor({ timeout: 15000 });
  return reqs.length > n ? reqs[reqs.length - 1] : null;
}
async function probeSees(probe) {
  // A fresh read from another folder's page, after the renderer has had time to commit its writes.
  await sleep(2500);
  const stores = await dump(probe);
  const events = await probe.evaluate(() => window.seen.map((e) => `${e.key}=${e.v}`).join('\n'));
  return { stores, events, any: hasFrag(stores) || hasFrag(events) };
}

(async () => {
  // ---------- A. Paste cases ----------
  console.log('\n## A. A key pasted into the Workspace ID field, every place');
  const { ctx, reqs, probe } = await open('paste');
  const p = await ctx.newPage();
  await p.goto(`${APP}#/settings`);
  await ready(p);
  const ws = p.getByPlaceholder('wrkspc_…');
  await p.getByPlaceholder('sk-ant-api…').fill(KEY);
  const clip = async (text) => {
    await p.evaluate((k) => {
      const t = document.createElement('textarea');
      t.value = k;
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }, text);
  };
  const cases = [
    ['A1 empty field, insertText', '', async () => { await ws.click(); await p.keyboard.insertText(WSKEY); }],
    ['A2 after a valid ID (End, insertText)', ID, async () => { await ws.click(); await p.keyboard.press('End'); await p.keyboard.insertText(WSKEY); }],
    ['A3 after "ws1" (End, insertText)', 'ws1', async () => { await ws.click(); await p.keyboard.press('End'); await p.keyboard.insertText(WSKEY); }],
    ['A4 ANTHROPIC_API_KEY= line into an empty field (insertText)', '', async () => { await ws.click(); await p.keyboard.insertText(`ANTHROPIC_API_KEY=${WSKEY}`); }],
    ['A5 ANTHROPIC_API_KEY= line after a valid ID (End, insertText)', ID, async () => { await ws.click(); await p.keyboard.press('End'); await p.keyboard.insertText(`ANTHROPIC_API_KEY=${WSKEY}`); }],
    ['A6 in the middle of a valid ID (caret at 10)', ID, async () => {
      await ws.click();
      await ws.evaluate((el) => el.setSelectionRange(10, 10));
      await p.keyboard.insertText(WSKEY);
    }],
    ['A7 at the start of a valid ID (Home, insertText)', ID, async () => { await ws.click(); await p.keyboard.press('Home'); await p.keyboard.insertText(WSKEY); }],
    ['A8 replacing the whole valid ID (Ctrl+A, insertText)', ID, async () => { await ws.click(); await p.keyboard.press('Control+A'); await p.keyboard.insertText(WSKEY); }],
    ['A9 real Ctrl+V after a valid ID', ID, async () => { await clip(WSKEY); await ws.click(); await p.keyboard.press('End'); await p.keyboard.press('Control+V'); }],
    ['A10 real Ctrl+V of an ANTHROPIC_API_KEY= line after "ws1"', 'ws1', async () => { await clip(`ANTHROPIC_API_KEY=${WSKEY}`); await ws.click(); await p.keyboard.press('End'); await p.keyboard.press('Control+V'); }],
    ['A11 quoted key with spaces after a valid ID', ID, async () => { await ws.click(); await p.keyboard.press('End'); await p.keyboard.insertText(` "${WSKEY}" `); }],
    ['A12 fill() of ID + key (one input event)', '', async () => { await ws.fill(`${ID}${WSKEY}`); }],
  ];
  for (const [label, before, act] of cases) {
    // React fires no change for a value equal to the last one, so set another value first; that clears
    // the note left by the previous case.
    await ws.fill('wrkspc_01reset');
    await ws.fill(before);
    await sleep(200);
    ok((await p.getByRole('alert').count()) === 0, `${label}: before, field "${before}", no alert`);
    await act();
    await sleep(300);
    const field = await ws.inputValue();
    const alert = await p.getByRole('alert').textContent().catch(() => null);
    const stored = await v1(p);
    const all = await dump(p);
    ok(alert === NOTE_BAD, `${label}: alert reads the note`);
    ok(field === before, `${label}: field reads ${JSON.stringify(field.length > 40 ? field.slice(0, 40) + '...' : field)} (the value before the paste)`);
    ok(!hasFrag(all), `${label}: no localStorage or sessionStorage key or value holds any of the key`);
    ok(stored === null ? before === '' : stored.workspaceId === before, `${label}: qalam.claude.v1 ${JSON.stringify(stored)}`);
  }
  // After all of that, the probe page in another folder: stores and storage events.
  let seen = await probeSees(probe);
  ok(!seen.any, `A probe in another folder: no key fragment in either store or in ${(await probe.evaluate(() => window.seen.length))} storage events`);
  info(`A probe localStorage now: ${seen.stores.replace(/\n/g, ' | ')}`);
  // Leave a valid ID, paste the key after it once more, then Test connection and reload.
  await ws.fill(ID);
  await ws.click();
  await p.keyboard.press('End');
  await p.keyboard.insertText(WSKEY);
  await sleep(300);
  let r = await testConn(p, reqs);
  ok(r && r.headers['anthropic-workspace-id'] === ID, `A Test connection after a refused paste: anthropic-workspace-id ${JSON.stringify(r && r.headers['anthropic-workspace-id'])}`);
  ok(r && r.headers.authorization === `Bearer ${KEY}`, 'A Test connection: authorization carries the API key from the API key field');
  ok(r && !hasFrag(JSON.stringify(r)), 'A Test connection: no header or body holds any of the pasted key');
  // Typing after a refusal clears the note and stores the edited ID.
  await ws.click();
  await p.keyboard.press('End');
  await p.keyboard.type('X');
  await sleep(200);
  ok((await p.getByRole('alert').count()) === 0 && (await v1(p)).workspaceId === `${ID}X`, `A typing after a refusal clears the note and stores ${JSON.stringify((await v1(p)).workspaceId)}`);
  await ws.fill(ID);
  await p.reload();
  await ready(p);
  ok((await ws.inputValue()) === ID && (await v1(p)).workspaceId === ID, 'A after reload: the valid ID is in the field and in qalam.claude.v1');
  await p.getByPlaceholder('sk-ant-api…').fill(KEY);
  r = await testConn(p, reqs);
  ok(r && r.headers['anthropic-workspace-id'] === ID, 'A after reload: Test connection still sends the valid ID');
  seen = await probeSees(probe);
  ok(!seen.any, 'A after reload: the probe reads no key fragment');
  ok(!hasFrag(await dump(p)) && !(await dump(p)).includes(KEY), 'A after reload: Qalam\'s own stores hold neither key');
  ok(reqs.filter((x) => x.other).length === 0, `A no request went anywhere but the mocked API (${reqs.filter((x) => x.other).map((x) => x.other).join(', ') || 'none'})`);
  await ctx.close();

  // ---------- B. Shapes 9ba334a could leave in storage (N-1), dropped on load ----------
  console.log('\n## B. A stored Workspace ID that holds a key after other text');
  const typed = WSKEY.slice(0, 6) + WSKEY.slice(7); // O-1: typed one character at a time, the 7th refused
  const shapes = [
    ['B1 "ws1" + key (N-1 3b)', { workspaceId: `ws1${WSKEY}`, model: 'claude-opus-5-5', effort: 'high' }, { workspaceId: '', model: 'claude-opus-5-5', effort: 'high' }],
    ['B2 "wrkspc_01ab" + key (119 chars)', { workspaceId: `wrkspc_01ab${WSKEY}`, model: 'claude-haiku-5-5', effort: 'low' }, { workspaceId: '', model: 'claude-haiku-5-5', effort: 'low' }],
    ['B3 key + "ws1" with spaces', { workspaceId: ` ${WSKEY}ws1 `, model: 'claude-opus-5-5', effort: 'low' }, { workspaceId: '', model: 'claude-opus-5-5', effort: 'low' }],
    ['B4 ANTHROPIC_API_KEY= line', { workspaceId: `ANTHROPIC_API_KEY=${WSKEY}`, model: 'claude-opus-5-5', effort: 'high' }, { workspaceId: '', model: 'claude-opus-5-5', effort: 'high' }],
    ['B5 valid ID (control)', { workspaceId: ID, model: 'claude-opus-5-5', effort: 'high' }, { workspaceId: ID, model: 'claude-opus-5-5', effort: 'high' }],
  ];
  for (const [label, seed, want] of shapes) {
    const { ctx: c2, reqs: q2, probe: pr } = await open('stored-' + label.slice(0, 2));
    await pr.evaluate((s) => localStorage.setItem('qalam.claude.v1', JSON.stringify(s)), seed);
    await sleep(2000);
    const q = await c2.newPage();
    await q.goto(`${APP}#/settings`);
    await ready(q);
    const got = await v1(q);
    ok(JSON.stringify(got) === JSON.stringify(want), `${label}: stored after open ${JSON.stringify(got)}`);
    const s = await probeSees(pr);
    ok(!hasFrag(s.stores), `${label}: the probe in another folder reads no key fragment after Qalam opens`);
    ok((await q.getByPlaceholder('wrkspc_…').inputValue()) === want.workspaceId && (await q.locator('select').first().inputValue()) === want.model, `${label}: Settings shows workspace ${JSON.stringify(want.workspaceId)} and model ${want.model}`);
    await q.getByPlaceholder('sk-ant-api…').fill(KEY);
    const rr = await testConn(q, q2);
    const h = rr && rr.headers['anthropic-workspace-id'];
    ok(want.workspaceId ? h === want.workspaceId : h === undefined, `${label}: Test connection workspace header ${JSON.stringify(h)}`);
    await c2.close();
  }
  {
    // O-1 shape, for the record: not a key by looksLikeKey, so it is kept.
    const { ctx: c2, probe: pr } = await open('stored-O1');
    await pr.evaluate((s) => localStorage.setItem('qalam.claude.v1', JSON.stringify(s)), { workspaceId: typed, model: 'claude-opus-5-5', effort: 'high' });
    await sleep(2000);
    const q = await c2.newPage();
    await q.goto(`${APP}#/settings`);
    await ready(q);
    info(`B6 O-1 shape (the key less its 7th character, ${typed.length} chars) after open: kept ${(await v1(q)).workspaceId === typed}`);
    await c2.close();
  }

  // ---------- C. A progress file whose workspaceId holds a key after other text ----------
  console.log('\n## C. Loading a progress file');
  for (const [label, wsv] of [['C1 "ws1" + key', `ws1${WSKEY}`], ['C2 "wrkspc_01ab" + key', `wrkspc_01ab${WSKEY}`]]) {
    const { ctx: c3 } = await open('backup-' + label.slice(0, 2));
    const q = await c3.newPage();
    await q.goto(`${APP}#/settings`);
    await ready(q);
    await q.getByPlaceholder('wrkspc_…').fill('wrkspc_01IVVR3before');
    const [download] = await Promise.all([q.waitForEvent('download'), q.getByRole('button', { name: 'Save my progress' }).click()]);
    const file = JSON.parse(fs.readFileSync(await download.path(), 'utf8'));
    file.claude = { workspaceId: wsv, model: 'claude-opus-5-5', effort: 'high' };
    await q.locator('input[type=file]').setInputFiles({ name: 'ws.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
    await q.getByRole('button', { name: 'Replace my progress' }).click();
    await q.getByRole('status').filter({ hasText: 'Loaded' }).waitFor();
    const st = await v1(q);
    ok(st.workspaceId === 'wrkspc_01IVVR3before' && st.model === 'claude-opus-5-5' && st.effort === 'high', `${label}: after load ${JSON.stringify(st)}`);
    ok(!hasFrag(await dump(q)), `${label}: no store holds any of the key`);
    await c3.close();
  }
  console.log(`\nfails ${fails}`);
  process.exit(fails ? 1 : 0);
})().catch((e) => {
  console.error('ERROR', e);
  process.exit(2);
});
