import { expect, test, type Locator, type Page } from '@playwright/test';
import { ALL_LESSONS, MODULES, taughtWords, titled } from '../../src/course';
import { gradedCount } from '../../src/exercises/run';
import {
  nodeAriaLabel,
  nodeId,
  pathNodes,
  shortOf,
  toggleId,
  trackLabel,
  unitBtnId,
  unitName,
  type NodeState,
} from '../../src/screens/path';
import { FAKE_SPEECH, open, finishWith, penDrag, penStroke } from './helpers';

/** The Course tab path: banners, unit rows, one node per part, the next node, keyboard and focus. */

test.describe.configure({ timeout: 90_000 });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

type Progress = Record<string, Record<string, { best: number; total: number; at: string; first?: string }>>;

/** Progress with every part of these lessons done. A New words record carries the part's real total, or loading drops it (R-44 F6). */
function allDone(lessonIds: string[]): Progress {
  const p: Progress = {};
  for (const id of lessonIds) {
    const lesson = ALL_LESSONS.find((l) => l.id === id)!;
    p[id] = Object.fromEntries(
      pathNodes(lesson).map((n) => [
        n.part,
        { best: 1, total: gradedCount(lesson.parts[n.part] ?? []) || 1, at: '2026-12-01T00:00:00.000Z' },
      ]),
    );
  }
  return p;
}

/** Open the app with this progress saved, the way it would be after earlier sessions, and any other stored values. */
async function openWith(page: Page, progress: Progress, more: Record<string, unknown> = {}) {
  await open(page);
  await page.evaluate(
    ([p, m]) => {
      localStorage.clear();
      localStorage.setItem('qalam.course.v1', JSON.stringify(p));
      for (const [k, v] of Object.entries(m)) localStorage.setItem(k, JSON.stringify(v));
    },
    [progress, more] as const,
  );
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
}

async function openAllModules(page: Page) {
  for (const m of MODULES) {
    const t = page.locator(`#${toggleId(m.id)}`);
    if ((await t.getAttribute('aria-expanded')) === 'false') await t.click();
    await expect(t).toHaveAttribute('aria-expanded', 'true');
  }
}

const focusedId = (page: Page) => page.evaluate(() => document.activeElement?.id ?? '');

test('every unit has one node per part, named for its unit, part, and state', async ({ page }) => {
  await open(page);
  await openAllModules(page);
  const first = ALL_LESSONS[0];
  for (const m of MODULES) {
    const total = m.lessons.reduce((n, l) => n + pathNodes(l).length, 0);
    await expect(page.locator(`#${toggleId(m.id)} .path-module-count`)).toHaveText(`0 of ${total} parts`);
    for (const l of m.lessons) {
      const nodes = pathNodes(l);
      const unit = page.locator('.path-unit', { has: page.locator(`#${unitBtnId(l.id)}`) });
      await expect(unit.getByRole('heading', { level: 3 })).toHaveAccessibleName(`${unitName(m, l)} ${l.title}`);
      // Only words the unit's New words parts teach are counted; a unit without them shows no count (40A-14).
      const taught = taughtWords(l).length;
      await expect(unit.locator('.path-unit-meta')).toHaveText(
        taught ? `${taught} ${taught === 1 ? 'word' : 'words'}, 0 of ${nodes.length} parts` : `0 of ${nodes.length} parts`,
      );
      const toolbar = unit.getByRole('toolbar', { name: trackLabel(m, l), exact: true });
      await expect(toolbar.locator('.path-node')).toHaveCount(nodes.length);
      await expect(toolbar.locator('.path-node-label')).toHaveText(nodes.map((n) => n.label));
      const names = nodes.map((n, i) => nodeAriaLabel(m, l, n, (l === first && i === 0 ? 'next' : 'not started') as NodeState));
      for (const [i, name] of names.entries()) await expect(toolbar.locator('.path-node').nth(i)).toHaveAttribute('aria-label', name);
    }
  }
  await expect(page.locator('.path-unit')).toHaveCount(ALL_LESSONS.length);
  // The module comes first in every name, so no two nodes or rows share one.
  const names = await page.locator('.path-node').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  expect(new Set(names).size).toBe(names.length);
  const rows = await page.getByRole('toolbar').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  expect(new Set(rows).size).toBe(rows.length);
});

test('focus rings on the path are ink, so they stand out from the sheet and the saffron card', async ({ page }) => {
  await open(page);
  const ring = () =>
    page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const s = getComputedStyle(el);
      return {
        id: el.id || el.textContent,
        visible: el.matches(':focus-visible'),
        style: s.outlineStyle,
        width: s.outlineWidth,
        color: s.outlineColor,
      };
    });
  const ink = { visible: true, style: 'solid', width: '3px', color: 'rgb(28, 37, 65)' };
  // Reach each control by keyboard, the way focus rings are drawn.
  const stops = [
    page.getByRole('button', { name: 'Show on path' }),
    page.getByRole('button', { name: 'Start', exact: true }),
    page.getByRole('group', { name: 'Jump to module' }).getByRole('button').first(),
    page.locator(`#${toggleId(MODULES[0].id)}`),
    page.locator(`#${unitBtnId(ALL_LESSONS[0].id)}`),
  ];
  for (const stop of stops) {
    await stop.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(stop).toBeFocused();
    expect(await ring()).toMatchObject(ink);
  }
});

test('the next node is marked, and Show on path and Continue both land focus on it', async ({ page }) => {
  await open(page);
  const first = ALL_LESSONS[0];
  const firstNode = pathNodes(first)[0];
  const node = page.locator(`#${nodeId(first.id, firstNode.part)}`);
  await expect(page.locator('.path-next')).toContainText('Start here');
  await expect(page.locator('[aria-current="step"]')).toHaveCount(1);
  await expect(node).toHaveAttribute('aria-current', 'step');
  await expect(node).toHaveAttribute('aria-label', /, up next$/);
  await expect(page.locator('.path-node-item.is-next')).toHaveCount(1);
  await expect(page.locator('.path-next-tag')).toHaveText('Start here');
  await page.getByRole('button', { name: 'Show on path' }).click();
  await expect(node).toBeFocused();

  // With the letters module done, the next node is the first part of Module 2.
  await openWith(page, allDone(MODULES[0].lessons.map((l) => l.id)));
  const m = MODULES[1];
  const lesson = m.lessons[0];
  const next = pathNodes(lesson)[0];
  await expect(page.locator('.path-next')).toContainText('Pick up where you left off');
  await expect(page.locator('.path-next .continue-what')).toHaveText(`${unitName(m, lesson)}, ${lesson.title}: ${next.label}`);
  await expect(page.locator('.path-next-tag')).toHaveText('Up next');
  await expect(page.locator('.path-chip-dot')).toHaveCount(1);
  await expect(page.locator('.chip', { has: page.locator('.path-chip-dot') })).toHaveText('Conversations');
  await expect(page.locator(`#${toggleId(MODULES[0].id)} .path-module-count`)).toHaveText(/^All \d+ parts done$/);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(new RegExp(`#/course/${lesson.id}/${next.part}$`));
  await page.getByRole('button', { name: 'Close lesson' }).click();
  await page.getByRole('button', { name: 'Course' }).click();
  await expect(page.locator(`#${nodeId(lesson.id, next.part)}`)).toBeFocused();
  await expect(page.locator(`#${nodeId(lesson.id, next.part)}`)).toHaveAttribute('aria-current', 'step');
});

test('keyboard: Tab enters each row once, and arrow keys, Home, and End reach every node', async ({ page }) => {
  // This walks every node in the course, so its time grows with the course: allow 400 ms a node, at least 90 s.
  test.setTimeout(Math.max(90_000, 400 * ALL_LESSONS.reduce((n, l) => n + pathNodes(l).length, 0)));
  await open(page);
  await openAllModules(page);
  for (const l of ALL_LESSONS) {
    const ids = pathNodes(l).map((n) => nodeId(l.id, n.part));
    await page.locator(`#${unitBtnId(l.id)}`).focus();
    await page.keyboard.press('Tab');
    // The row's one tab stop is the next node when it is in this row, else the first node.
    expect(await focusedId(page)).toBe(ids[0]);
    const seen = [await focusedId(page)];
    for (let i = 1; i < ids.length; i++) {
      await page.keyboard.press('ArrowRight');
      seen.push(await focusedId(page));
    }
    expect(seen).toEqual(ids);
    // No wrap at either end.
    await page.keyboard.press('ArrowRight');
    expect(await focusedId(page)).toBe(ids.at(-1));
    await page.keyboard.press('Home');
    expect(await focusedId(page)).toBe(ids[0]);
    await page.keyboard.press('ArrowLeft');
    expect(await focusedId(page)).toBe(ids[0]);
    await page.keyboard.press('End');
    expect(await focusedId(page)).toBe(ids.at(-1));
  }

  // Tab leaves the row for the next unit's title; coming back lands on the node last focused.
  const [a, b] = [ALL_LESSONS[1], ALL_LESSONS[2]];
  const aIds = pathNodes(a).map((n) => nodeId(a.id, n.part));
  await page.locator(`#${aIds[0]}`).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Tab');
  expect(await focusedId(page)).toBe(unitBtnId(b.id));
  await page.keyboard.press('Shift+Tab');
  expect(await focusedId(page)).toBe(aIds[2]);
  // Up and Down are left to the page: they scroll and do not move between rows.
  await page.keyboard.press('ArrowDown');
  expect(await focusedId(page)).toBe(aIds[2]);
});

test('a finished part shows as done on the path, with focus back on its node', async ({ page }) => {
  await open(page);
  const m = MODULES[1];
  const lesson = m.lessons[2];
  const listen = pathNodes(lesson).find((n) => n.part === 'listen')!;
  await page.getByRole('group', { name: 'Jump to module' }).getByRole('button', { name: 'Conversations' }).click();
  await expect(page.locator(`#${toggleId(m.id)}`)).toBeFocused();
  await expect(page.locator(`#${toggleId(m.id)}`)).toHaveAttribute('aria-expanded', 'true');

  await page
    .locator(`#mod-${m.id}-units`)
    .getByRole('button', { name: nodeAriaLabel(m, lesson, listen, 'not started') })
    .click();
  await expect(page).toHaveURL(new RegExp(`#/course/${lesson.id}/listen$`));
  while ((await page.locator('.done').count()) === 0) await page.getByRole('button', { name: 'Skip' }).click();
  await finishWith(page, 'Back to lesson');
  await page.getByRole('button', { name: 'Course' }).click();

  const node = page.locator(`#${nodeId(lesson.id, 'listen')}`);
  await expect(node).toBeFocused();
  await expect(node).toHaveAttribute('aria-label', nodeAriaLabel(m, lesson, listen, 'done'));
  await expect(page.locator('.path-node-item', { has: node })).toHaveClass(/is-done/);
  const unit = page.locator('.path-unit', { has: node });
  await expect(unit.locator('.path-unit-meta')).toHaveText(`${taughtWords(lesson).length} words, 1 of ${pathNodes(lesson).length} parts`);
  await expect(page.locator(`#${toggleId(m.id)} .path-module-count`)).toHaveText(
    `1 of ${m.lessons.reduce((n, l) => n + pathNodes(l).length, 0)} parts`,
  );
});

test('a unit title opens the lesson page, and focus comes back to the title', async ({ page }) => {
  await open(page);
  const l = ALL_LESSONS[0];
  await page.locator(`#${unitBtnId(l.id)}`).click();
  await expect(page).toHaveURL(new RegExp(`#/course/${l.id}$`));
  await page.getByRole('button', { name: 'Course' }).click();
  await expect(page.locator(`#${unitBtnId(l.id)}`)).toBeFocused();
});

test('a collapsed module expands, and the path remembers which modules are open', async ({ page }) => {
  await open(page);
  const [ab, , ak1] = MODULES;
  await expect(page.locator(`#${toggleId(ab.id)}`)).toHaveAttribute('aria-expanded', 'true');
  for (const m of MODULES.slice(1)) {
    await expect(page.locator(`#${toggleId(m.id)}`)).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator(`#mod-${m.id}-units`)).toBeHidden();
  }
  const toggle = page.locator(`#${toggleId(ak1.id)}`);
  await expect(toggle).toHaveAttribute('aria-controls', `mod-${ak1.id}-units`);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator(`#mod-${ak1.id}-units`)).toBeVisible();
  await expect(page.locator(`#mod-${ak1.id}-units > .path-unit`)).toHaveCount(ak1.lessons.length);
  await expect(page.locator(`#mod-${ak1.id}`)).toHaveText(`Module ${ak1.number}: ${ak1.title}`);

  // The keyboard works the banner too, and the choice survives a reload.
  await page.locator(`#${toggleId(ab.id)}`).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator(`#${toggleId(ab.id)}`)).toHaveAttribute('aria-expanded', 'false');
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window);
  await expect(page.locator(`#${toggleId(ab.id)}`)).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator(`#${toggleId(ak1.id)}`)).toHaveAttribute('aria-expanded', 'true');
});

test('with every part done, the top card says so and leads to practice', async ({ page }) => {
  await openWith(page, allDone(ALL_LESSONS.map((l) => l.id)));
  await expect(page.locator('.path-next')).toContainText('Course complete');
  await expect(page.locator('.path-next')).toContainText('Every part is done.');
  await expect(page.getByRole('button', { name: 'Show on path' })).toHaveCount(0);
  await expect(page.locator('[aria-current="step"]')).toHaveCount(0);
  await expect(page.locator('.path-chip-dot')).toHaveCount(0);
  // Every module is done, so every module starts closed.
  for (const m of MODULES) await expect(page.locator(`#${toggleId(m.id)}`)).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Go to practice' }).click();
  await expect(page).toHaveURL(/#\/practice$/);
});

/** The longest row in the course: 10 nodes (R-39), for example 5 New words parts and 5 others. */
const longest = ALL_LESSONS.reduce((a, l) => (pathNodes(l).length > pathNodes(a).length ? l : a));
const longestModule = MODULES.find((m) => m.lessons.includes(longest))!;

/** Open the longest row's module and measure that row: its lines, slots, node size, and scrolling. */
async function longestRow(page: Page) {
  await open(page);
  const t = page.locator(`#${toggleId(longestModule.id)}`);
  if ((await t.getAttribute('aria-expanded')) === 'false') await t.click();
  const track = page.getByRole('toolbar', { name: trackLabel(longestModule, longest), exact: true });
  await track.scrollIntoViewIfNeeded();
  return track.evaluate((el) => {
    const items = [...el.children].map((li) => li.getBoundingClientRect());
    const nodes = [...el.querySelectorAll('.path-node')].map((b) => b.getBoundingClientRect());
    return {
      nodes: nodes.length,
      lines: new Set(items.map((r) => Math.round(r.top))).size,
      slot: Math.round(items[0].width),
      hit: Math.min(...nodes.flatMap((r) => [r.width, r.height])),
      inside: el.scrollWidth - el.clientWidth,
    };
  });
}

const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('the path fits the window: 10 nodes on one line, a 56px hit area, and no sideways scroll on the page', async ({ page }) => {
  expect(pathNodes(longest).length).toBe(10);
  // At 1440 and 1024 the row fits the home column in 80px slots.
  for (const width of [1440, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await longestRow(page), `${width}px`).toEqual({ nodes: 10, lines: 1, slot: 80, hit: 56, inside: 0 });
    expect(await sideways(page), `${width}px`).toBe(0);
  }
  // On a phone the row stays one line in 64px slots and scrolls inside its own track, never the page.
  await page.setViewportSize({ width: 390, height: 844 });
  const narrow = await longestRow(page);
  expect(narrow).toMatchObject({ nodes: 10, lines: 1, slot: 64, hit: 56 });
  expect(narrow.inside).toBeGreaterThan(0);
  expect(await sideways(page)).toBe(0);
  // The keyboard reaches the last node, and the track scrolls it into view.
  const track = page.getByRole('toolbar', { name: trackLabel(longestModule, longest), exact: true });
  await track.locator('.path-node').first().focus();
  await page.keyboard.press('End');
  const last = track.locator('.path-node').last();
  await expect(last).toBeFocused();
  const [box, frame] = [(await last.boundingBox())!, (await track.boundingBox())!];
  expect(box.x).toBeGreaterThanOrEqual(frame.x);
  expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width);
  expect(await sideways(page)).toBe(0);
});

/** One finished part with its real total (New words records with another total are dropped on load, R-44 F6). */
const finished = (lessonId: string, part: string, at: string) => {
  const lesson = ALL_LESSONS.find((l) => l.id === lessonId)!;
  return { best: 1, total: gradedCount(lesson.parts[part as 'written'] ?? []) || 1, at };
};

test('Continue picks up where each kind of learner left off: Alif Baa, First conversations, Al-Kitaab (40B-09)', async ({ page }) => {
  const day = (d: number) => `2026-12-${String(d).padStart(2, '0')}T10:00:00.000Z`;
  const ab2 = pathNodes(ALL_LESSONS.find((l) => l.id === 'ab-u2')!).map((n) => n.part);
  const learners: { name: string; progress: Progress; at: [string, string, string] }[] = [
    {
      name: 'Alif Baa',
      progress: { ...allDone(['ab-u1']), 'ab-u2': { [ab2[0]]: finished('ab-u2', ab2[0], day(19)) } },
      at: ['ab', 'ab-u2', ab2[1]],
    },
    {
      name: 'First conversations',
      progress: { 'm1-l1': { written: finished('m1-l1', 'written', day(18)) }, 'm1-l2': { drag: finished('m1-l2', 'drag', day(19)) } },
      at: ['m1', 'm1-l2', 'listen'],
    },
    {
      // The walkthrough's learner: chapter 1, then chapter 2 Drag and drop, with all of Alif Baa still open.
      name: 'Al-Kitaab',
      progress: { ...allDone(['ak1-c1']), 'ak1-c2': { drag: finished('ak1-c2', 'drag', day(19)) } },
      at: ['ak1', 'ak1-c2', 'listen'],
    },
  ];
  for (const { name, progress, at } of learners) {
    await openWith(page, progress);
    const m = MODULES.find((x) => x.id === at[0])!;
    const lesson = m.lessons.find((l) => l.id === at[1])!;
    const node = pathNodes(lesson).find((n) => n.part === at[2])!;
    await expect(page.locator('.path-next .continue-label'), name).toHaveText('Pick up where you left off');
    // Built with titled, as the card is, so a title ending in "?" takes no colon (TO-42B F-6e).
    await expect(page.locator('.path-next .continue-what'), name).toHaveText(`${unitName(m, lesson)}, ${titled(lesson.title, node.label)}`);
    // The path agrees: that module is open, its chip has the dot, and its node is the one up next.
    await expect(page.locator(`#${toggleId(m.id)}`), name).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.chip', { has: page.locator('.path-chip-dot') }), name).toHaveText(shortOf(m));
    await expect(page.locator('[aria-current="step"]'), name).toHaveCount(1);
    await expect(page.locator(`#${nodeId(lesson.id, node.part)}`), name).toHaveAttribute('aria-current', 'step');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page, name).toHaveURL(new RegExp(`#/course/${lesson.id}/${node.part}$`));
  }
});

test('replaying a finished part in another module does not move Continue, and old progress still resumes (R-101 F-2)', async ({ page }) => {
  const day = (d: number) => `2026-12-${String(d).padStart(2, '0')}T10:00:00.000Z`;
  const ak1 = MODULES.find((m) => m.id === 'ak1')!;
  const c4 = ak1.lessons.find((l) => l.id === 'ak1-c4')!;
  const together = pathNodes(c4).find((n) => n.part === 'together')!;
  // Alif Baa unit 1 and chapters 1 to 3 saved before first finishes were kept (no `first`), then
  // chapter 4 up to Listen and write with first finishes, as this build saves them.
  const progress: Progress = {
    ...allDone(['ab-u1', 'ak1-c1', 'ak1-c2', 'ak1-c3']),
    'ak1-c4': Object.fromEntries(
      pathNodes(c4)
        .filter((n) => n.part !== 'together' && n.part !== 'compose')
        .map((n) => [n.part, { ...finished('ak1-c4', n.part, day(13)), first: day(13) }]),
    ),
  };
  const card = `${unitName(ak1, c4)}, ${titled(c4.title, together.label)}`;
  await openWith(page, progress);
  await expect(page.locator('.path-next .continue-what')).toHaveText(card);

  // Replay Alif Baa unit 1's All together today.
  await page.evaluate(() => (window.location.hash = '/course/ab-u1/together'));
  await expect(page.locator('.runner-count')).toBeVisible();
  while ((await page.locator('.done').count()) === 0) await page.getByRole('button', { name: 'Skip', exact: true }).first().click();
  await finishWith(page, 'Back to lesson');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.course.v1')!)['ab-u1'].together);
  // The replay moved its last finish to today and kept the old finish as its first.
  expect(Date.parse(saved.at)).toBeGreaterThan(Date.parse(day(19)));
  expect(saved.first).toBe('2026-12-01T00:00:00.000Z');

  // Continue, the chip dot, the open module and Up next all stay in chapter 4.
  await page.getByRole('button', { name: 'Course' }).click();
  await expect(page.locator('.path-next .continue-what')).toHaveText(card);
  await expect(page.locator('.chip', { has: page.locator('.path-chip-dot') })).toHaveText(shortOf(ak1));
  await expect(page.locator(`#${toggleId('ak1')}`)).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('[aria-current="step"]')).toHaveCount(1);
  await expect(page.locator(`#${nodeId('ak1-c4', 'together')}`)).toHaveAttribute('aria-current', 'step');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/#\/course\/ak1-c4\/together$/);
});

/** A row's scroll state, edge classes, fade widths and the right edge of its last label's text. */
const rowState = (track: Locator) =>
  track.evaluate((el) => {
    const cs = getComputedStyle(el);
    const label = el.lastElementChild!.querySelector('.path-node-label')!;
    const range = document.createRange();
    range.selectNodeContents(label);
    const box = el.getBoundingClientRect();
    return {
      left: el.scrollLeft,
      max: el.scrollWidth - el.clientWidth,
      hiddenRight: el.scrollWidth - parseFloat(cs.paddingRight) - el.scrollLeft - el.clientWidth,
      cls: el.className,
      fadeL: el.style.getPropertyValue('--fade-l'),
      fadeR: el.style.getPropertyValue('--fade-r'),
      snug: el.style.getPropertyValue('--snug'),
      mask: cs.maskImage || cs.webkitMaskImage,
      slot: el.firstElementChild!.getBoundingClientRect().width,
      labelRight: range.getBoundingClientRect().right,
      visibleRight: box.left + el.clientLeft + el.clientWidth,
    };
  });

test('a row fades only over what it hides, up to 56 px, and a row that just overflows fits with its last label whole (TO-42B F-4)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openWith(page, {}, { 'qalam.path.open': ['ab', 'ak1'] });
  const row = (m: string, id: string) => {
    const mod = MODULES.find((x) => x.id === m)!;
    return page.getByRole('toolbar', {
      name: trackLabel(
        mod,
        mod.lessons.find((l) => l.id === id)!,
      ),
      exact: true,
    });
  };

  // Alif Baa unit 2 hides only the track's padding at 390: no fade, and "All together" reads whole.
  const u2 = row('ab', 'ab-u2');
  await u2.scrollIntoViewIfNeeded();
  let s = await rowState(u2);
  expect(s.hiddenRight).toBeLessThanOrEqual(0.5);
  expect(s.cls).toBe('path-track');
  expect(s.mask).toBe('none');
  expect(s.labelRight).toBeLessThanOrEqual(s.visibleRight);

  // A long row: the full 56 px fade at its start, then one that shrinks to what is left as it scrolls.
  const c4 = row('ak1', 'ak1-c4');
  await c4.scrollIntoViewIfNeeded();
  s = await rowState(c4);
  expect(s.cls).toBe('path-track has-more-right');
  expect([s.fadeR, s.mask]).toEqual(['56px', expect.stringContaining('calc(100% - 56px)')]);
  await c4.evaluate((el) => (el.scrollLeft = el.scrollWidth - el.clientWidth - 28));
  await expect.poll(async () => (await rowState(c4)).fadeR).toBe('20px');
  s = await rowState(c4);
  expect(s.cls).toBe('path-track has-more-left has-more-right');
  expect(s.fadeL).toBe('56px');
  expect(s.mask).toContain('calc(100% - 20px)');
  await c4.evaluate((el) => (el.scrollLeft = 14));
  await expect.poll(async () => (await rowState(c4)).fadeL).toBe('6px');

  // At 440 px a six-part row overflows by a few px: it is drawn that much tighter, so it fits, with
  // no fade and its last label whole; a longer row still fades.
  await page.setViewportSize({ width: 440, height: 844 });
  const u3 = row('ab', 'ab-u3');
  await u3.scrollIntoViewIfNeeded();
  await expect.poll(async () => (await rowState(u3)).snug).not.toBe('');
  s = await rowState(u3);
  expect(s.cls).toBe('path-track');
  expect(s.hiddenRight).toBeLessThanOrEqual(0.5);
  expect(s.slot).toBeGreaterThanOrEqual(64 - 24 / 6);
  expect(s.slot).toBeLessThan(64);
  expect(s.labelRight).toBeLessThanOrEqual(s.visibleRight);
  expect((await rowState(c4)).cls).toContain('has-more-right');
});

test('at 390x844 a row with more parts than fit fades at its edge, starts at its next part, and scrolls by pen (40B-17)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const ak1 = MODULES.find((m) => m.id === 'ak1')!;
  // Al-Kitaab is opened in the saved state, so the test reaches its fade and pen checks whichever
  // module a build opens by default (TO-42B F-6a).
  await openWith(
    page,
    { ...allDone(['ak1-c1']), 'ak1-c2': { drag: finished('ak1-c2', 'drag', '2026-12-19T10:00:00.000Z') } },
    { 'qalam.path.open': ['ak1'] },
  );
  const row = (id: string) =>
    page.getByRole('toolbar', {
      name: trackLabel(
        ak1,
        ak1.lessons.find((l) => l.id === id)!,
      ),
      exact: true,
    });
  const state = (id: string) =>
    row(id).evaluate((el) => ({
      left: el.scrollLeft,
      room: el.scrollWidth - el.clientWidth,
      cls: el.className,
      mask: getComputedStyle(el).maskImage || getComputedStyle(el).webkitMaskImage,
    }));

  // A row that has not started: at its start, faded on the right only.
  const c3 = row('ak1-c3');
  await c3.scrollIntoViewIfNeeded();
  const s = await state('ak1-c3');
  expect(s.room).toBeGreaterThan(0);
  expect(s.left).toBe(0);
  expect(s.cls).toContain('has-more-right');
  expect(s.cls).not.toContain('has-more-left');
  expect(s.mask).toContain('linear-gradient');

  // The row Continue points into starts with its next part, and the part done before it, in view.
  const c2 = row('ak1-c2');
  const [next, before, frame] = await Promise.all([
    page.locator(`#${nodeId('ak1-c2', 'listen')}`).boundingBox(),
    page.locator(`#${nodeId('ak1-c2', 'drag')}`).boundingBox(),
    c2.boundingBox(),
  ]);
  for (const b of [next!, before!]) {
    expect(b.x).toBeGreaterThanOrEqual(frame!.x);
    expect(b.x + b.width).toBeLessThanOrEqual(frame!.x + frame!.width);
  }
  expect((await state('ak1-c2')).cls).toContain('has-more-left');

  const cdp = await page.context().newCDPSession(page);

  // Pen: a drag along the row scrolls it and opens nothing; a tap still opens the part.
  const c4 = row('ak1-c4');
  await c4.scrollIntoViewIfNeeded();
  const first = c4.locator('.path-node').first();
  const [fx, fy] = await (async () => {
    const b = (await first.boundingBox())!;
    return [b.x + b.width / 2, b.y + b.height / 2];
  })();
  const url = page.url();
  await penDrag(cdp, [fx + 200, fy], [fx + 20, fy]);
  await expect.poll(async () => (await state('ak1-c4')).left).toBeGreaterThan(100);
  await page.waitForTimeout(200);
  expect(page.url()).toBe(url);
  const tap = c4.locator('.path-node').nth(5);
  const t = (await tap.boundingBox())!;
  await penStroke(cdp, [
    [t.x + t.width / 2, t.y + t.height / 2],
    [t.x + t.width / 2 + 1, t.y + t.height / 2],
  ]);
  await expect(page).toHaveURL(new RegExp(`#/course/ak1-c4/${pathNodes(ak1.lessons[3])[5].part}$`));
});

test('at 1368x912 every row fits, so none fades (40B-17)', async ({ page }) => {
  await page.setViewportSize({ width: 1368, height: 912 });
  await openWith(page, allDone(['ak1-c1']));
  await openAllModules(page);
  const faded = await page
    .locator('.path-track')
    .evaluateAll((els) =>
      els.filter((e) => /has-more/.test(e.className) || e.scrollWidth > e.clientWidth).map((e) => e.getAttribute('aria-label')),
    );
  expect(faded).toEqual([]);
});

test.describe('with a touch screen', () => {
  test.use({ hasTouch: true });

  test('at 390x844 a finger swipe scrolls a path row, never the page, and the left edge fades in (40B-17)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const ak1 = MODULES.find((m) => m.id === 'ak1')!;
    // Al-Kitaab opened in the saved state, as in the pen test above (TO-42B F-6a).
    await openWith(page, allDone(['ak1-c1']), { 'qalam.path.open': ['ak1'] });
    const row = page.getByRole('toolbar', { name: trackLabel(ak1, ak1.lessons[2]), exact: true });
    await row.scrollIntoViewIfNeeded();
    const state = () => row.evaluate((el) => ({ left: el.scrollLeft, room: el.scrollWidth - el.clientWidth, cls: el.className }));
    const s0 = await state();
    expect(s0.room).toBeGreaterThan(0);
    expect(s0.left).toBe(0);
    const box = (await row.boundingBox())!;
    const [x0, y0] = [box.x + box.width * 0.8, box.y + 30];
    const pageY = await page.evaluate(() => window.scrollY);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
    for (let i = 1; i <= 12; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 - i * 15, y: y0 }] });
      await page.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(async () => (await state()).left).toBeGreaterThan(40);
    await expect.poll(async () => (await state()).cls).toContain('has-more-left');
    expect(await sideways(page)).toBe(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(pageY);
    // A swipe opens nothing.
    await expect(page).toHaveURL(/#\/?$/);
  });
});
