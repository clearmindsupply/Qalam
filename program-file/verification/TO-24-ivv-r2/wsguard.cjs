// IV&V r2 (TO-24): the Workspace ID guard. Fake keys only; api.anthropic.com is mocked, every other
// http(s) request is aborted. Usage: node wsguard.cjs <appDir> <probeDir> <profileRoot>
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const fs = require('node:fs');
const [, , appDir, probeDir, profRoot] = process.argv;
const APP = `file://${appDir}/index.html`;
const PROBE = `file://${probeDir}/probe.html`;
const body95 = (tag) => (tag + 'Qx7Lm2Pz9Rt4Vw8Yb3Nc6Hd1Kf5Gj0'.repeat(4)).slice(0, 95);
const mk = (tag) => `sk-ant-api03-${body95(tag)}`; // 108 characters, the shape of a real key
const KEY = mk('IVVR2APIKEY');
const WSKEY = mk('IVVR2WSPASTE');
let fails = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}`);
  if (!cond) fails++;
};
const info = (msg) => console.log(`INFO  ${msg}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ctxFor(name) {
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
  return { ctx, reqs };
}
const ready = (p) => p.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
const v1 = (p) => p.evaluate(() => localStorage.getItem('qalam.claude.v1'));
const everything = (p) => p.evaluate(() => [localStorage, sessionStorage].flatMap((s) => Object.keys(s).map((k) => `${k}=${s.getItem(k)}`)).join('\n'));
const ws = (p) => p.getByPlaceholder('wrkspc_…');
const keyField = (p) => p.getByPlaceholder('sk-ant-api…');
const NOTE_BAD = 'That looks like an API key. Paste it in the API key field.';
const NOTE_OK = 'Needed only for keys that are not scoped to a single workspace.';
async function testConn(p, reqs) {
  const n = reqs.length;
  await p.getByRole('button', { name: 'Test connection' }).click();
  await p.getByText('Connected. Claude replied').waitFor({ timeout: 15000 });
  return reqs[reqs.length - 1] && reqs.length > n ? reqs[reqs.length - 1] : null;
}

(async () => {
  // ---------- 1. Pasted into the field: not stored, note shown ----------
  {
    console.log('\n## 1. A key pasted into an empty Workspace ID field');
    const { ctx, reqs } = await ctxFor('paste');
    const probe = await ctx.newPage();
    await probe.goto(PROBE);
    const p = await ctx.newPage();
    await p.goto(`${APP}#/settings`);
    await ready(p);
    info(`qalam.claude.v1 before: ${await v1(p)}`);
    // 1a: fill (one input event holding the whole value)
    await ws(p).fill(WSKEY);
    await sleep(300);
    ok((await p.getByRole('alert').textContent()) === NOTE_BAD, `1a fill: alert reads "${NOTE_BAD}"`);
    ok((await ws(p).inputValue()) === '', '1a fill: the field reads empty');
    ok(!(await everything(p)).includes('IVVR2WSPASTE'), '1a fill: no localStorage or sessionStorage value holds it');
    info(`1a qalam.claude.v1: ${await v1(p)}`);
    // 1b: a real clipboard paste (Ctrl+V) into the empty field
    await p.evaluate(async (k) => {
      const t = document.createElement('textarea');
      t.id = 'ivv-clip';
      t.value = k;
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }, WSKEY);
    await ws(p).click();
    await p.keyboard.press('Control+A');
    await p.keyboard.press('Delete');
    await p.keyboard.press('Control+V');
    await sleep(300);
    const alertTxt = await p.getByRole('alert').textContent().catch(() => '(no alert)');
    info(`1b Ctrl+V: alert ${JSON.stringify(alertTxt)}; field ${JSON.stringify(await ws(p).inputValue())}`);
    ok(!(await everything(p)).includes('IVVR2WSPASTE'), '1b Ctrl+V: no store holds it');
    // 1c: inserted at the caret as one piece (what a paste or the touch keyboard does)
    await ws(p).click();
    await p.keyboard.insertText(WSKEY);
    await sleep(300);
    ok((await p.getByRole('alert').count()) === 1 && (await ws(p).inputValue()) === '', '1c insertText: alert shown, field empty');
    ok(!(await everything(p)).includes('IVVR2WSPASTE'), '1c insertText: no store holds it');
    // The probe saw no storage write holding it.
    const seen = await probe.evaluate(() => window.seen);
    ok(!seen.some((s) => (s.v || '').includes('IVVR2WSPASTE')), `probe in another folder saw ${seen.length} storage events, none holding the pasted key`);
    // The key in the right field, then Test connection: no workspace header.
    await keyField(p).fill(KEY);
    const r = await testConn(p, reqs);
    ok(r && r.headers.authorization === `Bearer ${KEY}`, '1 Test connection: authorization carries the API key');
    ok(r && !('anthropic-workspace-id' in r.headers), `1 Test connection: no anthropic-workspace-id header (headers: ${r ? Object.keys(r.headers).join(',') : 'none'})`);
    ok(r && !JSON.stringify(r).includes('IVVR2WSPASTE'), '1 Test connection: the pasted value is in no header or body');
    // Reload: the note goes back to normal, the field is empty.
    await p.reload();
    await ready(p);
    ok((await ws(p).inputValue()) === '' && (await p.getByText(NOTE_OK).count()) === 1, '1 reload: field empty, the usual note shown');
    await ctx.close();
  }

  // ---------- 2. A valid workspace ID: still stored and sent ----------
  {
    console.log('\n## 2. A valid workspace ID');
    const { ctx, reqs } = await ctxFor('valid');
    const p = await ctx.newPage();
    await p.goto(`${APP}#/settings`);
    await ready(p);
    await ws(p).fill(WSKEY); // first the mistake, so the alert is up
    const ID = 'wrkspc_01IVVR2validWorkspace9';
    await ws(p).fill(ID);
    await sleep(300);
    ok((await p.getByRole('alert').count()) === 0 && (await p.getByText(NOTE_OK).count()) === 1, '2 after a valid ID the alert is gone and the usual note is back');
    ok(JSON.parse(await v1(p)).workspaceId === ID, `2 stored at once: ${await v1(p)}`);
    await keyField(p).fill(KEY);
    let r = await testConn(p, reqs);
    ok(r && r.headers['anthropic-workspace-id'] === ID, `2 Test connection sends anthropic-workspace-id: ${r && r.headers['anthropic-workspace-id']}`);
    await p.reload();
    await ready(p);
    ok((await ws(p).inputValue()) === ID, '2 after reload the field shows the ID');
    ok(JSON.parse(await v1(p)).workspaceId === ID, '2 after reload qalam.claude.v1 still holds the ID');
    await keyField(p).fill(KEY);
    r = await testConn(p, reqs);
    ok(r && r.headers['anthropic-workspace-id'] === ID, '2 after reload Test connection still sends it');
    // Edge cases of the guard, measured and reported.
    console.log('\n## 3. Edge cases of the guard');
    // 3a: paste after an existing ID (caret at the end)
    await ws(p).click();
    await p.keyboard.press('End');
    await p.keyboard.insertText(WSKEY);
    await sleep(300);
    const after3a = await ws(p).inputValue();
    const st3a = await v1(p);
    info(`3a key pasted after "${ID}" (${ID.length + WSKEY.length} chars): field ${after3a.length} chars, alert ${await p.getByRole('alert').count()}, stored holds key ${st3a.includes('IVVR2WSPASTE')}`);
    r = await testConn(p, reqs);
    info(`3a Test connection: anthropic-workspace-id holds the pasted key ${!!(r && (r.headers['anthropic-workspace-id'] || '').includes('IVVR2WSPASTE'))}`);
    await p.reload();
    await ready(p);
    info(`3a after reload: stored holds key ${(await v1(p)).includes('IVVR2WSPASTE')}; field ${(await ws(p).inputValue()).length} chars`);
    // 3b: short ID + key, total under 128
    await ws(p).fill('ws1');
    await ws(p).click();
    await p.keyboard.press('End');
    await p.keyboard.insertText(WSKEY);
    await sleep(300);
    info(`3b key pasted after "ws1" (${3 + WSKEY.length} chars): alert ${await p.getByRole('alert').count()}, stored holds key ${(await v1(p)).includes('IVVR2WSPASTE')}`);
    await p.reload();
    await ready(p);
    const st3b = await v1(p);
    info(`3b after reload: stored holds key ${st3b.includes('IVVR2WSPASTE')}; field ${(await ws(p).inputValue()).length} chars`);
    await keyField(p).fill(KEY);
    r = await testConn(p, reqs);
    info(`3b after reload, Test connection: anthropic-workspace-id holds the pasted key ${!!(r && (r.headers['anthropic-workspace-id'] || '').includes('IVVR2WSPASTE'))}`);
    // 3c: a line copied from an env file
    await ws(p).fill(`ANTHROPIC_API_KEY=${WSKEY}`);
    await sleep(300);
    info(`3c "ANTHROPIC_API_KEY=<key>" pasted: alert ${await p.getByRole('alert').count()}, stored holds key ${(await v1(p)).includes('IVVR2WSPASTE')}`);
    await p.reload();
    await ready(p);
    info(`3c after reload: stored holds key ${(await v1(p)).includes('IVVR2WSPASTE')}`);
    // 3d: typed one character at a time
    await ws(p).fill('');
    await ws(p).pressSequentially(WSKEY, { delay: 5 });
    await sleep(300);
    const typed = JSON.parse(await v1(p)).workspaceId;
    info(`3d typed one character at a time: field ${(await ws(p).inputValue()).length} chars, alert ${await p.getByRole('alert').count()}, stored ${JSON.stringify(typed.slice(0, 24))}... (${typed.length} chars), equals the key less its 7th character ${typed === WSKEY.slice(0, 6) + WSKEY.slice(7)}`);
    await p.reload();
    await ready(p);
    info(`3d after reload: stored holds the typed key ${(await v1(p)).includes('IVVR2WSPASTE')}`);
    await ws(p).fill('');
    await ctx.close();
  }

  // ---------- 4. A stored key in workspaceId: dropped on load, other options kept ----------
  console.log('\n## 4. A key already stored as the Workspace ID');
  const shapes = [
    ['plain', { workspaceId: WSKEY, model: 'claude-opus-5-5', effort: 'high' }, { workspaceId: '', model: 'claude-opus-5-5', effort: 'high' }],
    ['leading space', { workspaceId: ` ${WSKEY}`, model: 'claude-haiku-5-5', effort: 'low' }, { workspaceId: '', model: 'claude-haiku-5-5', effort: 'low' }],
    [
      'build 2 shape with a key in both fields',
      { apiKey: KEY, remember: true, workspaceId: WSKEY, model: 'claude-opus-5-5', effort: 'low' },
      { workspaceId: '', model: 'claude-opus-5-5', effort: 'low' },
    ],
    ['valid ID (control)', { workspaceId: 'wrkspc_01IVVR2keep', model: 'claude-opus-5-5', effort: 'high' }, { workspaceId: 'wrkspc_01IVVR2keep', model: 'claude-opus-5-5', effort: 'high' }],
  ];
  for (const [label, seed, want] of shapes) {
    const { ctx, reqs } = await ctxFor('stored-' + label.replace(/\W+/g, '-'));
    const probe = await ctx.newPage();
    await probe.goto(PROBE);
    await probe.evaluate((s) => localStorage.setItem('qalam.claude.v1', JSON.stringify(s)), seed);
    // A renderer commits its localStorage writes to the browser process after a short delay; wait so
    // a new page reads the seed (a fresh page read null once under load without this wait).
    await sleep(2000);
    const p = await ctx.newPage();
    await p.goto(`${APP}#/settings`);
    await ready(p);
    const got = JSON.parse(await v1(p));
    ok(JSON.stringify(got) === JSON.stringify(want), `4 ${label}: stored after load ${JSON.stringify(got)}`);
    ok(!(await everything(probe)).includes('sk-ant-'), `4 ${label}: the probe in another folder reads no key in either store`);
    const shownModel = await p.locator('select').first().inputValue();
    const depth = await p.getByRole('radio', { checked: true, name: /Quick|Standard|Thorough/ }).textContent();
    ok(shownModel === want.model && (await ws(p).inputValue()) === want.workspaceId && (await keyField(p).inputValue()) === '', `4 ${label}: Settings shows model ${shownModel}, depth ${depth}, workspace "${await ws(p).inputValue()}", empty key field`);
    ok((await p.getByRole('alert').count()) === 0, `4 ${label}: no alert on load`);
    await keyField(p).fill(KEY);
    const r = await testConn(p, reqs);
    const wsh = r && r.headers['anthropic-workspace-id'];
    ok(want.workspaceId ? wsh === want.workspaceId : wsh === undefined, `4 ${label}: Test connection workspace header ${JSON.stringify(wsh)}; model in body ${r && JSON.parse(r.body).model}`);
    await ctx.close();
  }

  // ---------- 5. A progress file with a key as the workspace ID ----------
  {
    console.log('\n## 5. Loading a progress file whose workspaceId is a key');
    const { ctx } = await ctxFor('backup');
    const p = await ctx.newPage();
    await p.goto(`${APP}#/settings`);
    await ready(p);
    await ws(p).fill('wrkspc_01IVVR2before');
    const [download] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Save my progress' }).click()]);
    const file = JSON.parse(fs.readFileSync(await download.path(), 'utf8'));
    file.claude = { workspaceId: WSKEY, model: 'claude-opus-5-5', effort: 'high' };
    await p.locator('input[type=file]').setInputFiles({ name: 'ws.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
    await p.getByRole('button', { name: 'Replace my progress' }).click();
    await p.getByRole('status').filter({ hasText: 'Loaded' }).waitFor();
    const st = JSON.parse(await v1(p));
    ok(st.workspaceId === 'wrkspc_01IVVR2before' && st.model === 'claude-opus-5-5' && st.effort === 'high', `5 after load: ${JSON.stringify(st)}`);
    ok(!(await everything(p)).includes('IVVR2WSPASTE'), '5 no store holds the key from the file');
    await ctx.close();
  }
  console.log(`\nfails ${fails}`);
  process.exit(fails ? 1 : 0);
})().catch((e) => {
  console.error('ERROR', e);
  process.exit(2);
});
