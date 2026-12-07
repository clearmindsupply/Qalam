// IV&V TO-19 round 3: R-47 in a real browser. Run 1 opens Qalam (app mode as the installer shortcut does,
// or a normal tab from disk), checks the first open, pastes the fake key, optionally reloads, clears the
// field or clicks Show, then closes the browser. Later runs start it again as a plain start or through the
// shortcut. Every step prints the navigation type, sessionStorage, the Settings field, and every profile
// file that holds the key (ASCII or UTF-16LE).
// Usage: xvfb-run -a node r3-key.cjs <restore_on_startup 1|5> <launch app|tab> <opts: none|reload|clear|show, comma list> <wait s> <relaunch app|plain>...
const L = require('./r3-lib.cjs');
const [mode, launch, opts, wait, ...relaunches] = process.argv.slice(2);
const o = new Set(opts.split(','));
const dir = `/tmp/ivv19r3/key-${mode}-${launch}-${opts.replace(/,/g, '+')}-${relaunches.join('-')}`;
const PORT = 9300 + Math.floor(Math.random() * 600);
const log = (...a) => console.log(...a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))));

(async () => {
  L.makeProfile(dir, mode);
  let proc = L.start(dir, PORT, launch === 'app' ? [`--app=${L.APP}`] : [L.APP]);
  let b = await L.connect(PORT);
  await L.sleep(2000);
  const p = L.qalamPage(b);
  log('run 1 first open:', await L.state(p));
  await p.getByPlaceholder('sk-ant-api…').fill(L.KEY);
  await L.sleep(12000);
  log('run 1 pasted:', await L.state(p), 'disk:', L.scan(dir));
  if (o.has('reload')) {
    await p.reload();
    await L.loaded(p);
    log('run 1 after reload:', await L.state(p));
    await p.reload();
    await L.loaded(p);
    log('run 1 after 2nd reload:', await L.state(p));
    await L.sleep(12000);
    log('run 1 after reloads, disk:', L.scan(dir));
  }
  if (o.has('clear')) {
    await p.getByPlaceholder('sk-ant-api…').fill('');
    await L.sleep(12000);
    log('run 1 cleared:', await L.state(p), 'disk:', L.scan(dir));
  }
  if (o.has('show')) {
    await p.getByRole('button', { name: 'Show' }).first().click();
    await L.sleep(12000);
    log('run 1 Show clicked:', await L.state(p), 'disk:', L.scan(dir));
  }
  await L.stop(b, proc);
  log('run 1 closed, disk:', L.scan(dir));
  let n = 2;
  for (const relaunch of relaunches) {
    proc = L.start(dir, PORT, relaunch === 'app' ? [`--app=${L.APP}`] : []);
    b = await L.connect(PORT);
    await L.sleep(Number(wait) * 1000);
    log(`run ${n} (${relaunch}) after ${wait}s:`, await L.pages(b), 'disk:', L.scan(dir));
    await L.sleep(12000);
    log(`run ${n} +12s disk:`, L.scan(dir));
    await L.stop(b, proc);
    log(`run ${n} closed, disk:`, L.scan(dir));
    n++;
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
