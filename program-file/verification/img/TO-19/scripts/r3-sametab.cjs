// IV&V TO-19 round 3: what other HTML files opened from disk can read, in a real browser with its default
// back-forward cache. (a) another file opened in the Qalam tab itself while the key is there; (b) a new
// open of Qalam in that same tab (navigate); (c) Back to Qalam (back_forward) and Forward again; (d) a
// second tab and a new window opened on another file while Qalam holds the key.
// Usage: xvfb-run -a node r3-sametab.cjs <launch app|tab>
const L = require('./r3-lib.cjs');
const fs = require('fs');
const [launch] = process.argv.slice(2);
const dir = `/tmp/ivv19r3/same-${launch}`;
const PORT = 9300 + Math.floor(Math.random() * 600);
const OTHER = 'file:///tmp/ivv19r3/other.html';
const log = (...a) => console.log(...a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))));

(async () => {
  fs.writeFileSync(
    '/tmp/ivv19r3/other.html',
    '<!doctype html><title>other</title><script>document.title = "read:" + sessionStorage.getItem("qalam.claude.key");' +
      'window.addEventListener("pageshow", (e) => (document.title += e.persisted ? " (bfcache)" : ""));</script>',
  );
  L.makeProfile(dir, 5);
  const proc = L.start(dir, PORT, launch === 'app' ? [`--app=${L.APP}`] : [L.APP]);
  const b = await L.connect(PORT);
  await L.sleep(2000);
  const p = L.qalamPage(b);
  const toSettings = () => p.evaluate(() => (location.hash = '#/settings'));
  await toSettings();
  await p.getByPlaceholder('sk-ant-api…').fill(L.KEY);
  log('Qalam with key:', await L.state(p));
  // (d) another tab and another window on a different file, while Qalam holds the key.
  const tab = await p.context().newPage();
  await tab.goto(OTHER);
  log('other file in a new tab reads:', L.show((await tab.title()).replace('read:', '')));
  await tab.close();
  // (a) the other file opened in the Qalam tab itself.
  await p.goto(OTHER);
  log('other file in the Qalam tab reads:', (await p.title()).replace(L.KEY, 'FAKE KEY'));
  // (c) Back to Qalam.
  await p.goBack();
  await L.loaded(p);
  log('Back to Qalam:', await L.state(p));
  await p.goForward();
  log('Forward to the other file reads:', (await p.title()).replace(L.KEY, 'FAKE KEY'));
  // (b) a new open of Qalam in the same tab after the key is back.
  await p.goBack();
  await L.loaded(p);
  await toSettings();
  await p.getByPlaceholder('sk-ant-api…').fill(L.KEY);
  await p.goto('about:blank');
  await p.goto(L.APP);
  await L.loaded(p);
  log('New open of Qalam in the same tab:', await L.state(p));
  await L.stop(b, proc);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
