// IV&V TO-30D: spec 7.2 reserve. Compare the answer line's height with every slot a word (what the
// reserve measures) against every slot a blank (recall and listen items before any word is set).
import { createRequire } from 'node:module';
const require = createRequire('/home/claude/qalam/package.json');
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const out = [];
const sentences = {
  'm1 6w': ['مرحبا', 'اسمي', 'آدم', 'أنا', 'من', 'أمريكا'],
  'ak 7w': ['درست', 'التجارة', 'في', 'جامعة', 'القاهرة', 'السنة', 'الماضية'],
  'short 8w': ['هل', 'في', 'هذا', 'البيت', 'من', 'أين', 'هو', 'لا'],
};
for (const [f, w, h] of [['01-write-word-2-390.html', 390, 844], ['01-write-word-2-1368.html', 1368, 912]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto('file:///home/claude/qalam/program-file/baseline/flow/' + f);
  await page.waitForTimeout(600);
  for (const [name, words] of Object.entries(sentences)) {
    const r = await page.evaluate((words) => {
      const ol = document.querySelector('.answer-line');
      const mk = (kind) => {
        const m = ol.cloneNode(false); m.style.minHeight = '0'; m.style.position = 'absolute'; m.style.visibility = 'hidden'; m.style.left = '0'; m.style.right = '0';
        words.forEach((wd) => { const li = document.createElement('li');
          if (kind === 'word') { li.className = 'aword is-set'; li.innerHTML = '<span class="aword-btn"><bdi lang="ar">' + wd + '</bdi></span>'; }
          else { li.className = 'aword is-todo'; li.innerHTML = '<span class="aword-blank"></span>'; }
          m.appendChild(li); });
        ol.parentElement.appendChild(m); const hh = m.getBoundingClientRect().height; m.remove(); return Math.round(hh);
      };
      return { words: mk('word'), blanks: mk('blank') };
    }, words);
    out.push({ f, name, ...r });
  }
  await page.close();
}
await browser.close();
console.log(JSON.stringify(out));
