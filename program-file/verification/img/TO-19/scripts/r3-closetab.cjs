// IV&V TO-19 round 3: close only Qalam while the browser keeps running (another window stays open, as with
// other Edge windows or Edge's background mode), with or without clearing the key field first. Prints
// every profile file that holds the fake key at each step, then after a full browser close and a restart.
// Usage: xvfb-run -a node r3-closetab.cjs <restore_on_startup 1|5> <launch app|tab> <clear|keep> <relaunch app|plain>
const L = require('./r3-lib.cjs');
const [mode, launch, what, relaunch] = process.argv.slice(2);
const dir = `/tmp/ivv19r3/close-${mode}-${launch}-${what}-${relaunch}`;
const PORT = 9300 + Math.floor(Math.random() * 600);
const log = (...a) => console.log(...a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))));

(async () => {
  L.makeProfile(dir, mode);
  let proc = L.start(dir, PORT, launch === 'app' ? [`--app=${L.APP}`] : [L.APP]);
  let b = await L.connect(PORT);
  await L.sleep(2000);
  const p = L.qalamPage(b);
  // A second, ordinary window that stays open after Qalam closes.
  const s = await b.newBrowserCDPSession();
  await s.send('Target.createTarget', { url: 'about:blank', newWindow: true });
  await L.sleep(1000);
  await p.evaluate(() => (location.hash = '#/settings'));
  await p.getByPlaceholder('sk-ant-api…').fill(L.KEY);
  await L.sleep(12000);
  log('pasted:', await L.state(p), 'disk:', L.scan(dir));
  if (what === 'clear') {
    await p.getByPlaceholder('sk-ant-api…').fill('');
    await L.sleep(12000);
    log('cleared:', await L.state(p), 'disk:', L.scan(dir));
  }
  await p.close({ runBeforeUnload: false });
  await L.sleep(15000);
  log('Qalam closed, browser still open, +15s disk:', L.scan(dir), 'pages:', await L.pages(b));
  await L.sleep(45000);
  log('Qalam closed, browser still open, +60s disk:', L.scan(dir));
  await L.stop(b, proc);
  log('browser closed, disk:', L.scan(dir));
  proc = L.start(dir, PORT, relaunch === 'app' ? [`--app=${L.APP}`] : []);
  b = await L.connect(PORT);
  await L.sleep(6000);
  log(`run 2 (${relaunch}) after 6s:`, await L.pages(b), 'disk:', L.scan(dir));
  await L.stop(b, proc);
  log('run 2 closed, disk:', L.scan(dir));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
