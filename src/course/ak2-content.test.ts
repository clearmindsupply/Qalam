import { describe, expect, it } from 'vitest';
import type { Exercise, WriteExercise } from '../exercises/types';
import { MODULES, partsOf, taughtWords } from '.';
import { joinArticle, S, said, sameWord, trOf, vocOf } from './build';
import type { CourseLesson } from './types';
import { VOCAB, written } from './vocab';
import { VOCAB_AK2A } from './vocab-ak2a';
import { VOCAB_AK2B } from './vocab-ak2b';
import { normalize, sense } from './words';

/**
 * Al-Kitaab Part Two against the independent walkthrough TO-40C (fixed in TO-41C), with the Part One
 * residue that order named. A learner is never marked wrong for a right answer, never asked for a word
 * before it is taught, and hears and sees each sentence vowelled as it is said. Each block names its
 * finding; the BLOCKER blocks (40C-04, 40C-07) and the data block (40C-08, 40C-17) fail on the course
 * as it stood at 2b74b7d.
 */

const AK2 = MODULES.find((m) => m.id === 'ak2')!;
const AUTHORED = ['written', 'drag', 'listen', 'together'] as const;
const lesson = (id: string): CourseLesson => MODULES.flatMap((m) => m.lessons).find((l) => l.id === id)!;
const items = (id: string, part: (typeof AUTHORED)[number]): Exercise[] => lesson(id).parts[part];
const accepted = (ex: WriteExercise) => [ex.text, ...(ex.answers ?? []).map((a) => a.text)];
/** Write from memory: the English on screen, no model, no audio. */
const isRecall = (ex: Exercise): ex is WriteExercise => ex.kind === 'write' && ex.mode === 'recall' && !ex.audio;
function item(id: string, part: (typeof AUTHORED)[number], en: string): WriteExercise {
  const ex = items(id, part).find((x) => x.kind === 'write' && x.en === en);
  if (ex?.kind !== 'write') throw new Error(`${id} ${part}: no item for “${en}”`);
  return ex;
}
const recalls = AK2.lessons.flatMap((l) =>
  AUTHORED.flatMap((p) => l.parts[p].filter(isRecall).map((ex) => ({ where: `${l.id} ${p}`, ex }))),
);

describe('40C-04 (BLOCKER): Write from memory accepts the words the course teaches as equal', () => {
  const SWAP: Record<string, string> = { أصبح: 'صار', صار: 'أصبح', أصبحت: 'صارت', صارت: 'أصبحت' };

  it('every Part Two recall with أصبح or صار accepts the same sentence with the other verb', () => {
    let seen = 0;
    for (const { where, ex } of recalls)
      for (const text of accepted(ex)) {
        const words = text.split(' ');
        if (!words.some((w) => w in SWAP)) continue;
        seen++;
        const other = words.map((w) => SWAP[w] ?? w).join(' ');
        expect(accepted(ex), `${where}: ${other}`).toContain(other);
      }
    expect(seen).toBeGreaterThan(0);
  });

  it('every Part Two recall that says "didn\'t" with ما also takes لم with the jussive', () => {
    const withMa = recalls.filter(({ ex }) => ex.keys?.[0] === 'ما|not');
    expect(withMa.length).toBeGreaterThan(0);
    for (const { where, ex } of withMa)
      expect(
        accepted(ex).some((t) => t.startsWith('لم ')),
        where,
      ).toBe(true);
  });

  it('covers the walkthrough items: ak2-l9 together 2 and written 7', () => {
    const sister = item('ak2-l9', 'together', 'My sister became a journalist at a big newspaper.');
    for (const t of ['صارت أختي صحفية في جريدة كبيرة', 'أختي أصبحت صحفية في جريدة كبيرة', 'أختي صارت صحفية في جريدة كبيرة'])
      expect(accepted(sister)).toContain(t);
    const paper = item('ak2-l9', 'written', "I didn't read the newspaper today.");
    expect(accepted(paper)).toContain('لم أقرأ الجريدة اليوم');
    // Spoken with the joining kasra after لم, and the answer keeps the item's English (R-70).
    const lam = paper.answers!.find((a) => a.text === 'لم أقرأ الجريدة اليوم')!;
    expect(lam.say).toBe('لَمْ أَقْرَأِ الجَرِيدَة اليَوْم');
    expect(lam.en).toBe(paper.en);
  });
});

describe('40C-05 (BLOCKER): forms the course accepts for the same English elsewhere', () => {
  // Fixed course-wide by TO-44's answer pool before this order (2b74b7d passes): re-checked here on the
  // walkthrough's Part Two probes, so a later change cannot lose them.
  it('the walkthrough probes are accepted', () => {
    expect(accepted(item('ak2-l4', 'written', 'The wedding is in June.'))).toContain('العرس في يونيو');
    expect(accepted(item('ak2-l4', 'together', 'I prefer red.'))).toContain('أنا أفضل الأحمر');
    expect(accepted(item('ak2-l5', 'written', "My friend didn't reply."))).toContain('صديقي لم يرد');
    expect(accepted(item('ak2-l9', 'written', 'I study media at the university.'))).toContain('أنا أدرس الإعلام في الجامعة');
  });

  it('the other natural forms TO-41C added count, each with the item’s English', () => {
    const cases: [string, (typeof AUTHORED)[number], string, string][] = [
      ['ak2-l2', 'written', "The club isn't far.", 'ليس النادي بعيدا'],
      ['ak2-l2', 'together', "I'm an American of Arab origin.", 'أنا أمريكية من أصل عربي'],
      ['ak2-l5', 'together', "My classmate asked me where I'm from.", 'زميلي سألني من أين أنا'],
      ['ak2-l7', 'written', 'The trip was well organized.', 'الرحلة نظمت جيدا'],
      ['ak2-l7', 'together', 'The book was translated into many languages.', 'الكتاب ترجم إلى لغات كثيرة'],
      ['ak2-l8', 'written', 'My brother takes part in the celebration.', 'أخي يشارك في الاحتفال'],
      ['ak2-l10', 'written', 'I will see the professor tomorrow.', 'سوف أرى الأستاذ غدا'],
      ['ak2-l10', 'together', 'My father thinks that education is very important.', 'أبي يرى أن التعليم مهم جدا'],
    ];
    for (const [id, part, en, text] of cases) {
      const ex = item(id, part, en);
      const a = ex.answers?.find((x) => x.text === text);
      expect(a?.en, `${id} ${part}: ${text}`).toBe(en);
    }
  });
});

describe('40C-07 (BLOCKER): a greeting said back counts', () => {
  it('ak2-l8 listen 7 takes عيد سعيد, returned for عيد سعيد, as well as كل عام وأنت بخير', () => {
    const eid = items('ak2-l8', 'listen').find((ex) => ex.kind === 'write' && ex.audio === 'عِيدٌ سَعِيد!') as WriteExercise;
    expect(accepted(eid)).toEqual(expect.arrayContaining(['كل عام وأنت بخير', 'عيد سعيد']));
    expect(eid.answers!.find((a) => a.text === 'عيد سعيد')!.say).toBe('عِيدٌ سَعِيد');
  });
});

// ---------- what a lesson has taught by then (40C-08, 40C-17) ----------

/**
 * A word a learner can write once these words are taught: a taught word as written, or built from one
 * the way Part One teaches words are built: و, ف, ب, ل or ك before it and the article, a pronoun suffix,
 * the feminine ة, a sound plural or dual, the accusative alif, the past ending ت on a past verb only
 * (صار, صارت: a key whose vowelled form ends in a fatha; أشتري "I buy" gives no اشتريت, TO-41C IV&V F-1), a present
 * verb for another person (أجد, يجد) or with سـ, and ب or ل with a pronoun alone (لي, به). Proper names
 * a lesson's conversation introduces count as known.
 */
const NAMES = new Set(['شيكاغو', 'كندا', 'عمان', 'فاس', 'بطوطة', 'الاردن', 'القاهرة', 'امريكا', 'مصر', 'واشنطن', 'كاليفورنيا', 'فرنسا']);
const PRE = ['', 'و', 'ف', 'ب', 'ل', 'ك', 'وب', 'ول', 'فب', 'فل'];
const SUF = ['', 'ة', 'ات', 'ان', 'ين', 'ون', 'ا', 'ي', 'ه', 'ها', 'ك', 'نا', 'هم', 'كم', 'ني', 'ت', 'وا', 'تي', 'ته', 'تها', 'تك', 'تنا'];
const PRON = ['ي', 'ه', 'ها', 'ك', 'نا', 'هم', 'كم', 'ني'];
/** Words that look like stems but are not: هناك is not هنا with a suffix. */
const NOT_STEMS = new Set(['هنا']);
const VERB_GLOSS = /^\(?(I|you|he|she|we|they|it)\b|^\(to\) /;
const split = (s: string) =>
  normalize(s.replace(/[.,!?؟،"“”()]/g, ' '))
    .split(/\s+/)
    .filter(Boolean);
const stem = (t: string) => (t.startsWith('ال') && t.length > 3 ? t.slice(2) : t);

class Taught {
  words = new Set<string>();
  stems = new Set<string>();
  verbs = new Set<string>();
  /** Past verbs, which take a past ending: the course cites them in the form that ends in a fatha (صارَ, أَصْبَحَ). */
  past = new Set<string>();
  add(key: string) {
    for (const w of split(written(key))) {
      this.words.add(w);
      if (!NOT_STEMS.has(w)) this.stems.add(stem(w));
    }
    if (VERB_GLOSS.test(VOCAB[key].en)) this.verbs.add(normalize(written(key)));
    if (!written(key).includes(' ') && VOCAB[key].voc.endsWith('\u064E')) this.past.add(normalize(written(key)));
  }
  knows(w: string): boolean {
    if (this.words.has(w) || NAMES.has(w) || /^[بل](ي|ه|ها|ك|نا|هم|كم)$/.test(w)) return true;
    const B = this.stems;
    const V = this.verbs;
    for (const p of PRE) {
      if (!w.startsWith(p)) continue;
      let rest = w.slice(p.length);
      if (p.endsWith('ل') && rest.startsWith('ل')) rest = 'ا' + rest; // لل is ل and the article
      for (const art of ['', 'ال']) {
        if (!rest.startsWith(art)) continue;
        const r = rest.slice(art.length);
        for (const s of SUF) {
          if (!r.endsWith(s)) continue;
          const core = r.slice(0, r.length - s.length);
          if (core.length < 2) continue;
          // The past ending ت goes only on a past verb, never on a present one that happens to end alike.
          if (s === 'ت') {
            if (this.past.has(core)) return true;
            continue;
          }
          if (B.has(core) || B.has(core + 'ة') || (core.endsWith('ت') && B.has(core.slice(0, -1) + 'ة'))) return true;
          if (s === 'ة' && B.has(core + 'ات')) return true;
          if (PRON.includes(s) && PRON.some((q) => B.has(core + q))) return true;
          if (V.has(core) || (core.startsWith('س') && V.has(core.slice(1)))) return true;
          if (/^[يتنا]/.test(core) && ['ا', 'ي', 'ت', 'ن'].some((q) => V.has(q + core.slice(1)))) return true;
        }
      }
    }
    return false;
  }
}

/** The words an item asks a learner to write or read: every accepted form (one must be all known), tiles, pairs, a built word. */
function asked(ex: Exercise): string[][] {
  if (ex.kind === 'write') return accepted(ex).map(split);
  if (ex.kind === 'wordbank' && ex.answerLang === 'ar') return [ex.tiles.flatMap((t) => split(typeof t === 'string' ? t : t.text))];
  if (ex.kind === 'match' && ex.aLang === 'ar') return [ex.pairs.flatMap((p) => split(p.a))];
  if (ex.kind === 'build') return [split(ex.word)];
  return [];
}

/** Every Part Two item's untaught words, and every Part Two New words word an earlier lesson already taught. */
function audit(): { untaught: string[]; twice: string[] } {
  const taught = new Taught();
  const firstKey = new Map<string, string>();
  const forms = new Map<string, { id: string; sense: string }[]>();
  const untaught: string[] = [];
  const twice: string[] = [];
  for (const m of MODULES)
    for (const l of m.lessons) {
      for (const k of taughtWords(l)) {
        const f = normalize(written(k));
        if (m.id === 'ak2') {
          if (firstKey.has(k)) twice.push(`${l.id} ${k} (first in ${firstKey.get(k)})`);
          else {
            const same = (forms.get(f) ?? []).find((x) => x.sense === sense(VOCAB[k].en));
            if (same) twice.push(`${l.id} ${k} (as written and meant, first in ${same.id})`);
          }
        }
        if (!firstKey.has(k)) firstKey.set(k, l.id);
        forms.set(f, [...(forms.get(f) ?? []), { id: l.id, sense: sense(VOCAB[k].en) }]);
        taught.add(k);
      }
      if (m.id !== 'ak2') continue;
      for (const p of AUTHORED)
        l.parts[p].forEach((ex, i) => {
          const options = asked(ex);
          if (!options.length) return;
          const misses = options.map((ws) => ws.filter((w) => !taught.knows(w)));
          const fewest = misses.reduce((a, b) => (b.length < a.length ? b : a));
          if (fewest.length) untaught.push(`${l.id} ${p} ${i + 1}: ${fewest.join(' ')}`);
        });
    }
  return { untaught, twice };
}

describe('40C-08, 40C-17 and 40C-19 (data): taught before asked, and new once', () => {
  const { untaught, twice } = audit();

  it('no Part Two item asks for a word, from memory, by ear or in a copy prompt, that is not taught by then', () => {
    expect(untaught).toEqual([]);
    expect(partsOf(lesson('ak2-l1')).filter((p) => p.id.startsWith('words-')).length).toBeGreaterThan(0);
  });

  it('no Part Two lesson teaches as new a word an earlier lesson teaches', () => {
    expect(twice).toEqual([]);
  });

  it('the rule knows a built form and still catches a word never taught', () => {
    const t = new Taught();
    for (const k of ['جريدة', 'هاتف', 'صار', 'أجد', 'لغات', 'هنا']) t.add(k);
    for (const w of ['الجريدة', 'بالجريدة', 'هاتفي', 'صارت', 'يجد', 'لغة', 'لي']) expect(t.knows(normalize(w)), w).toBe(true);
    for (const w of ['هناك', 'بعض', 'شخص', 'سافرنا']) expect(t.knows(normalize(w)), w).toBe(false);
    // أشتري "I buy" with its hamza dropped and ت added spells اشتريت "I bought": a coincidence, not a built form (IV&V F-1).
    t.add('أشتري');
    expect(t.knows(normalize('اشتريت'))).toBe(false);
    expect(t.knows(normalize('أصبحت'))).toBe(false);
    t.add('أصبح');
    expect(t.knows(normalize('أصبحت'))).toBe(true);
  });

  it('each lesson keeps 20 to 28 words, so the added words fit (CONTENT-STANDARD)', () => {
    for (const l of AK2.lessons) {
      expect(l.words.length, l.id).toBeGreaterThanOrEqual(20);
      expect(l.words.length, l.id).toBeLessThanOrEqual(28);
    }
  });
});

describe('40C-09: the tāʾ marbūṭa of an idafa is heard and transliterated as t', () => {
  it('said() gives the first term its case vowel, and the transliteration follows', () => {
    const library = items('ak2-l1', 'written').find((ex) => ex.kind === 'write' && ex.text === 'مكتبة الجامعة قريبة') as WriteExercise;
    expect(library.say).toBe('مَكْتَبَةُ الجامِعَة قَرِيبَة');
    expect(library.prompt).toContain('(maktabatu l-jāmiʿa qarība)');
    const says = AK2.lessons.flatMap((l) =>
      AUTHORED.flatMap((p) =>
        l.parts[p].flatMap((ex) => (ex.kind === 'write' ? [ex.say ?? '', ...(ex.answers ?? []).map((a) => a.say ?? '')] : [])),
      ),
    );
    for (const phrase of ['في جامِعَةِ القاهِرَة', 'جامِعَةُ القاهِرَة', 'في مَدِينَةِ طَنْجَة', 'خَرِيطَةُ المَغْرِب', 'في عَشَرَةِ أَيّام', 'مِئَةُ كِتَاب', 'ثَلاثَةَ أَيّام'])
      expect(
        says.some((s) => s.includes(phrase)),
        phrase,
      ).toBe(true);
    // No idafa of these is left in its pausal form anywhere in Part Two.
    for (const pausal of ['مَكْتَبَة الجامِعَة', 'جامِعَة القاهِرَة', 'مَدِينَة طَنْجَة', 'خَرِيطَة المَغْرِب', 'عَشَرَة أَيّام', 'مِئَة كِتَاب', 'ثَلاثَة أَيّام'])
      expect(
        says.filter((s) => s.includes(pausal)),
        pausal,
      ).toEqual([]);
  });

  it('said() checks each word against its key, and a sentence whose keys change falls back to its joined form', () => {
    expect(() => said(S('', 'مكتبة', 'الجامعة'), 'مَكْتَبَةِ الجامِعَةِ')).not.toThrow();
    expect(() => said(S('', 'مكتبة', 'الجامعة'), 'مَكْتُبَةُ الجامِعَة')).toThrow();
    expect(() => said(S('', 'مكتبة', 'الجامعة'), 'مَكْتَبَةُ')).toThrow();
    expect(() => said(S('', 'أبقى'), 'أَبْقىَ')).toThrow();
    expect(sameWord('حَيّ', 'حَيٍّ')).toBe(true);
    const s = said(S('', 'مكتبة', 'الجامعة'), 'مَكْتَبَةُ الجامِعَة');
    expect(vocOf({ ...s, keys: ['الجامعة', 'مكتبة'] })).toBe('الجامِعَة مَكْتَبَة');
    expect(trOf(said(S('', 'الحياة', 'الجامعة'), 'الحَياةُ الجامِعَة'))).toBe('al-ḥayātu l-jāmiʿa');
  });
});

describe('40C-10: sentences are vowelled for connected speech', () => {
  it('ak2-l4, whose grammar is case endings, says its own sentences with them, the last word pausal', () => {
    const said4 = AUTHORED.flatMap((p) => items('ak2-l4', p)).flatMap((ex) =>
      ex.kind === 'write' ? [ex.audio ?? '', ex.say ?? ''] : ex.kind === 'wordbank' ? [ex.answerSay ?? ''] : [],
    );
    for (const s of [
      'نُرْسِلُ الدَّعْوَةَ في شَهْرِ مايُو',
      'أَبُو العَرُوسِ رَجُلٌ لَطِيف',
      'دَعَوْنا كُلَّ الأَقارِبِ إِلى الحَفْلَة',
      'نَضَعُ بِطاقاتِ الدَّعْوَةِ في الظُّرُوف',
      'العُرْسُ في شَهْرِ يُونْيُو',
      'الحَفْلَةُ في قاعَةٍ كَبِيرَة',
    ])
      expect(said4, s).toContain(s);
    // The short answer to "What are you putting in the envelopes?" is the object, so accusative.
    const env = item('ak2-l4', 'listen', 'We put the invitation cards in the envelopes.');
    expect(env.answers!.find((a) => a.text === 'بطاقات الدعوة')!.say).toBe('بِطاقاتِ الدَّعْوَة');
  });
});

describe('40C-14: goals promise only what items or cues practise', () => {
  it('trims what no item practises, and adds the items the goals name', () => {
    expect(lesson('ak2-l2').goal).not.toContain('كـ');
    expect(lesson('ak2-l6').goal).not.toMatch(/years/);
    expect(accepted(item('ak2-l1', 'together', "How much is the apartment's rent?"))).toContain('كم إيجار الشقة');
    expect(item('ak2-l4', 'written', 'Thanks for the invitation.').text).toBe('شكرا على الدعوة');
    expect(item('ak2-l9', 'together', "What's the news?").text).toBe('ما الخبر');
  });
});

describe('40C-15: the article is transliterated as it is said', () => {
  it('drops its a after a vowel, keeps it after a consonant', () => {
    expect(trOf(S('', 'في', 'الشقة'))).toBe('fī sh-shaqqa');
    expect(trOf(joinArticle(S('', 'من', 'الجامعة')))).toBe('mina l-jāmiʿa');
    expect(trOf(S('', 'من', 'الجامعة'))).toBe('min al-jāmiʿa');
    expect(trOf(S('', 'إيجار', 'الشقة'))).toBe('ījār ash-shaqqa');
    expect(items('ak2-l1', 'written')[0].kind === 'write' && (items('ak2-l1', 'written')[0] as WriteExercise).prompt).toContain(
      'mina l-jāmiʿa',
    );
  });
});

describe('40C-16: glosses read naturally in prompts', () => {
  it('no Part Two verb gloss reads "(to) ... (I)"', () => {
    for (const [k, e] of Object.entries({ ...VOCAB_AK2A, ...VOCAB_AK2B })) expect(e.en, k).not.toMatch(/^\(to\) .*\((I|we|he|she|it)\)$/);
    expect(VOCAB['أستأجر'].en).toBe('I rent');
    expect(VOCAB['نضع'].en).toBe('we put');
  });
});

describe('40C-20: Write about it cues fit any writer', () => {
  it('no Part Two cue fixes a gender or hands over a character’s places', () => {
    for (const l of AK2.lessons) {
      const t = l.parts.compose?.[0];
      expect(t?.kind, l.id).toBe('compose');
      if (t?.kind !== 'compose') continue;
      for (const c of t.cues) expect(c.cue, `${l.id} ${c.cue}`).not.toMatch(/speaking\)|Boston|Chicago|Amman|Lebanon|Beirut|Cairo|Canada/);
    }
    // ak2-l1's goal asks the learner to ask about the rent: one cue is a question.
    const rent = lesson('ak2-l1').parts.compose![0];
    expect(rent.kind === 'compose' && rent.cues.some((c) => c.cue.startsWith('Ask'))).toBe(true);
  });
});

describe('40C-25: taught before matched, and titles that agree', () => {
  it('ak2-l3 matches no black before Lesson 5 teaches it, and the English titles say what the Arabic ones do', () => {
    const colors = items('ak2-l3', 'drag').find((ex) => ex.kind === 'match' && ex.pairs.some((p) => p.a === 'الأحمر'));
    expect(colors?.kind === 'match' && colors.pairs.map((p) => p.a)).not.toContain('أسود');
    expect(lesson('ak2-l6').title).toBe('Why people emigrate');
    expect(lesson('ak2-l7').title).toBe('Long journeys');
  });
});

describe('Part One residue (TO-41C, R-102)', () => {
  it('ak1-c12 listen 5 takes the No, forms with صيفا too', () => {
    const ex = items('ak1-c12', 'listen').find((x) => x.kind === 'write' && x.text === 'لن أسافر في الصيف') as WriteExercise;
    expect(accepted(ex)).toEqual(expect.arrayContaining(['لا لن أسافر صيفا', 'لا أنا لن أسافر صيفا', 'لا لن أسافر في الصيف']));
  });

  it('ak1-c11 Listen and answer 4 has the full التي sentence as its model, and the phrase still counts', () => {
    const ex = items('ak1-c11', 'listen').find(
      (x) => x.kind === 'write' && x.title === 'Listen and answer' && x.text.includes('التي'),
    ) as WriteExercise;
    expect(ex.text).toBe('هي الطالبة التي تسكن معي');
    expect(accepted(ex)).toContain('الطالبة التي تسكن معي');
    expect(accepted(ex)).not.toContain('الطالب الذي يسكن معي');
  });
});
