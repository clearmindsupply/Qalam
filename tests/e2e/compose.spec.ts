import { expect, test, type Page, type Route } from '@playwright/test';
import { findLesson, MODULES } from '../../src/course';
import { composePrompt } from '../../src/course/compose';
import type { ComposeExercise } from '../../src/exercises/types';
import { nodeAriaLabel, nodeId, pathNodes, toggleId } from '../../src/screens/path';
import { FAKE_SPEECH, open, openWithKey, penSession, spoken, writeOnPad, finishWith } from './helpers';

/** Write about it: the closing connected-writing part of a conversation lesson, with and without a Claude key. */

test.describe.configure({ timeout: 120_000 });

const API = 'https://api.anthropic.com/v1/messages';

const GRAMMAR_TERMS =
  /\b(plurals?|nouns?|verbs?|participles?|tense|passive|dual|subjunctive|imperative|idafa|nisba|adjectives?|pronouns?|use|review)\b/i;
const taskOf = (id: string) => findLesson(id)!.lesson.parts.compose![0] as ComposeExercise;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

/** One short word on the first line of the ruled page: enough ink for Done or a check. */
async function writeALine(page: Page) {
  const c = await penSession(page);
  const box = (await page.locator('.free-pad').boundingBox())!;
  const baseline = Math.max(100, Math.min(150, box.height / 4)) * 0.8;
  const L = await page.evaluate(() =>
    (
      window as unknown as { __qalam: { layoutLine(w: number, h: number, t: string, s: unknown): { baseline: number }; arabic: unknown } }
    ).__qalam.layoutLine(600, 300, 'باب', (window as unknown as { __qalam: { arabic: unknown } }).__qalam.arabic),
  );
  await writeOnPad(page, c, 'باب', {
    pad: '.free-pad',
    layout: [600, 300],
    scale: 0.5,
    dx: Math.max(0, box.width - 420),
    dy: baseline - L.baseline * 0.5,
  });
}

const stored = (page: Page, key: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), key);

test('without a key: write, compare with the lesson, mark each sentence, and the part is done', async ({ page }) => {
  const task = taskOf('m1-l4');
  await open(page, 'course/m1-l4/compose');
  await expect(page.getByRole('heading', { name: 'Write about it', level: 1 })).toBeVisible();
  await expect(page.locator('.compose-prompt')).toHaveText(task.prompt);
  await expect(page.locator('.compose-cues li')).toHaveText(task.cues.map((c) => c.cue));
  await expect(page.locator('.free-side')).toContainText('tap Done to compare');
  await expect(page.getByRole('button', { name: 'Check with Claude' })).toHaveCount(0);

  const done = page.getByRole('button', { name: 'Done', exact: true });
  await expect(done).toBeDisabled();
  await writeALine(page);
  await done.click();

  // The lesson's own sentence for each cue, vowelled and spoken on request.
  const models = page.locator('.compose-model');
  await expect(models).toHaveCount(task.cues.length);
  for (const [i, c] of task.cues.entries()) {
    await expect(models.nth(i).locator('.compose-model-cue')).toHaveText(c.cue);
    await expect(models.nth(i).locator('.fw-ar')).toHaveText(c.say ?? c.ar);
    await expect(models.nth(i).locator('.compose-model-en')).toHaveText(c.en);
  }
  await page.getByRole('button', { name: 'Hear sentence 2' }).click();
  expect((await spoken(page)).at(-1)?.text).toBe(task.cues[1].say);

  // Finish waits until every sentence is marked.
  const finish = page.getByRole('button', { name: 'Finish' });
  await expect(finish).toBeDisabled();
  await page.getByRole('radiogroup', { name: 'Sentence 1: did you write it?' }).getByRole('radio', { name: 'I wrote this' }).click();
  await page.getByRole('radiogroup', { name: 'Sentence 3: did you write it?' }).getByRole('radio', { name: 'I wrote this' }).click();
  for (const i of [2, 4])
    await page
      .getByRole('radiogroup', { name: `Sentence ${i}: did you write it?` })
      .getByRole('radio', { name: 'Not yet' })
      .click();
  await expect(page.getByRole('radio', { name: 'I wrote this' }).first()).toHaveAttribute('aria-checked', 'true');
  await finish.click();

  // A title that ends in "?" takes no colon after it (40A-27).
  await expect(page.getByRole('heading', { name: 'Where are you from? Write about it complete' })).toBeVisible();
  await expect(page.locator('.done')).toContainText(`You wrote 2 of the lesson's ${task.cues.length} sentences.`);
  // Recorded as done with the self-mark; nothing went to review.
  expect((await stored(page, 'qalam.course.v1'))['m1-l4'].compose).toMatchObject({ best: 2, total: task.cues.length });
  expect(await stored(page, 'qalam.review.v1')).toBeNull();

  await finishWith(page, 'Back to lesson');
  await expect(page).toHaveURL(/#\/course\/m1-l4$/);
  const row = page.locator('.part-row', { hasText: 'Write about it' });
  await expect(row).toHaveClass(/is-done/);
  await expect(row).toContainText(`Wrote 2 of ${task.cues.length} sentences`);

  // The node is done on the path too.
  await page.getByRole('button', { name: 'Course' }).click();
  const m = MODULES.find((x) => x.id === 'm1')!;
  const lesson = findLesson('m1-l4')!.lesson;
  const node = pathNodes(lesson).find((n) => n.part === 'compose')!;
  const toggle = page.locator(`#${toggleId(m.id)}`);
  if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click();
  await expect(page.locator(`#${nodeId(lesson.id, 'compose')}`)).toHaveAttribute('aria-label', nodeAriaLabel(m, lesson, node, 'done'));
});

test('the last part leads to the next lesson, and Write again starts a fresh page', async ({ page }) => {
  await open(page, 'course/m1-l1/compose');
  await writeALine(page);
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  for (const g of await page.getByRole('radiogroup').filter({ hasText: 'Not yet' }).all())
    await g.getByRole('radio', { name: 'Not yet' }).click();
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.locator('.done')).toContainText('You wrote 0 of');
  // The first Write about it earns its badge, which plays before the page starts again.
  await finishWith(page, 'Write again');
  await expect(page.getByRole('button', { name: 'Done', exact: true })).toBeDisabled();
  await expect(page.locator('.compose-model')).toHaveCount(0);
  await writeALine(page);
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  for (const g of await page.getByRole('radiogroup').filter({ hasText: 'I wrote this' }).all())
    await g.getByRole('radio', { name: 'I wrote this' }).click();
  await page.getByRole('button', { name: 'Finish' }).click();
  const total = taskOf('m1-l1').cues.length;
  expect((await stored(page, 'qalam.course.v1'))['m1-l1'].compose).toMatchObject({ best: total, total });
  await finishWith(page, 'Next lesson');
  await expect(page).toHaveURL(/#\/course\/m1-l2$/);
  await expect(page.getByRole('heading', { name: 'Names', level: 1 })).toBeVisible();
});

interface Captured {
  headers: Record<string, string>;
  body: {
    model: string;
    max_tokens: number;
    output_config: { effort: string; format: { type: string; schema: { properties: Record<string, unknown> } } };
    messages: { content: [{ type: string; source: { media_type: string; data: string } }, { text: string }] }[];
  };
}

async function mockClaude(page: Page, captured: Captured[]) {
  await page.route(API, async (route: Route) => {
    const body = route.request().postDataJSON() as Captured['body'];
    captured.push({ headers: route.request().headers(), body });
    const audit = {
      legible: true,
      transcription: 'انا من امريكا',
      corrected: 'أنا من أمريكا',
      vocalized: 'أَنا مِنْ أَمْرِيكا',
      translation: "I'm from America.",
      summary: 'Clear. Two hamzas are missing.',
      strengths: ['Your letters sit on the line.'],
      issues: [
        {
          category: 'spelling',
          severity: 'minor',
          written: 'انا',
          expected: 'أنا',
          explanation: 'أنا starts with hamza on alif.',
          letters: ['أ'],
          box: [],
        },
      ],
      practice: { letters: ['أ'], words: [{ text: 'أنا', vocalized: 'أَنا' }] },
      recurring: [],
    };
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({
        content: [{ type: 'text', text: JSON.stringify(audit) }],
        stop_reason: 'end_turn',
        usage: { input_tokens: 3000, output_tokens: 900 },
      }),
    });
  });
}

test('with a key: Claude reads the page with the free-write request, then the learner compares and finishes', async ({ page }) => {
  const captured: Captured[] = [];
  await mockClaude(page, captured);
  const task = taskOf('m1-l4');
  // The key lives in memory only (ruling R-54): type it in Settings, then go to the part inside the app.
  // The model and depth are the defaults, Sonnet 5.5 at medium.
  await openWithKey(page, 'course/m1-l4/compose');
  await expect(page.locator('.fw-model')).toHaveText('Claude Sonnet 5.5');
  await expect(page.getByRole('button', { name: 'Done', exact: true })).toHaveCount(0);
  const check = page.getByRole('button', { name: 'Check with Claude' });
  await expect(check).toBeDisabled();
  await writeALine(page);
  await check.click();
  await expect(page.locator('.free-side')).toContainText('انا من امريكا');
  await expect(page.locator('.free-side')).toContainText("I'm from America.");
  await expect(page.locator('.fw-issues li')).toHaveCount(1);
  // The practice set would leave the page, so Write about it offers only the words to hear.
  await expect(page.getByRole('button', { name: 'Practice these' })).toHaveCount(0);

  // The same request Free write sends, with the task as what the learner meant.
  expect(captured).toHaveLength(1);
  const { headers, body } = captured[0];
  expect(headers['authorization']).toBe('Bearer sk-ant-test');
  expect(headers['anthropic-dangerous-direct-browser-access']).toBe('true');
  expect(body.model).toBe('claude-sonnet-5-5');
  expect(body.output_config.format.type).toBe('json_schema');
  expect(Object.keys(body.output_config.format.schema.properties)).toContain('transcription');
  const [image, text] = body.messages[0].content;
  expect(image.source.media_type).toBe('image/png');
  expect(text.text).toMatch(/^Image size: \d+ x \d+ pixels\./);
  expect(text.text).toContain(`What I meant to write: My answer to this task. ${task.prompt} Cues: ${task.cues[0].cue}`);

  // Then the lesson's sentences, marked one by one.
  await expect(page.locator('.compose-model')).toHaveCount(task.cues.length);
  for (const g of await page.getByRole('radiogroup').filter({ hasText: 'I wrote this' }).all())
    await g.getByRole('radio', { name: 'I wrote this' }).click();
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.locator('.done')).toContainText(`You wrote ${task.cues.length} of the lesson's ${task.cues.length} sentences.`);
  expect((await stored(page, 'qalam.course.v1'))['m1-l4'].compose).toMatchObject({ best: task.cues.length, total: task.cues.length });
  expect(await stored(page, 'qalam.review.v1')).toBeNull();
});

test("Write about it gives a plain task line, not the goal's grammar, and speaks nothing on opening (40B-13)", async ({ page }) => {
  // Chapter 3's goal plans "use plurals such as أولاد and بنات, and say whose by putting two nouns together".
  await open(page, 'course/ak1-c3/compose');
  const prompt = page.locator('.compose-prompt');
  // The line shown is the one the course gives this lesson (its own writeAbout task, or plainTask of the goal's
  // topic), so a content change to the line cannot break this test.
  const lesson = findLesson('ak1-c3')!.lesson;
  const expected = composePrompt(lesson);
  expect(expected).toMatch(/^Write 3 or 4 sentences in Arabic: /);
  // The line keeps its tasks (R-112 F-1): task text after the colon, in more than one clause, with the
  // Arabic words it asks for, so a task line that lost its clauses fails here too, not only in compose.test.ts.
  const tasks = expected.replace(/^Write 3 or 4 sentences in Arabic: /, '');
  expect(tasks).toMatch(/^[a-z]\S*( \S+){4,}\.$/);
  expect(tasks.split(/, /).length).toBeGreaterThanOrEqual(2);
  expect(tasks).toMatch(/[\u0621-\u064A]/);
  expect(taskOf('ak1-c3').prompt).toBe(expected);
  await expect(prompt).toHaveText(expected);
  expect(expected).not.toMatch(GRAMMAR_TERMS);
  await page.waitForTimeout(1500);
  expect(await spoken(page)).toEqual([]);
  // Every chapter's task line, as shown: no grammar terms.
  for (const m of MODULES.filter((x) => x.focus === 'conversation'))
    for (const l of m.lessons) {
      const p = taskOf(l.id).prompt;
      expect(p, l.id).not.toMatch(GRAMMAR_TERMS);
    }
  // The next lesson after a chapter is the next chapter (40B-14). This part has no key and sends nothing
  // to Claude. What Claude is told, the task line with the cues, is checked by the with-key test above,
  // on m1-l4, whose line plainTask leaves as it is (TO-42B F-6d).
  await open(page, 'course/ak1-c1/compose');
  await writeALine(page);
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  for (const g of await page.getByRole('radiogroup').filter({ hasText: 'Not yet' }).all())
    await g.getByRole('radio', { name: 'Not yet' }).click();
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByRole('heading', { name: 'Who you are, where you live: Write about it complete' })).toBeVisible();
  await finishWith(page, 'Next chapter');
  await expect(page).toHaveURL(/#\/course\/ak1-c2$/);
});
