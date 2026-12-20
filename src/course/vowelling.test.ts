import { describe, expect, it } from 'vitest';
import type { Exercise, WordBankExercise, WriteExercise } from '../exercises/types';
import { MODULES } from '.';
import { joinArticle, rekeyed, S, said, saidForms, sameWord, trOf, vocOf } from './build';
import type { CourseLesson } from './types';
import { VOCAB, written } from './vocab';

/**
 * The course-wide vowelling and joining rules of TO-41E, checked over the course data. The data
 * blocks (the subjunctive, word bank tiles, the transliteration) fail on the course as it stood at
 * b79f34a and pass after; the rule blocks check build.ts directly.
 */

const ALL = MODULES.flatMap((m) => m.lessons);
const lesson = (id: string): CourseLesson => ALL.find((l) => l.id === id)!;
const item = (id: string, part: string, n: number): Exercise => (lesson(id).parts as Record<string, Exercise[]>)[part][n - 1];
const write = (id: string, part: string, n: number) => item(id, part, n) as WriteExercise;
const bank = (id: string, part: string, n: number) => item(id, part, n) as WordBankExercise;

/** Every vowelled string the course shows or speaks, with where it is: items, answers, word banks, cards, cues and conversations. */
function everySaid(): { where: string; say: string }[] {
  const out: { where: string; say: string }[] = [];
  for (const l of ALL) {
    l.dialogue.forEach((d, i) => out.push({ where: `${l.id} dialogue ${i + 1}`, say: d.voc }));
    for (const [part, exs] of Object.entries(l.parts))
      (exs ?? []).forEach((ex, i) => {
        const where = `${l.id} ${part} ${i + 1}`;
        const says =
          ex.kind === 'write'
            ? [ex.say, ex.audio, ex.reveal?.ar, ...(ex.answers ?? []).map((a) => a.say)]
            : ex.kind === 'wordbank'
              ? [ex.answerSay, ex.promptSay]
              : ex.kind === 'compose'
                ? ex.cues.map((c) => c.say)
                : ex.kind === 'intro'
                  ? [ex.example?.say]
                  : [];
        for (const say of says) if (say) out.push({ where, say });
      });
  }
  return out;
}

const MARKS = /[\u064B-\u0652\u0670]/g;
const FATHA = '\u064E';
const PUNCT = /[.,!?؟،:]+$/;

describe('R-107: the subjunctive after لن and أن, in every module', () => {
  it('a verb after لَنْ or أَنْ takes its fatha inside a sentence, and is said in pause where the sentence ends', () => {
    const wrong: string[] = [];
    for (const { where, say } of everySaid()) {
      const words = say.split(/\s+/);
      words.forEach((w, i) => {
        if (!['أَنْ', 'لَنْ'].includes(w) || !words[i + 1]) return;
        const verb = words[i + 1].replace(PUNCT, '').replace(/\u0651/g, '');
        const last = i + 1 === words.length - 1;
        // A pause inside a conversation line (a comma) may end the verb either way.
        if (!last && PUNCT.test(words[i + 1])) return;
        // A verb ending in ā (أَبْقى, يَبْقَوْا) shows no ending.
        const long = /[اى]$/.test(verb.replace(MARKS, ''));
        if (last ? verb.endsWith(FATHA) : !long && !verb.endsWith(FATHA)) wrong.push(`${where}: ${say}`);
      });
    }
    expect(wrong).toEqual([]);
  });

  it('Parts One and Two now say the verb as Part Three does, with the item’s written answer unchanged', () => {
    expect(write('ak1-c12', 'written', 7).say).toBe('لَنْ أُسافِرَ في الصَّيْف');
    expect(write('ak1-c12', 'written', 7).text).toBe('لن أسافر في الصيف');
    expect(bank('ak1-c10', 'drag', 4).answerSay).toBe('أُرِيد أَنْ أَزُورَ عائِلَتِي');
    expect(write('ak1-c10', 'written', 6).prompt).toContain('(ufaḍḍil an askuna fī bayt)');
    expect(write('ak2-l1', 'written', 1).say).toBe('أَتَمَنّى أَنْ أَجِدَ شَقَّة قَرِيبَة مِنَ الجامِعَة');
    expect(write('ak2-l2', 'together', 1).audio).toBe('أَبِي لا يَسْمَح لِي أَنْ أَخْرُجَ لَيْلًا');
    expect(write('ak2-l3', 'together', 5).audio).toBe('مِنَ الصَّعْب أَنْ أَدْفَعَ هٰذَا السِّعْر');
    expect(write('ak2-l5', 'together', 2).say).toBe('يَجِب أَنْ تَتَّصِلَ بِه');
    // A verb in ī is heard with the fatha too, and its transliteration follows.
    expect(write('ak2-l3', 'written', 1).say).toBe('أُرِيد أَنْ أَشْتَرِيَ هَدِيَّة لِأُمِّي');
    expect(write('ak2-l3', 'written', 1).prompt).toContain('(urīd an ashtariya hadiyya li-ummī)');
    // The question it answers ends the sentence, so its verb is in pause.
    expect(write('ak2-l3', 'listen', 5).audio).toBe('مَاذا تُرِيدُ أَنْ تَشْتَرِي؟');
  });

  it('the rule: a listed present verb after these particles, inside the sentence only, marked or not', () => {
    expect(vocOf(S('', 'لن', 'أسافر', 'في', 'الصيف'))).toBe('لَنْ أُسافِرَ في الصَّيْف');
    expect(vocOf(joinArticle(S('', 'لن', 'أسافر', 'في', 'الصيف')))).toBe('لَنْ أُسافِرَ في الصَّيْف');
    expect(vocOf(S('', 'لن', 'أسافر'))).toBe('لَنْ أُسافِر');
    expect(vocOf(S('', 'أريد', 'أن', 'أشتري', 'هدية'))).toBe('أُرِيد أَنْ أَشْتَرِيَ هَدِيَّة');
    expect(trOf(S('', 'أريد', 'أن', 'أشتري', 'هدية'))).toBe('urīd an ashtariya hadiyya');
    // Not after other words, and not a verb that is not listed or ends in ā.
    expect(vocOf(S('', 'أريد', 'أسافر', 'في', 'الصيف'))).toBe('أُرِيد أُسافِر في الصَّيْف');
    expect(vocOf(S('', 'قررت', 'أن', 'أبقى', 'هنا'))).toBe('قَرَّرْتُ أَنْ أَبْقى هُنا');
    // A said() sentence gets it too, and the listening audit knows the form heard.
    const s = said(S('', 'لن', 'أسافر', 'إلى', 'مدينة', 'كبيرة'), 'لَنْ أُسافِر إِلى مَدِينَةٍ كَبِيرَة');
    expect(vocOf(s)).toBe('لَنْ أُسافِرَ إِلى مَدِينَةٍ كَبِيرَة');
    expect(saidForms().has('لَنْ أُسافِرَ إِلى مَدِينَةٍ كَبِيرَة')).toBe(true);
  });
});

describe('R-109 F-A: a word bank tile tapped alone says the word’s citation form', () => {
  const tiles = ALL.flatMap((l) =>
    Object.entries(l.parts).flatMap(([part, exs]) =>
      (exs ?? []).flatMap((ex, i) =>
        ex.kind === 'wordbank' ? ex.tiles.flatMap((t) => (typeof t === 'string' ? [] : [{ where: `${l.id} ${part} ${i + 1}`, ...t }])) : [],
      ),
    ),
  );
  /** The short vowel or tanwīn on a vowelled word's last letter, or ''. */
  const endVowel = (w: string) => /[\u064B-\u0650]/.exec(/[\u064B-\u0652]*$/.exec(w)![0].replace('\u0651', ''))?.[0] ?? '';

  it('no Arabic tile says a case or mood vowel its base key does not have', () => {
    // A twin with the base's meaning is the same word (عدة|gen, عدة): a vowel it adds is the sentence's.
    const wrong = tiles.filter((t) => {
      if (!t.key || !t.say) return false;
      const base = VOCAB[written(t.key)];
      return base?.en === VOCAB[t.key].en && endVowel(t.say) && !endVowel(base.voc);
    });
    expect(wrong.map((t) => `${t.where} ${t.key} ${t.say}`)).toEqual([]);
  });

  it('the twins the IV&V named speak their base form, and the sentence keeps its vowels', () => {
    for (const [id, part, n, key, alone, inSentence] of [
      ['ak3-l1', 'drag', 3, 'عدة|gen', 'عِدَّة', 'عِدَّةِ سَنَوات'],
      ['ak3-l3', 'together', 5, 'يطبق|sub', 'يُطَبِّق', 'يُطَبِّقَ'],
      ['ak3-l4', 'drag', 3, 'أسست|wasl', 'أَسَّسَتْ', 'أَسَّسَتِ'],
      ['ak3-l4', 'together', 5, 'بطلة|acc', 'بَطَلَة', 'بَطَلَةَ القَرْيَة'],
    ] as const) {
      const b = bank(id, part, n);
      const t = b.tiles.find((x) => typeof x !== 'string' && x.key === key);
      expect(typeof t !== 'string' && t?.say, `${id} ${part} ${n}`).toBe(alone);
      expect(b.answerSay, `${id} ${part} ${n}`).toContain(inSentence);
    }
  });
});

describe('TO-41C IV&V F-3: the transliteration of a pausal tāʾ marbūṭa and of الذي', () => {
  /** Every Copy and Trace item, its spoken words and its transliteration's words, where they line up one to one. */
  const prompts = ALL.flatMap((l) =>
    Object.entries(l.parts).flatMap(([part, exs]) =>
      (exs ?? []).flatMap((ex, i) => {
        if (ex.kind !== 'write' || (ex.mode !== 'copy' && ex.mode !== 'trace') || !ex.say) return [];
        const tr = /\(([^()]*)\)\.$/.exec(ex.prompt)?.[1];
        if (!tr) return [];
        const [words, trs] = [ex.say.split(' '), tr.split(' ')];
        return words.length === trs.length ? [{ where: `${l.id} ${part} ${i + 1}`, words, trs }] : [];
      }),
    ),
  );

  it('keeps the article’s a after a tāʾ marbūṭa said in pause, never a mixed form such as jāmiʿa l-qāhira', () => {
    const mixed: string[] = [];
    for (const { where, words, trs } of prompts)
      words.forEach((w, i) => {
        if (w.endsWith('ة') && words[i + 1]?.replace(MARKS, '').startsWith('ال') && !trs[i + 1].startsWith('a'))
          mixed.push(`${where}: ${trs.join(' ')}`);
      });
    expect(mixed).toEqual([]);
    expect(prompts.length).toBeGreaterThan(200);
    expect(write('ak1-c9', 'written', 1).prompt).toContain('(astayqiẓu s-sāʿa as-sādisa ṣabāḥan wa-adhhab ilā l-ʿamal)');
    expect(trOf(S('', 'الساعة', 'السابعة'))).toBe('as-sāʿa as-sābiʿa');
    // A tāʾ marbūṭa that carries its vowel is t, and the article runs on after it.
    expect(trOf(said(S('', 'جامعة', 'القاهرة'), 'جامِعَةُ القاهِرَة'))).toBe('jāmiʿatu l-qāhira');
  });

  it('drops the a of alladhī, allatī and alladhīna after a vowel, as it does for any article', () => {
    const kept: string[] = [];
    for (const { where, words, trs } of prompts)
      words.forEach((w, i) => {
        if (i && ['الذي', 'التي', 'الذين'].includes(w.replace(MARKS, '')) && /[aiuāīū]$/.test(trs[i - 1]) && !words[i - 1].endsWith('ة'))
          if (!trs[i].startsWith('ll')) kept.push(`${where}: ${trs.join(' ')}`);
      });
    expect(kept).toEqual([]);
    expect(write('ak1-c11', 'written', 1).prompt).toContain('(ṣadīqī lladhī yaskun fī l-qāhira ṭālib)');
    expect(trOf(S('', 'في', 'الذي'))).toBe('fī lladhī');
    expect(trOf(S('', 'هو', 'الذي'))).toBe('huwa lladhī');
  });
});

describe('TO-41C IV&V F-4: said() is as strict as its comment, and joinArticle on it never drops a junction', () => {
  it('refuses a tanwīn fatha without its alif and a vowel after a final long ī or ū', () => {
    expect(sameWord('كِتَاب', 'كِتَابً')).toBe(false);
    expect(sameWord('مَدِينَة', 'مَدِينَةً')).toBe(true);
    expect(sameWord('مَساء', 'مَساءً')).toBe(true);
    expect(sameWord('أَبِي', 'أَبِيَ')).toBe(false);
    expect(sameWord('أَبُو', 'أَبُوَ')).toBe(false);
    expect(sameWord('في', 'فيَ')).toBe(false);
    // A ي after a sukun is a consonant and takes its ending (رَأْيٌ).
    expect(sameWord('رَأْي', 'رَأْيٌ')).toBe(true);
    // A doubled ي or و is a consonant and takes its ending (عَرَبِيٌّ, حَيٍّ).
    expect(sameWord('عَرَبِيّ', 'عَرَبِيٌّ')).toBe(true);
    expect(sameWord('حَيّ', 'حَيٍّ')).toBe(true);
    expect(() => said(S('', 'كتاب'), 'كِتَابً')).toThrow();
    expect(() => said(S('', 'أبي', 'كبيرة'), 'أَبِيَ كَبِيرَة')).toThrow();
    expect(() => said(S('', 'مدينة', 'كبيرة'), 'مَدِينَةً كَبِيرَة')).not.toThrow();
  });

  it('joinArticle on a said() sentence fills in the junction its vowels leave bare, in either order, and keeps one they give', () => {
    const plain = said(S('', 'أتكلم', 'العربية'), 'أَتَكَلَّم العَرَبِيَّة');
    expect(vocOf(joinArticle(plain))).toBe('أَتَكَلَّمُ العَرَبِيَّة');
    expect(vocOf(said(joinArticle(S('', 'أتكلم', 'العربية')), 'أَتَكَلَّم العَرَبِيَّة'))).toBe('أَتَكَلَّمُ العَرَبِيَّة');
    expect(trOf(joinArticle(plain))).toBe('atakallamu l-ʿarabiyya');
    expect(vocOf(joinArticle(said(S('', 'لم', 'أقرأ', 'الجريدة'), 'لَمْ أَقْرَأِ الجَرِيدَة')))).toBe('لَمْ أَقْرَأِ الجَرِيدَة');
    expect(saidForms().has('أَتَكَلَّمُ العَرَبِيَّة')).toBe(true);
  });

  it('rekeyed carries a said() form to another order of the same sentence, the last word in pause', () => {
    const soccer = said(S('I play soccer.', 'ألعب', 'كرة القدم'), 'أَلْعَب كُرَةَ القَدَم');
    expect(vocOf(rekeyed(soccer, ['أنا', 'ألعب', 'كرة القدم']))).toBe('أَنا أَلْعَب كُرَةَ القَدَم');
    const family = said(S('', 'عائلة', 'أبي', 'كبيرة'), 'عائِلَةُ أَبِي كَبِيرَة');
    expect(vocOf(rekeyed(family, ['كبيرة', 'عائلة', 'أبي']))).toBe('كَبِيرَة عائِلَةُ أَبِي');
    expect(vocOf(rekeyed(S('', 'أسكن', 'هنا'), ['أنا', 'أسكن', 'هنا']))).toBe('أَنا أَسْكُن هُنا');
  });
});
