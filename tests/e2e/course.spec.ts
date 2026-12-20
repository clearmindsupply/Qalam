import { expect, test } from '@playwright/test';
import { ALL_LESSONS, findLesson, MODULES, partsOf, taughtWords } from '../../src/course';
import { lessonLine } from '../../src/course/compose';
import { countText, partCount, partNote } from '../../src/course/notes';
import { pathNodes } from '../../src/screens/path';
import { FAKE_SPEECH, inkPixels, open, penSession, spoken, utterances, writeOnPad, finishWith, checkWordsByHand } from './helpers';

// Writing a sentence with the simulated pen takes a while, more so with tests running in parallel.
test.describe.configure({ timeout: 90_000 });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

test('home shows the course path by module, and a unit title opens its conversation and parts', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('tab', { name: /Course/ })).toHaveAttribute('aria-selected', 'true');
  for (const m of MODULES) await expect(page.locator(`#mod-${m.id}`)).toHaveText(`Module ${m.number}: ${m.title}`);
  await expect(page.getByRole('heading', { name: /^Module 1: Letters and sounds/, level: 2 })).toBeVisible();
  await expect(page.getByRole('heading', { name: /^Module 2: First conversations/, level: 2 })).toBeVisible();
  await expect(page.getByRole('heading', { name: /^Module 3: Al-Kitaab Part One/, level: 2 })).toBeVisible();
  // Only the module holding the next part starts open.
  await expect(page.locator('.path-unit')).toHaveCount(MODULES[0].lessons.length);
  await page.getByRole('button', { name: /^Module 2: First conversations/ }).click();
  await page.getByRole('button', { name: /Greetings$/ }).click();

  await expect(page).toHaveURL(/#\/course\/m1-l1$/);
  await expect(page.getByRole('heading', { name: 'Greetings', level: 1 })).toBeVisible();
  const greetings = findLesson('m1-l1')!.lesson;
  await expect(page.locator('.dialogue .line')).toHaveCount(greetings.dialogue.length);
  await expect(page.locator('.line-ar').first()).toHaveText('السَّلامُ عَلَيْكُم.');
  // One row per part: the New words parts first, then the four practice parts, then Write about it.
  const parts = partsOf(greetings).map((p) => p.label);
  expect(parts.slice(-5)).toEqual(['Write', 'Drag and drop', 'Listen and write', 'All together', 'Write about it']);
  expect(parts[0]).toMatch(/^New words( 1)?$/);
  await expect(page.locator('.part-row')).toHaveCount(parts.length);
  await expect(page.locator('.part-row .set-title')).toHaveText(parts);
});

test('each part row says what that part does, and counts its items as the item counter does (40A-14)', async ({ page }) => {
  for (const id of ['ab-u1', 'ak1-c1', 'm1-l1']) {
    const lesson = findLesson(id)!.lesson;
    await open(page, `course/${id}`);
    const parts = partsOf(lesson);
    const notes = parts.map((p) =>
      p.id === 'compose' ? partNote(lesson, p.id) : `${partNote(lesson, p.id)} ${countText(partCount(lesson, p.id))}`,
    );
    await expect(page.locator('.part-row .set-note')).toHaveText(notes);
    // No two parts of a lesson share a line, and Write about it gives the lesson's own task.
    expect(new Set(notes).size, id).toBe(notes.length);
    if (lesson.parts.compose)
      await expect(page.locator('.part-row', { hasText: 'Write about it' }).locator('.set-note')).toHaveText(
        /^Write 3 or 4 sentences in Arabic: /,
      );
  }
  // Unit 1's Drag and drop matches and builds words from letter tiles; it builds no sentences.
  const ab1 = page.locator('.part-row', { hasText: 'Drag and drop' }).locator('.set-note');
  await open(page, 'course/ab-u1');
  await expect(ab1).toContainText('letter tiles');
  await expect(ab1).not.toContainText('sentence');
  // The count on the row is the total the counter shows in the part: "5 items" and "0/5".
  const n = partCount(findLesson('ab-u1')!.lesson, 'drag').items;
  await expect(ab1).toContainText(` ${n} items.`);
  await page.locator('.part-row', { hasText: 'Drag and drop' }).click();
  await expect(page.locator('.runner-count')).toHaveText(`0/${n}`);
  // A New words part counts its word cards too: "25 items, 19 to answer" and "0/25".
  const words = partCount(findLesson('ak1-c1')!.lesson, 'words-1');
  expect(words.answered).toBeLessThan(words.items);
  await open(page, 'course/ak1-c1');
  const row = page.locator('.part-row', { hasText: 'New words 1' });
  await expect(row.locator('.set-note')).toContainText(`${words.items} items, ${words.answered} to answer.`);
  await row.click();
  await expect(page.locator('.runner-count')).toHaveText(`0/${words.items}`);
});

test('the top card starts at the first unfinished part', async ({ page }) => {
  await open(page);
  const first = ALL_LESSONS[0];
  await expect(page.locator('.path-next')).toContainText('Start here');
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  const part = pathNodes(first)[0].part;
  await expect(page).toHaveURL(new RegExp(`#/course/${first.id}/${part}$`));
  // A lesson opens on New words when it has them, and the first card introduces the first word of the part.
  // A letters lesson with no readable words (R-30) opens on its first practice part.
  const cards = (first.parts[part] ?? []).filter((e) => e.kind === 'intro').length;
  if (part.startsWith('words-')) await expect(page.getByRole('heading', { name: `New word 1 of ${cards}` })).toBeVisible();
  else await expect(page.locator('.runner-count')).toBeVisible();
});

test('the practice tab has a button for every practice method', async ({ page }) => {
  await open(page);
  await page.getByRole('tab', { name: /Practice/ }).click();
  await expect(page).toHaveURL(/#\/practice$/);
  await expect(page.getByRole('tab', { name: /Practice/ })).toHaveAttribute('aria-selected', 'true');
  for (const name of [
    'Trace',
    'Copy',
    'Write from memory',
    'Listen and write',
    'Listen and answer',
    'Word quiz',
    'Build a sentence',
    'Match pairs',
    'Build a word',
    'Free write',
  ])
    await expect(page.locator('.drill .drill-label', { hasText: new RegExp(`^${name}$`) })).toHaveCount(1);
  await expect(page.locator('.drill:disabled')).toHaveCount(0);
});

test('a practice drill runs a round from the chosen module, then offers a new round', async ({ page }) => {
  await open(page, 'practice');
  await page.getByRole('radio', { name: 'Letters and sounds' }).click();
  await expect(page).toHaveURL(/#\/practice\/ab$/);
  await page.locator('.drill', { hasText: 'Match pairs' }).click();
  await expect(page).toHaveURL(/#\/drill\/match\/ab\/?/);
  await expect(page.locator('.runner-count')).toHaveText('0/4');
  while ((await page.locator('.done').count()) === 0) await page.getByRole('button', { name: 'Skip' }).first().click();
  await expect(page.getByRole('heading', { name: /Match pairs complete/ })).toBeVisible();
  await finishWith(page, 'New round');
  await expect(page).toHaveURL(/#\/drill\/match\/ab\/2$/);
  await expect(page.locator('.runner-count')).toHaveText('0/4');
  await page.getByRole('button', { name: 'Close lesson' }).click();
  await expect(page).toHaveURL(/#\/practice\/ab$/);
});

test('arrow keys move between the home tabs', async ({ page }) => {
  await open(page);
  await page.getByRole('tab', { name: /Course/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#\/practice$/);
  await expect(page.getByRole('tab', { name: /Practice/ })).toBeFocused();
});

test('the conversation plays line by line in a man’s and a woman’s voice', async ({ page }) => {
  await open(page, 'course/m1-l1');
  await page.getByRole('button', { name: 'Play conversation' }).click();
  await expect
    .poll(async () => (await spoken(page)).map((s) => [s.text, s.voice]), { timeout: 10_000 })
    .toEqual([
      ['السَّلامُ عَلَيْكُم.', 'hamed'],
      ['وَعَلَيْكُمُ السَّلام.', 'salma'],
      ['كَيْفَ حالُكِ؟', 'hamed'],
      ['بِخَيْر، الحَمْدُ لِلّه. وَأَنْتَ؟', 'salma'],
      ['بِخَيْر، شُكْرًا.', 'hamed'],
    ]);
  await expect(page.getByRole('button', { name: 'Play conversation' })).toBeVisible();
});

test('transliteration and English can be hidden', async ({ page }) => {
  await open(page, 'course/m1-l2');
  const lines = findLesson('m1-l2')!.lesson.dialogue.length;
  await expect(page.locator('.line-tr')).toHaveCount(lines);
  // Exact names: a part row's name holds its note, which can say "match Arabic to English" (40A-14).
  await page.getByRole('button', { name: 'Transliteration', exact: true }).click();
  await expect(page.locator('.line-tr')).toHaveCount(0);
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await expect(page.locator('.line-en')).toHaveCount(0);
  await expect(page.locator('.line-ar')).toHaveCount(lines);
});

test('a new word plays from its vowelled form', async ({ page }) => {
  await open(page, 'course/m1-l1');
  await page.getByRole('button', { name: /Hear shukran/ }).click();
  expect((await spoken(page)).map((s) => s.text)).toEqual(['شُكْرًا']);
});

test('listen and write: the audio plays, the words stay hidden, and each word is set as it passes', async ({ page }) => {
  // Sentence words checked by Check word, as this test writes them (flow.spec covers the automatic checks).
  await checkWordsByHand(page);
  await open(page, 'course/m1-l1/listen');
  await expect(page.getByRole('heading', { name: 'Listen and write' })).toBeVisible();
  await expect.poll(async () => (await spoken(page)).map((s) => s.text)).toEqual(['السَّلامُ عَلَيْكُم']);
  await expect(page.locator('.model-card')).toHaveCount(0);
  await expect(page.locator('.ex-write')).not.toContainText('السلام');
  await expect(page.locator('.aword-blank')).toHaveCount(2);

  await page.getByRole('button', { name: 'Slow' }).click();
  expect((await utterances(page)).at(-1)).toMatchObject({ text: 'السَّلامُ عَلَيْكُم', rate: 0.6 });

  const checkWord = page.getByRole('button', { name: 'Check word' });
  await expect(checkWord).toBeDisabled();
  const c = await penSession(page);
  await writeOnPad(page, c, 'السلام');
  await checkWord.click();
  await expect(page.locator('.aword').nth(0)).toHaveClass(/is-set/);
  await expect(page.locator('.aword').nth(0)).toHaveText('السلام');
  await expect(page.locator('.aword').nth(1)).toHaveClass(/is-current/);
  await expect.poll(() => inkPixels(page)).toBe(0);
  expect((await spoken(page)).at(-1)?.text).toBe('السَّلامُ');

  await writeOnPad(page, c, 'عليكم');
  await checkWord.click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await expect(page.locator('.aword.is-set')).toHaveCount(2);
  await expect(page.locator('.result-detail')).toContainText('Every word right on the first try.');
  await expect(page.locator('.reveal')).toContainText('السَّلامُ عَلَيْكُم');
  await expect(page.locator('.reveal')).toContainText('Hello.');
});

test('listen and answer accepts any of the listed answers, word by word', async ({ page }) => {
  // Sentence words checked by Check word, as this test writes them (flow.spec covers the automatic checks).
  await checkWordsByHand(page);
  await open(page, 'course/m1-l1/listen');
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByRole('heading', { name: 'Listen and answer' })).toBeVisible();
  await expect.poll(async () => (await spoken(page)).at(-1)?.text).toBe('كَيْفَ حالُك');

  // The model answer is بخير الحمد لله, but بخير شكرا is also a fine reply to "how are you".
  const c = await penSession(page);
  const checkWord = page.getByRole('button', { name: 'Check word' });
  await writeOnPad(page, c, 'بخير');
  await checkWord.click();
  await expect(page.locator('.aword').nth(0)).toHaveClass(/is-set/);
  // بخير alone is a full answer too (TO-29, R-74): the item waits, with Done, for a longer one.
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'idle');
  await expect(page.locator('.flow-note')).toHaveText('That is a full answer. Keep writing, or press Done.');
  await expect(page.getByRole('button', { name: 'Done', exact: true })).toBeVisible();
  await writeOnPad(page, c, 'شكرا');
  await checkWord.click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await expect(page.locator('.aword')).toHaveCount(2);
  await expect(page.locator('.reveal-answer')).toContainText('بخير شكرا');
});

test('a full sentence is written one word at a time: a wrong word is shown, retried, or filled in', async ({ page }) => {
  // Sentence words checked by Check word, as this test writes them (flow.spec covers the automatic checks).
  await checkWordsByHand(page);
  // About 60 s alone and 84 s in a full run on the 2-core build host: 150 s is headroom for a
  // loaded host, not a weaker check (R-45 O-3).
  test.setTimeout(150_000);
  await open(page, 'course/m1-l1/written');
  await expect(page.getByRole('heading', { name: 'Copy' })).toBeVisible();
  // Copy shows the sentence in the answer line as the model, with the next word marked.
  await expect(page.locator('.aword')).toHaveText(['وعليكم', 'السلام', 'أنا', 'بخير', 'الحمد', 'لله']);
  await expect(page.locator('.aword').nth(0)).toHaveClass(/is-current/);
  const checkWord = page.getByRole('button', { name: 'Check word' });
  await expect(checkWord).toBeDisabled();

  const c = await penSession(page);
  await writeOnPad(page, c, 'وعليكم');
  await checkWord.click();
  await expect(page.locator('.aword').nth(0)).toHaveClass(/is-set/);
  await expect(page.locator('.aword').nth(1)).toHaveClass(/is-current/);
  expect((await spoken(page)).at(-1)?.text).toBe('وَعَلَيْكُمُ');

  // A wrong word: the model shows on the pad, the right word is named (its slip row) and spoken.
  await writeOnPad(page, c, 'شكرا');
  await checkWord.click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'wrong');
  await expect(page.locator('.slip-row.is-answer')).toContainText('Word 2 is السَّلام');
  // The green model stays over the ink, even though the result bar resizes the pad.
  await expect.poll(() => inkPixels(page, '.pad', 3)).toBeGreaterThan(0);
  expect((await spoken(page)).at(-1)?.text).toBe('السَّلام');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'idle');
  expect(await inkPixels(page)).toBe(0);
  await writeOnPad(page, c, 'السلام');
  await checkWord.click();
  // Right on the second try: set, with the red underline.
  await expect(page.locator('.aword').nth(1)).toHaveClass(/is-fixed/);

  // Stuck on a word: Skip word fills it in, in red.
  await writeOnPad(page, c, 'كتاب');
  await checkWord.click();
  await page.getByRole('button', { name: 'Skip word' }).click();
  await expect(page.locator('.aword').nth(2)).toHaveClass(/is-skipped/);
  await expect(page.locator('.aword').nth(2)).toHaveText('أنا');

  for (const w of ['بخير', 'الحمد', 'لله']) {
    await writeOnPad(page, c, w);
    await checkWord.click();
  }
  await expect(page.locator('.result-title')).toHaveText('One word was filled in for you');
  await expect(page.locator('.result-detail')).toContainText('4 of 6 words right on the first try.');
  await expect.poll(async () => (await spoken(page)).at(-1)?.text).toBe('وَعَلَيْكُمُ السَّلام أَنا بِخَيْر الحَمْدُ لِلّه');
});

test('missed items come back in review on both tabs', async ({ page }) => {
  await open(page, 'practice');
  await expect(page.locator('.review-card')).toContainText('Nothing to review yet');
  await expect(page.getByRole('button', { name: 'Review now' })).toHaveCount(0);

  await page.getByRole('radio', { name: 'Letters and sounds' }).click();
  await page.locator('.drill', { hasText: 'Build a word' }).click();
  const skip = page.getByRole('button', { name: 'Skip' });
  while ((await page.locator('.done').count()) === 0) await skip.click();
  await finishWith(page, 'Back to practice');
  await expect(page.locator('.review-card')).toContainText('6 items you missed are due.');

  await page.getByRole('tab', { name: /Course/ }).click();
  await expect(page.locator('.review-card')).toContainText('6 items you missed are due.');
  await page.getByRole('button', { name: 'Review now' }).click();
  await expect(page).toHaveURL(/#\/review$/);
  await expect(page.locator('.runner-count')).toHaveText('0/6');
  while ((await page.locator('.done').count()) === 0) await skip.click();
  await expect(page.getByRole('heading', { name: 'Review complete' })).toBeVisible();
  // Missed again, so they are still due: another round is offered.
  await finishWith(page, 'Next round');
  await expect(page).toHaveURL(/#\/review\/2$/);
  await page.getByRole('button', { name: 'Close lesson' }).click();
  await expect(page).toHaveURL(/#\/practice$/);
});

test('the review card says when the next review is', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('seeded')) return;
    localStorage.setItem('seeded', '1');
    localStorage.setItem('qalam.review.v1', JSON.stringify({ 'build|بيت': { step: 2, due: Date.now() + 86_400_000, misses: 1 } }));
  });
  await open(page, 'practice');
  await expect(page.locator('.review-card')).toContainText('Nothing due. The next review is tomorrow.');
  await page.getByRole('tab', { name: /Course/ }).click();
  await expect(page.locator('.review-card')).toHaveCount(0);
});

test('finishing a part marks it done on the lesson and on the path', async ({ page }) => {
  await open(page, 'course/m1-l3/listen');
  const skip = page.getByRole('button', { name: 'Skip' });
  // Every skipped item comes back once at the end, so skip each twice.
  while ((await page.locator('.done').count()) === 0) await skip.click();
  await expect(page.getByRole('heading', { name: /Listen and write complete/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next: All together' })).toBeVisible();
  await finishWith(page, 'Back to lesson');

  await expect(page).toHaveURL(/#\/course\/m1-l3$/);
  const row = page.locator('.part-row', { hasText: 'Listen and write' });
  await expect(row).toHaveClass(/is-done/);
  await expect(row).toContainText('Best: 0 of 5 first try');

  await page.getByRole('button', { name: 'Course' }).click();
  const lesson = ALL_LESSONS.find((l) => l.id === 'm1-l3')!;
  // The module the learner just worked in is open: Continue picks up there (40B-09).
  await expect(page.getByRole('button', { name: /^Module 2: First conversations/ })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.path-unit', { hasText: 'Do you speak Arabic?' }).locator('.path-unit-meta')).toHaveText(
    `${taughtWords(lesson).length} words, 1 of ${pathNodes(lesson).length} parts`,
  );
});

test('All together leads to Write about it, and the last letters unit leads to the next lesson', async ({ page }) => {
  await open(page, 'course/m1-l1/together');
  while ((await page.locator('.done').count()) === 0) {
    const skip = page.getByRole('button', { name: 'Skip' });
    if (await skip.count()) await skip.first().click();
    else await page.getByRole('button', { name: 'Continue' }).click();
  }
  await finishWith(page, 'Next: Write about it');
  await expect(page).toHaveURL(/#\/course\/m1-l1\/compose$/);
  await expect(page.getByRole('heading', { name: 'Write about it', level: 1 })).toBeVisible();

  // A letters unit has no Write about it: its last part leads straight to the next lesson.
  await open(page, 'course/ab-u10/together');
  while ((await page.locator('.done').count()) === 0) {
    const skip = page.getByRole('button', { name: 'Skip' });
    if (await skip.count()) await skip.first().click();
    else await page.getByRole('button', { name: 'Continue' }).click();
  }
  await finishWith(page, 'Next lesson');
  await expect(page).toHaveURL(/#\/course\/m1-l1$/);
  await expect(page.getByRole('heading', { name: 'Greetings', level: 1 })).toBeVisible();
});

test('the lesson page names its unit as its module does, and lists only the words the unit teaches (40B-14, 40A-14)', async ({ page }) => {
  for (const [id, where, next] of [
    ['ak1-c1', 'Module 3, chapter 1 of 13', 'Next: chapter 2, '],
    ['ab-u1', 'Module 1, unit 1 of 10', 'Next: unit 2, '],
    ['m1-l1', 'Module 2, lesson 1 of 5', 'Next: lesson 2, '],
  ] as const) {
    const { module, lesson } = findLesson(id)!;
    await open(page, `course/${id}`);
    await expect(page.locator('.lesson-where'), id).toHaveText(where);
    await expect(page.locator('.lesson-where'), id).toHaveText(new RegExp(`${module.unitLabel!.toLowerCase()} ${lesson.number} of`));
    await expect(page.locator('.lesson-foot'), id).toContainText(next);
    const taught = taughtWords(lesson);
    if (taught.length) {
      await expect(page.getByRole('heading', { name: 'New words', level: 2 }), id).toBeVisible();
      await expect(page.locator('.words .word'), id).toHaveCount(taught.length);
    } else {
      // Alif Baa unit 1 has no New words part: no list of words it never teaches.
      await expect(page.getByRole('heading', { name: 'New words', level: 2 }), id).toHaveCount(0);
      await expect(page.locator('.words'), id).toHaveCount(0);
    }
  }
  expect(taughtWords(findLesson('ab-u1')!.lesson)).toEqual([]);
  expect(findLesson('ab-u1')!.lesson.words.length).toBeGreaterThan(0);
});

test('the lesson page says under its title what Write about it asks, in the same plain words (TO-49 D)', async ({ page }) => {
  // Grammar terms the goals plan with (40B-13): none shows under a title.
  const jargon =
    /\b(plurals?|nouns?|verbs?|participles?|passive|dual|subjunctive|imperative|idafa|case endings?|defective|hollow|forms? [IVX]+|tanwin)\b/i;
  for (const id of ['ak2-l7', 'ak3-l6', 'ak3-l2', 'ak1-c3', 'm1-l1']) {
    const lesson = findLesson(id)!.lesson;
    const line = lessonLine(lesson);
    await open(page, `course/${id}`);
    await expect(page.locator('.lesson-goal'), id).toHaveText(line);
    await expect(page.locator('.lesson-goal'), id).not.toHaveText(jargon);
    // Write about it's row and its own screen give the same words.
    const task = `Write 3 or 4 sentences in Arabic: ${line.charAt(0).toLowerCase()}${line.slice(1)}`;
    await expect(page.locator('.part-row', { hasText: 'Write about it' }).locator('.set-note'), id).toHaveText(task);
    await open(page, `course/${id}/compose`);
    await expect(page.locator('.compose-prompt'), id).toHaveText(task);
  }
  expect(findLesson('ak2-l7')!.lesson.goal).toMatch(jargon);
  await open(page, 'course/ak2-l7');
  await expect(page.locator('.lesson-goal')).toHaveText(
    'Tell the story of a trip, say where someone was born or where a book was written, and count things with ثلاث, أربع or عشر.',
  );
  // A letters unit has no Write about it; its goal names the letters it teaches.
  const ab3 = findLesson('ab-u3')!.lesson;
  await open(page, 'course/ab-u3');
  await expect(page.locator('.lesson-goal')).toHaveText(ab3.goal);
});

test('a part summary reads cleanly after a title that ends in "?", and the last part of a unit leads to the next unit (40A-27, 40B-14)', async ({
  page,
}) => {
  await open(page, 'course/m1-l4/words-2');
  for (let guard = 0; guard < 80 && (await page.locator('.done').count()) === 0; guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await page.getByRole('button', { name: 'Skip', exact: true }).first().click();
  }
  await expect(page.getByRole('heading', { name: 'Where are you from? New words 2 complete' })).toBeVisible();
  await expect(page.locator('.done-title')).not.toContainText('?:');

  // Alif Baa calls its lessons units: the last part of unit 1 offers the next unit.
  await open(page, 'course/ab-u1/together');
  while ((await page.locator('.done').count()) === 0) {
    const skip = page.getByRole('button', { name: 'Skip' });
    if (await skip.count()) await skip.first().click();
    else await page.getByRole('button', { name: 'Continue' }).click();
  }
  await finishWith(page, 'Next unit');
  await expect(page).toHaveURL(/#\/course\/ab-u2$/);
  await expect(page.locator('.lesson-where')).toHaveText('Module 1, unit 2 of 10');
});
