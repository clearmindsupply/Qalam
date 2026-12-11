// Pass 2 and 3 of the flow mockups (TO-30D). Reads capture.json (pass 1, the real app's markup and font
// data), composes one static HTML page per state and size from the app's own markup and CSS (app.css)
// plus the spec's CSS (flow.css), then screenshots each page in the system Chrome at its size.
// Mock ink is the font's skeleton (the same strokes tests/e2e writes with), scaled 1.12 like a learner's
// hand and drawn with perfect-freehand using the app's own pen options (src/ink/render.ts).
// Run from the repo root: node program-file/baseline/flow/tools/compose.mjs
import { chromium } from 'playwright-core';
import { getStroke } from 'perfect-freehand';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const DIR = resolve('program-file/baseline/flow');
const cap = JSON.parse(readFileSync(`${DIR}/tools/capture.json`, 'utf8'));

const INK = '#1C2541';
const MARGIN = 40; // src/writing/layout.ts MARGIN: the red margin line, on the right for Arabic
const HAND = 1.15; // mock handwriting is 15 percent larger than print, slanted and a little off the line
const GAP_HAND = 0.45; // mock spacing between handwritten words, in F
const ROOM = 1.3; // spec: room a handwritten word needs, as a multiple of its print width
const GAP = 0.3; // spec: gap before the next word, in F

/** The flow line's geometry for a pad of width W at word size F (spec section 2.2). */
function line(W, F, m, narrow) {
  const top = Math.round(0.5 * F);
  const baseline = Math.round(top + m.ascent * F);
  const descender = Math.round(baseline + m.descent * F);
  const cue = Math.round(descender + 0.12 * F);
  const H = Math.ceil((2.4 * F) / 2) * 2;
  return { W, F, H, top, baseline, body: Math.round(baseline - m.body * F), descender, cue, marginX: W - MARGIN, inset: narrow ? 12 : 24, first: W - MARGIN - Math.round(0.2 * F) };
}

function guides(L) {
  const y = (v) => Math.round(v) + 0.5;
  const ln = (v, color, w, dash) => `<line x1="0" x2="${L.W}" y1="${y(v)}" y2="${y(v)}" stroke="${color}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  return `<svg class="mock-guides" viewBox="0 0 ${L.W} ${L.H}" aria-hidden="true">
<line x1="${L.marginX + 0.5}" x2="${L.marginX + 0.5}" y1="0" y2="${L.H}" stroke="rgba(192, 57, 43, 0.35)" stroke-width="1.5"/>
${ln(L.top, 'rgba(84, 140, 122, 0.55)', 1, '7 7')}${ln(L.descender, 'rgba(84, 140, 122, 0.55)', 1, '7 7')}${ln(L.body, 'rgba(84, 140, 122, 0.32)', 1, '2 6')}${ln(L.baseline, 'rgba(28, 37, 65, 0.55)', 2, '')}
</svg>`;
}

/** Mock ink for a word whose first stroke starts at x = right (pad px), sitting on the line. */
function inkFor(font, word, right, L, { parts, dots = true, seed = 0 } = {}) {
  const sk = font.words[word].skeleton;
  const k = (HAND * L.F) / font.skF; // the skeleton is taken at 208 px, where it is whole (F-9)
  const all = sk.parts.flat();
  const x1 = Math.max(...all.map((p) => p.x));
  const T = (p) => {
    const y0 = (p.y - sk.layout.baseline) * k;
    const x = right - (x1 - p.x) * k - y0 * 0.1;
    const y = L.baseline + 4 + y0 + (right - x) * 0.025;
    return [x + 3 * Math.sin((y + seed) / 17), y + 2.4 * Math.sin((x + seed) / 23)];
  };
  let use = sk.parts.filter((p) => dots || p.length > 1);
  if (parts) use = use.slice(0, parts);
  const strokes = use.map((part) => {
    const pts = part.length === 1 ? [T(part[0]), T({ x: part[0].x - 3, y: part[0].y + 2 })] : part.filter((_, i) => i % 4 === 0).map(T);
    return pts.map(([x, y], i) => [x, y, 0.55 + 0.12 * Math.sin(i / 6 + seed)]);
  });
  const xs = strokes.flat().map((p) => p[0]),
    ys = strokes.flat().map((p) => p[1]);
  const box = { x0: Math.min(...xs) - 4, x1: Math.max(...xs) + 4, y0: Math.min(...ys) - 4, y1: Math.max(...ys) + 4 };
  const d = strokes
    .map((pts) => {
      const o = getStroke(pts, { size: 8, thinning: 0.55, smoothing: 0.5, streamline: 0.4, simulatePressure: false, last: true, start: { cap: true, taper: 0 }, end: { cap: true, taper: 0 } });
      if (!o.length) return '';
      const s = ['M', o[0][0].toFixed(1), o[0][1].toFixed(1), 'Q'];
      for (let i = 0; i < o.length; i++) {
        const [a, b] = o[i],
          [c, e] = o[(i + 1) % o.length];
        s.push(a.toFixed(1), b.toFixed(1), ((a + c) / 2).toFixed(1), ((b + e) / 2).toFixed(1));
      }
      return s.join(' ') + ' Z';
    })
    .join(' ');
  // The model as the scorer lays it over the ink (drawFeedback: the reference mapped onto the ink).
  const model = { x: sk.layout.centerX, y: sk.layout.baseline, size: sk.layout.fontSize, transform: `translate(${right} ${L.baseline + 4}) scale(${k}) translate(${-x1} ${-sk.layout.baseline})` };
  const dotPts = sk.parts.filter((p) => p.length === 1).map((p) => T(p[0]));
  return { d, box, model, dotPts };
}

const printBox = (font, word, right, L) => {
  const w = font.words[word].width;
  return { x0: right - w, x1: right, y0: L.baseline - 1.15 * L.F, y1: L.baseline + 0.55 * L.F, w };
};

/** A set word on the line: its print (and, mid-sweep, its ink) in one box (spec 3.1). */
function setWord(font, word, L, { ink, right, cls = '', style = '', inner = '' }) {
  const p = printBox(font, word, right, L);
  const b = ink ? { x0: Math.min(p.x0, ink.box.x0), x1: Math.max(p.x1, ink.box.x1), y0: Math.min(p.y0, ink.box.y0), y1: Math.max(p.y1, ink.box.y1) } : p;
  const box = { x: Math.floor(b.x0 - 6), y: Math.floor(b.y0), w: Math.ceil(b.x1 - b.x0 + 12), h: Math.ceil(b.y1 - b.y0) };
  const text = `<svg class="flow-word" viewBox="0 0 ${box.w} ${box.h}" aria-hidden="true"><text x="${(p.x1 - p.w / 2 - box.x).toFixed(1)}" y="${L.baseline - box.y}" font-size="${L.F}" style="font-family: var(--ar)" text-anchor="middle" direction="rtl" fill="currentColor">${word}</text></svg>`;
  const inkOut = ink ? `<svg class="flow-ink-out" viewBox="${box.x} ${box.y} ${box.w} ${box.h}" aria-hidden="true"><path d="${ink.d}" fill="${INK}"/></svg>` : '';
  return { html: `<div class="flow-set ${cls}" style="right:${L.W - box.x - box.w}px;top:${box.y}px;width:${box.w}px;height:${box.h}px;${style}" data-word="${word}" data-print-right="${Math.round(p.x1)}">${text}${inkOut}${inner}</div>`, print: p, box };
}

const cueAt = (L, box, cls, style = '') => {
  const top = Math.min(L.H - 8, Math.max(L.cue, Math.round(box.y1 + 6)));
  return `<i class="flow-cue ${cls}" style="left:${Math.round(box.x0 + 4)}px;top:${top}px;width:${Math.round(box.x1 - box.x0 - 8)}px;${style}" aria-hidden="true"></i>`;
};
const hereAt = (L, x) => `<i class="flow-here" style="left:${Math.round(x)}px;top:${L.baseline + 1}px" aria-hidden="true"></i>`;

function pad(L, { layer = '', ink = '', over = '', label }) {
  return `<div class="inkpad pad is-flow" role="img" aria-label="${label}" style="--flow-h:${L.H}px">${guides(L)}<div class="flow-layer">${layer}</div><svg class="mock-ink" viewBox="0 0 ${L.W} ${L.H}" aria-hidden="true">${ink}</svg><svg class="mock-over" viewBox="0 0 ${L.W} ${L.H}" aria-hidden="true">${over}</svg></div>`;
}

const noNew = (h) => h.replaceAll('is-set is-new', 'is-set ');
const enableSpeak = (h) => h.replaceAll(' disabled="" title="No Arabic voice found. Add one in Settings."', '');
const toolsWith = (h, mode) => mode === 'ink' ? h.replace(/(<button type="button" class="tool") disabled="">(<svg[^]*?<\/svg> Clear)/, '$1>$2') : mode === 'locked' ? h.replace(/<button type="button" class="tool">/g, '<button type="button" class="tool" disabled="">').replace(/<button type="button" class="tool " aria-pressed="false">/g, '<button type="button" class="tool " aria-pressed="false" disabled="">') : h;
const withFlow = (bodyClass) => bodyClass.replace('write-body has-words', 'write-body has-words has-flow');

function page({ title, size, top, head, answer, padHtml, tools, bar, result, reserve }) {
  const bodyCls = withFlow(`ex-body write-body has-words ${result ? 'is-result' : ''}`);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} (${size} px)</title>
<link rel="stylesheet" href="fonts.css">
<link rel="stylesheet" href="app.css">
<link rel="stylesheet" href="flow.css">
<link rel="stylesheet" href="mock.css">
</head>
<body>
<div id="root"><div id="app-screen"><div class="runner">${top}<main class="runner-main"><div class="ex ex-write"><div class="${bodyCls}">${head}${answer}${padHtml}${tools}</div>${bar}</div></main></div></div></div>
<script>
// The answer line keeps one height for the whole item (spec 7.2): measured with every slot showing
// the longest accepted answer's word, at the current width.
(function () {
  var ol = document.querySelector('.answer-line');
  // Every accepted answer is measured with all its words showing; the tallest sets the reserve (F-6).
  var candidates = ${JSON.stringify(reserve)};
  if (!ol || !candidates.length) return;
  var box = ol.parentElement; box.style.position = 'relative';
  var clones = candidates.map(function (words) {
    var m = ol.cloneNode(false); m.className = 'answer-line answer-measure'; m.setAttribute('aria-hidden', 'true');
    words.forEach(function (w) { var li = document.createElement('li'); li.className = 'aword is-set';
      li.innerHTML = '<span class="aword-btn"><bdi lang="ar">' + w + '</bdi></span>'; m.appendChild(li); });
    box.appendChild(m); return m; });
  document.fonts.ready.then(function () {
    var h = Math.max.apply(null, clones.map(function (m) { return m.getBoundingClientRect().height; }));
    ol.style.minHeight = h + 'px'; clones.forEach(function (m) { m.remove(); }); document.body.dataset.ready = '1'; });
})();
// Replay the sweep or the feed: click the pad.
document.querySelectorAll('.pad').forEach(function (p) { p.addEventListener('click', function () {
  p.querySelectorAll('.flow-set.is-sweeping, .flow-set.is-leaving, .flow-cue.is-waiting').forEach(function (e) {
    e.querySelectorAll('*').forEach(function (k) { k.style.animationPlayState = 'running'; k.style.animationDelay = ''; });
    e.style.animationPlayState = 'running'; e.style.animationDelay = '';
    var c = e.className; e.className = ''; void e.offsetWidth; e.className = c; }); }); });
</script>
</body>
</html>
`;
}

const answerSlots = (words, set, current) =>
  `<div class="answer"><ol class="answer-line" dir="rtl" aria-label="Your answer">${words
    .map((w, i) =>
      i < set
        ? `<li class="aword is-set "><button type="button" class="aword-btn" aria-label="Word ${i + 1}: hear it"><bdi lang="ar">${w}</bdi></button></li>`
        : `<li class="aword ${i === current ? 'is-current' : 'is-todo'} "><span class="aword-blank" aria-label="Word ${i + 1}${i === current ? ', write this one next' : ''}"></span></li>`,
    )
    .join('')}</ol><p class="sr-only" role="status">${set ? `Right: ${words[set - 1]}. That is a full answer. Keep writing, or press Done.` : ''}</p></div>`;

const idleBar = (canCheck, { aside = '', done = false } = {}) =>
  `<footer class="checkbar" data-state="idle"><div class="checkbar-inner"><div class="checkbar-text ${aside ? 'has-aside' : ''}"><button type="button" class="btn btn-quiet">Skip</button>${aside}</div><div class="checkbar-actions is-idle">${
    done ? '<button type="button" class="btn btn-secondary flow-done">Done</button>' : ''
  }<button type="button" class="btn btn-primary"${canCheck ? '' : ' disabled=""'}>Check word</button></div></div></footer>`;

const files = [];
for (const tag of Object.keys(cap)) {
  const C = cap[tag];
  const narrow = C.size.w <= 760;
  const font = C.font;
  const W = C.A.boxesIdle.pad[2] - C.A.boxesIdle.pad[0];
  const L = line(W, C.size.F, font.m, narrow);
  console.log(tag, 'line', JSON.stringify(L));
  const save = (name, html) => {
    const f = `${name}-${tag}.html`;
    writeFileSync(`${DIR}/${f}`, html);
    files.push({ f, w: C.size.w, h: C.size.h, name, tag });
  };
  const A = ['مرحبا', 'اسمي', 'آدم', 'أنا', 'من', 'أمريكا'];

  // Word 1 set, word 2 written: its ink and print positions.
  const r1 = L.first;
  const ink1 = inkFor(font, 'مرحبا', r1, L, { seed: 1 });
  const s1 = setWord(font, 'مرحبا', L, { right: r1 });
  const r2 = Math.min(s1.print.x0, ink1.box.x0) - GAP_HAND * L.F;
  const ink2 = inkFor(font, 'اسمي', r2, L, { seed: 3 });

  // 01 Writing word 2 with word 1 set: pen lifted, the cue filling (60 percent of the pause).
  save(
    '01-write-word-2',
    page({
      title: 'Flow: word 2 written, check coming',
      size: tag,
      top: C.A.top,
      head: enableSpeak(C.A.head1),
      answer: noNew(C.A.answer1),
      padHtml: pad(L, {
        label: 'Writing pad. Listen and write, word 2',
        layer: s1.html + cueAt(L, ink2.box, 'is-waiting', '--fill:650ms;animation-delay:-390ms;animation-play-state:paused'),
        ink: `<path d="${ink2.d}" fill="${INK}"/>`,
      }),
      tools: toolsWith(C.A.tools, 'ink'),
      bar: idleBar(true),
      reserve: [A],
    }),
  );

  // 02 The ink-to-print moment: word 2 at 190 ms of its 380 ms sweep.
  const s2 = setWord(font, 'اسمي', L, {
    ink: ink2,
    right: r2,
    cls: 'is-sweeping',
    style: '',
    inner: '<i class="flow-caret"></i>',
  });
  const freeze = (h) => h.replace(/class="(flow-word|flow-ink-out)"/g, 'class="$1" style="animation-delay:-190ms;animation-play-state:paused"').replace('<i class="flow-caret"></i>', '<i class="flow-caret" style="animation-delay:-190ms;animation-play-state:paused"></i>');
  save(
    '02-ink-to-print',
    page({
      title: 'Flow: the line types word 2',
      size: tag,
      top: C.A.top,
      head: enableSpeak(C.A.head1),
      answer: noNew(C.A.answer1),
      padHtml: pad(L, { label: 'Writing pad. Listen and write, word 3', layer: s1.html + freeze(s2.html) + cueAt(L, ink2.box, 'is-waiting is-gone') }),
      tools: C.A.tools,
      bar: idleBar(false),
      reserve: [A],
    }),
  );

  // 03 A miss (W1): word 2 written without its dots, checked when the pen started word 3 to its left.
  const ink2m = inkFor(font, 'اسمي', r2, L, { seed: 3, dots: false });
  const r3 = ink2m.box.x0 - GAP_HAND * L.F;
  const held = inkFor(font, 'آدم', r3, L, { seed: 5, parts: 2 }); // the stroke that fired the check, and one more inside FLOW_SETTLE
  const red = ink2.dotPts
    .flatMap(([x, y]) => [-4, 0, 4].flatMap((dx) => [-3, 1].map((dy) => `<circle cx="${(x + dx).toFixed(1)}" cy="${(y + dy).toFixed(1)}" r="2" fill="rgba(192, 57, 43, 0.9)"/>`)))
    .join('');
  const model = `<g transform="${ink2m.model.transform}"><text x="${ink2m.model.x}" y="${ink2m.model.y}" font-size="${ink2m.model.size}" style="font-family: var(--ar)" text-anchor="middle" direction="rtl" fill="rgba(46, 125, 79, 0.24)">اسمي</text></g>`;
  save(
    '03-miss-w1',
    page({
      title: 'Flow: a miss, first try (W1)',
      size: tag,
      top: C.A.top,
      head: enableSpeak(C.A.headW1),
      answer: noNew(C.A.answerW1),
      padHtml: pad(L, {
        label: 'Writing pad. Listen and write, word 2',
        layer: s1.html + cueAt(L, ink2m.box, 'is-miss'),
        ink: `<path d="${ink2m.d}" fill="${INK}"/><path class="mock-held" d="${held.d}" fill="${INK}"/>`,
        over: model + red,
      }),
      tools: toolsWith(C.A.tools, 'locked'),
      bar: enableSpeak(C.A.barW1),
      result: true,
      reserve: [A],
    }),
  );

  // 07 State R: word 2 on its retry. The missed ink and held strokes are gone, the banner is on the idle bar.
  save(
    '07-retry',
    page({
      title: 'Flow: word 2 on its retry (R)',
      size: tag,
      top: C.A.top,
      head: enableSpeak(C.A.head1),
      answer: noNew(C.A.answer1),
      padHtml: pad(L, { label: 'Writing pad. Listen and write, word 2', layer: s1.html + hereAt(L, s1.print.x0 - GAP * L.F) }),
      tools: C.A.tools,
      bar: idleBar(false, { aside: '<p class="retry-note retry-now" role="status" tabindex="-1">Try again. No XP for this one.</p>' }),
      reserve: [A],
    }),
  );

  // 04 Line full: the words set so far lift toward the answer line; the next word starts at the margin.
  const B = ['درست', 'التجارة', 'في', 'جامعة', 'القاهرة', 'السنة', 'الماضية'];
  let right = L.first,
    k = 0,
    left = right;
  const sets = [];
  for (; k < B.length; k++) {
    const need = k === 0 ? 0 : ROOM * font.words[B[k]].width + GAP * L.F;
    if (k > 0 && left - L.inset < need) break;
    const ink = inkFor(font, B[k], right, L, { seed: k * 7 });
    const s = setWord(font, B[k], L, { right, cls: 'is-leaving', style: 'animation-delay:-160ms;animation-play-state:paused' });
    sets.push(s.html);
    // lineLeft is the typed words' left edge (spec 2.4); the next word starts at the nuqta, 0.3F left of it.
    left = s.print.x0;
    right = left - GAP * L.F;
    void ink;
  }
  console.log(tag, 'line full after', k, 'words');
  save(
    '04-line-full',
    page({
      title: `Flow: line full after word ${k}`,
      size: tag,
      top: C.B.top,
      head: enableSpeak(C.B.head0),
      answer: noNew(C.B.answers[k - 1]),
      padHtml: pad(L, { label: `Writing pad. Listen and write, word ${k + 1}`, layer: sets.join('') }),
      tools: C.B.tools,
      bar: idleBar(false),
      reserve: [B],
    }),
  );

  // 05 Hint shown (Listen and answer, "Answer yes."): the line is empty, the nuqta marks where to start.
  const hintHead = enableSpeak(C.C.head0)
    .replace(
      '<p class="ex-sub">Answer yes.</p>',
      '<p class="ex-sub">Answer yes.</p><p class="hint-line" id="hint-line" aria-live="polite"><span class="hint-label">One answer:</span>“Yes, I\'m a student.”</p>',
    )
    .replace('<button type="button" class="btn btn-quiet listen-slow">Slow</button>', '<button type="button" class="btn btn-quiet listen-slow">Slow</button><button type="button" class="btn btn-quiet hint-btn" aria-expanded="true" aria-controls="hint-line">Hide hint</button>');
  const C3 = ['نعم', 'أنا', 'طالب'];
  save(
    '05-hint-shown',
    page({
      title: 'Flow: Hint shown',
      size: tag,
      top: C.C.top,
      head: hintHead,
      answer: answerSlots(C3, 0, 0),
      padHtml: pad(L, { label: 'Writing pad. Listen and answer, word 1', layer: hereAt(L, L.first) }),
      tools: C.C.tools,
      bar: idleBar(false),
      reserve: [C3, ['نعم']],
    }),
  );

  // 06 Done offered: "نعم" is a full answer and "نعم أنا طالب" is still possible.
  const sYes = setWord(font, 'نعم', L, { right: L.first });
  const doneHead = enableSpeak(C.C.head0).replace(
    '<button type="button" class="btn btn-quiet listen-slow">Slow</button>',
    '<button type="button" class="btn btn-quiet listen-slow">Slow</button><button type="button" class="btn btn-quiet hint-btn" aria-expanded="false" aria-controls="hint-line">Hint</button>',
  );
  save(
    '06-done-offered',
    page({
      title: 'Flow: Done offered',
      size: tag,
      top: C.C.top,
      head: doneHead,
      answer: answerSlots(C3, 1, 1),
      padHtml: pad(L, { label: 'Writing pad. Listen and answer, word 2, or press Done', layer: sYes.html + hereAt(L, sYes.print.x0 - GAP * L.F) }),
      tools: C.C.tools,
      bar: idleBar(false, { aside: '<p class="flow-note" role="status">That is a full answer. Keep writing, or press Done.</p>', done: true }),
      reserve: [C3, ['نعم']],
    }),
  );
}

// Index page linking every state.
writeFileSync(
  `${DIR}/index.html`,
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Flow writing mockups (TO-30D)</title><style>body{font:16px/1.5 system-ui;margin:32px;max-width:760px}li{margin:4px 0}</style></head><body><h1>Flow writing mockups</h1><p>Static pages built from the app's stylesheet (app.css) and the spec's CSS (flow.css). Click a pad to replay its sweep or feed. Spec: ../MER-02-flow-design.md.</p><ul>${files
    .map((x) => `<li><a href="${x.f}">${x.name} at ${x.w} x ${x.h}</a> (<a href="${x.f.replace('.html', '.png')}">png</a>)</li>`)
    .join('')}</ul></body></html>\n`,
);

// Pass 3: screenshots, console errors, boxes.
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const report = [];
for (const x of files) {
  const ctx = await browser.newContext({ viewport: { width: x.w, height: x.h } });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errs.push(m.text()));
  pg.on('pageerror', (e) => errs.push(String(e)));
  pg.on('requestfailed', (r) => errs.push('request failed ' + r.url()));
  await pg.goto(pathToFileURL(`${DIR}/${x.f}`).href);
  await pg.waitForFunction(() => document.fonts.status === 'loaded' && document.body.dataset.ready === '1');
  await pg.waitForTimeout(1000); // the app's own entrances (result-in, the slip's write-in) finish
  await pg.screenshot({ path: `${DIR}/${x.f.replace('.html', '.png')}` });
  const m = await pg.evaluate(() => {
    const r = (s) => {
      const e = document.querySelector(s);
      if (!e) return null;
      const b = e.getBoundingClientRect();
      return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)];
    };
    const body = document.querySelector('.write-body').getBoundingClientRect();
    const p = document.querySelector('.pad').getBoundingClientRect();
    const bar = document.querySelector('.checkbar').getBoundingClientRect();
    return {
      head: r('.write-head'), answer: r('.answer'), pad: r('.pad'), tools: r('.pad-tools'), bar: r('.checkbar'),
      padVisible: Math.round(Math.min(p.bottom, body.bottom, bar.top) - Math.max(p.top, body.top)),
      padFull: Math.round(p.height),
      sideScroll: document.documentElement.scrollWidth !== document.documentElement.clientWidth,
      bodyScrolls: Math.round(document.querySelector('.write-body').scrollHeight - document.querySelector('.write-body').clientHeight),
      fontsOk: document.fonts.check('40px "Qalam Naskh"', 'م') && document.fonts.check('800 17px "Qalam Rounded"', 'A'),
    };
  });
  report.push({ file: x.f, ...m, errors: errs });
  await ctx.close();
}
await browser.close();
writeFileSync(`${DIR}/tools/measure.json`, JSON.stringify(report, null, 1));
for (const r of report) console.log(r.file, 'pad', JSON.stringify(r.pad), 'visible', r.padVisible, 'of', r.padFull, 'answer', JSON.stringify(r.answer), 'bar', JSON.stringify(r.bar), r.sideScroll ? 'SIDE SCROLL' : '', 'bodyOverflow', r.bodyScrolls, r.fontsOk ? 'fonts ok' : 'FONTS MISSING', r.errors.length ? r.errors : 'no errors');
