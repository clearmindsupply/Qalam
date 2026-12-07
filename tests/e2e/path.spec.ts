import { expect, test, type Page } from '@playwright/test';
import { ALL_LESSONS, MODULES } from '../../src/course';
import { gradedCount } from '../../src/exercises/run';
import { nodeAriaLabel, nodeId, pathNodes, toggleId, trackLabel, unitBtnId, unitName, type NodeState } from '../../src/screens/path';
import { FAKE_SPEECH, open } from './helpers';

/** The Course tab path: banners, unit rows, one node per part, the next node, keyboard and focus. */

test.describe.configure({ timeout: 90_000 });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

type Progress = Record<string, Record<string, { best: number; total: number; at: string }>>;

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

/** Open the app with this progress saved, the way it would be after earlier sessions. */
async function openWith(page: Page, progress: Progress) {
  await open(page);
  await page.evaluate((p) => {
    localStorage.clear();
    localStorage.setItem('qalam.course.v1', JSON.stringify(p));
  }, progress);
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
      await expect(unit.locator('.path-unit-meta')).toHaveText(`${l.words.length} words, 0 of ${nodes.length} parts`);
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
  while ((await page.locator('.summary').count()) === 0) await page.getByRole('button', { name: 'Skip' }).click();
  await page.getByRole('button', { name: 'Back to lesson' }).click();
  await page.getByRole('button', { name: 'Course' }).click();

  const node = page.locator(`#${nodeId(lesson.id, 'listen')}`);
  await expect(node).toBeFocused();
  await expect(node).toHaveAttribute('aria-label', nodeAriaLabel(m, lesson, listen, 'done'));
  await expect(page.locator('.path-node-item', { has: node })).toHaveClass(/is-done/);
  const unit = page.locator('.path-unit', { has: node });
  await expect(unit.locator('.path-unit-meta')).toHaveText(`${lesson.words.length} words, 1 of ${pathNodes(lesson).length} parts`);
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
