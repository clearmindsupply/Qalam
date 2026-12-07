// IV&V TO-19 round 3: screenshot of the Qalam tab that Chrome restores with "Continue where you left off"
// after the fake key was pasted in the previous session (Show clicked, so an empty field is visible as such).
// Usage: xvfb-run -a node r3-shot.cjs
const L = require('./r3-lib.cjs');
const dir = '/tmp/ivv19r3/shot';
const PORT = 9300 + Math.floor(Math.random() * 600);
(async () => {
  L.makeProfile(dir, 1);
  let proc = L.start(dir, PORT, [L.APP]);
  let b = await L.connect(PORT);
  await L.sleep(2000);
  const p = L.qalamPage(b);
  await p.evaluate(() => (location.hash = '#/settings'));
  await p.getByPlaceholder('sk-ant-api…').fill(L.KEY);
  await L.sleep(12000);
  await L.stop(b, proc);
  proc = L.start(dir, PORT, []);
  b = await L.connect(PORT);
  await L.sleep(6000);
  const q = L.qalamPage(b);
  console.log('restored:', JSON.stringify(await L.state(q)));
  await q.getByRole('button', { name: 'Show' }).first().click();
  await q.getByPlaceholder('sk-ant-api…').scrollIntoViewIfNeeded();
  await q.screenshot({ path: '/home/claude/qalam/program-file/verification/img/TO-19/shot-r3-restored-tab.png' });
  console.log('screenshot saved');
  await L.stop(b, proc);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
