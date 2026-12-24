import { expect, test, type Page } from '@playwright/test';
import { MODULES } from '../../src/course';
import { hintStart } from '../../src/exercises/hint';
import type { WriteExercise } from '../../src/exercises/types';
import { splitWords } from '../../src/writing/sentence';
import { open, skipItem } from './helpers';

/**
 * Every word the course asks learners to write must be scoreable. Sentences are written one
 * word at a time, so each word is scored alone, the way the pad sees it: written from the
 * font's own skeleton with a little wobble it passes, and a different word fails.
 */

/** Every word a module asks learners to write, with each mode it is asked in. */
function itemsOf(lessons: (typeof MODULES)[number]['lessons']) {
  const items = new Set<string>();
  for (const l of lessons)
    for (const exs of Object.values(l.parts))
      for (const ex of exs)
        if (ex.kind === 'write')
          for (const t of [ex.text, ...(ex.answers ?? []).map((a) => a.text)]) for (const w of splitWords(t)) items.add(`${ex.mode}|${w}`);
  return [...items].map((x) => x.split('|') as [string, string]);
}

interface Case {
  drawn: string;
  target: string;
  mode: string;
  /** Move every dot sideways and away from the letters by this much, in ems */
  dotShift?: [number, number];
}

async function scoreAll(page: import('@playwright/test').Page, cases: Case[]) {
  return page.evaluate((cases) => {
    // Roughly the writing pad's size on the Surface in landscape.
    const W = 1100,
      H = 480;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const q = (window as any).__qalam;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    return cases.map((c) => {
      // Learners write at their own size, and copy and recall scoring ignores size, so draw
      // those larger than the pad: at pad size the font's dots in long phrases can touch and
      // thin into one blob, which no pen would produce.
      // Font renderers differ in when a dot touches its letter at a given size, so pick a
      // drawing size where the model shows as many dots as it does on the pad: the synthetic
      // writer should write every dot, as a person does.
      const dotsAt = (w: number, h: number) => q.getRefInfo(c.drawn, q.layoutLine(w, h, c.drawn, q.arabic), q.arabic).dotCount;
      const want = dotsAt(W, H);
      // Draw at a size where the letters are large (about 260 px), since thinning a long line
      // at a small size breaks letters into fragments no pen would make.
      const fsAt = (w: number, h: number) => q.layoutLine(w, h, c.drawn, q.arabic).fontSize;
      const sizes = [
        [2400, 840],
        [1700, 600],
        [3300, 1150],
        [4400, 1540],
        [5500, 1925],
      ];
      const size = sizes.find(([w, h]) => fsAt(w, h) >= 260 && dotsAt(w, h) === want) ??
        sizes.find(([w, h]) => dotsAt(w, h) === want) ?? [W, H];
      const src = q.skeletonStrokes(c.drawn, size[0], size[1]);
      const L = q.layoutLine(W, H, c.target, q.arabic);
      const em = src.layout.fontSize;
      // The wobble is in model pixels, so scale it with the drawing size.
      const k = c.mode === 'trace' ? 1 : size[0] / 1700;
      // Trace compares in place, so traced ink is drawn large too (at the pad's size the skeleton drops short pieces,
      // such as the last alif of هذا, which a pen would never leave out: TO-56) and then laid on the pad's model.
      const g = c.mode === 'trace' ? L.fontSize / src.layout.fontSize : 1;
      const place = (x: number, y: number) =>
        c.mode === 'trace' ? [L.centerX + (x - src.layout.centerX) * g, L.baseline + (y - src.layout.baseline) * g] : [x, y];
      const strokes = src.parts.map((pp: { x: number; y: number }[], i: number) => {
        const dot = pp.length <= 25;
        // Dots above move further up and dots below further down, so a moved dot never lands on a letter.
        const below = dot && pp[0].y > src.layout.baseline;
        const [sx, sy] = dot && c.dotShift ? [c.dotShift[0] * em, (below ? 1 : -1) * c.dotShift[1] * em] : [0, 0];
        return {
          id: i + 1,
          kind: 'pen',
          points: pp
            .filter((_, j) => j % 2 === 0)
            .map((p0, j) => {
              const [x, y] = place(p0.x + sx, p0.y + sy);
              return {
                x: x + k * (6 * Math.sin(p0.y / (23 * k)) + (rnd() - 0.5) * 3),
                y: y + k * (6 * Math.sin(p0.x / (31 * k)) + (rnd() - 0.5) * 3),
                p: 0.5,
                t: j,
              };
            }),
        };
      });
      const r = q.scoreWriting({ strokes, text: c.target, layout: L, script: q.arabic, mode: c.mode, names: q.names, passScore: 60 });
      const ref = q.getRefInfo(c.target, L, q.arabic);
      const gref = q.getRefInfo(c.drawn, src.layout, q.arabic);
      // Diagnostics: fit, coverage, and how the dots line up.
      const diag = r
        ? JSON.stringify({
            size,
            fs: Math.round(L.fontSize),
            P: r.precision.toFixed(2),
            R: r.recall.toFixed(2),
            modelDots: ref.dotCount,
            drawnDots: gref.dotCount,
            taps: src.parts.filter((pp: unknown[]) => pp.length <= 2).length,
          })
        : 'no ink';
      return { ...c, diag, score: (r?.score ?? 0) as number, dotHints: r?.dots?.hint ?? '' };
    });
  }, cases);
}

// One test per lesson keeps each test short on a CI runner however large a module grows.
// The timeout follows the item count: a fixed 30 s for opening the app, then 0.6 s per item.
// Each (mode, word) item is scored once per module, in the first lesson that asks for it, so the
// module total matches scoring the whole module at once. A lesson with no items of its own gets no test.
for (const m of MODULES) {
  const seen = new Set<string>();
  for (const lesson of m.lessons) {
    const items = itemsOf([lesson]).filter(([mode, w]) => !seen.has(`${mode}|${w}`));
    for (const [mode, w] of items) seen.add(`${mode}|${w}`);
    if (!items.length) continue;
    test(`${m.title}: ${lesson.title}`, async ({ page }) => {
      test.setTimeout(30_000 + Math.ceil(items.length * 600));
      await open(page);
      const res = await scoreAll(
        page,
        items.map(([mode, t]) => ({ drawn: t, target: t, mode })),
      );
      for (const r of res) expect(r.score, `${r.mode} ${r.target} ${r.dotHints} ${r.diag}`).toBeGreaterThanOrEqual(60);
    });
  }
}

// TO-53 item A: Show me never starts a course word with a mark. In every word the course asks for, at a
// pad's size and the line's two sizes, the first part drawn is not a small part that sits above or below
// another one (a hamza, a madda), and each hamza or madda Show me draws comes straight after the body under it.
test('Show me draws every course word, starts it with a body and draws each hamza or madda straight after its body', async ({ page }) => {
  await open(page);
  const words = [...new Set(itemsOf(MODULES.flatMap((m) => m.lessons)).map(([, w]) => w))];
  const bad = await page.evaluate((words) => {
    type Part = { kind: string; box: { x0: number; x1: number; y0: number; y1: number } };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const q = (window as any).__qalam;
    const out: string[] = [];
    for (const [w, h] of [
      [1100, 480],
      [700, 170],
      [360, 140],
    ])
      for (const word of words) {
        const parts: Part[] = q.demoOrder(word, w, h);
        const F: number = q.layoutLine(w, h, word, q.arabic).fontSize;
        const small = (p: Part) => Math.max(p.box.x1 - p.box.x0, p.box.y1 - p.box.y0) < 0.35 * F;
        const stacked = (p: Part, o: Part) =>
          p !== o && p.box.x0 < o.box.x1 && o.box.x0 < p.box.x1 && (p.box.y1 <= o.box.y0 + 1 || p.box.y0 >= o.box.y1 - 1);
        // TO-53 item D: Show me draws something for every word the course asks for.
        if (!parts.some((p) => p.kind === 'body')) out.push(`${w}x${h} ${word}: Show me draws no body`);
        const [first] = parts;
        if (first && first.kind !== 'dot' && small(first) && parts.some((o) => o.kind !== 'dot' && stacked(first, o)))
          out.push(`${w}x${h} ${word}: starts with a mark`);
        parts.forEach((p, i) => {
          if (p.kind !== 'mark') return;
          const before = parts
            .slice(0, i)
            .reverse()
            .find((o) => o.kind !== 'mark');
          if (before?.kind !== 'body') out.push(`${w}x${h} ${word}: a mark not after a body`);
        });
        // A word that starts with أ, إ or آ has its mark apart from the alif, so Show me must find it.
        if (/^[أإآ]/.test(word) && !parts.some((p) => p.kind === 'mark')) out.push(`${w}x${h} ${word}: no mark found`);
      }
    return out;
  }, words);
  expect(bad, bad.slice(0, 20).join('\n')).toEqual([]);
});

test('dots a little off their spot are not called misplaced', async ({ page }) => {
  await open(page);
  const words = ['بيت', 'كتاب', 'شكرا', 'بخير', 'قليلا', 'عفوا', 'الإنجليزية', 'تشرب', 'جائع'];
  const res = await scoreAll(
    page,
    words.flatMap((t) => [0.2, -0.2].map((dx) => ({ drawn: t, target: t, mode: 'copy', dotShift: [dx, 0.1] as [number, number] }))),
  );
  // A dot nudged onto a neighbouring letter can still read as part of that letter, which the
  // dot count handles; the placement check itself must allow this much drift.
  for (const r of res) expect(r.dotHints, `${r.target} dots moved ${String(r.dotShift)}`).not.toMatch(/not where the model/);
});

test('a different word does not pass', async ({ page }) => {
  await open(page);
  const pairs: [string, string][] = [
    ['قلم', 'كتاب'],
    ['شكرا', 'بخير'],
    ['نعم', 'لا'],
    ['مصر', 'من'],
    ['عفوا', 'قليلا'],
    ['أنا', 'اسمي'],
    ['بيت', 'باب'],
  ];
  const res = await scoreAll(
    page,
    pairs.flatMap(([a, b]) => [
      { drawn: a, target: b, mode: 'recall' },
      { drawn: b, target: a, mode: 'recall' },
    ]),
  );
  for (const r of res) expect(r.score, `${r.drawn} for ${r.target} ${r.dotHints}`).toBeLessThan(60);
});

// TO-53 items B and C: the answer line names the sentence the item names. A Copy or Trace item that also
// accepts another answer (أنا أسكن في شيكاغو beside أسكن في شيكاغو) shows its own sentence as the model,
// highlights its own first word and names it in the pad's label, as its prompt and transliteration do; a
// Listen and answer item shows as many slots as the Hint's answer has words. Every such item in the
// course, opened in its part through the app. The other answers still count (answers.spec).
type Seen = { at: number; ex: WriteExercise };
const sentenceItems = (keep: (ex: WriteExercise) => boolean) => {
  const out: { route: string; items: Seen[] }[] = [];
  for (const m of MODULES)
    for (const l of m.lessons)
      for (const [part, exs] of Object.entries(l.parts)) {
        const items = (exs ?? []).flatMap((ex, at) => (ex.kind === 'write' && keep(ex) ? [{ at, ex }] : []));
        if (items.length) out.push({ route: `course/${l.id}/${part}`, items });
      }
  return out;
};
const otherAnswers = (ex: WriteExercise) =>
  (ex.answers ?? []).length > 0 && [ex.text, ...ex.answers!.map((a) => a.text)].some((t) => splitWords(t).length > 1);

/** Move on from the item on screen: Skip, and Continue where Skip shows what was said first (skipItem). */
async function stepOn(page: Page) {
  // The runner mounts each item afresh: mark this one, and wait for an unmarked one.
  await page.locator('.runner-main').evaluate((el) => el.setAttribute('data-left', ''));
  await skipItem(page);
  await expect(page.locator('.runner-main:not([data-left])')).toBeVisible();
}

/** Walk each part to its items, in order, and run `check` on each. */
async function walkItems(page: Page, parts: { route: string; items: Seen[] }[], check: (s: Seen, route: string) => Promise<void>) {
  for (const { route, items } of parts) {
    await page.goto('about:blank');
    await open(page, route);
    let pos = 0;
    for (const s of items) {
      for (; pos < s.at; pos++) await stepOn(page);
      await expect(page.locator('.ex-sub'), `${route} item ${s.at}`).toHaveText(s.ex.prompt);
      await check(s, route);
    }
  }
}

test.describe("the answer line names the item's own sentence (TO-53 items B and C)", () => {
  test.describe.configure({ timeout: 480_000 });

  test('every Copy and Trace item that also takes another answer shows its own sentence, first word and label', async ({ page }) => {
    const parts = sentenceItems((ex) => (ex.mode === 'copy' || ex.mode === 'trace') && otherAnswers(ex));
    // The pattern the cold run found once (item 3) is course-wide: 50 items in 26 parts at the time of TO-53.
    expect(parts.flatMap((p) => p.items).length).toBeGreaterThanOrEqual(35);
    const wrong: string[] = [];
    await walkItems(page, parts, async ({ at, ex }, route) => {
      const words = splitWords(ex.text);
      const line = await page.locator('.answer-line:not(.answer-measure) .aword').allTextContents();
      const current = await page.locator('.answer-line:not(.answer-measure) .aword.is-current').textContent();
      const label = await page.locator('.pad').getAttribute('aria-label');
      const title = ex.mode === 'copy' ? 'Copy' : 'Trace';
      if (line.join(' ') !== words.join(' ') || current !== words[0] || label !== `Writing pad. ${title} ${words[0]}`)
        wrong.push(`${route} item ${at} "${ex.text}": line "${line.join(' ')}", next "${current}", label "${label}"`);
    });
    expect(wrong, wrong.join('\n')).toEqual([]);
  });

  test("every Listen and answer item in a Listen and write part shows as many slots as the Hint's answer has words", async ({ page }) => {
    const parts = sentenceItems((ex) => ex.title === 'Listen and answer' && otherAnswers(ex)).filter((p) => p.route.endsWith('/listen'));
    const wrong: string[] = [];
    await walkItems(page, parts, async ({ at, ex }, route) => {
      const slots = await page.locator('.answer-line:not(.answer-measure) .aword').count();
      const hint = hintStart(ex);
      if (slots !== hint.more + 1)
        wrong.push(`${route} item ${at} "${ex.prompt}": ${slots} slots, the Hint says ${hint.word} and ${hint.more} more`);
    });
    expect(wrong, wrong.join('\n')).toEqual([]);
  });
});
