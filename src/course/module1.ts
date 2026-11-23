import { buildWord, copy, dictate, match, recall, respond, toArabic, toEnglish, trace } from './build';
import type { CourseLesson, CourseModule } from './types';

/**
 * Module 1: first conversations. Each lesson is built around a short exchange between two
 * speakers, and the four parts work the same words from different sides: writing them,
 * arranging them, hearing them, and then mixing them with earlier lessons.
 */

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
    written: [trace('سلام'), copy('شكرا'), copy('بخير'), copy('كيف'), recall('شكرا'), recall('بخير')],
    drag: [
      match(['السلام عليكم', 'وعليكم السلام', 'بخير', 'شكرا', 'الحمد لله']),
      toArabic('How are you? (to a man)', ['كيف', 'حالك'], ['بخير', 'شكرا']),
      toEnglish('بِخَيْر، الحَمْدُ لِلّه', ['Fine', 'thank', 'God'], ['you', 'and', 'thanks']),
      toArabic('Fine, thanks.', ['بخير', 'شكرا'], ['كيف', 'السلام']),
      buildWord('شكرا', ['س', 'ز']),
    ],
    listen: [
      dictate('شكرا'),
      dictate('بخير'),
      dictate('سلام'),
      respond('كيف حالك', 'He asks how you are. Write your answer.', ['بخير', 'الحمد لله']),
      respond('السلام عليكم', 'Someone greets you. Write the reply.', ['وعليكم السلام']),
    ],
    together: [
      toArabic('Hello. How are you? (to a man)', ['السلام', 'عليكم', 'كيف', 'حالك'], ['بخير', 'شكرا']),
      copy('الحمد لله'),
      respond({ voc: 'بِخَيْر، الحَمْدُ لِلّه. وَأَنْتَ؟', en: 'Fine, thank God. And you?' }, 'Layla asks about you. Write that you are fine.', [
        'بخير',
        'الحمد لله',
      ]),
      buildWord('بخير', ['ح', 'ت']),
      dictate('كيف'),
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
    written: [trace('أنا'), copy('اسمي'), copy('طالب'), copy('نعم'), recall('أنا'), recall('نعم')],
    drag: [
      match(['مرحبا', 'نعم', 'أيضا', 'طالبة', 'أنا']),
      toArabic('My name is Sami.', ['اسمي', 'سامي'], ['أنا', 'ما', 'اسمك']),
      toArabic("What's your name? (to a man)", ['ما', 'اسمك'], ['اسمي', 'أنا', 'نعم']),
      toEnglish('أَنا طالِبٌ أَيْضًا', ['I', 'am', 'a', 'student', 'too'], ['what', 'name', 'yes']),
      toArabic("Yes, I'm a student. (Layla speaking)", ['نعم', 'أنا', 'طالبة'], ['طالب', 'ما']),
      buildWord('اسمي', ['ش', 'ن']),
    ],
    listen: [
      dictate('أنا'),
      dictate('نعم'),
      dictate('اسمي'),
      respond({ voc: 'ما اسْمُكِ؟', en: "What's your name? (to a woman)" }, 'Answer as Layla.', ['اسمي ليلى', 'ليلى']),
      respond({ voc: 'هَلْ أَنْتَ طالِب؟', en: 'Are you a student? (to a man)' }, 'Answer yes.', ['نعم']),
    ],
    together: [
      toArabic("Hi, I'm Layla.", ['مرحبا', 'أنا', 'ليلى'], ['سامي', 'اسمي']),
      respond({ voc: 'مَرْحَبًا، كَيْفَ حالُك؟', en: 'Hi, how are you?' }, 'Write your answer.', ['بخير', 'الحمد لله']),
      recall('طالب'),
      dictate('أيضا'),
      match(['شكرا', 'بخير', 'اسمي', 'نعم', 'أيضا']),
      toEnglish('اِسْمي سامِي', ['My', 'name', 'is', 'Sami'], ['your', 'what', 'I']),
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
    { speaker: 'Adam', gender: 'm', voc: 'نَعَم، قَليلًا. أَنا طالِب.', tr: 'naʿam, qalīlan. anā ṭālib.', en: "Yes, a little. I'm a student." },
    { speaker: 'Layla', gender: 'f', voc: 'هَلْ تَفْهَمُ العَرَبِيَّة؟', tr: 'hal tafhamu l-ʿarabiyya?', en: 'Do you understand Arabic?' },
    {
      speaker: 'Adam',
      gender: 'm',
      voc: 'أَفْهَمُ قَليلًا. أَتَكَلَّمُ الإِنْجِلِيزِيَّة.',
      tr: 'afhamu qalīlan. atakallamu l-injilīziyya.',
      en: 'I understand a little. I speak English.',
    },
    { speaker: 'Layla', gender: 'f', voc: 'لا مُشْكِلَة.', tr: 'lā mushkila.', en: 'No problem.' },
    { speaker: 'Adam', gender: 'm', voc: 'شُكْرًا.', tr: 'shukran.', en: 'Thanks.' },
    { speaker: 'Layla', gender: 'f', voc: 'عَفْوًا.', tr: 'ʿafwan.', en: "You're welcome." },
  ],
  words: ['تتكلم', 'أتكلم', 'العربية', 'الإنجليزية', 'تفهم', 'أفهم', 'قليلا', 'لا', 'لا أفهم', 'لا مشكلة', 'عفوا'],
  parts: {
    written: [trace('لا'), copy('عفوا'), copy('قليلا'), copy('أفهم'), recall('لا'), recall('عفوا')],
    drag: [
      match(['عفوا', 'قليلا', 'نعم', 'لا', 'العربية']),
      toArabic('I understand a little.', ['أفهم', 'قليلا'], ['تفهم', 'لا']),
      toArabic("I don't understand.", ['لا', 'أفهم'], ['تفهم', 'نعم']),
      toEnglish('هَلْ تَتَكَلَّمُ العَرَبِيَّة؟', ['Do', 'you', 'speak', 'Arabic'], ['understand', 'English', 'I']),
      toArabic('I speak English.', ['أتكلم', 'الإنجليزية'], ['تتكلم', 'العربية']),
      buildWord('عفوا', ['غ', 'ق']),
    ],
    listen: [
      dictate('لا'),
      dictate('قليلا'),
      dictate('عفوا'),
      respond({ voc: 'هَلْ تَفْهَمُ العَرَبِيَّة؟', en: 'Do you understand Arabic?' }, 'Answer: a little.', ['قليلا', 'أفهم قليلا']),
      respond('شكرا', 'Someone thanks you. Write the reply.', ['عفوا']),
      respond({ voc: 'هَلْ تَتَكَلَّمُ الفَرَنْسِيَّة؟', en: 'Do you speak French?' }, 'Answer no.', ['لا']),
    ],
    together: [
      toArabic("Excuse me, I don't understand.", ['عفوا', 'لا', 'أفهم'], ['نعم', 'تفهم']),
      respond({ voc: 'السَّلامُ عَلَيْكُم. كَيْفَ حالُك؟', en: 'Hello. How are you?' }, 'Write your answer.', ['بخير', 'الحمد لله']),
      recall('قليلا'),
      match(['أفهم', 'تفهم', 'أتكلم', 'تتكلم']),
      dictate('العربية'),
      toEnglish('أَتَكَلَّمُ العَرَبِيَّة قَليلًا', ['I', 'speak', 'Arabic', 'a', 'little'], ['English', 'understand', 'you']),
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
  words: ['من', 'أين', 'من أين أنت', 'من أين أنت|f', 'أنا من أمريكا', 'أمريكا', 'مصر', 'القاهرة', 'الإسكندرية'],
  parts: {
    written: [trace('مصر'), copy('من'), copy('أين'), copy('أمريكا'), recall('من'), recall('مصر')],
    drag: [
      match(['من', 'أين', 'مصر', 'القاهرة', 'أمريكا']),
      toArabic('Where are you from? (to a man)', ['من', 'أين', 'أنت'], ['أنا', 'مصر']),
      toArabic("I'm from Egypt.", ['أنا', 'من', 'مصر'], ['أين', 'أمريكا']),
      toEnglish('أَنا مِنْ أَمْرِيكا', ['I', 'am', 'from', 'America'], ['Egypt', 'where', 'you']),
      buildWord('مصر', ['ض', 'ز']),
    ],
    listen: [
      dictate('من'),
      dictate('مصر'),
      dictate('أين'),
      respond('من أين أنت', 'Answer: from America.', ['من أمريكا', 'أنا من أمريكا', 'أمريكا']),
      respond({ voc: 'مِنْ أَيْنَ أَنْتِ يا لَيْلى؟', en: 'Where are you from, Layla?' }, 'Answer as Layla.', ['من مصر', 'أنا من مصر', 'مصر']),
      respond({ voc: 'هَلْ أَنْتِ مِنَ القاهِرَة؟', en: 'Are you from Cairo?' }, 'Layla is from Alexandria. Answer as Layla.', ['لا']),
    ],
    together: [
      toArabic("Hi, my name is Adam. I'm from America.", ['مرحبا', 'اسمي', 'آدم', 'أنا', 'من', 'أمريكا'], ['مصر', 'أين']),
      respond({ voc: 'هَلْ تَتَكَلَّمُ العَرَبِيَّة؟', en: 'Do you speak Arabic?' }, 'Answer: a little.', ['قليلا', 'نعم']),
      recall('أين'),
      dictate('القاهرة'),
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
    written: [trace('باب'), copy('قلم'), copy('كتاب'), copy('بيت'), recall('باب'), recall('قلم')],
    drag: [
      match(['كتاب', 'قلم', 'بيت', 'باب', ['هذا', 'this']]),
      toArabic('What is this?', ['ما', 'هذا'], ['هل', 'من']),
      toArabic('This is a pen.', ['هذا', 'قلم'], ['كتاب', 'ما']),
      toEnglish('هَلْ هٰذَا بَيْت؟', ['Is', 'this', 'a', 'house'], ['door', 'what', 'book']),
      buildWord('كتاب', ['ث', 'ن']),
      buildWord('بيت', ['ن', 'ث']),
    ],
    listen: [
      dictate('قلم'),
      dictate('بيت'),
      dictate('كتاب'),
      respond({ voc: 'هَلْ هٰذَا كِتَاب؟', en: 'Is this a book?' }, 'It is a book. Answer yes.', ['نعم']),
      respond({ voc: 'هَلْ هٰذَا قَلَم؟', en: 'Is this a pen?' }, 'It is a book. Answer no.', ['لا']),
      respond({ voc: 'ما هٰذَا؟', en: 'What is this?' }, 'It is a door. Write the answer.', ['هذا باب', 'باب']),
    ],
    together: [
      toArabic('Excuse me, what is this?', ['عفوا', 'ما', 'هذا'], ['هل', 'شكرا']),
      respond('شكرا', 'Write the reply.', ['عفوا']),
      respond('من أين أنت', 'Answer: from America.', ['من أمريكا', 'أنا من أمريكا', 'أمريكا']),
      recall('كتاب'),
      dictate('هذا'),
      match(['قلم', 'باب', 'مصر', 'عفوا', 'بخير']),
      toEnglish('اِسْمي لَيْلى. أَنا مِنْ مِصْر.', ['My', 'name', 'is', 'Layla', 'I', 'am', 'from', 'Egypt'], ['America', 'you']),
    ],
  },
};

export const MODULE_1: CourseModule = {
  id: 'm1',
  number: 1,
  title: 'First conversations',
  summary: 'Greet people, trade names, say where you are from, and ask about the things around you.',
  lessons: [greetings, names, understanding, whereFrom, whatsThis],
};
