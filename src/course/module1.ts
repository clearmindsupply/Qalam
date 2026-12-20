import type { WordBankExercise, WriteExercise } from '../exercises/types';
import {
  buildWord,
  copy,
  dictate,
  joinArticle,
  match,
  recall,
  respond,
  S,
  toArabic,
  toEnglish,
  trace,
  vocOf,
  type Sentence,
} from './build';
import type { CourseLesson, CourseModule } from './types';
import { written } from './vocab';

/**
 * Module 1: first conversations. Each lesson is built around a short exchange between two
 * speakers, and the four parts work the same words from different sides: writing them,
 * arranging them, hearing them, and then mixing them with earlier lessons.
 */

// Sentences learners write, built from vocabulary so the written and spoken forms match word for word.
// Full sentences, written word by word.
// وعليكم السلام is the reply to a greeting, as "Hello. (the reply)" says elsewhere (40A-19).
const helloFine = S("And hello to you. I'm fine, thank God.", 'وعليكم السلام', 'أنا', 'بخير', 'الحمد لله');
const hiSamiStudent = S("Hi, my name is Sami. I'm a student too.", 'مرحبا', 'اسمي', 'سامي', 'أنا', 'طالب', 'أيضا');
// A present-tense verb before the article is spoken with its ending, as the dialogue says it (40A-22).
const sorrySpeakEnglish = joinArticle(S("Excuse me, I don't understand. I speak English.", 'عفوا', 'لا', 'أفهم', 'أتكلم', 'الإنجليزية'));
const adamFromAmerica = S("Hi, my name is Adam. I'm from America.", 'مرحبا', 'اسمي', 'آدم', 'أنا', 'من', 'أمريكا');
const whatThisBook = S('Excuse me, what is this? Is this a book?', 'عفوا', 'ما', 'هذا', 'هل', 'هذا', 'كتاب');

const hello = S('Hello.', 'السلام عليكم');
const helloBack = S('Hello. (the reply)', 'وعليكم السلام');
const howM = S('How are you? (to a man)', 'كيف حالك');
const fineGod = S('Fine, thank God.', 'بخير', 'الحمد لله');
const fineThanks = S('Fine, thanks.', 'بخير', 'شكرا');

const hiSami = S("Hi, I'm Sami.", 'مرحبا', 'أنا', 'سامي');
const hiLayla = S("Hi, I'm Layla.", 'مرحبا', 'أنا', 'ليلى');
const nameLayla = S('My name is Layla.', 'اسمي', 'ليلى');
const imLayla = S("I'm Layla.", 'أنا', 'ليلى');
const whatName = S("What's your name? (to a man)", 'ما اسمك');
const studentM = S("I'm a student. (a man speaking)", 'أنا', 'طالب');
const studentF = S("I'm a student. (a woman speaking)", 'أنا', 'طالبة');
const studentToo = S("I'm a student too.", 'أنا', 'طالب', 'أيضا');
/** The same English said by a woman: the English gives no gender, so both count (40A-10). */
const studentTooF = S("I'm a student too.", 'أنا', 'طالبة', 'أيضا');
const yesStudentM = S("Yes, I'm a student. (a man speaking)", 'نعم', 'أنا', 'طالب');
const yesStudentF = S("Yes, I'm a student. (a woman speaking)", 'نعم', 'أنا', 'طالبة');

const speakArabicQ = joinArticle(S('Do you speak Arabic? (to a man)', 'هل', 'تتكلم', 'العربية'));
const speakArabicLittle = joinArticle(S('I speak Arabic a little.', 'أتكلم', 'العربية', 'قليلا'));
const speakEnglish = joinArticle(S('I speak English.', 'أتكلم', 'الإنجليزية'));
const understandLittle = S('I understand a little.', 'أفهم', 'قليلا');
const dontUnderstand = S("I don't understand.", 'لا', 'أفهم');
const excuseDont = S("Excuse me, I don't understand.", 'عفوا', 'لا', 'أفهم');
const noProblem = S('No problem.', 'لا', 'مشكلة');
const yesLittle = S('Yes, a little.', 'نعم', 'قليلا');

/** أَيْنَ keeps its fatha inside the sentence, as the dialogue says it (أين|q, 40A-09). */
const whereFromM = S('Where are you from? (to a man)', 'من', 'أين|q', 'أنت');
/** The same question as heard in Listen and answer, ending as a question. */
const whereFromQ = { voc: 'مِنْ أَيْنَ أَنْتَ؟', en: 'Where are you from? (to a man)' };
const fromAmerica = S("I'm from America.", 'أنا', 'من', 'أمريكا');
const fromEgypt = S("I'm from Egypt.", 'أنا', 'من', 'مصر');
const fromCairo = joinArticle(S("I'm from Cairo.", 'أنا', 'من', 'القاهرة'));
const fromAlex = joinArticle(S("I'm from Alexandria.", 'أنا', 'من', 'الإسكندرية'));
const nameAdam = S('Hi, my name is Adam.', 'مرحبا', 'اسمي', 'آدم');

const whatThis = S('What is this?', 'ما', 'هذا');
const excuseWhat = S('Excuse me, what is this?', 'عفوا', 'ما', 'هذا');
const thisBook = S('This is a book.', 'هذا', 'كتاب');
const thisPen = S('This is a pen.', 'هذا', 'قلم');
const thisHouse = S('This is a house.', 'هذا', 'بيت');
const thisDoor = S('This is a door.', 'هذا', 'باب');
const isHouse = S('Is this a house?', 'هل', 'هذا', 'بيت');
const isDoor = S('Is this a door?', 'هل', 'هذا', 'باب');
const yesBook = S('Yes, this is a book.', 'نعم', 'هذا', 'كتاب');
const yesDoor = S('Yes, this is a door.', 'نعم', 'هذا', 'باب');
const noBook = S('No, this is a book.', 'لا', 'هذا', 'كتاب');

// Listen and answer (TO-29): every natural answer a learner could write from the words taught so far.
// "How are you?": fine, with thank God or thanks, with or without أنا, or thank God alone.
const FINE: Sentence[] = [
  fineGod,
  fineThanks,
  S('Fine.', 'بخير'),
  S("I'm fine.", 'أنا', 'بخير'),
  S("I'm fine, thank God.", 'أنا', 'بخير', 'الحمد لله'),
  S("I'm fine, thanks.", 'أنا', 'بخير', 'شكرا'),
  S('Thank God.', 'الحمد لله'),
  S('Fine, thank God.', 'الحمد لله', 'بخير'),
];
/** The answers to "How are you?" with this one as the model. */
const fineWith = (model: Sentence) => [model, ...FINE.filter((s) => s !== model)];
/** Every one of those answers after a greeting, for a question that greets first. */
const greetFine = (greeting: string, en: string): Sentence[] => FINE.map((s) => S(`${en} ${s.en}`, greeting, ...s.keys));

/** Other answers a writing item also accepts, each with its English (R-70). */
const accepting = (ex: WriteExercise, ...others: Sentence[]): WriteExercise => ({
  ...ex,
  answers: [...(ex.answers ?? []), ...others.map((a) => ({ text: a.keys.map(written).join(' '), say: vocOf(a), keys: a.keys, en: a.en }))],
});

/** A word bank that also accepts other English orders the tiles allow (40A-04). */
const orAlso = (ex: WordBankExercise, ...orders: string[][]): WordBankExercise => ({ ...ex, answers: [...ex.answers, ...orders] });

/** A word bank whose spoken answer takes the vowels the dialogue uses, where its tiles are citation forms (40A-09). */
const sayingAs = (ex: WordBankExercise, answerSay: string): WordBankExercise => ({ ...ex, answerSay });

type Answer = NonNullable<WriteExercise['answers']>[number];

/**
 * Write from memory accepts every answer the module accepts for the same English anywhere else
 * (40A-03): a recall item shows only its English, so a sentence that says exactly that English,
 * which a Listen and answer item or another item already accepts, is right here too. The answers
 * keep their English, so drills made from the item keep them as well (R-70).
 */
function acceptSameEnglish(lessons: CourseLesson[]): CourseLesson[] {
  const byEnglish = new Map<string, Answer[]>();
  const add = (a: Answer) => {
    if (!a.en || !a.keys?.length) return;
    const list = byEnglish.get(a.en) ?? [];
    if (!list.some((b) => b.text === a.text)) list.push(a);
    byEnglish.set(a.en, list);
  };
  for (const l of lessons)
    for (const exs of Object.values(l.parts))
      for (const ex of exs ?? [])
        if (ex.kind === 'write') {
          add({ text: ex.text, say: ex.say, keys: ex.keys, en: ex.en });
          for (const a of ex.answers ?? []) add(a);
        }
  const widen = (ex: WriteExercise): WriteExercise => {
    if (ex.mode !== 'recall' || ex.audio || !ex.en) return ex;
    const have = new Set([ex.text, ...(ex.answers ?? []).map((a) => a.text)]);
    const more = (byEnglish.get(ex.en) ?? []).filter((a) => !have.has(a.text));
    return more.length ? { ...ex, answers: [...(ex.answers ?? []), ...more] } : ex;
  };
  return lessons.map((l) => ({
    ...l,
    parts: Object.fromEntries(
      Object.entries(l.parts).map(([part, exs]) => [part, exs?.map((ex) => (ex.kind === 'write' ? widen(ex) : ex))]),
    ) as CourseLesson['parts'],
  }));
}

const greetings: CourseLesson = {
  id: 'm1-l1',
  number: 1,
  title: 'Greetings',
  titleAr: 'التحية',
  goal: 'Greet someone, ask how they are, and answer.',
  dialogue: [
    { speaker: 'Sami', gender: 'm', voc: 'السَّلامُ عَلَيْكُم.', tr: 'as-salāmu ʿalaykum.', en: 'Hello.' },
    { speaker: 'Layla', gender: 'f', voc: 'وَعَلَيْكُمُ السَّلام.', tr: 'wa-ʿalaykumu s-salām.', en: 'Hello.' },
    { speaker: 'Sami', gender: 'm', voc: 'كَيْفَ حالُكِ؟', tr: 'kayfa ḥāluki?', en: 'How are you?' },
    {
      speaker: 'Layla',
      gender: 'f',
      voc: 'بِخَيْر، الحَمْدُ لِلّه. وَأَنْتَ؟',
      tr: 'bi-khayr, al-ḥamdu lillāh. wa-anta?',
      en: 'Fine, thank God. And you?',
    },
    { speaker: 'Sami', gender: 'm', voc: 'بِخَيْر، شُكْرًا.', tr: 'bi-khayr, shukran.', en: 'Fine, thanks.' },
  ],
  words: ['السلام عليكم', 'وعليكم السلام', 'كيف حالك', 'كيف حالك|f', 'بخير', 'الحمد لله', 'وأنت', 'شكرا'],
  parts: {
    written: [copy(helloFine), trace(hello), copy(helloBack), copy(howM), copy(fineGod), recall(fineThanks), recall(howM)],
    drag: [
      match(['السلام عليكم', 'وعليكم السلام', 'بخير', 'شكرا', 'الحمد لله']),
      sayingAs(toArabic('How are you? (to a man)', ['كيف', 'حالك'], ['بخير', 'شكرا']), 'كَيْفَ حالُك'),
      orAlso(toEnglish('بِخَيْر، الحَمْدُ لِلّه', ['Fine', 'thank', 'God'], ['you', 'and', 'thanks']), ['thank', 'God', 'Fine']),
      toArabic('Fine, thanks.', ['بخير', 'شكرا'], ['كيف', 'السلام']),
      buildWord('شكرا', ['س', 'ز']),
    ],
    listen: [
      dictate(hello),
      dictate(fineThanks),
      dictate(howM),
      respond(howM, 'Answer that you are fine.', fineWith(fineGod)),
      respond(hello, 'Reply to the greeting: and upon you peace.', [helloBack], { hint: 'And upon you peace. (the reply to hello)' }),
    ],
    together: [
      dictate(helloFine),
      sayingAs(toArabic('Hello. How are you? (to a man)', ['السلام', 'عليكم', 'كيف', 'حالك'], ['بخير', 'شكرا']), 'السَّلامُ عَلَيْكُم كَيْفَ حالُك'),
      recall(fineGod),
      respond(
        { voc: 'بِخَيْر، الحَمْدُ لِلّه. وَأَنْتَ؟', en: 'Fine, thank God. And you? (to a man)' },
        'Layla is fine and asks about you. Answer that you are fine too.',
        fineWith(fineThanks),
      ),
      buildWord('بخير', ['ح', 'ت']),
      dictate(fineGod),
      match(['كيف', 'بخير', 'شكرا', ['وأنت', 'and you?']]),
    ],
  },
};

const names: CourseLesson = {
  id: 'm1-l2',
  number: 2,
  title: 'Names',
  titleAr: 'الأسماء',
  goal: 'Say your name, ask someone theirs, and say what you do.',
  dialogue: [
    {
      speaker: 'Sami',
      gender: 'm',
      voc: 'مَرْحَبًا. أَنا سامِي. ما اسْمُكِ؟',
      tr: 'marḥaban. anā Sāmī. mā smuki?',
      en: "Hi. I'm Sami. What's your name?",
    },
    { speaker: 'Layla', gender: 'f', voc: 'اِسْمي لَيْلى. أَهْلًا وَسَهْلًا.', tr: 'ismī Laylā. ahlan wa-sahlan.', en: 'My name is Layla. Welcome.' },
    { speaker: 'Sami', gender: 'm', voc: 'هَلْ أَنْتِ طالِبَة؟', tr: 'hal anti ṭāliba?', en: 'Are you a student?' },
    { speaker: 'Layla', gender: 'f', voc: 'نَعَم، أَنا طالِبَة. وَأَنْتَ؟', tr: 'naʿam, anā ṭāliba. wa-anta?', en: "Yes, I'm a student. And you?" },
    { speaker: 'Sami', gender: 'm', voc: 'أَنا طالِبٌ أَيْضًا.', tr: 'anā ṭālibun ayḍan.', en: "I'm a student too." },
  ],
  words: ['مرحبا', 'أنا', 'اسمي', 'ما اسمك', 'ما اسمك|f', 'أهلا وسهلا', 'هل', 'طالب', 'طالبة', 'نعم', 'أيضا'],
  parts: {
    written: [
      copy(hiSamiStudent),
      trace(studentM),
      copy(nameLayla),
      copy(hiSami),
      copy(yesStudentF),
      recall(whatName),
      accepting(recall(studentToo), studentTooF),
    ],
    drag: [
      match(['مرحبا', 'نعم', 'أيضا', 'طالبة', 'أنا']),
      toArabic('My name is Sami.', ['اسمي', 'سامي'], ['أنا', 'ما', 'اسمك']),
      sayingAs(toArabic("What's your name? (to a man)", ['ما', 'اسمك'], ['اسمي', 'أنا', 'نعم']), 'ما اسْمُك'),
      orAlso(toEnglish('أَنا طالِبٌ أَيْضًا', ['I', 'am', 'a', 'student', 'too'], ['what', 'name', 'yes']), ['I', 'too', 'am', 'a', 'student']),
      toArabic("Yes, I'm a student. (Layla speaking)", ['نعم', 'أنا', 'طالبة'], ['طالب', 'ما']),
      buildWord('اسمي', ['ش', 'ن']),
    ],
    listen: [
      dictate(nameLayla),
      dictate(whatName),
      dictate(studentToo),
      respond({ voc: 'ما اسْمُكِ؟', en: "What's your name? (to a woman)" }, 'Answer as Layla: your name is Layla.', [
        nameLayla,
        imLayla,
        S('Layla.', 'ليلى'),
      ]),
      respond({ voc: 'هَلْ أَنْتَ طالِب؟', en: 'Are you a student? (to a man)' }, 'Answer as a man, yes: you are a student.', [
        yesStudentM,
        S('Yes.', 'نعم'),
        studentM,
        S('A student.', 'طالب'),
        S('Yes, a student.', 'نعم', 'طالب'),
      ]),
    ],
    together: [
      dictate(hiSamiStudent),
      toArabic("Hi, I'm Layla.", ['مرحبا', 'أنا', 'ليلى'], ['سامي', 'اسمي']),
      respond({ voc: 'مَرْحَبًا، كَيْفَ حالُك؟', en: 'Hi, how are you? (to a man)' }, 'Answer that you are fine. You can say hi first.', [
        ...fineWith(fineThanks),
        ...greetFine('مرحبا', 'Hi.'),
      ]),
      recall(hiLayla),
      dictate(studentF),
      match(['شكرا', 'بخير', 'اسمي', 'نعم', 'أيضا']),
      orAlso(toEnglish('اِسْمي سامِي', ['My', 'name', 'is', 'Sami'], ['your', 'what', 'I']), ['Sami', 'is', 'My', 'name']),
    ],
  },
};

const understanding: CourseLesson = {
  id: 'm1-l3',
  number: 3,
  title: 'Do you speak Arabic?',
  titleAr: 'هل تتكلم العربية؟',
  goal: 'Say how much Arabic you speak and understand, and handle not understanding.',
  dialogue: [
    {
      speaker: 'Layla',
      gender: 'f',
      voc: 'مَرْحَبًا. هَلْ تَتَكَلَّمُ العَرَبِيَّة؟',
      tr: 'marḥaban. hal tatakallamu l-ʿarabiyya?',
      en: 'Hi. Do you speak Arabic?',
    },
    { speaker: 'Adam', gender: 'm', voc: 'نَعَم، قَلِيلًا. أَنا طالِب.', tr: 'naʿam, qalīlan. anā ṭālib.', en: "Yes, a little. I'm a student." },
    { speaker: 'Layla', gender: 'f', voc: 'هَلْ تَفْهَمُ العَرَبِيَّة؟', tr: 'hal tafhamu l-ʿarabiyya?', en: 'Do you understand Arabic?' },
    {
      speaker: 'Adam',
      gender: 'm',
      voc: 'أَفْهَمُ قَلِيلًا. أَتَكَلَّمُ الإِنْجِلِيزِيَّة.',
      tr: 'afhamu qalīlan. atakallamu l-injilīziyya.',
      en: 'I understand a little. I speak English.',
    },
    { speaker: 'Layla', gender: 'f', voc: 'لا مُشْكِلَة.', tr: 'lā mushkila.', en: 'No problem.' },
    { speaker: 'Adam', gender: 'm', voc: 'شُكْرًا.', tr: 'shukran.', en: 'Thanks.' },
    { speaker: 'Layla', gender: 'f', voc: 'عَفْوًا.', tr: 'ʿafwan.', en: "You're welcome." },
  ],
  words: ['تتكلم', 'أتكلم', 'العربية', 'الإنجليزية', 'تفهم', 'أفهم', 'قليلا', 'لا', 'لا أفهم', 'لا مشكلة', 'عفوا'],
  parts: {
    written: [
      copy(sorrySpeakEnglish),
      trace(noProblem),
      copy(understandLittle),
      copy(dontUnderstand),
      copy(speakEnglish),
      recall(excuseDont),
      recall(speakArabicQ),
    ],
    drag: [
      match(['عفوا', 'قليلا', 'نعم', 'لا', 'العربية']),
      toArabic('I understand a little.', ['أفهم', 'قليلا'], ['تفهم', 'لا']),
      toArabic("I don't understand.", ['لا', 'أفهم'], ['تفهم', 'نعم']),
      toEnglish('هَلْ تَتَكَلَّمُ العَرَبِيَّة؟', ['Do', 'you', 'speak', 'Arabic'], ['understand', 'English', 'I']),
      toArabic('I speak English.', speakEnglish, ['تتكلم', 'العربية']),
      buildWord('عفوا', ['غ', 'ق']),
    ],
    listen: [
      dictate(noProblem),
      dictate(understandLittle),
      dictate(speakArabicQ),
      respond({ voc: 'هَلْ تَفْهَمُ العَرَبِيَّة؟', en: 'Do you understand Arabic? (to a man)' }, 'Answer that you understand a little.', [
        understandLittle,
        yesLittle,
        S('A little.', 'قليلا'),
        S('I understand a little.', 'أنا', 'أفهم', 'قليلا'),
        S('Yes, I understand a little.', 'نعم', 'أفهم', 'قليلا'),
        joinArticle(S('I understand Arabic a little.', 'أفهم', 'العربية', 'قليلا')),
        joinArticle(S('Yes, I understand Arabic a little.', 'نعم', 'أفهم', 'العربية', 'قليلا')),
        joinArticle(S('I understand Arabic a little.', 'أنا', 'أفهم', 'العربية', 'قليلا')),
        S('Yes, I understand a little.', 'نعم', 'أنا', 'أفهم', 'قليلا'),
        joinArticle(S('Yes, I understand Arabic a little.', 'نعم', 'أنا', 'أفهم', 'العربية', 'قليلا')),
      ]),
      respond({ voc: 'هَلْ تَفْهَم؟', en: 'Do you understand? (to a man)' }, "Answer in a full sentence: you don't understand.", [
        dontUnderstand,
        excuseDont,
        S("I don't understand.", 'أنا', 'لا', 'أفهم'),
        S("No, I don't understand.", 'لا', 'لا', 'أفهم'),
        S("Excuse me, I don't understand.", 'عفوا', 'أنا', 'لا', 'أفهم'),
        S("No, I don't understand.", 'لا', 'أنا', 'لا', 'أفهم'),
      ]),
    ],
    together: [
      dictate(sorrySpeakEnglish),
      toArabic("Excuse me, I don't understand.", ['عفوا', 'لا', 'أفهم'], ['نعم', 'تفهم']),
      respond(
        { voc: 'السَّلامُ عَلَيْكُم. كَيْفَ حالُك؟', en: 'Hello. How are you? (to a man)' },
        'Answer that you are fine. You can return the greeting first.',
        [...fineWith(fineGod), ...greetFine('وعليكم السلام', 'Hello.')],
      ),
      recall(speakArabicLittle),
      match(['أفهم', 'تفهم', 'أتكلم', 'تتكلم']),
      dictate(dontUnderstand),
      orAlso(toEnglish('أَتَكَلَّمُ العَرَبِيَّة قَلِيلًا', ['I', 'speak', 'Arabic', 'a', 'little'], ['English', 'understand', 'you']), [
        'I',
        'speak',
        'a',
        'little',
        'Arabic',
      ]),
    ],
  },
};

const whereFrom: CourseLesson = {
  id: 'm1-l4',
  number: 4,
  title: 'Where are you from?',
  titleAr: 'من أين أنت؟',
  goal: 'Ask where someone is from and say where you are from.',
  dialogue: [
    { speaker: 'Layla', gender: 'f', voc: 'مِنْ أَيْنَ أَنْتَ؟', tr: 'min ayna anta?', en: 'Where are you from?' },
    { speaker: 'Adam', gender: 'm', voc: 'أَنا مِنْ أَمْرِيكا. وَأَنْتِ؟', tr: 'anā min amrīkā. wa-anti?', en: "I'm from America. And you?" },
    { speaker: 'Layla', gender: 'f', voc: 'أَنا مِنْ مِصْر.', tr: 'anā min miṣr.', en: "I'm from Egypt." },
    { speaker: 'Adam', gender: 'm', voc: 'مِنَ القاهِرَة؟', tr: 'mina l-qāhira?', en: 'From Cairo?' },
    { speaker: 'Layla', gender: 'f', voc: 'لا، مِنَ الإِسْكَنْدَرِيَّة.', tr: 'lā, mina l-iskandariyya.', en: 'No, from Alexandria.' },
  ],
  // Words and set questions only: أنا من أمريكا is a sentence, and its words are taught on their own (40A-26).
  words: ['من', 'أين', 'من أين أنت', 'من أين أنت|f', 'أمريكا', 'مصر', 'القاهرة', 'الإسكندرية'],
  parts: {
    written: [
      copy(adamFromAmerica),
      trace(fromEgypt),
      copy(whereFromM),
      copy(fromAmerica),
      copy(fromCairo),
      recall(fromAmerica),
      recall(whereFromM),
    ],
    drag: [
      match(['من', 'أين', 'مصر', 'القاهرة', 'أمريكا']),
      toArabic('Where are you from? (to a man)', whereFromM, ['أنا', 'مصر']),
      toArabic("I'm from Egypt.", ['أنا', 'من', 'مصر'], ['أين', 'أمريكا']),
      toEnglish('أَنا مِنْ أَمْرِيكا', ['I', 'am', 'from', 'America'], ['Egypt', 'where', 'you']),
      buildWord('مصر', ['ض', 'ز']),
    ],
    listen: [
      dictate(fromEgypt),
      dictate(whereFromM),
      dictate(fromAlex),
      respond(whereFromQ, 'Answer that you are from America.', [fromAmerica, S('From America.', 'من أمريكا')]),
      respond({ voc: 'مِنْ أَيْنَ أَنْتِ يا لَيْلى؟', en: 'Where are you from, Layla?' }, 'Answer as Layla: you are from Alexandria.', [
        fromAlex,
        joinArticle(S('From Alexandria.', 'من', 'الإسكندرية')),
      ]),
      respond({ voc: 'هَلْ أَنْتِ مِنَ القاهِرَة؟', en: 'Are you from Cairo? (to a woman)' }, 'Answer as Layla, no: you are from Alexandria.', [
        joinArticle(S('No, from Alexandria.', 'لا', 'من', 'الإسكندرية')),
        joinArticle(S("No, I'm from Alexandria.", 'لا', 'أنا', 'من', 'الإسكندرية')),
        fromAlex,
        joinArticle(S('From Alexandria.', 'من', 'الإسكندرية')),
      ]),
    ],
    together: [
      dictate(adamFromAmerica),
      toArabic("Hi, my name is Adam. I'm from America.", ['مرحبا', 'اسمي', 'آدم', 'أنا', 'من', 'أمريكا'], ['مصر', 'أين']),
      respond({ voc: 'هَلْ تَتَكَلَّمُ العَرَبِيَّة؟', en: 'Do you speak Arabic? (to a man)' }, 'Answer yes: you speak Arabic a little.', [
        yesLittle,
        speakArabicLittle,
        S('A little.', 'قليلا'),
        joinArticle(S('Yes, I speak Arabic a little.', 'نعم', 'أتكلم', 'العربية', 'قليلا')),
        joinArticle(S('I speak Arabic a little.', 'أنا', 'أتكلم', 'العربية', 'قليلا')),
        S('I speak a little.', 'أتكلم', 'قليلا'),
        S('Yes, I speak a little.', 'نعم', 'أتكلم', 'قليلا'),
        S('I speak a little.', 'أنا', 'أتكلم', 'قليلا'),
        S('Yes, I speak a little.', 'نعم', 'أنا', 'أتكلم', 'قليلا'),
        joinArticle(S('Yes, I speak Arabic a little.', 'نعم', 'أنا', 'أتكلم', 'العربية', 'قليلا')),
      ]),
      recall(nameAdam),
      dictate(fromCairo),
      match(['السلام عليكم', 'شكرا', 'نعم', 'من', 'أين']),
      toEnglish('مِنْ أَيْنَ أَنْتِ؟', ['Where', 'are', 'you', 'from'], ['I', 'Egypt', 'what']),
    ],
  },
};

const whatsThis: CourseLesson = {
  id: 'm1-l5',
  number: 5,
  title: "What's this?",
  titleAr: 'ما هذا؟',
  goal: 'Ask what something is, name a few everyday things, and confirm or correct.',
  dialogue: [
    { speaker: 'Adam', gender: 'm', voc: 'عَفْوًا، ما هٰذَا؟', tr: 'ʿafwan, mā hādhā?', en: 'Excuse me, what is this?' },
    { speaker: 'Layla', gender: 'f', voc: 'هٰذَا كِتَاب.', tr: 'hādhā kitāb.', en: 'This is a book.' },
    { speaker: 'Adam', gender: 'm', voc: 'وَما هٰذَا؟', tr: 'wa-mā hādhā?', en: 'And what is this?' },
    { speaker: 'Layla', gender: 'f', voc: 'هٰذَا قَلَم.', tr: 'hādhā qalam.', en: 'This is a pen.' },
    { speaker: 'Adam', gender: 'm', voc: 'هَلْ هٰذَا بَاب؟', tr: 'hal hādhā bāb?', en: 'Is this a door?' },
    { speaker: 'Layla', gender: 'f', voc: 'نَعَم، هٰذَا بَاب.', tr: 'naʿam, hādhā bāb.', en: 'Yes, this is a door.' },
    { speaker: 'Adam', gender: 'm', voc: 'شُكْرًا.', tr: 'shukran.', en: 'Thanks.' },
    { speaker: 'Layla', gender: 'f', voc: 'عَفْوًا.', tr: 'ʿafwan.', en: "You're welcome." },
  ],
  words: ['ما هذا', 'هذا', 'كتاب', 'قلم', 'بيت', 'باب'],
  parts: {
    written: [copy(whatThisBook), trace(thisDoor), copy(whatThis), copy(thisBook), copy(isHouse), recall(thisPen), recall(excuseWhat)],
    drag: [
      match(['كتاب', 'قلم', 'بيت', 'باب', ['هذا', 'this']]),
      toArabic('What is this?', ['ما', 'هذا'], ['هل', 'من']),
      toArabic('This is a pen.', ['هذا', 'قلم'], ['كتاب', 'ما']),
      toEnglish('هَلْ هٰذَا بَيْت؟', ['Is', 'this', 'a', 'house'], ['door', 'what', 'book']),
      buildWord('كتاب', ['ث', 'ن']),
      buildWord('بيت', ['ن', 'ث']),
    ],
    listen: [
      dictate(thisPen),
      dictate(isDoor),
      dictate(thisHouse),
      // Not لا كتاب: لا straight before an indefinite word reads "there is no book". Not لا alone either:
      // it does not say what this is, which the prompt asks for (40A-20). This item comes first so Write
      // about it has a correcting sentence among its cues, as the goal asks (40A-18).
      respond({ voc: 'هَلْ هٰذَا قَلَم؟', en: 'Is this a pen?' }, 'Answer no: this is a book.', [
        noBook,
        thisBook,
        S('A book.', 'كتاب'),
        S("No, it's a book.", 'لا', 'هو', 'كتاب'),
        S("It's a book.", 'هو', 'كتاب'),
      ]),
      // With هو as well, as Letters and sounds unit 9 accepts it (40A-20).
      respond({ voc: 'هَلْ هٰذَا كِتَاب؟', en: 'Is this a book?' }, 'Answer yes: this is a book.', [
        yesBook,
        S('Yes.', 'نعم'),
        thisBook,
        S('A book.', 'كتاب'),
        S('Yes, a book.', 'نعم', 'كتاب'),
        S("Yes, it's a book.", 'نعم', 'هو', 'كتاب'),
        S("It's a book.", 'هو', 'كتاب'),
      ]),
      respond({ voc: 'ما هٰذَا؟', en: 'What is this?' }, 'Answer that this is a door.', [thisDoor, S('A door.', 'باب')]),
    ],
    together: [
      dictate(whatThisBook),
      toArabic('Excuse me, what is this?', ['عفوا', 'ما', 'هذا'], ['هل', 'شكرا']),
      respond(whereFromQ, 'Answer that you are from America.', [fromAmerica, S('From America.', 'من أمريكا')]),
      recall(yesDoor),
      dictate(yesBook),
      match(['قلم', 'باب', 'مصر', 'عفوا', 'بخير']),
      orAlso(
        toEnglish('اِسْمي لَيْلى. أَنا مِنْ مِصْر.', ['My', 'name', 'is', 'Layla', 'I', 'am', 'from', 'Egypt'], ['America', 'you']),
        ['Layla', 'is', 'My', 'name', 'I', 'am', 'from', 'Egypt'],
        ['I', 'am', 'from', 'Egypt', 'My', 'name', 'is', 'Layla'],
        ['I', 'am', 'from', 'Egypt', 'Layla', 'is', 'My', 'name'],
      ),
    ],
  },
};

export const MODULE_1: CourseModule = {
  id: 'm1',
  number: 2,
  focus: 'conversation',
  title: 'First conversations',
  summary: 'Greet people, trade names, say where you are from, and ask about the things around you.',
  lessons: acceptSameEnglish([greetings, names, understanding, whereFrom, whatsThis]),
};
