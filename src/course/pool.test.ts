import { describe, expect, it } from 'vitest';
import type { Exercise, WriteExercise } from '../exercises/types';
import { splitWords } from '../writing/sentence';
import { AS_WRITTEN, MODULES } from '.';
import { copy, dictate, recall, respond, S, vocOf } from './build';
import { acceptedOf, isDictation, isRespond, meaningOf, suitsPrompt, takesPool, withMeaningPool } from './pool';
import { itemKey } from './review';
import type { CourseLesson, CourseModule } from './types';
import { taughtLetters } from './words';

/**
 * One set of accepted answers per meaning (TO-44). AS_WRITTEN is the course as its authors wrote it;
 * MODULES is the same course after the pool.
 */

interface Placed {
  m: CourseModule;
  l: CourseLesson;
  where: string;
  ex: WriteExercise;
}

function writeItems(modules: readonly CourseModule[]): Placed[] {
  const out: Placed[] = [];
  for (const m of modules)
    for (const l of m.lessons)
      for (const [part, exs] of Object.entries(l.parts))
        (exs ?? []).forEach((ex: Exercise, i) => {
          if (ex.kind === 'write') out.push({ m, l, where: `${l.id} ${part} ${i + 1}`, ex });
        });
  return out;
}

const textsOf = (ex: WriteExercise) => [ex.text, ...(ex.answers ?? []).map((a) => a.text)];
const accepts = (ex: WriteExercise, text: string) => textsOf(ex).includes(text);

const before = writeItems(AS_WRITTEN);
const after = writeItems(MODULES);

/** The item of a lesson with this English, in this mode, before and after the pool. */
function item(lessonId: string, en: string, mode: string): [WriteExercise, WriteExercise] {
  const pick = (xs: Placed[]) => xs.find((x) => x.l.id === lessonId && x.ex.en === en && (x.ex.title ?? x.ex.mode) === mode)!.ex;
  return [pick(before), pick(after)];
}

/** A small course of two lessons, for the rules the real course does not show on its own. */
function course(...lessons: Partial<CourseLesson['parts']>[]): CourseModule[] {
  return [
    {
      id: 'test',
      number: 1,
      title: 'Test',
      summary: '',
      focus: 'conversation',
      lessons: lessons.map((parts, i) => ({
        id: `t-${i + 1}`,
        number: i + 1,
        title: `Test ${i + 1}`,
        titleAr: '',
        goal: '',
        dialogue: [],
        words: [],
        parts: { written: [], drag: [], listen: [], together: [], ...parts },
      })),
    },
  ];
}

const only = (modules: CourseModule[], lesson: number, part: 'written' | 'listen' | 'together', i = 0) =>
  modules[0].lessons[lesson].parts[part][i] as WriteExercise;

describe('one set of accepted answers per meaning (TO-44)', () => {
  it('an item that refused a same-meaning answer accepts it now', () => {
    // Chapter 8 asks "I didn't study literature." from memory with ما; the course also takes لم أدرس الأدب for it.
    const [c8b, c8a] = item('ak1-c8', "I didn't study literature.", 'recall');
    expect(accepts(c8b, 'لم أدرس الأدب')).toBe(false);
    expect(accepts(c8a, 'لم أدرس الأدب')).toBe(true);
    // Chapter 12's copy of "I will travel to Egypt." takes سوف, as its Write from memory does (40B-02).
    const [c12b, c12a] = item('ak1-c12', 'I will travel to Egypt.', 'copy');
    expect(accepts(c12b, 'سوف أسافر إلى مصر')).toBe(false);
    for (const t of ['سوف أسافر إلى مصر', 'أنا سأسافر إلى مصر', 'أنا سوف أسافر إلى مصر']) expect(accepts(c12a, t), t).toBe(true);
    // 40A-03 across modules, without a rule of its own in module1.ts: أنا أتكلم العربية قليلا is accepted in m1-l4.
    const [m1b, m1a] = item('m1-l3', 'I speak Arabic a little.', 'recall');
    expect(accepts(m1b, 'أنا أتكلم العربية قليلا')).toBe(false);
    expect(accepts(m1a, 'أنا أتكلم العربية قليلا')).toBe(true);
    // A Part Two recall takes the shorter month the course accepts elsewhere for the same English.
    const [l4b, l4a] = item('ak2-l4', 'The wedding is in June.', 'recall');
    expect(accepts(l4b, 'العرس في يونيو')).toBe(false);
    expect(accepts(l4a, 'العرس في يونيو')).toBe(true);
  });

  it('every answer it adds is one its source item accepts for that English, and one the item asks for', () => {
    const sources = new Map<string, Set<string>>();
    for (const { ex } of before)
      for (const a of acceptedOf(ex)) sources.set(meaningOf(a.en!), new Set([...(sources.get(meaningOf(a.en!)) ?? []), a.text]));
    let added = 0;
    after.forEach(({ m, l, where, ex }, i) => {
      const was = before[i].ex;
      expect(before[i].where).toBe(where);
      const own = new Set(textsOf(was));
      for (const a of ex.answers ?? []) {
        if (own.has(a.text)) continue;
        added++;
        // Some item of the course as written accepts this text for this English...
        expect(sources.get(meaningOf(a.en ?? ''))?.has(a.text), `${where}: ${a.text} [${a.en}] has no source`).toBe(true);
        // ...the item itself accepts that English...
        expect(
          acceptedOf(was).some((b) => meaningOf(b.en!) === meaningOf(a.en!)),
          `${where}: ${a.text} [${a.en}]`,
        ).toBe(true);
        // ...and its prompt allows it.
        expect(takesPool(was), where).toBe(true);
        expect(suitsPrompt(was, a), `${where}: ${a.text}`).toBe(true);
        expect(a.keys?.length, `${where}: ${a.text}`).toBeGreaterThan(0);
        const taught = taughtLetters(l, m);
        if (taught)
          expect(
            [...a.text].every((c) => c === ' ' || taught.has(c)),
            `${where}: ${a.text}`,
          ).toBe(true);
      }
      // Nothing else about the item changes: the model, prompt, sound, and its own answers first.
      const { answers: more, ...rest } = ex;
      const { answers: mine, ...wanted } = was;
      expect(rest, where).toEqual(wanted);
      expect((more ?? []).slice(0, (mine ?? []).length), where).toEqual(mine ?? []);
    });
    expect(added).toBeGreaterThan(60);
  });

  it('never gives dictation, or a recall that names the form it wants, another answer', () => {
    after.forEach(({ where, ex }, i) => {
      const was = before[i].ex;
      if (isDictation(was) || (was.mode === 'recall' && !was.title && !/^(Write in Arabic|Write the word for)/.test(was.prompt)))
        expect(ex.answers, where).toEqual(was.answers);
    });
    const fake = course(
      { written: [recall(S("I'm from Egypt.", 'أنا', 'من', 'مصر'))] },
      { listen: [dictate(S("I'm from Egypt.", 'من', 'مصر'))] },
    );
    expect(only(withMeaningPool(fake), 1, 'listen').answers).toBeUndefined();
  });

  it('gives a Listen and answer item only answers in its own words, never a shorter one for a full sentence, and keeps a named word', () => {
    after.forEach(({ where, ex }, i) => {
      const was = before[i].ex;
      const added = (ex.answers ?? []).filter((a) => !accepts(was, a.text));
      if (/full sentence/i.test(was.prompt))
        for (const a of added) expect(splitWords(a.text).length, `${where}: ${a.text}`).toBeGreaterThanOrEqual(splitWords(was.text).length);
      if (isRespond(was)) {
        const words = new Set(textsOf(was).flatMap((t) => splitWords(t)));
        for (const a of added)
          for (const w of splitWords(a.text)) expect(words.has(w) || /^(أنا|نحن|هو|هي|هم|أنت)$/.test(w), `${where}: ${a.text}`).toBe(true);
      }
    });
    // "Answer that she is the student who lives with you." never takes the man's form that the recall of
    // the same English rightly accepts (40B-01).
    // Its model is the full sentence since TO-41C (R-102); the item still never takes the man's form.
    const [, she] = item('ak1-c11', "She's the student who lives with me.", 'Listen and answer');
    expect(accepts(she, 'الطالب الذي يسكن معي')).toBe(false);
    const [, anyone] = item('ak1-c11', 'the student who lives with me', 'recall');
    expect(accepts(anyone, 'الطالب الذي يسكن معي')).toBe(true);
    // A prompt that names لم takes no answer with ما, whatever its English.
    const fake = course(
      { written: [recall(S("I didn't travel to Egypt.", 'ما', 'سافرت', 'إلى', 'مصر'))] },
      {
        listen: [
          respond(S('Did you travel?', 'هل', 'سافرت'), "Answer no with لم: you didn't travel to Egypt.", [
            S("I didn't travel to Egypt.", 'لم', 'أسافر', 'إلى', 'مصر'),
          ]),
        ],
      },
    );
    const pooled = withMeaningPool(fake);
    expect(only(pooled, 1, 'listen').answers ?? []).toEqual([]);
    expect(suitsPrompt(only(fake, 1, 'listen'), { text: 'لم أسافر إلى مصر' })).toBe(true);
    expect(suitsPrompt({ ...only(fake, 1, 'listen'), answers: [{ text: 'ما سافرت إلى مصر' }] }, { text: 'ما سافرت إلى مصر' })).toBe(false);
    expect(textsOf(only(pooled, 0, 'written'))).toEqual(['ما سافرت إلى مصر', 'لم أسافر إلى مصر']);
  });

  it('copy and trace items take the same answers, each with its English, so drills keep them (R-70)', () => {
    const fake = course(
      { written: [copy(S('I live in Chicago.', 'أسكن', 'في', 'شيكاغو'))] },
      { together: [recall(S('I live in Chicago.', 'أسكن', 'في', 'شيكاغو'))] },
      {
        listen: [
          respond(S('Where do you live?', 'أين', 'تسكن'), 'Answer that you live in Chicago.', [
            S('I live in Chicago.', 'أنا', 'أسكن', 'في', 'شيكاغو'),
            S('In Chicago.', 'في', 'شيكاغو'),
          ]),
        ],
      },
    );
    const pooled = withMeaningPool(fake);
    for (const ex of [only(pooled, 0, 'written'), only(pooled, 1, 'together')])
      expect(ex.answers).toEqual([
        {
          text: 'أنا أسكن في شيكاغو',
          say: vocOf(S('', 'أنا', 'أسكن', 'في', 'شيكاغو')),
          keys: ['أنا', 'أسكن', 'في', 'شيكاغو'],
          en: 'I live in Chicago.',
        },
      ]);
    // "In Chicago." says something else, so it stays with its question.
    expect(textsOf(only(pooled, 2, 'listen'))).toEqual(['أنا أسكن في شيكاغو', 'في شيكاغو', 'أسكن في شيكاغو']);
  });

  it('keeps every review key, and is pure and settled', () => {
    after.forEach(({ where, ex }, i) => expect(itemKey(ex), where).toBe(itemKey(before[i].ex)));
    const snapshot = JSON.stringify(AS_WRITTEN);
    expect(withMeaningPool(AS_WRITTEN)).toEqual(MODULES);
    expect(JSON.stringify(AS_WRITTEN)).toBe(snapshot);
    // Run again, it finds nothing more to add.
    expect(withMeaningPool(MODULES)).toEqual(MODULES);
  });
});
