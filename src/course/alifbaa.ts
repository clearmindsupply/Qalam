import { buildWord, copy, dictate, match, recall, respond, S, toArabic, toEnglish, trace, type Sentence } from './build';
import { copyLetter, dictateLetter, matchDigits, matchSounds, recallLetter, traceLetter } from './letters';
import type { CourseLesson, CourseModule, DialogueLine } from './types';
import { entry } from './vocab';

/**
 * Letters and sounds, in the order the Alif Baa textbook (third edition) teaches them:
 * long vowels first, then the consonants in groups. Unit 1 is the book's overview of sounds
 * and script; Qalam has it write the three long vowels, so it can be practised by pen like
 * every other unit, and unit 2 adds ب ت ث to them. Every word written in a unit uses
 * only letters taught up to that unit. The conversations follow each unit's theme
 * (greetings, introductions, taking leave, coffee, feelings, describing people) and are
 * original to Qalam.
 */

/** A one-word item. */
const W = (key: string): Sentence => S(entry(key).en, key);
/** Write a word from its meaning and sound. */
const recallW = (key: string) => recall(W(key), `Write ${entry(key).tr}: “${entry(key).en}”.`);

const line = (speaker: 'Karim' | 'Huda', voc: string, tr: string, en: string): DialogueLine => ({
  speaker,
  gender: speaker === 'Karim' ? 'm' : 'f',
  voc,
  tr,
  en,
});

const u1: CourseLesson = {
  id: 'ab-u1',
  number: 1,
  title: 'Sounds, script, ا و ي',
  titleAr: 'الوحدة الأولى',
  goal: 'Hear and write the three long vowels, alif, wāw, and yāʾ, match them to ā, ū, and ī in transliteration, see that yāʾ joins the alif after it in يا while wāw and alif never join the next letter, and greet someone and give your name.',
  letters: ['ا', 'و', 'ي'],
  dialogue: [
    line('Karim', 'السَّلامُ عَلَيْكُم.', 'as-salāmu ʿalaykum.', 'Hello. (peace be upon you)'),
    line('Huda', 'وَعَلَيْكُمُ السَّلام.', 'wa-ʿalaykumu s-salām.', 'Hello. (and upon you peace)'),
    line('Karim', 'أَنا كَرِيم. ما اسْمُكِ؟', 'anā Karīm. mā smuki?', "I'm Karim. What's your name?"),
    line('Huda', 'اِسْمِي هُدى. مَرْحَبًا يا كَرِيم!', 'ismī Hudā. marḥaban yā Karīm!', 'My name is Huda. Hi, Karim!'),
    line('Karim', 'كَيْفَ حالُكِ يا هُدى؟', 'kayfa ḥāluki yā Hudā?', 'How are you, Huda?'),
    line('Huda', 'بِخَيْر، شُكْرًا. وَأَنْتَ؟', 'bi-khayr, shukran. wa-anta?', 'Fine, thanks. And you?'),
    line('Karim', 'الحَمْدُ لِلّه.', 'al-ḥamdu lillāh.', 'Fine, thank God.'),
  ],
  words: ['السلام عليكم', 'وعليكم السلام', 'مرحبا', 'اسمي', 'ما اسمك|f', 'كيف حالك|f', 'بخير', 'شكرا', 'وأنت', 'الحمد لله', 'يا', 'واو'],
  parts: {
    // A lone alif is copied and written from memory, not traced: the scorer test's synthetic pen
    // leaves no ink when it traces a single alif at pad size (tests/e2e/course-writing.spec.ts).
    written: [traceLetter('و'), traceLetter('ي'), trace(W('يا')), copyLetter('ا'), copyLetter('و'), copy(W('يا')), recallLetter('ي')],
    drag: [
      matchSounds(['ا', 'و', 'ي'], 'Match each long vowel to its sound.'),
      match(
        [
          ['ا', 'ā'],
          ['و', 'ū'],
          ['ي', 'ī'],
        ],
        'Match each long vowel to the way transliteration writes it.',
      ),
      match(
        [
          ['يا', 'joined: yāʾ links to the alif after it'],
          ['واو', 'not joined: wāw and alif never link to the next letter'],
        ],
        'Match each word to how its letters join.',
      ),
      buildWord('يا', ['و']),
      buildWord('واو', ['ي']),
    ],
    listen: [dictateLetter('ا'), dictateLetter('و'), dictateLetter('ي'), dictate(W('يا')), dictate(W('واو'))],
    together: [
      recallLetter('ا'),
      recallLetter('و'),
      recallW('يا'),
      copy(W('واو')),
      matchSounds(['ي', 'ا', 'و'], 'Match each long vowel to its sound again.'),
    ],
  },
};

const u2: CourseLesson = {
  id: 'ab-u2',
  number: 2,
  title: 'ب ت ث',
  titleAr: 'الوحدة الثانية',
  goal: 'Write bāʾ, tāʾ, and thāʾ, the three letters shaped like a dish, and join them to the long vowels in your first words.',
  letters: ['ب', 'ت', 'ث'],
  dialogue: [
    line('Karim', 'أَهْلًا!', 'ahlan!', 'Hi!'),
    line('Huda', 'أَهْلًا وَسَهْلًا.', 'ahlan wa-sahlan.', 'Welcome.'),
    line('Karim', 'أَنا كَرِيم.', 'anā Karīm.', "I'm Karim."),
    line('Huda', 'أَنا هُدى. تَشَرَّفْنا.', 'anā Hudā. tasharrafnā.', "I'm Huda. Nice to meet you."),
    line('Karim', 'تَشَرَّفْنا.', 'tasharrafnā.', 'Nice to meet you.'),
  ],
  words: ['باب', 'بيت', 'بابا', 'توت', 'ثوب', 'بيوت', 'تشرفنا'],
  parts: {
    written: [traceLetter('ب'), traceLetter('ت'), copyLetter('ث'), copyLetter('ي'), copy(W('باب')), copy(W('بيت')), recallW('توت')],
    drag: [
      matchSounds(['ا', 'ب', 'ت', 'ث', 'و', 'ي']),
      buildWord('باب', ['ت', 'ث']),
      buildWord('بيت', ['ث', 'و']),
      match(['باب', 'بيت', 'توت', 'ثوب', 'بابا']),
    ],
    listen: [dictateLetter('ب'), dictateLetter('ث'), dictate(W('بيت')), dictate(W('توت')), dictate(W('بابا'))],
    together: [recallLetter('ت'), buildWord('ثوب', ['ت', 'ي']), dictate(W('بيوت')), recallW('باب'), match(['بيوت', 'ثوب', 'بابا', 'توت'])],
  },
};

const u3: CourseLesson = {
  id: 'ab-u3',
  number: 3,
  title: 'ج ح خ',
  titleAr: 'الوحدة الثالثة',
  goal: 'Write jīm, ḥāʾ, and khāʾ, which share one shape and differ by a dot, and greet someone in the morning.',
  letters: ['ج', 'ح', 'خ'],
  dialogue: [
    line('Huda', 'صَباحُ الخَيْر!', 'ṣabāḥu l-khayr!', 'Good morning!'),
    line('Karim', 'صَباحُ النّور! كَيْفَ الحالُ؟', 'ṣabāḥu n-nūr! kayfa l-ḥāl?', 'Good morning! How are things?'),
    line('Huda', 'الحَمْدُ لِلّه، بِخَيْر. وَأَنْتَ؟', 'al-ḥamdu lillāh, bi-khayr. wa-anta?', 'Thank God, fine. And you?'),
    line('Karim', 'الحَمْدُ لِلّه.', 'al-ḥamdu lillāh.', 'Thank God.'),
  ],
  words: ['حوت', 'تاج', 'جيب', 'خوخ', 'حب', 'بحث', 'حبيب', 'صباح الخير', 'صباح النور'],
  parts: {
    written: [traceLetter('ج'), traceLetter('ح'), copyLetter('خ'), copy(W('تاج')), copy(W('حوت')), recallW('خوخ'), recallW('حبيب')],
    drag: [
      matchSounds(['ج', 'ح', 'خ', 'ث', 'ت']),
      buildWord('جيب', ['ح', 'خ']),
      buildWord('بحث', ['ج', 'ت']),
      match(['حوت', 'تاج', 'جيب', 'خوخ', 'حب']),
    ],
    listen: [dictateLetter('خ'), dictateLetter('ح'), dictate(W('جيب')), dictate(W('بحث')), dictate(W('حبيب'))],
    together: [recallLetter('ج'), recallW('بيت'), buildWord('خوخ', ['ح', 'ج']), dictate(W('تاج')), match(['باب', 'حوت', 'توت', 'بحث'])],
  },
};

const u4: CourseLesson = {
  id: 'ab-u4',
  number: 4,
  title: 'Hamza, numbers, د ذ ر ز',
  titleAr: 'الوحدة الرابعة',
  goal: 'Write hamza on alif, the numerals, and dāl, dhāl, rāʾ, zāy, which never join the letter after them. Address a teacher politely.',
  letters: ['ء', 'أ', 'إ', 'د', 'ذ', 'ر', 'ز', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'],
  dialogue: [
    line('Karim', 'مَساءُ الخَيْر يا أُسْتاذَة.', 'masāʾu l-khayr yā ustādha.', 'Good evening, professor.'),
    line('Huda', 'مَساءُ النّور. ما اسْمُك؟', 'masāʾu n-nūr. mā smuk?', "Good evening. What's your name?"),
    line('Karim', 'اِسْمي كَرِيم. أَنا طالِبٌ جَدِيد.', 'ismī Karīm. anā ṭālibun jadīd.', "My name is Karim. I'm a new student."),
    line('Huda', 'أَهْلًا وَسَهْلًا يا كَرِيم.', 'ahlan wa-sahlan yā Karīm.', 'Welcome, Karim.'),
  ],
  words: ['أب', 'أخ', 'أخت', 'خبز', 'زيت', 'ورد', 'جديد', 'دار', 'بريد', 'إذا', 'مساء الخير', 'مساء النور', 'أستاذ', 'أستاذة'],
  parts: {
    written: [
      traceLetter('د'),
      copyLetter('ذ'),
      traceLetter('ر'),
      copyLetter('ز'),
      copy(W('أخت')),
      copy(W('خبز')),
      copy(W('إذا')),
      recallW('ورد'),
      copyLetter('٣'),
      copyLetter('٧'),
    ],
    drag: [
      matchSounds(['د', 'ذ', 'ر', 'ز']),
      matchDigits(['٢', '٣', '٤', '٧', '٨']),
      buildWord('جديد', ['ذ', 'ح']),
      buildWord('بريد', ['ز', 'د']),
      match(['أب', 'أخ', 'أخت', 'خبز', 'زيت']),
    ],
    listen: [dictateLetter('ز'), dictateLetter('٤'), dictate(W('دار')), dictate(W('زيت')), dictate(W('جديد'))],
    together: [
      recallLetter('ذ'),
      recallLetter('٨'),
      recallW('أب'),
      buildWord('ورد', ['ز', 'ذ']),
      dictate(W('خبز')),
      match(['جديد', 'دار', 'بريد', 'حبيب']),
    ],
  },
};

const u5: CourseLesson = {
  id: 'ab-u5',
  number: 5,
  title: 'Shadda, س ش ص ض',
  titleAr: 'الوحدة الخامسة',
  goal: 'Write sīn and shīn, and the heavy ṣād and ḍād. Ask for something politely and say goodbye.',
  letters: ['س', 'ش', 'ص', 'ض'],
  dialogue: [
    line('Huda', 'أُرِيدُ شايًا مِنْ فَضْلِك.', 'urīdu shāyan min faḍlik.', "I'd like tea, please."),
    line('Karim', 'تَفَضَّلِي.', 'tafaḍḍalī.', 'Here you go.'),
    line('Huda', 'شُكْرًا.', 'shukran.', 'Thanks.'),
    line('Karim', 'عَفْوًا. مَعَ السَّلامَة!', 'ʿafwan. maʿa s-salāma!', "You're welcome. Goodbye!"),
    line('Huda', 'مَعَ السَّلامَة.', 'maʿa s-salāma.', 'Goodbye.'),
  ],
  words: ['شاي', 'صباح', 'درس', 'سرير', 'أبيض', 'أخضر', 'أريد', 'صحيح', 'سبت', 'جد', 'من فضلك', 'تفضل', 'تفضلي', 'مع السلامة'],
  parts: {
    written: [
      traceLetter('س'),
      traceLetter('ش'),
      copyLetter('ص'),
      copyLetter('ض'),
      copy(W('شاي')),
      copy(W('صباح')),
      recallW('درس'),
      recallW('أريد'),
    ],
    drag: [
      matchSounds(['س', 'ش', 'ص', 'ض', 'ز']),
      buildWord('سرير', ['ش', 'ز']),
      buildWord('صحيح', ['ض', 'خ']),
      match(['شاي', 'صباح', 'درس', 'أبيض', 'أخضر']),
    ],
    listen: [dictateLetter('ش'), dictateLetter('ض'), dictate(W('سبت')), dictate(W('أبيض')), dictate(W('أخضر'))],
    together: [recallLetter('ص'), recallW('جد'), buildWord('شاي', ['س', 'ث']), dictate(W('صحيح')), match(['أريد', 'سرير', 'جديد', 'خبز'])],
  },
};

const u6: CourseLesson = {
  id: 'ab-u6',
  number: 6,
  title: 'ة ط ظ ع غ',
  titleAr: 'الوحدة السادسة',
  goal: 'Write tāʾ marbūṭa, the heavy ṭāʾ and ẓāʾ, and ʿayn and ghayn. Offer and accept coffee, and describe with adjectives.',
  letters: ['ة', 'ط', 'ظ', 'ع', 'غ'],
  dialogue: [
    line('Karim', 'تَشْرَبِينَ قَهْوَة؟', 'tashrabīna qahwa?', 'Will you have coffee?'),
    line('Huda', 'نَعَم، مِنْ فَضْلِك.', 'naʿam, min faḍlik.', 'Yes, please.'),
    line('Karim', 'تَفَضَّلِي.', 'tafaḍḍalī.', 'Here you go.'),
    line('Huda', 'شُكْرًا. القَهْوَةُ العَرَبِيَّةُ طَيِّبَة.', 'shukran. al-qahwatu l-ʿarabiyyatu ṭayyiba.', 'Thanks. Arabic coffee is good.'),
  ],
  words: ['عربي', 'عربية', 'سعيد', 'سعيدة', 'صغير', 'صغيرة', 'بعيد', 'بغداد', 'بطة', 'حظ', 'قهوة'],
  parts: {
    written: [
      traceLetter('ع'),
      traceLetter('غ'),
      copyLetter('ط'),
      copyLetter('ظ'),
      copy(W('عربي')),
      copy(W('عربية')),
      copy(W('بطة')),
      recallW('سعيد'),
      recallW('صغير'),
    ],
    drag: [
      matchSounds(['ع', 'غ', 'ط', 'ظ', 'ة']),
      buildWord('بغداد', ['ع', 'ذ']),
      buildWord('بعيد', ['غ', 'ت']),
      match(['عربي', 'سعيد', 'صغير', 'بعيد', 'بطة']),
    ],
    listen: [dictateLetter('ع'), dictateLetter('ط'), dictate(W('عربية')), dictate(W('سعيدة')), dictate(W('صغيرة'))],
    together: [recallLetter('غ'), recallW('حظ'), buildWord('سعيد', ['ص', 'غ']), dictate(W('بغداد')), match(['شاي', 'عربي', 'أخت', 'صباح'])],
  },
};

const u7: CourseLesson = {
  id: 'ab-u7',
  number: 7,
  title: 'ف ق ك ل',
  titleAr: 'الوحدة السابعة',
  goal: 'Write fāʾ, qāf, kāf, and lām, and lām-alif. Write your first two-word phrases, and use everyday expressions with God.',
  letters: ['ف', 'ق', 'ك', 'ل'],
  dialogue: [
    line('Huda', 'عِنْدَكَ امْتِحانٌ غَدًا؟', 'ʿindaka mtiḥānun ghadan?', 'Do you have an exam tomorrow?'),
    line('Karim', 'نَعَم، امْتِحانُ العَرَبِيَّة.', 'naʿam, mtiḥānu l-ʿarabiyya.', 'Yes, the Arabic exam.'),
    line('Huda', 'بِالتَّوْفِيق!', 'bi-t-tawfīq!', 'Good luck!'),
    line('Karim', 'شُكْرًا. إِنْ شاءَ اللّٰه سَيَكُونُ سَهْلًا.', 'shukran. in shāʾa llāh sa-yakūnu sahlan.', 'Thanks. God willing, it will be easy.'),
  ],
  words: ['كتاب', 'كلب', 'قلب', 'فيل', 'طالب', 'طالبة', 'طويل', 'صديق', 'فطور', 'كبير', 'شكرا', 'إن شاء الله', 'بالتوفيق'],
  parts: {
    written: [
      traceLetter('ف'),
      traceLetter('ق'),
      copyLetter('ك'),
      copyLetter('ل'),
      copy(W('كتاب')),
      copy(S('a tall student', 'طالب', 'طويل')),
      recallW('قلب'),
      recall(S('a new friend', 'صديق', 'جديد')),
    ],
    drag: [
      matchSounds(['ف', 'ق', 'ك', 'ل', 'غ']),
      buildWord('كلب', ['ق', 'ف']),
      buildWord('فيل', ['ق', 'ك']),
      match(['كتاب', 'كلب', 'قلب', 'فيل', 'فطور']),
      toArabic('a big book', ['كتاب', 'كبير'], ['صغير', 'قلب']),
    ],
    listen: [dictateLetter('ق'), dictateLetter('ك'), dictate(W('طالبة')), dictate(W('صديق')), dictate(S('a tall student', 'طالب', 'طويل'))],
    together: [
      recallLetter('ل'),
      recallW('فطور'),
      dictate(W('شكرا')),
      buildWord('قلب', ['ف', 'ك']),
      recall(S('a big book', 'كتاب', 'كبير')),
      match(['طويل', 'كبير', 'صغير', 'جديد']),
    ],
  },
};

const u8: CourseLesson = {
  id: 'ab-u8',
  number: 8,
  title: 'م ن ه, more hamza',
  titleAr: 'الوحدة الثامنة',
  goal: 'Write mīm, nūn, and hāʾ, and hamza on wāw and yāʾ. Say how you are feeling in a full sentence.',
  letters: ['م', 'ن', 'ه', 'ئ', 'ؤ', 'آ'],
  dialogue: [
    line('Huda', 'كَيْفَ حالُكَ اليَوْم؟', 'kayfa ḥāluka l-yawm?', 'How are you today?'),
    line('Karim', 'أَنا تَعْبانٌ قَلِيلًا، وَجَوْعانٌ جِدًّا!', 'anā taʿbānun qalīlan, wa-jawʿānun jiddan!', "I'm a little tired, and very hungry!"),
    line('Huda', 'وَأَنا مَشْغُولَةٌ جِدًّا اليَوْم.', 'wa-anā mashghūlatun jiddan l-yawm.', "And I'm very busy today."),
    line('Karim', 'هَيّا نَأْكُلُ الفُطُور.', 'hayyā naʾkulu l-fuṭūr.', "Let's eat breakfast."),
  ],
  words: ['قلم', 'مدينة', 'تعبان', 'جوعان', 'مشغول', 'ممتاز', 'سؤال', 'ماء', 'آسف', 'مهندس', 'جدا'],
  parts: {
    written: [
      traceLetter('م'),
      traceLetter('ن'),
      copyLetter('ه'),
      copy(W('قلم')),
      copy(W('مدينة')),
      copy(S("I'm tired. (a man speaking)", 'أنا', 'تعبان')),
      recall(S("I'm busy. (a man speaking)", 'أنا', 'مشغول')),
      recall(S('How are you? (to a man)', 'كيف حالك')),
    ],
    drag: [
      matchSounds(['م', 'ن', 'ه', 'ء']),
      buildWord('قلم', ['ف', 'ن']),
      buildWord('ممتاز', ['ن', 'ر']),
      match(['تعبان', 'جوعان', 'مشغول', 'ممتاز', 'آسف']),
      toArabic("I'm hungry. (a man speaking)", ['أنا', 'جوعان'], ['تعبان', 'نعم']),
    ],
    listen: [
      dictateLetter('ن'),
      dictateLetter('ه'),
      dictate(W('سؤال')),
      dictate(S("I'm fine.", 'أنا', 'بخير')),
      respond(S('How are you? (to a man)', 'كيف حالك'), 'Answer as a man: you are tired.', [
        S("I'm tired. (a man speaking)", 'أنا', 'تعبان'),
        S('Tired.', 'تعبان'),
      ]),
    ],
    together: [
      recallLetter('م'),
      recallW('مهندس'),
      dictate(W('ماء')),
      buildWord('مدينة', ['ه', 'ت']),
      match(['قلم', 'ماء', 'مدينة', 'سؤال']),
      recall(S("Yes, I'm busy. (a man speaking)", 'نعم', 'أنا', 'مشغول')),
    ],
  },
};

const u9: CourseLesson = {
  id: 'ab-u9',
  number: 9,
  title: 'The definite article',
  titleAr: 'الوحدة التاسعة',
  goal: 'Write al- (the), hear when its lām is silent before sun letters, and describe people in full sentences.',
  letters: [],
  dialogue: [
    line('Karim', 'مَنْ هٰذا؟', 'man hādhā?', 'Who is this?'),
    line('Huda', 'هٰذا أَخِي.', 'hādhā akhī.', 'This is my brother.'),
    line('Karim', 'هُوَ طَوِيلٌ جِدًّا!', 'huwa ṭawīlun jiddan!', "He's very tall!"),
    line('Huda', 'نَعَم، وَهُوَ لَطِيفٌ أَيْضًا.', 'naʿam, wa-huwa laṭīfun ayḍan.', "Yes, and he's nice too."),
  ],
  words: ['البيت', 'الكتاب', 'الشمس', 'القمر', 'الطالب', 'الولد', 'البنت', 'قصير', 'قصيرة', 'جميل', 'جميلة', 'هو', 'هي', 'أخي', 'لطيف'],
  parts: {
    written: [
      trace(S('the house', 'البيت')),
      copy(S('the sun', 'الشمس')),
      copy(S('the moon', 'القمر')),
      copy(S('The house is big.', 'البيت', 'كبير')),
      recall(S('The student is tall.', 'الطالب', 'طويل')),
      recall(S('She is beautiful.', 'هي', 'جميلة')),
    ],
    drag: [
      match(['الشمس', 'القمر', 'البيت', 'الولد', 'البنت']),
      toArabic('The boy is short.', ['الولد', 'قصير'], ['البنت', 'قصيرة']),
      toArabic('The girl is short.', ['البنت', 'قصيرة'], ['الولد', 'قصير']),
      toEnglish('الكِتابُ جَدِيد', ['The', 'book', 'is', 'new'], ['house', 'old', 'a']),
      buildWord('الشمس', ['ص', 'ث']),
    ],
    listen: [
      dictate(S('the moon', 'القمر')),
      dictate(S('He is tall.', 'هو', 'طويل')),
      dictate(S('The girl is beautiful.', 'البنت', 'جميلة')),
      respond({ voc: 'هَلِ البَيْتُ كَبِير؟', en: 'Is the house big?' }, 'Answer yes, in a full sentence: the house is big.', [
        S('Yes, the house is big.', 'نعم', 'البيت', 'كبير'),
        S('The house is big.', 'البيت', 'كبير'),
        S("Yes, it's big.", 'نعم', 'هو', 'كبير'),
        S("It's big.", 'هو', 'كبير'),
      ]),
    ],
    together: [
      recall(S('the book', 'الكتاب')),
      buildWord('القمر', ['ك', 'غ']),
      dictate(S('The boy is short.', 'الولد', 'قصير')),
      match(['هو', 'هي', 'لطيف', 'قصير', 'جميل']),
      recall(S('He is nice.', 'هو', 'لطيف')),
    ],
  },
};

const u10: CourseLesson = {
  id: 'ab-u10',
  number: 10,
  title: 'ى, dagger alif, tanwīn',
  titleAr: 'الوحدة العاشرة',
  goal: 'Write alif maqṣūra, read the small dagger alif in هٰذا and لٰكِن, and write longer sentences.',
  letters: ['ى'],
  dialogue: [
    line('Huda', 'خَطُّكَ جَمِيلٌ جِدًّا!', 'khaṭṭuka jamīlun jiddan!', 'Your handwriting is very beautiful!'),
    line('Karim', 'شُكْرًا! أَكْتُبُ كُلَّ يَوْم.', 'shukran! aktubu kulla yawm.', 'Thanks! I write every day.'),
    line('Huda', 'بِالقَلَمِ أَوْ عَلى الكُومْبْيُوتَر؟', 'bi-l-qalami aw ʿalā l-kombyūtar?', 'With a pen or on the computer?'),
    line('Karim', 'بِالقَلَم، طَبْعًا!', 'bi-l-qalam, ṭabʿan!', 'With a pen, of course!'),
  ],
  words: ['على', 'إلى', 'مستشفى', 'ليلى', 'هذا', 'هذه', 'لكن', 'الطاولة'],
  parts: {
    written: [
      traceLetter('ى'),
      copy(W('على')),
      copy(W('مستشفى')),
      copy(S('This is a new book.', 'هذا', 'كتاب', 'جديد')),
      recall(S('Thanks very much.', 'شكرا', 'جدا')),
      recall(S('This is a beautiful city.', 'هذه', 'مدينة', 'جميلة')),
    ],
    drag: [
      match(['على', 'إلى', 'لكن', 'هذه', 'مستشفى']),
      toArabic('The book is on the table.', ['الكتاب', 'على', 'الطاولة'], ['إلى', 'هذا']),
      toArabic('This is a new book.', ['هذا', 'كتاب', 'جديد'], ['هذه', 'قديم']),
      toEnglish('هٰذِهِ مَدِينَةٌ جَمِيلَة', ['This', 'is', 'a', 'beautiful', 'city'], ['house', 'big', 'the']),
      buildWord('ليلى', ['ي', 'ن']),
    ],
    listen: [
      dictate(W('إلى')),
      dictate(S('The book is on the table.', 'الكتاب', 'على', 'الطاولة')),
      dictate(S('Thanks very much.', 'شكرا', 'جدا')),
      respond({ voc: 'هَلْ هٰذا كِتابٌ جَدِيد؟', en: 'Is this a new book?' }, 'Answer yes, in a full sentence: this is a new book.', [
        S('Yes, this is a new book.', 'نعم', 'هذا', 'كتاب', 'جديد'),
        S('This is a new book.', 'هذا', 'كتاب', 'جديد'),
      ]),
    ],
    together: [
      recall(S('Hello, Layla.', 'أهلا', 'ليلى')),
      buildWord('على', ['غ', 'ي']),
      dictate(W('مستشفى')),
      match(['ليلى', 'على', 'إلى', 'هذا']),
      recall(S('The book is beautiful.', 'الكتاب', 'جميل')),
    ],
  },
};

export const MODULE_AB: CourseModule = {
  id: 'ab',
  number: 1,
  focus: 'letters',
  title: 'Letters and sounds',
  follows: 'Follows the letter order of Alif Baa, units 1 to 10',
  summary: 'Every letter in the order the textbook teaches it, with words built only from letters you already know.',
  lessons: [u1, u2, u3, u4, u5, u6, u7, u8, u9, u10],
};
