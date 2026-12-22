import { describe, expect, it } from 'vitest';
import type { Exercise } from '../exercises/types';
import { AS_WRITTEN, MODULES, partsOf, taughtWords } from '.';
import { DRILLS, drillPool } from './drills';
import { VOCAB, entry, written } from './vocab';

/**
 * R-124: a word shown or said on its own takes its citation form, the nominative for a noun or
 * adjective and the indicative for a present verb. A sentence that needs another case or mood
 * keeps it through a twin key (أسلوبها|acc, نشجع|sub), and a twin that exists only for a sentence
 * vowel is said on its own in its base key's form (build.ts, alone()).
 *
 * "On its own" is every place the course shows or speaks one word by itself: a New words card,
 * Copy and Write from memory items for one word and the other words they accept, the word checks
 * and their options, a match pair, a word bank tile, a Build the word item, the lesson page's New
 * words list (LessonOverview.tsx, which shows and speaks each taught word from its entry), and the
 * You wrote and Answer rows, which show a course word from its own entry. Checked over the whole
 * course: both lesson sets and every Practice drill.
 */

const FATHA = '\u064E';
const KASRA = '\u0650';
const TANWIN_FATHA = '\u064B';
const TANWIN_KASRA = '\u064D';
const SHADDA = '\u0651';
const MARKS = /[\u064B-\u0652\u0670]/g;
const PUNCT = /[.,!?؟،:]/g;
/** Attached pronouns whose case shows on the letter before them (ي, my, always takes a kasra, so it shows none). */
const SUFFIXES = ['هما', 'كما', 'ها', 'هم', 'هن', 'كم', 'كن', 'نا', 'ه', 'ك'];

/**
 * Why a vowelled word or phrase, with its gloss, is not a citation form, or '' when nothing marks it.
 * Its vowel marks: a final fatha or kasra (the accusative or genitive, or the subjunctive), a tanwīn
 * kasra, a tanwīn fatha the written word does not carry with its alif, or a fatha or kasra before an
 * attached pronoun; a twin key can change these. Its letters: the tanwīn alif of the accusative, the
 * -īn or -ayn of a plural or dual, and a verb glossed for the particle whose mood it takes (يحبوا,
 * "they love (after كي or أن)"); these make another written word, so only a named exception says why.
 */
function notCitation(form: string, en = ''): string {
  const why: string[] = [];
  for (const w of form.replace(PUNCT, '').trim().split(/\s+/)) {
    const tail = /[\u064B-\u0652]*$/.exec(w)![0].replace(SHADDA, '');
    if (tail === FATHA) why.push(`${w}: final fatha`);
    else if (tail === KASRA) why.push(`${w}: final kasra`);
    else if (tail === TANWIN_KASRA) why.push(`${w}: tanwīn kasra`);
    else if (tail === TANWIN_FATHA) why.push(`${w}: tanwīn fatha`);
    const plain = w.replace(new RegExp(SHADDA, 'g'), '');
    if (plain.endsWith(TANWIN_FATHA + 'ا')) why.push(`${w}: tanwīn alif`);
    if (plain.endsWith(KASRA + 'ين') || plain.endsWith(FATHA + 'يْن')) why.push(`${w}: -īn or -ayn`);
    const letters = w.replace(MARKS, '');
    const suffix = SUFFIXES.find((s) => letters.endsWith(s) && letters.length > s.length + 1);
    if (!suffix) continue;
    // The marks on the letter before the pronoun.
    const at = [...w.matchAll(/[^\u064B-\u0652\u0670]/g)];
    const before = at[at.length - suffix.length - 1];
    const next = at[at.length - suffix.length];
    const marks = w.slice(before.index + 1, next.index).replace(SHADDA, '');
    if (marks === FATHA) why.push(`${w}: fatha before ${suffix}`);
    else if (marks === KASRA) why.push(`${w}: kasra before ${suffix}`);
  }
  if (/\(after (?:كي or )?(?:أن|لن|لم|كي)\)/.test(en)) why.push(`glossed for its mood: ${en}`);
  return why.join('; ');
}

const PAST = 'A past verb: its final fatha is the ending of the past tense, not a mood.';
const BUILT = 'A pronoun, demonstrative, relative or particle: its ending is built in and the same everywhere.';
const PHRASE = 'A set phrase, said the same everywhere: its inner vowels belong to the phrase.';
const GREETING = 'A greeting or thanks, said in the accusative on its own as in speech.';
const USE =
  'Used as an adverb (when, where, how, why, or in what respect), as its gloss says: only the accusative has that use, so the word is cited in it.';
const PREP = 'A preposition is part of the written word, so the genitive after it is the word’s own form.';
const MANQUS = 'A noun ending in a weak yāʾ: without the article its nominative is said with -in.';
const OWN = 'The last letters belong to the word itself, not to an attached pronoun or a case ending.';
const WRITTEN =
  'Its letters carry the case or mood (the tanwīn alif, a plural or dual in -īn or -ayn, a verb without its nūn, or a jussive that drops its long vowel, as أكن does): the citation form is another written word, so no twin key can give it and R-124 does not apply (R-128). Its card or tile teaches the form the lesson writes, and its meaning names the context that needs that form.';

/**
 * Words whose own form the check reads as not cited, and why each stays as it is. Every key is one the
 * course shows or says on its own; the last test keeps the list to keys the check still flags.
 */
const ALLOWED: Record<string, string> = Object.fromEntries(
  (
    [
      [
        PAST,
        'أحضر أخذ أصبح اختار استمر انقسم بدأ برمج ترجم ترجم|pass ترك حدث خسر درس|past سيطر شرع صار عاش فاز قال قيل كان كتب|pass هاجر وصل ولد|pass ليس',
      ],
      [BUILT, 'أنت وأنت هو هي هذه ذلك تلك الذين إن أن|that لأن لأنه لعل ليت سوف لك'],
      [
        PHRASE,
        'إن_شاء_الله رحمها_الله ما_أجمل ما_زال خمس_عشرة من_الصعب من_الممكن من_فضلك كيف_حالك كيف_حالك|f ما_اسمك|f من_أين_أنت من_أين_أنت|f كل_عام_وأنت_بخير',
      ],
      [GREETING, 'شكرا أهلا مرحبا عفوا جزيلا شكرا_جزيلا أهلا_وسهلا'],
      [
        USE,
        'بعد قبل قرب مع عنده عندنا شتاء مساء صباحا صيفا ليلا غدا عادة أحيانا دائما أيضا جدا جيدا سريعا قليلا كثيرا معا متأخرا مجانا مبرمجا احتراما حرصا رغبة إنتاجا سنا مرتين السنة_القادمة',
      ],
      [PREP, 'بأنفسهم بدورها بقاض لخدمة للمواطنين'],
      [MANQUS, 'محام'],
      [OWN, 'السكن يشارك أين بين الدين قوانين القوانين تأكلين تدرسين تسكنين'],
      [
        WRITTEN,
        'أفلاما ألواحا أمثالا اختلافا انتشارا تغيرا باردا بعيدا جميلا خبرا سهلا سياسيا شيئا طالبا طويلا عاما عملا قصيرا كبيرا متحفا محاميا مستقبلا مصنوعا ملخصا موجودا الرأيين المستمعين المواطنين رسالتين ساعتين سنتين عشرين قسمين يبقوا يحبوا يشاركوا يهاجروا أكن',
      ],
    ] as const
  ).flatMap(([reason, keys]) => keys.split(' ').map((k) => [k.replace(/_/g, ' '), reason])),
);

type Kind = 'card' | 'copy or recall' | 'check' | 'match' | 'tile' | 'build' | 'list' | 'row';

interface Alone {
  kind: Kind;
  where: string;
  /** The word as written */
  text: string;
  /** The vowelled form shown or spoken on its own */
  form: string;
  key?: string;
  /** The English shown with it, on a card or a match pair */
  en?: string;
}

/** Every place the course shows or speaks one word or phrase by itself: both lesson sets, every Practice drill, and the rows. */
function alone(): Alone[] {
  const places: Alone[] = [];
  const used = new Set<string>();
  const add = (kind: Kind, where: string, text: string, form: string | undefined, key?: string, en?: string) => {
    if (form) places.push({ kind, where, text, form, key, en });
  };
  const collect = (o: unknown): void => {
    if (Array.isArray(o)) o.forEach(collect);
    else if (o && typeof o === 'object')
      for (const [k, v] of Object.entries(o)) {
        if (k === 'keys' && Array.isArray(v)) v.forEach((x) => typeof x === 'string' && used.add(x));
        else if (k === 'key' && typeof v === 'string') used.add(v);
        else collect(v);
      }
  };
  const visit = (where: string, ex: Exercise) => {
    collect(ex);
    switch (ex.kind) {
      case 'intro':
        add('card', where, ex.word, ex.say, undefined, ex.en);
        break;
      case 'write':
        if (ex.keys?.length === 1 && written(ex.keys[0]) === ex.text) {
          add('copy or recall', where, ex.text, ex.say, ex.keys[0]);
          add('copy or recall', where, ex.text, ex.audio, ex.keys[0]);
        }
        for (const a of ex.answers ?? [])
          if (a.keys?.length === 1 && written(a.keys[0]) === a.text) add('copy or recall', where, a.text, a.say, a.keys[0]);
        break;
      case 'choose':
        if (ex.variant !== 'arabic') add('check', where, written(ex.key), ex.ask, ex.key);
        for (const o of ex.options) if ('say' in o && o.key) add('check', where, written(o.key), o.say, o.key);
        break;
      case 'match':
        for (const p of ex.pairs) add('match', where, p.a, p.say, undefined, p.b);
        break;
      case 'wordbank':
        for (const t of ex.tiles) if (typeof t !== 'string') add('tile', where, t.text, t.say, t.key);
        break;
      case 'build':
        add('build', where, ex.word, ex.say, ex.key);
        break;
      case 'compose':
        // Write about it shows whole sentences only.
        break;
    }
  };
  for (const [set, mods] of [
    ['', MODULES],
    ['as written ', AS_WRITTEN],
  ] as const)
    for (const m of mods)
      for (const l of m.lessons) {
        for (const p of partsOf(l)) (l.parts[p.id] ?? []).forEach((ex, i) => visit(`${set}${l.id} ${p.id} ${i + 1}`, ex));
        // The lesson page lists each taught word on its own, shown and spoken from its entry.
        for (const k of taughtWords(l)) add('list', `${set}${l.id} lesson page`, written(k), entry(k).voc, k);
      }
  for (const d of DRILLS) drillPool(d.id, 'all').forEach((ex, i) => visit(`Practice ${d.id} ${i + 1}`, ex));
  // You wrote and Answer rows (explain.ts): a word the recognizer names is shown from the entry its letters are the key of,
  // so a word the course writes only through a twin (بلدها|gen) is shown from its base entry.
  for (const w of new Set([...used].map(written))) if (VOCAB[w]) add('row', `You wrote ${w}`, w, VOCAB[w].voc, w);
  return places;
}

/**
 * The keys a place may show: its own, or those its letters and form name (a card says `cite` where an entry has one).
 * A card or match pair also shows its English, so where that names one of them, that one is shown: the m1 card of
 * قليلا, "a little", is not قليلا|few (TO-41H IV&V F-2). A pair whose English is not an entry's, such as a sound, keeps all.
 */
function keysOf(p: Alone): string[] {
  if (p.key) return [p.key];
  // Letters modules show tiles vowelled.
  const text = p.text.replace(MARKS, '');
  const named = Object.keys(VOCAB).filter((k) => written(k) === text && (VOCAB[k].voc === p.form || VOCAB[k].cite?.voc === p.form));
  const byEn = named.filter((k) => p.en !== undefined && VOCAB[k].en === p.en);
  return byEn.length ? byEn : named;
}

/** Whether a place's word is a named exception: by its key, or for a twin said in its base form, by the base. */
function allowed(p: Alone, keys: string[]): boolean {
  return keys.some((k) => k in ALLOWED || (VOCAB[written(k)]?.voc === p.form && written(k) in ALLOWED));
}

/** Every sentence the course says, with where: conversations, items and their answers, word banks, card examples, cues, drills. */
function sentences(): { where: string; say: string }[] {
  const out: { where: string; say: string }[] = [];
  const of = (where: string, ex: Exercise) => {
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
    for (const say of says) if (say?.trim().includes(' ')) out.push({ where, say });
  };
  for (const [set, mods] of [
    ['', MODULES],
    ['as written ', AS_WRITTEN],
  ] as const)
    for (const m of mods)
      for (const l of m.lessons) {
        l.dialogue.forEach((d, i) => out.push({ where: `${set}${l.id} dialogue ${i + 1}`, say: d.voc }));
        for (const p of partsOf(l)) (l.parts[p.id] ?? []).forEach((ex, i) => of(`${set}${l.id} ${p.id} ${i + 1}`, ex));
      }
  for (const d of DRILLS) drillPool(d.id, 'all').forEach((ex, i) => of(`Practice ${d.id} ${i + 1}`, ex));
  return out;
}

describe('R-124: a word shown or said on its own takes its citation form, course-wide', () => {
  const places = alone();

  it('reads the forms it should flag and leaves citation forms alone', () => {
    expect(notCitation('نَفْسَها')).toMatch(/fatha before ها/);
    expect(notCitation('بَلَدِها')).toMatch(/kasra before ها/);
    expect(notCitation('نُشَجِّعَ')).toMatch(/final fatha/);
    expect(notCitation('مَدِينَةً')).toMatch(/tanwīn fatha/);
    expect(notCitation('كِتابٍ')).toMatch(/tanwīn kasra/);
    expect(notCitation('شُكْرًا')).toMatch(/tanwīn alif/);
    expect(notCitation('المُسْتَمِعِين')).toMatch(/-īn or -ayn/);
    expect(notCitation('يُحِبُّوا', 'they love (after كي or أن)')).toMatch(/glossed for its mood/);
    for (const ok of ['نَفْسُها', 'بَلَدُها', 'نُشَجِّع', 'كُلُّه', 'أَبِي', 'كِتاب', 'مَدِينَة', 'المُسْتَمِعُون', 'كُرَةُ القَدَم'])
      expect(notCitation(ok, 'a gloss'), ok).toBe('');
  });

  it('finds every kind of place a word is shown or said on its own', () => {
    const kinds = new Map<Kind, number>();
    for (const p of places) kinds.set(p.kind, (kinds.get(p.kind) ?? 0) + 1);
    for (const k of ['card', 'copy or recall', 'check', 'match', 'tile', 'build', 'list', 'row'] as const)
      expect(kinds.get(k), k).toBeGreaterThan(50);
  });

  it('a card names the one key whose English it shows (TO-41H IV&V F-2)', () => {
    const cards = places.filter((p) => p.kind === 'card');
    for (const p of cards) expect(keysOf(p), `${p.text} at ${p.where}`).toHaveLength(1);
    expect(keysOf(cards.find((p) => p.text === 'قليلا')!)).toEqual(['قليلا']);
  });

  it('no word on its own is in a case or mood other than its citation form, but the named exceptions', () => {
    const wrong = new Map<string, string>();
    for (const p of places) {
      const keys = keysOf(p);
      const why = notCitation(p.form, keys.length === 1 ? VOCAB[keys[0]].en : '');
      if (!why || allowed(p, keys)) continue;
      const name = `${keys.join(' / ') || p.text} ${p.form}`;
      if (!wrong.has(name)) wrong.set(name, `${name} (${why}), first at ${p.where}`);
    }
    expect([...wrong.values()].sort()).toEqual([]);
  });

  it('every named exception is a word the course shows or says on its own and the check flags', () => {
    const shown = new Set(places.flatMap((p) => keysOf(p).flatMap((k) => [k, written(k)])));
    for (const [k, reason] of Object.entries(ALLOWED)) {
      expect(VOCAB[k], k).toBeTruthy();
      expect(shown.has(k), k).toBe(true);
      expect(notCitation(VOCAB[k].voc, VOCAB[k].en), k).not.toBe('');
      expect(reason.length, k).toBeGreaterThan(10);
    }
  });
});

/**
 * TO-41H: the words R-124 and R-126 list, and the sweep's Part Two find بيته. Each entry is the
 * citation form; each twin is the same word in the case or mood its sentences need, with the
 * same meaning, so a New words card still finds its example and a tile still says the entry.
 */
const FIXED: [key: string, voc: string, tr: string, twin: string, twinVoc: string][] = [
  ['نفسها', 'نَفْسُها', 'nafsuhā', 'نفسها|acc', 'نَفْسَها'],
  ['بلدها', 'بَلَدُها', 'baladuhā', 'بلدها|gen', 'بَلَدِها'],
  ['ميراثها', 'مِيراثُها', 'mīrāthuhā', 'ميراثها|acc', 'مِيراثَها'],
  ['كله', 'كُلُّه', 'kulluh', 'كله|acc', 'كُلَّه'],
  ['أعمالهم', 'أَعْمالُهُم', 'aʿmāluhum', 'أعمالهم|acc', 'أَعْمالَهُم'],
  ['حكاياتكم', 'حِكاياتُكُم', 'ḥikāyātukum', 'حكاياتكم|acc', 'حِكاياتِكُم'],
  ['لغتها', 'لُغَتُها', 'lughatuhā', 'لغتها|gen', 'لُغَتِها'],
  ['رأيهم', 'رَأْيُهُم', 'raʾyuhum', 'رأيهم|gen', 'رَأْيِهِم'],
  ['أهلهم', 'أَهْلُهُم', 'ahluhum', 'أهلهم|gen', 'أَهْلِهِم'],
  ['بيته', 'بَيْتُه', 'baytuh', 'بيته|acc', 'بَيْتَه'],
  ['نشجع', 'نُشَجِّع', 'nushajjiʿ', 'نشجع|sub', 'نُشَجِّعَ'],
  ['تموت', 'تَمُوت', 'tamūt', 'تموت|sub', 'تَمُوتَ'],
  ['أصف', 'أَصِف', 'aṣif', 'أصف|sub', 'أَصِفَ'],
  ['نحافظ', 'نُحافِظ', 'nuḥāfiẓ', 'نحافظ|sub', 'نُحافِظَ'],
  ['نقدم', 'نُقَدِّم', 'nuqaddim', 'نقدم|sub', 'نُقَدِّمَ'],
];

describe('TO-41H: each listed word says its citation form on its own, and each sentence keeps its case or mood', () => {
  const places = alone();
  const said = sentences();
  /** A vowelled word without the marks after its last letter: the case of a noun with a pronoun sits before it, so كُلَّهُ is كُلَّه. */
  const core = (w: string) => w.replace(PUNCT, '').replace(/[\u064B-\u0652]+$/, '');

  it('each entry is the citation form, and its twin the same word in its sentence case or mood', () => {
    for (const [key, voc, tr, twin, twinVoc] of FIXED) {
      expect(VOCAB[key], key).toMatchObject({ voc, tr });
      expect(VOCAB[twin], twin).toMatchObject({ voc: twinVoc, en: VOCAB[key].en });
      expect(VOCAB[key].en, key).not.toMatch(/\(after (?:أن|لن)\)/);
    }
    expect(VOCAB['تموت|end']).toBeUndefined();
  });

  it('every place shows or says each word on its own in its citation form', () => {
    for (const [key, voc] of FIXED) {
      const here = places.filter((p) => p.text === key);
      expect(here.length, key).toBeGreaterThan(0);
      for (const p of here) expect(p.form, `${key} at ${p.where}`).toBe(voc);
    }
    // The New words cards, and the tiles the IV&V named.
    for (const [key, part] of [
      ['نفسها', 'ak3-l8 words-5'],
      ['نشجع', 'ak3-l6 words-2'],
      ['تموت', 'ak3-l6 words-3'],
      ['أصف', 'ak3-l7 words-4'],
      ['نحافظ', 'ak3-l10 words-3'],
      ['أعمالهم', 'ak3-l8 together 3'],
      ['حكاياتكم', 'ak3-l3 drag 2'],
      ['أهلهم', 'ak3-l5 drag 2'],
    ])
      expect(
        places.some(
          (p) => p.text === key && (p.where === part || p.where.startsWith(`${part} `)) && (p.kind === 'card' || p.kind === 'tile'),
        ),
        `${key} ${part}`,
      ).toBe(true);
  });

  it('every sentence says each word in the case or mood its place needs: the twin inside, and a verb in pause at the end', () => {
    const wrong: string[] = [];
    for (const [key, voc, , , twinVoc] of FIXED) {
      let n = 0;
      for (const { where, say } of said) {
        const words = say.split(/\s+/);
        words.forEach((w, i) => {
          if (w.replace(PUNCT, '').replace(MARKS, '') !== key) return;
          n++;
          const last = i === words.length - 1 || PUNCT.test(w);
          PUNCT.lastIndex = 0;
          const verb = twinVoc.endsWith(FATHA) && voc + FATHA === twinVoc;
          const want = verb && last ? voc : twinVoc;
          if (verb ? w.replace(PUNCT, '') !== want : core(w) !== core(twinVoc)) wrong.push(`${key} at ${where}: ${say}`);
        });
      }
      expect(n, key).toBeGreaterThan(0);
    }
    expect(wrong).toEqual([]);
  });
});

/**
 * R-128: a card or tile of a word whose letters carry its case or mood teaches the form the lesson writes, and its
 * meaning names the context that needs that form: a parenthesis, such as "(as an object)" or "(after 11 to 99 or كم)",
 * or the use itself, as "for two hours" does for ساعتين (the PM's ruling in R-129).
 */
const CONTEXT = /\((?:after|as|before|with)\b[^)]*\)/;
const USE_NAMED: Record<string, string> = { ساعتين: 'for two hours', سنتين: 'for two years' };
const namesContext = (k: string) => CONTEXT.test(VOCAB[k].en) || (k in USE_NAMED && VOCAB[k].en.includes(USE_NAMED[k]));
const isWritten = (k: string) => ALLOWED[k] === WRITTEN || (!(k in ALLOWED) && ALLOWED[written(k)] === WRITTEN);

/** A vowelled word that ends in the tanwīn alif, the -an of an accusative. */
const inAn = (w: string) => /(?:\u064B\u0627|\u0627\u064B)$/.test(w.replace(PUNCT, '').replace(new RegExp(SHADDA, 'g'), ''));
/** The written letters of a vowelled word, and the same without a one-letter و, ف, ل or ب in front. */
const lettersOf = (w: string) => {
  const b = w.replace(PUNCT, '').replace(MARKS, '');
  return [b, b.replace(/^[وفلب]/, '')];
};
const TENS = ['عشرين', 'ثلاثين', 'أربعين', 'خمسين', 'ستين', 'سبعين', 'ثمانين', 'تسعين'];
const KANA = /^(?:س)?(?:كان|كانت|كانوا|يكون|تكون|أكون|نكون)$/;

/**
 * TO-41I: the meanings this order gives a context, and for a context named by words, what every sentence that says the
 * word has before it. Each gets the word said just before it (as vowelled), and every word before it.
 */
const CONTEXTS: [key: string, en: string, holds?: (prev: string, before: string[]) => boolean][] = [
  ['شيئا', 'something (as an object)'],
  ['رسالتين', 'two messages (as an object)'],
  ['المواطنين', 'the citizens (after بين or كل)', (prev) => lettersOf(prev).some((l) => l === 'بين' || l === 'كل')],
  ['كبيرا', 'big, great (after a word in -an)', (prev) => inAn(prev)],
  ['قسمين', 'two parts, two groups (after a preposition)', (prev) => ['إلى', 'في', 'من', 'على', 'عن'].includes(lettersOf(prev)[0])],
  [
    'عاما',
    'years (after 11 to 99 or كم)',
    (prev) => lettersOf(prev).some((l) => l === 'كم' || TENS.includes(l) || l === 'عشر' || l === 'عشرة'),
  ],
  ['عشرين', 'twenty (as an object or for a length of time)'],
  [
    'جميلا',
    'nice (after كان or a word in -an)',
    (prev, before) => inAn(prev) || before.some((w) => lettersOf(w).some((l) => KANA.test(l))),
  ],
];

describe('R-128: a card or tile whose letters carry the case or mood names, in its meaning, the context that needs it', () => {
  const places = alone();

  it('every such card and tile names its context', () => {
    const bare = new Map<string, string>();
    let cards = 0;
    let tiles = 0;
    for (const p of places) {
      if (p.kind !== 'card' && p.kind !== 'tile') continue;
      for (const k of keysOf(p).filter(isWritten)) {
        if (p.kind === 'card') cards++;
        else tiles++;
        if (!namesContext(k) && !bare.has(`${k} ${p.kind}`))
          bare.set(`${k} ${p.kind}`, `${k} “${VOCAB[k].en}”, ${p.kind} first at ${p.where}`);
      }
    }
    expect(cards, 'cards').toBeGreaterThan(10);
    expect(tiles, 'tiles').toBeGreaterThan(10);
    expect([...bare.values()].sort()).toEqual([]);
  });

  it('each meaning this order gives is the entry’s, and the context it names holds in every sentence that says the word', () => {
    const wrong: string[] = [];
    for (const [key, en, holds] of CONTEXTS) {
      expect(VOCAB[key]?.en, key).toBe(en);
      expect(isWritten(key), key).toBe(true);
      let n = 0;
      for (const { where, say } of sentences()) {
        const words = say.split(/\s+/);
        words.forEach((w, i) => {
          if (w.replace(PUNCT, '').replace(MARKS, '') !== key) return;
          n++;
          if (holds && !holds(words[i - 1] ?? '', words.slice(0, i))) wrong.push(`${key} “${en}” at ${where}: ${say}`);
        });
      }
      expect(n, key).toBeGreaterThan(0);
    }
    expect(wrong).toEqual([]);
  });

  it('ساعتين and سنتين name their use, as R-129 rules', () => {
    for (const [k, use] of Object.entries(USE_NAMED)) {
      expect(isWritten(k), k).toBe(true);
      expect(VOCAB[k].en, k).toContain(use);
    }
  });
});
