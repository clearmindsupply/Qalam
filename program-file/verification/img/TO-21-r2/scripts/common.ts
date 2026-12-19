import { expect, type Page, type TestInfo } from '@playwright/test';
import { appendFileSync, mkdirSync } from 'node:fs';
import { findLesson, MODULES, partsOf } from '../src/course';
import { gradedCount } from '../src/exercises/run';
export { FAKE_SPEECH, penSession, writeOnPad, penDrag, pastCelebrations } from '../tests/e2e/helpers';

export const APP = 'file:///tmp/ivv-r2/out/b1/index.html';
export const SHOTS = '/tmp/ivv-r2/shots';
export const LOG = '/tmp/ivv-r2/log.jsonl';
mkdirSync(SHOTS, { recursive: true });

export const SIZES: [number, number][] = [
  [1368, 912],
  [1440, 900],
  [1024, 768],
  [390, 844],
];

export function log(rec: Record<string, unknown>) {
  appendFileSync(LOG, JSON.stringify(rec) + '\n');
}

/** Console errors and warnings, page errors and any request that leaves file: or data:. */
export function watch(page: Page, tag: string) {
  const bad: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') bad.push(`console.${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => bad.push(`pageerror: ${e.message}`));
  page.on('request', (r) => {
    const u = r.url();
    if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) bad.push(`request: ${u}`);
  });
  return () => {
    log({ tag, kind: 'watch', bad });
    return bad;
  };
}

export const AT = '2026-12-01T10:00:00.000Z';
const p2 = (n: number) => String(n).padStart(2, '0');
export const key = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const daysAgo = (n: number) => {
  const d = new Date();
  return key(new Date(d.getFullYear(), d.getMonth(), d.getDate() - n));
};

export const BADGE_TIERS: Record<string, number> = { words: 5, sentences: 5, compose: 3, units: 4, perfect: 4, streak: 5, goal: 4, keep: 5, 'in-a-row': 3 };
export const BADGE_IDS = [
  ...Array.from({ length: 8 }, (_, i) => `letters-ab-u${i + 1}`),
  ...['letters-all', 'first-words', 'words', 'sentences', 'compose', 'units', 'perfect'],
  ...['module-ab', 'module-m1', 'module-ak1', 'module-ak2', 'module-ak3', 'streak', 'goal', 'keep', 'in-a-row'],
];
/** Every badge at its top tier except those named, so a flush holds only what a check is about. */
export const badgesExcept = (...skip: string[]) => ({
  v: 1,
  earned: Object.fromEntries(
    BADGE_IDS.filter((id) => !skip.includes(id)).map((id) => [id, { tier: BADGE_TIERS[id] ?? 1, at: Array(BADGE_TIERS[id] ?? 1).fill(AT) }]),
  ),
  seen: AT,
});

export const statsWith = (streak: number, today: number, opt: { shown?: string; backfill?: number; levelShown?: number; perDay?: number; keep?: object } = {}) => {
  const days: Record<string, unknown> = {};
  for (let i = streak; i >= 1; i--) days[daysAgo(i)] = { xp: opt.perDay ?? 40, items: 4, pen: 2, goal: 60 };
  if (today) days[daysAgo(0)] = { xp: today, items: 2, pen: 1, goal: 60 };
  return {
    v: 1,
    days,
    keep: { items: 0, right: 0, words: 0, sentences: 0, sessions: 0, bestCombo: 0, seen: [], ...(opt.keep ?? {}) },
    backfill: opt.backfill ?? 0,
    streakShown: opt.shown ?? '',
    levelShown: opt.levelShown ?? 30,
  };
};

export const whole = (id: string) => {
  const lesson = findLesson(id)!.lesson;
  return Object.fromEntries(partsOf(lesson).map((p) => [p.id, { best: 1, total: gradedCount(lesson.parts[p.id] ?? []) || 1, at: AT }]));
};
/** Every lesson of a module done, but the last part of `but` (the lesson id). */
export const moduleBut = (moduleId: string, but: string, part: string) => {
  const m = MODULES.find((x) => x.id === moduleId)!;
  const out: Record<string, unknown> = {};
  for (const l of m.lessons) {
    const w = whole(l.id) as Record<string, unknown>;
    if (l.id === but) delete w[part];
    out[l.id] = w;
  }
  return out;
};

export async function ready(page: Page) {
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
}

export async function openWith(page: Page, route: string, store: Record<string, unknown>) {
  await page.goto(`${APP}#/`);
  await ready(page);
  await page.evaluate((s) => {
    localStorage.clear();
    sessionStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v));
  }, store);
  await page.goto(`${APP}#/${route}`);
  await page.reload();
  await ready(page);
}

export async function skipToEnd(page: Page) {
  for (let guard = 0; guard < 120 && (await page.locator('.done').count()) === 0; guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await page.getByRole('button', { name: 'Skip', exact: true }).first().click();
  }
  await expect(page.locator('.done')).toBeVisible();
}

export async function shot(page: Page, name: string) {
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
}

export const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
export const running = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => a.playState === 'running')
      .map((a) => `${(a as CSSAnimation).animationName ?? 'anim'}@${((a.effect as KeyframeEffect)?.target as Element)?.className}`),
  );
export const focusDesc = (page: Page) =>
  page.evaluate(() => {
    const a = document.activeElement as HTMLElement | null;
    if (!a) return 'none';
    return `${a.tagName.toLowerCase()}${a.id ? '#' + a.id : ''}.${String(a.className).split(' ').filter(Boolean).join('.')} "${(a.getAttribute('aria-label') ?? a.textContent ?? '').trim().slice(0, 50)}"`;
  });

/**
 * Sample in the page every 50 ms for `ms`: sideways scroll of the document and of any scroller,
 * overlap of decorative layers with the pad and the CheckBar, burst pieces visible before their
 * start, and infinite animations.
 */
export async function sample(page: Page, ms: number) {
  return page.evaluate(
    (dur) =>
      new Promise<Record<string, unknown>>((done) => {
        const t0 = performance.now();
        const frames: number[] = [];
        let sidewaysDoc = 0;
        const sidewaysEls = new Set<string>();
        const overlaps = new Set<string>();
        const early = new Set<string>();
        const infinite = new Set<string>();
        let maxRight = 0;
        const LAYERS = ['.xp-pop', '.goal-drawer', '.drawer-burst i', '.toast', '.combo-burst i', 'canvas.confetti'];
        const BURST = '.fan-burst i, .cel-dots i, .cel-splat, .chip-dot, .chip-ring, .ms-ring i, .drawer-burst i';
        const desc = (e: Element) => `${e.tagName.toLowerCase()}.${String((e as HTMLElement).className?.baseVal ?? e.className).split(' ').filter(Boolean).join('.')}`;
        const tick = () => {
          const t = performance.now() - t0;
          frames.push(t);
          const d = document.documentElement;
          if (d.scrollWidth > d.clientWidth) sidewaysDoc++;
          for (const e of document.querySelectorAll<HTMLElement>('body *')) {
            const cs = getComputedStyle(e);
            if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && e.scrollWidth > e.clientWidth + 1) sidewaysEls.add(desc(e));
          }
          const pad = document.querySelector('.pad')?.getBoundingClientRect();
          const bar = document.querySelector('.checkbar')?.getBoundingClientRect();
          for (const sel of LAYERS) {
            for (const el of document.querySelectorAll(sel)) {
              const r = el.getBoundingClientRect();
              if (r.width < 0.5 || r.height < 0.5) continue;
              maxRight = Math.max(maxRight, r.right);
              if (sel === 'canvas.confetti') continue;
              const op = parseFloat(getComputedStyle(el).opacity);
              if (op < 0.02) continue;
              for (const [n, b] of [
                ['pad', pad],
                ['checkbar', bar],
              ] as const)
                if (b && r.left < b.right && b.left < r.right && r.top < b.bottom && b.top < r.bottom) overlaps.add(`${sel} over ${n} at ${Math.round(t)}ms`);
            }
          }
          for (const el of document.querySelectorAll(BURST)) {
            const anims = el.getAnimations();
            for (const a of anims) {
              const eff = a.effect as KeyframeEffect;
              const timing = eff.getTiming();
              if (timing.iterations === Infinity) infinite.add(desc(el));
              const lt = eff.getComputedTiming().localTime;
              const delay = Number(timing.delay ?? 0);
              if (lt !== null && Number(lt) < delay - 1) {
                const r = el.getBoundingClientRect();
                const op = parseFloat(getComputedStyle(el).opacity);
                if (op > 0.02 && r.width > 0.5) early.add(`${desc(el)} ${(a as CSSAnimation).animationName} op=${op.toFixed(2)} local=${Math.round(Number(lt))} < delay=${delay}`);
              }
            }
          }
          for (const a of document.getAnimations()) if ((a.effect as KeyframeEffect).getTiming().iterations === Infinity) infinite.add(`${(a as CSSAnimation).animationName}`);
          if (t < dur) setTimeout(tick, 50);
          else {
            const gaps = frames.slice(1).map((f, i) => f - frames[i]);
            done({
              n: frames.length,
              maxGap: Math.round(Math.max(0, ...gaps)),
              sidewaysDoc,
              sidewaysEls: [...sidewaysEls],
              overlaps: [...overlaps].slice(0, 20),
              early: [...early].slice(0, 40),
              earlyCount: early.size,
              infinite: [...infinite],
              maxRight: Math.round(maxRight * 10) / 10,
              vw: d.clientWidth,
            });
          }
        };
        tick();
      }),
    ms,
  );
}

export function note(info: TestInfo, k: string, v: unknown) {
  log({ test: info.title, k, v });
}

/**
 * r2: an in-page sampler for every document. Every 25 ms: each animation still in its delay, with
 * its piece's own and effective opacity, visibility and size. Every 50 ms: sideways scroll of the
 * document. Read with r2Log(page).
 */
export const R2_SAMPLER = `
  window.__r2 = { early: [], seen: {}, sideFrames: 0, sideMax: 0, frames: 0, maxGap: 0, last: 0 };
  const eff = (el) => {
    let o = 1;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e);
      o *= Number(cs.opacity);
      if (cs.display === 'none') return 0;
    }
    return o;
  };
  setInterval(() => {
    for (const a of document.getAnimations()) {
      const ef = a.effect;
      if (!ef || !ef.target) continue;
      const local = ef.getComputedTiming().localTime;
      const delay = Number(ef.getTiming().delay || 0);
      if (local === null || delay <= 0 || local >= delay - 1) continue;
      const name = a.animationName || 'anim';
      window.__r2.seen[name] = (window.__r2.seen[name] || 0) + 1;
      const t = ef.target;
      const cs = getComputedStyle(t, ef.pseudoElement || null);
      const r = t.getBoundingClientRect();
      const own = Number(cs.opacity);
      const e = ef.pseudoElement ? eff(t) * own : eff(t);
      if (own > 0.02 && e > 0.02 && cs.visibility !== 'hidden' && r.width > 0.5 && r.height > 0.5) {
        const cls = (t.className && t.className.baseVal !== undefined ? t.className.baseVal : t.className) || t.tagName;
        if (window.__r2.early.length < 400) window.__r2.early.push(name + ' ' + (ef.pseudoElement || '') + ' .' + String(cls).split(' ').join('.') + ' local=' + Math.round(local) + '<' + delay + ' op=' + own.toFixed(2) + ' eff=' + e.toFixed(2));
      }
    }
  }, 25);
  setInterval(() => {
    const now = performance.now();
    const R = window.__r2;
    if (R.last) R.maxGap = Math.max(R.maxGap, now - R.last);
    R.last = now;
    R.frames++;
    const d = document.documentElement;
    const over = Math.max(d.scrollWidth - d.clientWidth, document.body ? document.body.scrollWidth - d.clientWidth : 0, window.scrollX);
    if (over > 0) { R.sideFrames++; R.sideMax = Math.max(R.sideMax, over); }
  }, 50);
`;
export const r2Log = (page: Page) =>
  page.evaluate(() => {
    const R = (window as unknown as { __r2?: { early: string[]; seen: Record<string, number>; sideFrames: number; sideMax: number; frames: number; maxGap: number } }).__r2;
    if (!R) return null;
    const names = [...new Set(R.early.map((s) => s.split(' ')[0]))];
    return { earlyCount: R.early.length, earlyNames: names, early: R.early.slice(0, 12), seen: R.seen, sideFrames: R.sideFrames, sideMax: R.sideMax, frames: R.frames, maxGap: Math.round(R.maxGap) };
  });
