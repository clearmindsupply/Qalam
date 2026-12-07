// IV&V TO-19 round 3: with "Continue where you left off", how long the key's bytes stay in the profile after
// the restored Qalam tab deletes the key at load. Copies the SessionStorage files 8 s into run 2 for a
// sqlite look, scans again at 90 s, then closes. Usage: xvfb-run -a node r3-hold.cjs <launch app|tab>
const L = require('./r3-lib.cjs');
const fs = require('fs');
const [launch] = process.argv.slice(2);
const dir = `/tmp/ivv19r3/hold-${launch}`;
const snap = `/tmp/ivv19r3/snap-${launch}`;
const PORT = 9300 + Math.floor(Math.random() * 600);
const log = (...a) => console.log(...a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))));
(async () => {
  L.makeProfile(dir, 1);
  let proc = L.start(dir, PORT, launch === 'app' ? [`--app=${L.APP}`] : [L.APP]);
  let b = await L.connect(PORT);
  await L.sleep(2000);
  const p = L.qalamPage(b);
  await p.evaluate(() => (location.hash = '#/settings'));
  await p.getByPlaceholder('sk-ant-api…').fill(L.KEY);
  await L.sleep(12000);
  await L.stop(b, proc);
  log('run 1 closed, disk:', L.scan(dir));
  proc = L.start(dir, PORT, []);
  b = await L.connect(PORT);
  await L.sleep(8000);
  log('run 2 at 8 s:', await L.pages(b), 'disk:', L.scan(dir));
  fs.rmSync(snap, { recursive: true, force: true });
  fs.mkdirSync(snap);
  for (const f of fs.readdirSync(dir + '/Default')) if (f.startsWith('SessionStorage')) fs.copyFileSync(`${dir}/Default/${f}`, `${snap}/${f}`);
  log('copied:', fs.readdirSync(snap).map((f) => `${f} ${fs.statSync(`${snap}/${f}`).size}`));
  await L.sleep(82000);
  log('run 2 at 90 s, disk:', L.scan(dir));
  await L.stop(b, proc);
  log('run 2 closed, disk:', L.scan(dir));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
