import { describe, expect, it } from 'vitest';
import type { Exercise } from '../exercises/types';
import { splitWords } from '../writing/sentence';
import { AS_WRITTEN, MODULES } from '.';
import { isPresentVerb, joinArticle, S, vocOf } from './build';
import { VOCAB, entry, written } from './vocab';

/** Joins, pausal forms and gender tags (TO-44: R-95, 40A-09, 40A-16; TO-41C: Part Two, 40C-10, 40C-12; TO-41E: Part Three). */

const MARKS = /[\u064B-\u0652\u0670]/g;
/** Whether a vowelled word ends in a bare consonant: no short vowel, tanwīn or sukun on its last letter. */
const endsBare = (w: string) => !/[\u064B-\u0650\u0652]/.test(/[\u064B-\u0652]*$/.exec(w)![0]);
/** Whether a vowelled word ends in a long vowel (تَنْتَهِي, سَأَرى), which takes no ending before the article. */
const endsLong = (w: string) => /([اى]|\u0650ي|\u064Fو)$/.test(w);
/** A gloss that says a verb in the present: "I eat", "he studies", "(it) differs". */
const VERB_GLOSS = /^\(?(I|you|he|she|we|they|it)\)? [a-z]/;
/**
 * A gloss whose verb is in the past ("we asked", "he became", "I was born"), which VERB_GLOSS would
 * read as a present verb: a past verb such as سألنا takes no present ending before the article (TO-41E).
 */
const PAST_GLOSS =
  /^\(?(I|you|he|she|we|they|it)\)? (?!need\b)([a-z]+ed|was|were|became|began|brought|bought|chose|found|gave|had|kept|left|lost|said|saw|sent|spent|took|told|thought|went|won|wrote)\b/;
/** A key the gloss pattern takes for a present verb: one word, glossed in the present. */
const glossedPresent = (k: string) => !k.includes(' ') && VERB_GLOSS.test(VOCAB[k]?.en ?? '') && !PAST_GLOSS.test(VOCAB[k]?.en ?? '');

/** Each spoken sentence of an item, with the VOCAB key of each word, as written. */
function spoken(ex: Exercise): { keys: string[]; say: string }[] {
  if (ex.kind === 'write')
    return [{ keys: ex.keys ?? [], say: ex.say ?? '' }, ...(ex.answers ?? []).map((a) => ({ keys: a.keys ?? [], say: a.say ?? '' }))];
  if (ex.kind === 'wordbank' && ex.answerLang === 'ar') {
    const keys = ex.tiles.slice(0, ex.answers[0].length).map((t) => (typeof t === 'string' ? '' : (t.key ?? '')));
    return [{ keys, say: ex.answerSay ?? '' }];
  }
  return [];
}

/** Present verbs that meet the article with no ending, in the course as written: lesson, item, spoken form. */
function bareJunctions(moduleIds: string[]): string[] {
  const out: string[] = [];
  for (const m of AS_WRITTEN.filter((x) => moduleIds.includes(x.id)))
    for (const l of m.lessons)
      for (const [part, exs] of Object.entries(l.parts))
        (exs ?? []).forEach((ex, i) => {
          for (const { keys, say } of spoken(ex)) {
            const words = splitWords(say);
            const owners = keys.flatMap((k) => splitWords(written(k)).map(() => k));
            if (!say || owners.length !== words.length) continue;
            words.forEach((w, j) => {
              const k = owners[j];
              if (owners[j + 1] === k || !words[j + 1]?.replace(MARKS, '').startsWith('ال') || !endsBare(w) || endsLong(w)) return;
              // A phrase key ("من الممكن") is not a verb, whatever its gloss, and nor is a past verb (سألنا).
              if (isPresentVerb(k) || glossedPresent(k)) out.push(`${l.id} ${part} ${i + 1}: ${say}`);
            });
          }
        });
  return out;
}

describe('verb and article junctions (R-95)', () => {
  it('Letters and sounds, First conversations and Part One give every present verb its ending before the article', () => {
    expect(bareJunctions(['ab', 'm1', 'ak1'])).toEqual([]);
    const said = MODULES.find((m) => m.id === 'ak1')!.lessons.flatMap((l) =>
      Object.values(l.parts)
        .flat()
        .flatMap((ex) => spoken(ex).map((s) => s.say)),
    );
    const D = '\u064F';
    const v = (k: string) => entry(k).voc;
    for (const s of [
      `${v('أشرب')}${D} ${v('القهوة')} كُلّ يَوْم`,
      `لا ${v('أحب')}${D} ${v('الصيف')}`,
      `${v('لماذا')} ${v('تدرس')}${D} ${v('العربية')}`,
      `لَمْ ${v('أدرس')}\u0650 ${v('الأدب')}`,
      `${v('سأدرس')}${D} ${v('العربية')} في ${v('القاهرة')}`,
    ])
      expect(said, s).toContain(s);
  });

  it('knows يستفيد as a present verb, so marked sentences say يَسْتَفِيدُ الطُّلّاب', () => {
    expect(isPresentVerb('يستفيد')).toBe(true);
    expect(vocOf(joinArticle(S('', 'يستفيد', 'الطلاب', 'من', 'المكتبة')))).toBe(
      `${entry('يستفيد').voc}\u064F ${entry('الطلاب').voc} مِنَ ${entry('المكتبة').voc}`,
    );
    const ak3 = MODULES.find((m) => m.id === 'ak3')!.lessons.flatMap((l) => Object.values(l.parts).flat().flatMap(spoken));
    expect(ak3.some((s) => s.say.startsWith(`${entry('يستفيد').voc}\u064F `))).toBe(true);
    expect(ak3.some((s) => s.say.startsWith(`${entry('يستفيد').voc} `))).toBe(false);
  });

  it('Part Two gives every present verb its ending before the article, and knows the 13 verbs TO-44 listed (TO-41C)', () => {
    expect(bareJunctions(['ak2'])).toEqual([]);
    for (const k of 'تختلف تدرس|pass تسيطر تقام تقلق تكون تنتشر نرسل يزور يستخدم يطبق يقرأ|pass يمول'.split(' '))
      expect(isPresentVerb(k), k).toBe(true);
    // Not a verb that ends in a long vowel, and not the dual: the rule would give them a damma.
    for (const k of ['تنتهي', 'يحكي', 'سأرى', 'نرى', 'يفهمان']) expect(isPresentVerb(k), k).toBe(false);
    const said = MODULES.find((m) => m.id === 'ak2')!.lessons.flatMap((l) =>
      Object.values(l.parts)
        .flat()
        .flatMap((ex) => spoken(ex).map((s) => s.say)),
    );
    for (const s of [
      'ما زِلْتُ أَتَكَلَّمُ العَرَبِيَّة مَعَ أُمِّي',
      'نُرْسِلُ الدَّعْوَةَ في شَهْرِ مايُو',
      'أَقْرَأُ الأَخْبار عَلى هاتِفِي كُلّ يَوْم',
      'أُرِيد أَنْ أَدْرُسَ الدُّكْتُوراه في بُوسْطُن',
      'تُدَرَّسُ العَرَبِيَّة في جامِعات كَثِيرَة في أَمْرِيكا',
    ])
      expect(said, s).toContain(s);
  });

  it('Part Three gives every present verb its ending before the article, and reads a past verb such as سألنا as past (TO-41E)', () => {
    expect(bareJunctions(['ak3'])).toEqual([]);
    // The gloss pattern alone would take سألنا, "we asked", for a present verb; the past-verb exception does not.
    expect(VERB_GLOSS.test(entry('سألنا').en)).toBe(true);
    expect(glossedPresent('سألنا')).toBe(false);
    expect(isPresentVerb('سألنا')).toBe(false);
    for (const k of ['أصبح', 'وجدنا', 'ولد|pass', 'قيل', 'أسست']) expect(glossedPresent(k), k).toBe(false);
    // It still reads a present verb as present, listed or not, and takes none out of the list.
    for (const k of ['يطبق', 'يستخدم', 'يصوتون', 'يهتمون', 'أحتاج']) expect(glossedPresent(k) || isPresentVerb(k), k).toBe(true);
    for (const k of Object.keys(VOCAB)) if (isPresentVerb(k)) expect(PAST_GLOSS.test(VOCAB[k].en), k).toBe(false);
    const said = MODULES.find((m) => m.id === 'ak3')!.lessons.flatMap((l) =>
      Object.values(l.parts)
        .flat()
        .flatMap((ex) => spoken(ex).map((s) => s.say)),
    );
    expect(said).toContain('سَأَلْنا المُسْتَمِعِين عَنْ رَأْيِهِم');
    for (const s of ['تُقامُ الانْتِخابات كُلّ أَرْبَع سَنَوات', 'تُسَيْطِرُ الشَّرِكات الكُبْرى عَلى السُّوق', 'يَسْتَفِيدُ الطُّلّاب مِنَ المَكْتَبَة'])
      expect(said, s).toContain(s);
  });

  it('keeps أَيْنَ and كَيْفَ with their vowel inside a sentence of every module (40A-09, 40C-12)', () => {
    for (const m of MODULES)
      for (const l of m.lessons)
        for (const ex of Object.values(l.parts).flat())
          for (const { say } of spoken(ex))
            expect(splitWords(say).slice(0, -1), `${l.id} ${say}`).not.toEqual(expect.arrayContaining(['أَيْن']));
    const c1 = MODULES.find((m) => m.id === 'ak1')!.lessons[0];
    const where = Object.values(c1.parts)
      .flat()
      .find((ex) => ex.kind === 'write' && ex.text === 'أين تسكن');
    expect(where?.kind === 'write' && where.say).toBe('أَيْنَ تَسْكُن');
    // ak2-l2 written 3 and ak2-l5 together 8, which said أَيْن (TO-44's list).
    const asked = MODULES.find((m) => m.id === 'ak2')!.lessons.flatMap((l) => Object.values(l.parts).flat().flatMap(spoken));
    expect(asked.map((s) => s.say)).toContain('سَأَلَنِي زَمِيلِي مِنْ أَيْنَ أَنا');
  });
});

describe('gender tags on adjectives (40A-16)', () => {
  // Every vocabulary file: Part One's chapters 1 to 5 and Part Three's are checked too since TO-41E.
  const tag = (en: string) => /\(([^()]*)\)\s*$/.exec(en)?.[1] ?? '';
  const MATCH: [RegExp, RegExp][] = [
    [/\bfeminine\b/, /\bmasculine\b/],
    [/\bwoman\b/, /\bman\b/],
  ];

  it('tags a masculine adjective as its feminine is tagged', () => {
    let pairs = 0;
    for (const f of Object.keys(VOCAB)) {
      const m = f.slice(0, -1);
      if (f.includes('|') || !f.endsWith('ة') || !(m in VOCAB)) continue;
      const rule = MATCH.find(([fem]) => fem.test(tag(VOCAB[f].en)));
      if (!rule) continue;
      pairs++;
      expect(tag(VOCAB[m].en), `${m}: ${VOCAB[m].en} beside ${f}: ${VOCAB[f].en}`).toMatch(rule[1]);
    }
    expect(pairs).toBeGreaterThanOrEqual(15);
    expect(entry('جميل').en).toBe('beautiful (masculine)');
    expect(entry('الطالب').en).toBe('the student (man)');
    // TO-44's Part Two glosses (TO-41C): the masculine beside a tagged feminine, and الماضي beside الماضية.
    expect(entry('قريب').en).toBe('near, close (masculine)');
    expect(entry('بسيط').en).toBe('simple (masculine)');
    expect(entry('سهل').en).toBe('easy (masculine)');
    expect(entry('الماضي').en).toMatch(/masculine/);
    // TO-44's Part Three pair, in vocab-ak3a.ts (TO-41E).
    expect(entry('كثير').en).toBe('many, a lot (masculine)');
    expect(entry('كاتب').en).toBe('writer (man)');
  });
});
