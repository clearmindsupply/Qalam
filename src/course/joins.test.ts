import { describe, expect, it } from 'vitest';
import type { Exercise } from '../exercises/types';
import { splitWords } from '../writing/sentence';
import { AS_WRITTEN, MODULES } from '.';
import { isPresentVerb, joinArticle, S, vocOf } from './build';
import { VOCAB, entry, written } from './vocab';
import { VOCAB_AK1A } from './vocab-ak1a';
import { VOCAB_AK1B } from './vocab-ak1b';
import { VOCAB_AK2A } from './vocab-ak2a';
import { VOCAB_AK2B } from './vocab-ak2b';
import { VOCAB_AK3A } from './vocab-ak3a';
import { VOCAB_AK3B } from './vocab-ak3b';

/** Joins, pausal forms and gender tags (TO-44: R-95, 40A-09, 40A-16). */

const MARKS = /[\u064B-\u0652\u0670]/g;
/** Whether a vowelled word ends in a bare consonant: no short vowel, tanwīn or sukun on its last letter. */
const endsBare = (w: string) => !/[\u064B-\u0650\u0652]/.test(/[\u064B-\u0652]*$/.exec(w)![0]);
/** A gloss that says a verb in the present: "I eat", "he studies", "(it) differs". */
const VERB_GLOSS = /^\(?(I|you|he|she|we|they|it)\)? [a-z]/;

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
              if (owners[j + 1] === k || !words[j + 1]?.replace(MARKS, '').startsWith('ال') || !endsBare(w)) return;
              if (isPresentVerb(k) || VERB_GLOSS.test(VOCAB[k]?.en ?? '')) out.push(`${l.id} ${part} ${i + 1}: ${say}`);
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

  it('knows يستفيد as a present verb, so marked sentences say يَسْتَفِيدُ الطُّلاب', () => {
    expect(isPresentVerb('يستفيد')).toBe(true);
    expect(vocOf(joinArticle(S('', 'يستفيد', 'الطلاب', 'من', 'المكتبة')))).toBe(
      `${entry('يستفيد').voc}\u064F ${entry('الطلاب').voc} مِنَ ${entry('المكتبة').voc}`,
    );
    const ak3 = MODULES.find((m) => m.id === 'ak3')!.lessons.flatMap((l) => Object.values(l.parts).flat().flatMap(spoken));
    expect(ak3.some((s) => s.say.startsWith(`${entry('يستفيد').voc}\u064F `))).toBe(true);
    expect(ak3.some((s) => s.say.startsWith(`${entry('يستفيد').voc} `))).toBe(false);
  });

  it('keeps أَيْنَ and كَيْفَ with their vowel inside a Part One sentence (40A-09)', () => {
    for (const m of MODULES.filter((x) => ['ab', 'm1', 'ak1'].includes(x.id)))
      for (const l of m.lessons)
        for (const ex of Object.values(l.parts).flat())
          for (const { say } of spoken(ex))
            expect(splitWords(say).slice(0, -1), `${l.id} ${say}`).not.toEqual(expect.arrayContaining(['أَيْن']));
    const c1 = MODULES.find((m) => m.id === 'ak1')!.lessons[0];
    const where = Object.values(c1.parts)
      .flat()
      .find((ex) => ex.kind === 'write' && ex.text === 'أين تسكن');
    expect(where?.kind === 'write' && where.say).toBe('أَيْنَ تَسْكُن');
  });
});

describe('gender tags on adjectives (40A-16)', () => {
  const others = [VOCAB_AK1A, VOCAB_AK2A, VOCAB_AK2B, VOCAB_AK3A, VOCAB_AK3B];
  /** Keys defined in vocab.ts itself or in Part One's chapter 6 to 13 file. */
  const owned = (k: string) => k in VOCAB_AK1B || !others.some((v) => k in v);
  const tag = (en: string) => /\(([^()]*)\)\s*$/.exec(en)?.[1] ?? '';
  const MATCH: [RegExp, RegExp][] = [
    [/\bfeminine\b/, /\bmasculine\b/],
    [/\bwoman\b/, /\bman\b/],
  ];

  it('tags a masculine adjective as its feminine is tagged', () => {
    let pairs = 0;
    for (const f of Object.keys(VOCAB)) {
      const m = f.slice(0, -1);
      if (f.includes('|') || !f.endsWith('ة') || !(m in VOCAB) || !owned(m)) continue;
      const rule = MATCH.find(([fem]) => fem.test(tag(VOCAB[f].en)));
      if (!rule) continue;
      pairs++;
      expect(tag(VOCAB[m].en), `${m}: ${VOCAB[m].en} beside ${f}: ${VOCAB[f].en}`).toMatch(rule[1]);
    }
    expect(pairs).toBeGreaterThanOrEqual(15);
    expect(entry('جميل').en).toBe('beautiful (masculine)');
    expect(entry('الطالب').en).toBe('the student (man)');
  });
});
