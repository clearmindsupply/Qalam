import { beforeEach, describe, expect, it } from 'vitest';
import { advance, gradedCount, startRun } from '../exercises/run';
import type { ChooseExercise, Exercise, IntroExercise, MatchExercise } from '../exercises/types';
import { ALL_LESSONS, findLesson, isPart, MODULES, partsOf, unitLabelOf } from '.';
import { MODULE_AK2 } from './alkitaab2';
import { MODULE_AK3 } from './alkitaab3';
import { drillPool } from './drills';
import { itemKey, loadReview, recordResult } from './review';
import { PARTS, type CourseLesson, type CourseModule, type WordsPartId } from './types';
import { entry, VOCAB, written } from './vocab';
import { chooseOf, distractors, exampleFor, groupWords, lessonWords, normalize, skeleton, WORDS_PER_PART, wordsParts } from './words';

const wordsIdsOf = (l: CourseLesson) => partsOf(l).filter((p) => p.id.startsWith('words-'));
const moduleOf = (l: CourseLesson) => MODULES.find((m) => m.lessons.some((x) => x.id === l.id))!;
const chooses = (exs: Exercise[]) => exs.filter((x): x is ChooseExercise => x.kind === 'choose');
const intros = (exs: Exercise[]) => exs.filter((x): x is IntroExercise => x.kind === 'intro');

/** The vocabulary key behind a choose item's right answer. */
function answerKey(ex: ChooseExercise, pool: string[]): string {
  const k = pool.find((key) => (ex.variant === 'meaning' ? entry(key).voc === ex.ask : entry(key).voc === ex.answer));
  if (!k) throw new Error(`no key for ${ex.answer}`);
  return k;
}

describe('grouping words into New words parts (R-08)', () => {
  const w = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`);

  it('splits in order into the fewest groups of at most 8, as even as possible', () => {
    expect(groupWords([])).toEqual([]);
    expect(groupWords(w(7)).map((g) => g.length)).toEqual([7]);
    expect(groupWords(w(8)).map((g) => g.length)).toEqual([8]);
    expect(groupWords(w(9)).map((g) => g.length)).toEqual([5, 4]);
    expect(groupWords(w(16)).map((g) => g.length)).toEqual([8, 8]);
    expect(groupWords(w(18)).map((g) => g.length)).toEqual([6, 6, 6]);
    expect(groupWords(w(24)).map((g) => g.length)).toEqual([8, 8, 8]);
    expect(groupWords(w(28)).map((g) => g.length)).toEqual([7, 7, 7, 7]);
    for (let n = 1; n <= 40; n++) {
      const g = groupWords(w(n));
      expect(g.flat(), `${n}`).toEqual(w(n));
      expect(g.length, `${n}`).toBe(Math.ceil(n / WORDS_PER_PART));
      expect(Math.max(...g.map((x) => x.length)), `${n}`).toBeLessThanOrEqual(WORDS_PER_PART);
    }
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
        expect(
          parts.flatMap((p) => p.words),
          l.id,
        ).toEqual(lessonWords(l, m));
        for (const p of parts) expect(p.words.length, `${l.id} ${p.id}`).toBeLessThanOrEqual(WORDS_PER_PART);
        // The assembled lesson carries exactly what the generator builds.
        for (const p of parts) expect(l.parts[p.id], `${l.id} ${p.id}`).toEqual(p.exercises);
      }
  });

  it('labels: "New words" for a single part, else "New words 1", "New words 2", ... and at most 9 parts a lesson', () => {
    // How many New words parts a lesson has comes from its word count, so the labels are derived per lesson.
    for (const l of ALL_LESSONS) {
      const k = Math.ceil(lessonWords(l, moduleOf(l)).length / WORDS_PER_PART);
      expect(wordsIdsOf(l).length, l.id).toBe(k);
      const words = k === 1 ? ['New words'] : Array.from({ length: k }, (_, i) => `New words ${i + 1}`);
      const rest = PARTS.filter((p) => l.parts[p.id]?.length).map((p) => p.label);
      expect(
        partsOf(l).map((p) => p.label),
        l.id,
      ).toEqual([...words, ...rest]);
      expect(partsOf(l).length, l.id).toBeLessThanOrEqual(9);
    }
    // Both kinds of label are in the course: a lesson with one New words part and one with several.
    expect(ALL_LESSONS.some((l) => wordsIdsOf(l).length === 1)).toBe(true);
    expect(ALL_LESSONS.some((l) => wordsIdsOf(l).length > 1)).toBe(true);
    expect(partsOf(findLesson('ak1-c1')!.lesson).map((p) => p.label)).toContain('New words 1');
  });

  it('each part: words two at a time on intro cards, checks after each pair, a final round on every word, then a match', () => {
    for (const m of MODULES)
      for (const l of m.lessons)
        for (const part of wordsParts(l, m)) {
          const exs = part.exercises;
          const where = `${l.id} ${part.id}`;
          // One intro card per word, in word order, spoken from the stored vowelled form.
          expect(
            intros(exs).map((x) => x.word),
            where,
          ).toEqual(part.words.map(written));
          intros(exs).forEach((x, i) => {
            const e = entry(part.words[i]);
            expect([x.say, x.tr, x.en], where).toEqual([e.voc, e.tr, e.en]);
          });
          // Pairs: intro, intro, check, check (a last odd word: intro, check).
          let at = 0;
          for (let i = 0; i < part.words.length; i += 2) {
            const pair = part.words.slice(i, i + 2);
            const block = exs.slice(at, at + pair.length * 2);
            expect(
              block.map((x) => x.kind),
              where,
            ).toEqual([...pair.map(() => 'intro'), ...pair.map(() => 'choose')]);
            expect(
              chooses(block).map((x) => answerKey(x, pair)),
              where,
            ).toEqual(pair);
            at += pair.length * 2;
          }
          // Final round: every word once more, with a different variant from its first check.
          const final = chooses(exs.slice(at));
          expect(final.map((x) => answerKey(x, part.words)).sort(), where).toEqual([...part.words].sort());
          const first = new Map(chooses(exs.slice(0, at)).map((x) => [answerKey(x, part.words), x.variant]));
          for (const x of final) expect(x.variant, where).not.toBe(first.get(answerKey(x, part.words)));
          // Every word gets graded checks, and the variants rotate through all three.
          if (part.words.length >= 2) expect(new Set(chooses(exs).map((x) => x.variant)).size, where).toBe(3);
          // A match of up to four pairs closes the part when two or more words fit.
          const last = exs.at(-1)!;
          if (part.words.length >= 2) {
            expect(last.kind, where).toBe('match');
            const mt = last as MatchExercise;
            expect(mt.pairs.length, where).toBeGreaterThanOrEqual(2);
            expect(mt.pairs.length, where).toBeLessThanOrEqual(4);
            expect(new Set(mt.pairs.map((p) => p.a)).size, where).toBe(mt.pairs.length);
            expect(new Set(mt.pairs.map((p) => p.b)).size, where).toBe(mt.pairs.length);
          }
          expect(exs.length, where).toBe(at + final.length + (last.kind === 'match' ? 1 : 0));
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
        for (const ex of l.parts[p.id]) {
          const where = `${l.id} ${p.id} ${ex.kind}`;
          if (ex.kind === 'intro') [ex.word, ex.say, ex.example?.ar, ex.example?.say].forEach((t) => check(t, where));
          if (ex.kind === 'choose') {
            if (ex.variant !== 'arabic') check(ex.ask, where);
            if (ex.variant !== 'meaning') for (const o of ex.options) [o.text, o.say].forEach((t) => check(t, where));
          }
          if (ex.kind === 'match') for (const pr of ex.pairs) [pr.a, pr.say].forEach((t) => check(t, where));
        }
    }
    // The filter leaves the module real drills, not just empty parts.
    expect(shown).toBeGreaterThan(100);
    expect(ab.lessons.filter((l) => wordsIdsOf(l).length).length).toBeGreaterThan(ab.lessons.length / 2);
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
      x.kind === 'choose' ? `${x.variant}: ${x.options.map((o) => o.text).join(' / ')}` : x.kind,
    );
    expect(pinned).toMatchInlineSnapshot(`
      [
        "intro",
        "intro",
        "meaning: house / book / city / door",
        "arabic: بَيْت / بَاب / مَدِينَة / قَلَم",
        "intro",
        "intro",
        "heard: بَيْت / كِتَاب / قَلَم / مَدِينَة",
        "meaning: door / book / city / house",
        "intro",
        "arabic: قَلَم / بَيْت / بَاب / مَدِينَة",
        "arabic: بَيْت / كِتَاب / قَلَم / بَاب",
        "meaning: door / book / pen / city",
        "meaning: city / door / house / book",
        "heard: قَلَم / كِتَاب / بَاب / بَيْت",
        "heard: بَيْت / مَدِينَة / قَلَم / كِتَاب",
        "match",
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
    const l = findLesson('m1-l1')!.lesson;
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
