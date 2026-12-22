import { beforeEach, describe, expect, it } from 'vitest';
import { advance, gradedCount, startRun } from '../exercises/run';
import type { ChooseExercise, Exercise, IntroExercise, WriteExercise } from '../exercises/types';
import { splitWords } from '../writing/sentence';
import { ALL_LESSONS, findLesson, isPart, MODULES, partsOf, unitLabelOf } from '.';
import { MODULE_AK2 } from './alkitaab2';
import EXAMPLES_5FDB6E3 from './examples-5fdb6e3.json';
import { MODULE_AK3 } from './alkitaab3';
import { drillPool } from './drills';
import { itemKey, loadReview, recordResult } from './review';
import { PARTS, type CourseLesson, type CourseModule, type WordsPartId } from './types';
import { entry, VOCAB, written } from './vocab';
import {
  chooseOf,
  copyOf,
  distractors,
  exampleFor,
  usesWord,
  groupWords,
  lessonWords,
  MAX_WRITE_WORDS,
  normalize,
  recallOf,
  sameMeaning,
  skeleton,
  taughtLetters,
  WORDS_PER_PART,
  wordsParts,
  writable,
} from './words';

const wordsIdsOf = (l: CourseLesson) => partsOf(l).filter((p) => p.id.startsWith('words-'));
const moduleOf = (l: CourseLesson) => MODULES.find((m) => m.lessons.some((x) => x.id === l.id))!;
const chooses = (exs: Exercise[]) => exs.filter((x): x is ChooseExercise => x.kind === 'choose');
const intros = (exs: Exercise[]) => exs.filter((x): x is IntroExercise => x.kind === 'intro');
const writes = (exs: Exercise[]) => exs.filter((x): x is WriteExercise => x.kind === 'write');

/** The vocabulary key behind a choose item's right answer. */
function answerKey(ex: ChooseExercise, pool: string[]): string {
  const k = pool.find((key) => (ex.variant === 'meaning' ? entry(key).voc === ex.ask : entry(key).voc === ex.answer));
  if (!k) throw new Error(`no key for ${ex.answer}`);
  return k;
}

describe('grouping words into New words parts (R-08, R-33)', () => {
  const w = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`);

  it('splits in order into the fewest groups of at most 6 (R-33), as even as possible', () => {
    expect(WORDS_PER_PART).toBe(6);
    expect(groupWords([])).toEqual([]);
    expect(groupWords(w(6)).map((g) => g.length)).toEqual([6]);
    expect(groupWords(w(7)).map((g) => g.length)).toEqual([4, 3]);
    expect(groupWords(w(8)).map((g) => g.length)).toEqual([4, 4]);
    expect(groupWords(w(13)).map((g) => g.length)).toEqual([5, 4, 4]);
    expect(groupWords(w(18)).map((g) => g.length)).toEqual([6, 6, 6]);
    expect(groupWords(w(24)).map((g) => g.length)).toEqual([6, 6, 6, 6]);
    expect(groupWords(w(28)).map((g) => g.length)).toEqual([6, 6, 6, 5, 5]);
    for (let n = 1; n <= 40; n++) {
      const g = groupWords(w(n));
      expect(g.flat(), `${n}`).toEqual(w(n));
      expect(g.length, `${n}`).toBe(Math.ceil(n / WORDS_PER_PART));
      expect(Math.max(...g.map((x) => x.length)), `${n}`).toBeLessThanOrEqual(WORDS_PER_PART);
    }
  });

  it('never puts two words with the same meaning in one group: the later one moves to the next group (R-44 F1)', () => {
    const meaning = (k: string) => k.replace(/'$/, '');
    // b' shares b's meaning: it moves to the second group, which takes it first, and e moves up.
    expect(groupWords(['a', 'b', "b'", 'c', 'd', 'e', 'f', 'g'], 4, meaning)).toEqual([
      ['a', 'b', 'c', 'd'],
      ["b'", 'e', 'f', 'g'],
    ]);
    // In the last group there is no next one, so the words split into one group more.
    expect(groupWords(['a', 'b', 'c', "c'"], 4, meaning)).toEqual([['a', 'b', 'c'], ["c'"]]);
    expect(groupWords([...w(18), 'x', "x'", ...w(4).map((k) => `${k}z`)], 6, meaning).map((g) => g.length)).toEqual([5, 5, 5, 5, 4]);
    // Without clashes it is the plain split.
    for (let n = 1; n <= 40; n++) expect(groupWords(w(n), 6, meaning), `${n}`).toEqual(groupWords(w(n)));
  });
});

describe('New words parts in every lesson (AC-2)', () => {
  it('every lesson has at least one New words part, first, holding its words in order (letters lessons: when any word is readable, R-30)', () => {
    expect(ALL_LESSONS.length).toBeGreaterThan(0);
    for (const m of MODULES)
      for (const l of m.lessons) {
        const ids = wordsIdsOf(l);
        // R-30: a letters lesson whose words use untaught letters (or cannot be checked with taught ones) gets none.
        if (m.focus === 'letters' && !lessonWords(l, m).length) expect(ids, l.id).toEqual([]);
        else expect(ids.length, l.id).toBeGreaterThanOrEqual(1);
        expect(
          partsOf(l)
            .slice(0, ids.length)
            .map((p) => p.id),
          l.id,
        ).toEqual(ids.map((_, i) => `words-${i + 1}`));
        const parts = wordsParts(l, m);
        expect(parts.map((p) => p.id)).toEqual(ids.map((p) => p.id));
        // In lesson order, except that a word sharing its English with one before it in the same
        // part moves to the next part (R-44 F1).
        expect(
          parts.flatMap((p) => p.words),
          l.id,
        ).toEqual(groupWords(lessonWords(l, m), WORDS_PER_PART, (k) => entry(k).en).flat());
        expect(parts.flatMap((p) => p.words).sort(), l.id).toEqual([...lessonWords(l, m)].sort());
        for (const p of parts) expect(p.words.length, `${l.id} ${p.id}`).toBeLessThanOrEqual(WORDS_PER_PART);
        // The assembled lesson carries exactly what the generator builds, plus, after the generator's
        // own answers, those the course accepts for the same English elsewhere (pool.ts, TO-44).
        for (const p of parts) {
          const got = l.parts[p.id];
          expect(got.length, `${l.id} ${p.id}`).toBe(p.exercises.length);
          got.forEach((ex, i) => {
            const want = p.exercises[i];
            if (ex.kind !== 'write' || want.kind !== 'write') return expect(ex, `${l.id} ${p.id} ${i}`).toEqual(want);
            const { answers: more, ...rest } = ex;
            const { answers: own, ...wanted } = want;
            expect(rest, `${l.id} ${p.id} ${i}`).toEqual(wanted);
            expect((more ?? []).slice(0, (own ?? []).length), `${l.id} ${p.id} ${i}`).toEqual(own ?? []);
          });
        }
      }
  });

  it('no New words part holds two words with the same English, so each recall cue names one word (R-44 F1)', () => {
    let parts = 0;
    for (const m of MODULES)
      for (const l of m.lessons)
        for (const p of wordsParts(l, m)) {
          parts++;
          const glosses = p.words.map((k) => entry(k).en);
          expect(new Set(glosses).size, `${l.id} ${p.id}: ${glosses.join(' / ')}`).toBe(glosses.length);
          // No recall item accepts another word of its own part.
          for (const ex of writes(p.exercises))
            for (const a of ex.answers ?? []) expect(p.words.map(written), `${l.id} ${p.id} ${ex.text}`).not.toContain(a.text);
        }
    expect(parts).toBeGreaterThan(100);
    // The case that raised it: أصبح and صار ("he became") were both in ak2-l9 New words 4.
    const { lesson, module } = findLesson('ak2-l9')!;
    const holding = (k: string) => wordsParts(lesson, module).findIndex((p) => p.words.includes(k));
    expect(holding('صار')).toBe(holding('أصبح') + 1);
  });

  it('labels: "New words" for a single part, else "New words 1", "New words 2", ... and at most 10 parts a lesson (R-39)', () => {
    // How many New words parts a lesson has comes from its word count, so the labels are derived per lesson.
    for (const l of ALL_LESSONS) {
      // The fewest parts the word count allows, one more where two words share an English meaning (R-44 F1).
      const k = groupWords(lessonWords(l, moduleOf(l)), WORDS_PER_PART, (x) => entry(x).en).length;
      expect(k, l.id).toBeLessThanOrEqual(Math.ceil(lessonWords(l, moduleOf(l)).length / WORDS_PER_PART) + 1);
      expect(wordsIdsOf(l).length, l.id).toBe(k);
      const words = k === 1 ? ['New words'] : Array.from({ length: k }, (_, i) => `New words ${i + 1}`);
      const rest = PARTS.filter((p) => l.parts[p.id]?.length).map((p) => p.label);
      expect(
        partsOf(l).map((p) => p.label),
        l.id,
      ).toEqual([...words, ...rest]);
      expect(partsOf(l).length, l.id).toBeLessThanOrEqual(10);
    }
    // Both kinds of label are in the course: a lesson with one New words part and one with several.
    expect(ALL_LESSONS.some((l) => wordsIdsOf(l).length === 1)).toBe(true);
    expect(ALL_LESSONS.some((l) => wordsIdsOf(l).length > 1)).toBe(true);
    expect(partsOf(findLesson('ak1-c1')!.lesson).map((p) => p.label)).toContain('New words 1');
  });

  it('each part is pen-first: each word on its card and copied at once, one check per word, a match, then recall (R-33)', () => {
    for (const m of MODULES)
      for (const l of m.lessons)
        for (const part of wordsParts(l, m)) {
          const exs = part.exercises;
          const where = `${l.id} ${part.id}`;
          const n = part.words.length;
          // One intro card per word, in word order, spoken from the stored vowelled form, or the
          // citation form where the entry has one (TO-41 fix round 1, F-1).
          expect(
            intros(exs).map((x) => x.word),
            where,
          ).toEqual(part.words.map(written));
          intros(exs).forEach((x, i) => {
            const e = entry(part.words[i]);
            expect([x.say, x.tr, x.en], where).toEqual([e.cite?.voc ?? e.voc, e.cite?.tr ?? e.tr, e.en]);
          });
          // Each word: its card, then a copy item for that word straight after.
          const head = exs.slice(0, 2 * n);
          expect(
            head.map((x) => x.kind),
            where,
          ).toEqual(part.words.flatMap(() => ['intro', 'write']));
          part.words.forEach((k, i) => {
            const e = entry(k);
            expect(head[2 * i + 1], `${where} ${k}`).toEqual({
              kind: 'write',
              mode: 'copy',
              text: written(k),
              prompt: `Copy the word for: ${e.en}`,
              say: e.voc,
              en: e.en,
              keys: [k],
            });
          });
          // Then one check per word, in a shuffled order that never opens on the word just copied.
          const checks = exs.slice(2 * n, 3 * n);
          expect(
            checks.map((x) => x.kind),
            where,
          ).toEqual(part.words.map(() => 'choose'));
          const order = chooses(checks).map((x) => answerKey(x, part.words));
          expect([...order].sort(), where).toEqual([...part.words].sort());
          if (n > 1) expect(order[0], where).not.toBe(part.words.at(-1));
          // The kinds of check rotate: meaning, arabic, heard, meaning, ...
          expect(
            chooses(checks).map((x) => x.variant),
            where,
          ).toEqual(order.map((_, j) => (['meaning', 'arabic', 'heard'] as const)[j % 3]));
          // A match of up to four pairs follows when two or more words fit.
          const rest = exs.slice(3 * n);
          const mt = rest[0]?.kind === 'match' ? rest[0] : undefined;
          if (n >= 2) {
            expect(mt?.kind, where).toBe('match');
            expect(mt!.pairs.length, where).toBeGreaterThanOrEqual(2);
            expect(mt!.pairs.length, where).toBeLessThanOrEqual(4);
            expect(new Set(mt!.pairs.map((p) => p.a)).size, where).toBe(mt!.pairs.length);
            expect(new Set(mt!.pairs.map((p) => p.b)).size, where).toBe(mt!.pairs.length);
          }
          // Pen work closes the part (R-32): one recall item per word, and nothing after it.
          expect(
            rest.slice(mt ? 1 : 0).map((x) => x.kind === 'write' && x.mode),
            where,
          ).toEqual(part.words.map(() => 'recall'));
          expect(exs.length, where).toBe(3 * n + (mt ? 1 : 0) + n);
          // Pen-first: at least half of the graded items are writing.
          expect(writes(exs).length / gradedCount(exs), where).toBeGreaterThanOrEqual(0.5);
        }
  });

  it('letters modules use only words that are real vocabulary entries; other modules fail on unknown words', () => {
    const ab = MODULES.find((m) => m.focus === 'letters')!;
    const lesson: CourseLesson = { ...findLesson('ab-u2')!.lesson, words: ['باب', 'ززز', 'بيت', 'باب'] };
    expect(lessonWords(lesson, ab)).toEqual(['باب', 'بيت']);
    expect(() => lessonWords(lesson, { ...ab, focus: 'conversation' })).toThrow(/ززز/);
  });

  it('letters modules drill only words written in letters taught by that lesson (R-30)', () => {
    const ab = MODULES.find((m) => m.focus === 'letters')!;
    // By unit 2 only ا و ي ب ت ث are taught: شكرا is a real word but not readable yet, باب is.
    const u2: CourseLesson = { ...findLesson('ab-u2')!.lesson, words: ['شكرا', 'باب', 'بيت', 'ثوب'] };
    expect(lessonWords(u2, ab)).toEqual(['باب', 'بيت', 'ثوب']);
    // The same word is drilled once its letters are taught (ش ك ر by unit 7).
    const u7: CourseLesson = { ...findLesson('ab-u7')!.lesson, words: ['شكرا'] };
    expect(lessonWords(u7, ab)).toEqual(['شكرا']);
    // Conversation modules have no such limit.
    expect(lessonWords(u2, { ...ab, focus: 'conversation' })).toEqual(['شكرا', 'باب', 'بيت', 'ثوب']);
  });

  it('no New words item in Letters and sounds shows a letter not yet taught (R-30)', () => {
    const MARKS = /[\u064B-\u0652\u0670]/g;
    const LETTER = /[\u0621-\u063A\u0641-\u064A\u0660-\u0669]/;
    const ab = MODULES.find((m) => m.focus === 'letters')!;
    const taught = new Set<string>();
    let shown = 0;
    for (const l of ab.lessons) {
      for (const ch of l.letters ?? []) taught.add(ch);
      const check = (text: string | undefined, where: string) => {
        if (!text) return;
        shown++;
        for (const ch of text.replace(MARKS, ''))
          if (LETTER.test(ch)) expect(taught.has(ch), `${where} ${text}: ${ch} not taught yet`).toBe(true);
      };
      for (const p of wordsIdsOf(l))
        for (const ex of l.parts[p.id] ?? []) {
          const where = `${l.id} ${p.id} ${ex.kind}`;
          if (ex.kind === 'intro') [ex.word, ex.say, ex.example?.ar, ex.example?.say].forEach((t) => check(t, where));
          if (ex.kind === 'choose') {
            if (ex.variant !== 'arabic') check(ex.ask, where);
            if (ex.variant !== 'meaning') for (const o of ex.options) [o.text, o.say].forEach((t) => check(t, where));
          }
          if (ex.kind === 'match') for (const pr of ex.pairs) [pr.a, pr.say].forEach((t) => check(t, where));
          if (ex.kind === 'write')
            [ex.text, ex.say, ex.audio, ...(ex.answers ?? []).flatMap((a) => [a.text, a.say])].forEach((t) => check(t, where));
        }
    }
    // The filter leaves the module real drills, not just empty parts.
    expect(shown).toBeGreaterThan(100);
    expect(ab.lessons.filter((l) => wordsIdsOf(l).length).length).toBeGreaterThan(ab.lessons.length / 2);
  });
});

describe('pen work in every New words part (R-32, R-33)', () => {
  const all = MODULES.flatMap((m) => m.lessons.flatMap((l) => wordsParts(l, m).map((p) => ({ m, l, p }))));

  it('every New words group ends with one recall item per word, cued by its English and its sound (R-32)', () => {
    let n = 0;
    for (const { m, l, p } of all) {
      const where = `${l.id} ${p.id}`;
      const lastOther = p.exercises.map((x) => x.kind !== 'write').lastIndexOf(true);
      const tail = p.exercises.slice(lastOther + 1);
      // Every word of the group is written, in lesson order: no word is skipped anywhere in the course.
      expect(
        tail.map((x) => (x as WriteExercise).text),
        where,
      ).toEqual(p.words.map(written));
      // The other writing items are the copies, one per word, each straight after its card.
      expect(
        writes(p.exercises.slice(0, lastOther + 1)).map((x) => `${x.mode} ${x.text}`),
        where,
      ).toEqual(p.words.map((k) => `copy ${written(k)}`));
      tail.forEach((x, i) => {
        const key = p.words[i];
        const e = entry(key);
        expect(x, `${where} ${key}`).toMatchObject({
          kind: 'write',
          mode: 'recall',
          text: written(key),
          prompt: `Write the word for: ${e.en}`,
          audio: e.voc,
          say: e.voc,
          en: e.en,
        });
        expect((x as WriteExercise).title, where).toBeUndefined();
        expect(x, where).toEqual(recallOf(key, taughtLetters(l, m)));
        n++;
      });
    }
    // The whole course: as many recall items as New words.
    expect(n).toBe(MODULES.reduce((a, m) => a + m.lessons.reduce((b, l) => b + lessonWords(l, m).length, 0), 0));
    expect(n).toBeGreaterThan(900);
  });

  it('prompts are sentence case with no em dash or en dash, and each item is one sentence of at most eight words', () => {
    for (const { l, p } of all)
      for (const x of writes(p.exercises)) {
        // Sentence case: the instruction is capitalized and the gloss keeps its own case ("I want", "Sami").
        expect(x.prompt, l.id).toBe(`${x.mode === 'copy' ? 'Copy' : 'Write'} the word for: ${x.en}`);
        expect(x.prompt, l.id).not.toMatch(/[\u2014\u2013]/);
        for (const t of [x.text, ...(x.answers ?? []).map((a) => a.text)]) {
          expect(splitWords(t).length, `${l.id} ${t}`).toBeLessThanOrEqual(MAX_WRITE_WORDS);
        }
        // Each written word has its own vowelled form, so checking a word can speak it.
        for (const { text, say } of [{ text: x.text, say: x.say }, ...(x.answers ?? [])])
          expect(splitWords(say ?? '').map(normalize), `${l.id} ${text}`).toEqual(splitWords(text).map(normalize));
      }
  });

  it('marked keys are written as their word and spoken from their own entry', () => {
    let marked = 0;
    for (const { p } of all)
      for (const key of p.words.filter((k) => k.includes('|'))) {
        marked++;
        const x = writes(p.exercises).find((w) => w.audio === entry(key).voc && w.prompt === `Write the word for: ${entry(key).en}`);
        expect(x?.text, key).toBe(written(key));
        expect(x?.say, key).toBe(entry(key).voc);
        const c = writes(p.exercises).find((w) => w.mode === 'copy' && w.prompt === `Copy the word for: ${entry(key).en}`);
        expect([c?.text, c?.say], key).toEqual([written(key), entry(key).voc]);
      }
    expect(marked).toBeGreaterThan(0);
    // كيف حالك|f is written كيف حالك and said to a woman.
    expect(recallOf('كيف حالك|f')).toMatchObject({ text: 'كيف حالك', say: 'كَيْفَ حالُكِ', audio: 'كَيْفَ حالُكِ' });
    expect(copyOf('كيف حالك|f')).toMatchObject({ mode: 'copy', text: 'كيف حالك', say: 'كَيْفَ حالُكِ' });
  });

  it('another word with the same English also counts, under the same letters limit', () => {
    // فطور and الفطور both mean "breakfast"; أصبح and صار are both "he became".
    expect(recallOf('فطور').answers).toEqual([{ text: 'الفطور', say: entry('الفطور').voc, keys: ['الفطور'], en: 'breakfast' }]);
    expect(recallOf('صار').answers).toEqual([{ text: 'أصبح', say: entry('أصبح').voc, keys: ['أصبح'], en: 'he became' }]);
    expect(recallOf('كتاب').answers).toBeUndefined();
    // Copying shows the model, so only the word itself counts there.
    expect(copyOf('فطور').answers).toBeUndefined();
    // A marked key with the same written form is not another answer.
    for (const [k, e] of Object.entries(VOCAB))
      for (const a of sameMeaning(k, null)) {
        expect(VOCAB[a].en, k).toBe(e.en);
        expect(written(a), k).not.toBe(written(k));
      }
    // In a letters lesson where ل is not taught yet, الفطور is not offered.
    const taught = new Set([' ', 'ف', 'ط', 'و', 'ر']);
    expect(recallOf('فطور', taught).answers).toBeUndefined();
  });

  it('letters modules copy and recall only words in taught letters that the letters test allows (R-30)', () => {
    const ab = MODULES.find((m) => m.focus === 'letters')!;
    const allowed = new Set<string>([' ']);
    let n = 0;
    for (const l of ab.lessons) {
      for (const ch of l.letters ?? []) allowed.add(ch);
      for (const p of wordsParts(l, ab))
        for (const x of writes(p.exercises))
          for (const t of [x.text, ...(x.answers ?? []).map((a) => a.text)]) {
            n++;
            // The letters test's own rule: every character taught so far, or a space.
            for (const ch of t) expect(allowed.has(ch), `${l.id} ${p.id} ${t}: ${ch} not taught yet`).toBe(true);
          }
    }
    expect(n).toBeGreaterThan(50);
    // By unit 2 only ا و ي ب ت ث are taught: باب can be written, شكرا cannot until unit 7.
    const u2 = taughtLetters(findLesson('ab-u2')!.lesson, ab);
    expect(writable('باب', u2)).toBe(true);
    expect(writable('شكرا', u2)).toBe(false);
    expect(writable('شكرا', taughtLetters(findLesson('ab-u7')!.lesson, ab))).toBe(true);
    // A letters lesson whose words use untaught letters gets no writing item for them.
    const lesson: CourseLesson = { ...findLesson('ab-u2')!.lesson, words: ['باب', 'بيت', 'شكرا', 'ثوب'] };
    const parts = wordsParts(lesson, { ...ab, lessons: ab.lessons.map((x) => (x.id === lesson.id ? lesson : x)) });
    expect(parts.flatMap((p) => writes(p.exercises).map((x) => `${x.mode} ${x.text}`))).toEqual([
      'copy باب',
      'copy بيت',
      'copy ثوب',
      'recall باب',
      'recall بيت',
      'recall ثوب',
    ]);
    // Conversation modules have no such limit.
    expect(writable('شكرا', null)).toBe(true);
  });
});

describe('choose items (AC-3)', () => {
  const all = MODULES.flatMap((m) => m.lessons.flatMap((l) => wordsParts(l, m).flatMap((p) => chooses(p.exercises))));

  it('have four distinct options with exactly one right, and the right prompt for their variant', () => {
    expect(all.length).toBeGreaterThan(100);
    for (const x of all) {
      expect(x.options, x.answer).toHaveLength(4);
      expect(new Set(x.options.map((o) => o.text)).size, x.answer).toBe(4);
      expect(
        x.options.filter((o) => o.text === x.answer),
        x.answer,
      ).toHaveLength(1);
      const prompts = { meaning: 'What does this word mean?', arabic: `Which word means '${x.en}'?`, heard: 'Which word did you hear?' };
      expect(x.prompt).toBe(prompts[x.variant]);
      if (x.variant !== 'meaning') for (const o of x.options) expect(o.say, o.text).toBe(o.text);
    }
  });

  it('never offer two options that share a consonant skeleton (no look-alikes), or two of the same meaning', () => {
    const byVoc = new Map(Object.entries(VOCAB).map(([k, e]) => [e.voc, k]));
    for (const x of all) {
      if (x.variant === 'meaning') continue; // English options: distinct texts, checked above
      const keys = x.options.map((o) => byVoc.get(o.text)!);
      expect(keys.every(Boolean), x.answer).toBe(true);
      expect(new Set(keys.map(skeleton)).size, x.answer).toBe(4);
      expect(new Set(keys.map((k) => VOCAB[k].en)).size, x.answer).toBe(4);
    }
  });

  it('draw distractors from the lesson first, then earlier lessons in the module, then later ones', () => {
    // Real keys with four different skeletons.
    const lesson = ['كتاب', 'قلم', 'بيت', 'باب', 'مدينة'];
    const earlier = ['شاي', 'قهوة', 'خبز'];
    const picked = distractors('كتاب', [lesson, earlier], 'seed');
    expect(picked).toHaveLength(3);
    expect(picked.every((k) => lesson.includes(k) && k !== 'كتاب')).toBe(true);
    const short = distractors('كتاب', [['كتاب', 'قلم'], earlier, ['مدينة']], 'seed');
    expect(short[0]).toBe('قلم');
    expect(short.slice(1).every((k) => earlier.includes(k))).toBe(true);
    // A look-alike (same skeleton) is passed over: الكتاب and كتب share كتاب's.
    expect(distractors('كتاب', [['الكتاب', 'قلم', 'بيت', 'باب']], 's')).not.toContain('الكتاب');
    expect(skeleton('الكتاب')).toBe(skeleton('كتاب'));
    expect(() => distractors('كتاب', [['قلم']], 's')).toThrow();
  });

  it('are deterministic: the same course builds the same items, options, and order every time', () => {
    for (const m of MODULES) for (const l of m.lessons) expect(wordsParts(l, m)).toEqual(wordsParts(l, m));
    // Pinned on a lesson made of long-standing words, so a change in seeding or ordering shows up
    // here while content seats keep editing the real lessons.
    const lesson: CourseLesson = { ...findLesson('m1-l5')!.lesson, id: 'pin', words: ['كتاب', 'قلم', 'بيت', 'باب', 'مدينة'] };
    const pinned = wordsParts(lesson, { ...moduleOf(findLesson('m1-l5')!.lesson), lessons: [lesson] })[0].exercises.map((x) =>
      x.kind === 'choose'
        ? `${x.variant}: ${x.options.map((o) => o.text).join(' / ')}`
        : x.kind === 'write'
          ? `${x.mode}: ${x.text}`
          : x.kind,
    );
    expect(pinned).toMatchInlineSnapshot(`
      [
        "intro",
        "copy: كتاب",
        "intro",
        "copy: قلم",
        "intro",
        "copy: بيت",
        "intro",
        "copy: باب",
        "intro",
        "copy: مدينة",
        "meaning: house / book / city / door",
        "arabic: بَاب / كِتَاب / مَدِينَة / بَيْت",
        "heard: قَلَم / بَيْت / بَاب / مَدِينَة",
        "meaning: house / door / city / pen",
        "arabic: بَيْت / كِتَاب / قَلَم / مَدِينَة",
        "match",
        "recall: كتاب",
        "recall: قلم",
        "recall: بيت",
        "recall: باب",
        "recall: مدينة",
      ]
    `);
  });
});

describe('intro examples', () => {
  it('normalize strips harakat, shadda, sukun, and tatweel, and writes إ أ آ as ا', () => {
    expect(normalize('مُدَرِّسَةٌ')).toBe('مدرسة');
    expect(normalize('أَسْكُنُ')).toBe('اسكن');
    expect(normalize('إِلى آخِر')).toBe('الى اخر');
    expect(normalize('كتـــاب')).toBe('كتاب');
  });

  it('pick the shortest lesson sentence that uses the word, by letters, or none', () => {
    const sentences = [
      { ar: 'أنا أسكن في القاهرة مع عائلتي', say: 'x', en: 'long' },
      { ar: 'أسكن في مصر', say: 'أَسْكُن في مِصْر', en: 'I live in Egypt.' },
      { ar: 'أسكنه', en: 'not a match' },
    ];
    expect(exampleFor('أسكن', sentences)).toEqual({ ar: 'أسكن في مصر', say: 'أَسْكُن في مِصْر', en: 'I live in Egypt.' });
    expect(exampleFor('بيت', sentences)).toBeUndefined();
    // A word on its own is not an example of itself.
    expect(exampleFor('أسكن', [{ ar: 'أسكن', en: 'I live' }])).toBeUndefined();
  });

  it('every example in the course comes from its own lesson and contains the word', () => {
    let n = 0;
    for (const m of MODULES)
      for (const l of m.lessons)
        for (const p of wordsParts(l, m))
          for (const x of intros(p.exercises)) {
            if (!x.example) continue;
            n++;
            const t = ` ${normalize(x.example.ar.replace(/[.،؟!?]/g, ' '))
              .split(/\s+/)
              .join(' ')} `;
            expect(t.includes(` ${normalize(x.word)} `), `${l.id} ${x.word}`).toBe(true);
            const own = Object.values(l.parts)
              .flat()
              .some(
                (ex) =>
                  (ex.kind === 'write' && ex.text === x.example!.ar) ||
                  (ex.kind === 'wordbank' && ex.answers[0]?.join(' ') === x.example!.ar),
              );
            expect(own, `${l.id} ${x.word}`).toBe(true);
          }
    expect(n).toBeGreaterThan(50);
  });
});

describe('card examples by vocabulary key (TO-44, 40B-06)', () => {
  const cards = (l: CourseLesson, m: CourseModule) => wordsParts(l, m).flatMap((p) => intros(p.exercises));
  /** The lesson with every authored part's items in reverse order. */
  const reversed = (l: CourseLesson): CourseLesson => ({
    ...l,
    parts: Object.fromEntries(Object.entries(l.parts).map(([id, exs]) => [id, [...exs].reverse()])) as CourseLesson['parts'],
  });

  it('reordering items never changes the إنّ card, and never gives a card a sentence with another word', () => {
    const ak1 = MODULES.find((m) => m.id === 'ak1')!;
    const c13 = ak1.lessons.find((l) => l.id === 'ak1-c13')!;
    for (const l of [c13, reversed(c13)]) {
      const inna = cards(l, ak1).find((x) => x.word === 'إن');
      expect(inna?.say).toBe('إِنَّ');
      expect(inna?.example?.ar).toBe('قال إن الجو بارد');
      // أنّ (أن|that) keeps its own sentence too, never قررت أن أبقى هنا with أنْ.
      expect(cards(l, ak1).find((x) => x.say === 'أَنَّ')?.example?.ar).toBe('أعرف أن العمل صعب');
    }
    // Course-wide, in both orders: where a card's example names its keys, it holds the card's key or a
    // twin with its meaning, and never only a twin with another meaning (أن for أن|that, تسكن|she for تسكن).
    const same = (x: string, k: string) => x === k || (written(x) === written(k) && VOCAB[x]?.en === entry(k).en);
    let checked = 0;
    for (const m of MODULES)
      for (const l of m.lessons)
        for (const lesson of [l, reversed(l)])
          for (const p of wordsParts(lesson, m))
            for (const k of p.words) {
              const card = intros(p.exercises).find((x) => x.word === written(k) && x.en === entry(k).en);
              const from = Object.values(lesson.parts)
                .flat()
                .find((ex): ex is WriteExercise => ex.kind === 'write' && ex.text === card?.example?.ar && !!ex.keys);
              if (!from) continue;
              checked++;
              if (from.keys!.some((x) => same(x, k))) continue;
              const other = from.keys!.filter((x) => written(x) === written(k) && !same(x, k));
              expect(other, `${lesson.id} ${k}: ${from.text}`).toEqual([]);
            }
    expect(checked).toBeGreaterThan(1000);
  });

  it('reads a sentence by its keys, and one without keys by its letters as written', () => {
    expect(usesWord('إن', { ar: 'قررت أن أبقى هنا', en: '', keys: ['قررت', 'أن', 'أبقى', 'هنا'] })).toBe(false);
    expect(usesWord('إن', { ar: 'قررت أن أبقى هنا', en: '' })).toBe(false);
    expect(usesWord('أن|that', { ar: 'قررت أن أبقى هنا', en: '', keys: ['قررت', 'أن', 'أبقى', 'هنا'] })).toBe(false);
    expect(usesWord('أن|that', { ar: 'أعرف أن العمل صعب', en: '', keys: ['أعرف', 'أن|that', 'العمل', 'صعب'] })).toBe(true);
    // A twin with the same meaning is the same word; a phrase key holds its words.
    expect(usesWord('أين', { ar: 'من أين أنت', en: '', keys: ['من', 'أين|q', 'أنت'] })).toBe(true);
    expect(usesWord('السلام', { ar: 'وعليكم السلام', en: '', keys: ['وعليكم السلام'] })).toBe(true);
    expect(usesWord('شكرا جزيلا', { ar: 'شكرا جزيلا يا ليلى', en: '', keys: ['شكرا', 'جزيلا', 'يا', 'ليلى'] })).toBe(true);
    expect(usesWord('كيف حالك|f', { ar: 'السلام عليكم كيف حالك', en: '', keys: ['السلام', 'عليكم', 'كيف', 'حالك'] })).toBe(false);
  });
});

describe('review and the runner (AC-5, AC-7)', () => {
  beforeEach(() => localStorage.clear());
  const part = findLesson('ak1-c1')!.lesson.parts['words-1' as WordsPartId];
  const intro = intros(part)[0];
  const check = chooses(part)[0];

  it('a choose item is recorded to review under choose|variant|vocabulary key; an intro card never is', () => {
    expect(itemKey(check)).toBe(`choose|${check.variant}|${check.key}`);
    expect(check.key in VOCAB).toBe(true);
    recordResult(intro, false);
    expect(loadReview()).toEqual({});
    recordResult(check, false);
    expect(Object.keys(loadReview())).toEqual([itemKey(check)]);
  });

  it('two words with the same meaning keep separate review keys', () => {
    const all = MODULES.flatMap((m) => m.lessons.flatMap((l) => wordsParts(l, m).flatMap((p) => chooses(p.exercises))));
    // Each key names one word and one kind of question, wherever the word is taught.
    const asks = new Map<string, Set<string>>();
    for (const x of all) asks.set(itemKey(x), new Set([...(asks.get(itemKey(x)) ?? []), `${x.ask}|${x.answer}`]));
    for (const [k, set] of asks) expect(set.size, k).toBe(1);
    // فطور and الفطور both mean "breakfast": same answer text, two review keys.
    const tiers = [['كتاب', 'قلم', 'بيت', 'باب', 'مدينة']];
    const a = chooseOf('فطور', 'meaning', tiers, 's');
    const b = chooseOf('الفطور', 'meaning', tiers, 's');
    expect(a.answer).toBe(b.answer);
    expect(itemKey(a)).toBe('choose|meaning|فطور');
    expect(itemKey(b)).toBe('choose|meaning|الفطور');
  });

  it('the runner leaves intro cards out of first-try counts, totals, retries, and results', () => {
    const set: Exercise[] = [intro, check, intros(part)[1], chooses(part)[1]];
    expect(gradedCount(set)).toBe(2);
    const reported: [Exercise, boolean][] = [];
    let s = startRun(set);
    for (const ok of [false, false, true, true, false]) {
      const cur = s.queue[s.pos].ex;
      const r = advance(s, ok);
      if (r.report) reported.push([cur, ok]);
      s = r.state;
    }
    // intro (passed as a miss: ignored), check missed (re-queued), intro, check right, the retry missed.
    expect(reported).toEqual([
      [check, false],
      [chooses(part)[1], true],
    ]);
    expect(s.queue.filter((q) => q.retry).map((q) => q.ex)).toEqual([check]);
    expect(s.pos).toBe(s.queue.length);
    expect(s.firstTry).toBe(1);
    expect(s.done).toBe(4);
  });
});

describe('routes, labels, drills', () => {
  it('part ids: words-N is a part, of a lesson only when it has it', () => {
    expect(isPart('words-1')).toBe(true);
    expect(isPart('words-12')).toBe(true);
    expect(isPart('words-0')).toBe(false);
    expect(isPart('words-x')).toBe(false);
    expect(isPart('written')).toBe(true);
    // What's this? has six words: one New words part.
    const l = findLesson('m1-l5')!.lesson;
    expect(wordsIdsOf(l).length).toBe(1);
    expect(isPart('words-1', l)).toBe(true);
    expect(isPart('words-2', l)).toBe(false);
  });

  it('every module has its unit label', () => {
    const want: Record<string, string> = { ab: 'Unit', m1: 'Lesson', ak1: 'Chapter', ak2: 'Lesson', ak3: 'Lesson' };
    for (const m of MODULES) {
      expect(m.unitLabel, m.id).toBe(want[m.id]);
      expect(unitLabelOf(m)).toBe(want[m.id]);
    }
    for (const m of [MODULE_AK2, MODULE_AK3] as CourseModule[]) expect(m.unitLabel, m.id).toBe('Lesson');
  });

  it('the Word quiz drill draws choose items from the scope, once each', () => {
    const all = drillPool('words', 'all');
    expect(all.length).toBeGreaterThan(100);
    expect(all.every((x) => x.kind === 'choose')).toBe(true);
    expect(new Set(all.map(itemKey)).size).toBe(all.length);
    for (const m of MODULES) expect(drillPool('words', m.id).length, m.id).toBeGreaterThan(0);
  });

  it('the Word quiz keeps one item per review key, so words that share a meaning are both in it', () => {
    const course = MODULES.flatMap((m) => m.lessons.flatMap((l) => wordsParts(l, m).flatMap((p) => chooses(p.exercises))));
    const keys = new Set(course.map(itemKey));
    const pool = chooses(drillPool('words', 'all'));
    expect(pool.length).toBe(keys.size);
    expect(new Set(pool.map(itemKey))).toEqual(keys);
    // Two answers with the same text (one meaning, two words) both stay.
    const byAnswer = new Map<string, Set<string>>();
    for (const x of pool) byAnswer.set(`${x.variant}|${x.answer}`, new Set([...(byAnswer.get(`${x.variant}|${x.answer}`) ?? []), x.key]));
    expect([...byAnswer.values()].some((s) => s.size > 1)).toBe(true);
  });
});

describe('intro card examples (TO-22 F-1)', () => {
  it('every New words card that had an example sentence at 5fdb6e3 still has one, after the joining vowel', () => {
    const now = new Map<string, IntroExercise>();
    for (const l of ALL_LESSONS)
      for (const [part, exs] of Object.entries(l.parts))
        if (part.startsWith('words-')) for (const ex of exs) if (ex.kind === 'intro') now.set(`${l.id}|${ex.word}|${ex.say ?? ''}`, ex);
    expect(EXAMPLES_5FDB6E3.length).toBe(726);
    // TO-41 (40A-26) took the sentence أنا من أمريكا out of m1-l4's words, so that card is gone, not bare.
    // TO-41C (40C-17) took out of Part Two's lists the words an earlier lesson already teaches, so those cards are gone too.
    const removed = [
      'm1-l4|أنا من أمريكا|أَنا مِنْ أَمْرِيكا',
      'ak2-l1|أجد|أَجِد',
      'ak2-l1|بعد|بَعْدَ',
      'ak2-l2|أصدقائي|أَصْدِقائِي',
      'ak2-l3|أفضل|أُفَضِّل',
      'ak2-l3|تعلمت|تَعَلَّمْتُ',
      'ak2-l7|ولدت|وُلِدْتُ',
      'ak2-l10|غالية|غالِيَة',
      // TO-41E did the same for Part One's lists.
      'ak1-c2|طلاب|طُلّاب',
      'ak1-c3|كبيرة|كَبِيرَة',
      'ak1-c5|هذه|هٰذِهِ',
      'ak1-c8|السنة|السَّنَة',
      'ak1-c12|أسافر|أُسافِر',
      'ak1-c13|أدرس|أَدْرُس',
    ];
    expect(removed.every((k) => !now.has(k))).toBe(true);
    // TO-41 (R-93) re-vowelled four vocab.ts entries: those cards are named by their new vowelled form.
    // R-111 F-3 (TO-41F): a two-word iḍāfa said on its own reads its first term's case vowel, card included.
    const revowelled: Record<string, string> = {
      'm1-l3|قليلا|قَليلًا': 'm1-l3|قليلا|قَلِيلًا',
      'ak1-c6|وقت الفراغ|وَقْتِ الفَراغ': 'ak1-c6|وقت الفراغ|وَقْتُ الفَراغ',
      'ak1-c6|كرة القدم|كُرَة القَدَم': 'ak1-c6|كرة القدم|كُرَةُ القَدَم',
      'ak1-c12|السنة القادمة|السَّنَةَ القادِمَة': 'ak1-c12|السنة القادمة|السَّنَة القادِمَة',
      // R-124 (TO-41H): a word on its own takes its citation form, the nominative or the indicative.
      'ak3-l6|نشجع|نُشَجِّعَ': 'ak3-l6|نشجع|نُشَجِّع',
      'ak3-l6|تموت|تَمُوتَ': 'ak3-l6|تموت|تَمُوت',
      'ak3-l7|أصف|أَصِفَ': 'ak3-l7|أصف|أَصِف',
      'ak3-l8|نفسها|نَفْسَها': 'ak3-l8|نفسها|نَفْسُها',
      'ak3-l10|نحافظ|نُحافِظَ': 'ak3-l10|نحافظ|نُحافِظ',
    };
    const lost = EXAMPLES_5FDB6E3.map((k) => revowelled[k] ?? k).filter((k) => !removed.includes(k) && !now.get(k)?.example);
    expect(lost).toEqual([]);
    // The card that lost it: نظمت|pass in ak2-l7, whose sentence now reads نُظِّمَتِ الرِّحْلَة.
    const card = [...now.entries()].find(([k]) => k.startsWith('ak2-l7|نظمت|'))?.[1];
    expect(card?.example?.en).toBe('The trip was well organized.');
  });
});
