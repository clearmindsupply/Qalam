import { buildWord, copy, dictate, match, recall, respond, S, toArabic, toEnglish, trace } from './build';
import type { CourseLesson, CourseModule, DialogueLine } from './types';

/**
 * Following Al-Kitaab Part One (third edition), chapters 1 to 5: the same topics and grammar
 * in the same order (introductions and nisba adjectives; family, pronouns and plurals;
 * the extended family and idafa; food and the present tense; weather, "this", and numbers).
 * The conversations, characters, and exercises are original to Qalam, not taken from the book.
 */

const line = (speaker: 'Omar' | 'Mona', voc: string, tr: string, en: string): DialogueLine => ({
  speaker,
  gender: speaker === 'Omar' ? 'm' : 'f',
  voc,
  tr,
  en,
});

// Sentences, built from vocabulary so the written and spoken forms match word for word.
const egyptianStudent = S("I'm an Egyptian student.", 'أنا', 'طالب', 'مصري');
const imAmericanF = S("I'm American. (a woman speaking)", 'أنا', 'أمريكية');
const imAmericanM = S("I'm American. (a man speaking)", 'أنا', 'أمريكي');
const liveChicago = S('I live in Chicago.', 'أسكن', 'في', 'شيكاغو');
const liveWashington = S('I live in Washington.', 'أسكن', 'في', 'واشنطن');
const whereLiveM = S('Where do you live? (to a man)', 'أين', 'تسكن');
const sheEgyptian = S('She is Egyptian.', 'هي', 'مصرية');
const heAmerican = S('He is American.', 'هو', 'أمريكي');
const uniBig = S('The university is big.', 'الجامعة', 'كبيرة');
const whoAreYouM = S('Who are you? (to a man)', 'من|who', 'أنت');
const yesStudentF = S("Yes, I'm a student. (a woman speaking)", 'نعم', 'أنا', 'طالبة');

const liveAlone = S('I live alone.', 'أسكن', 'وحدي');
const fatherEngineer = S('My father is an engineer.', 'أبي', 'مهندس');
const motherProfessor = S('My mother is a professor.', 'أمي', 'أستاذة');
const sisterStudent = S('My sister is a student.', 'أختي', 'طالبة');
const theyLiveCalifornia = S('They live in California.', 'هم', 'يسكنون', 'في', 'كاليفورنيا');
const weStudents = S('We are students.', 'نحن', 'طلاب');
const brotherBank = S('My brother works at a bank.', 'أخي', 'يعمل', 'في', 'بنك');
const oneBrother = S('I have one brother.', 'عندي', 'أخ', 'واحد');
const iWorkBank = S('I work at a bank.', 'أعمل', 'في', 'بنك');

const fathersFamilyBig = S("My father's family is big.", 'عائلة', 'أبي', 'كبيرة');
const mothersFamilySmall = S("My mother's family is small.", 'عائلة', 'أمي', 'صغيرة');
const uncleEngineer = S('My uncle is an engineer.', 'عمي', 'مهندس');
const cousinStudent = S('My cousin is a student.', 'ابن', 'عمي', 'طالب');
const grandfatherHouseOld = S("My grandfather's house is old.", 'بيت', 'جدي', 'قديم');
const cairoUniBig = S('Cairo University is big.', 'جامعة', 'القاهرة', 'كبيرة');
const sevenUncles = S('I have seven uncles.', 'عندي', 'سبعة', 'أعمام');
const auntProfessor = S('My aunt is a professor.', 'خالتي', 'أستاذة');

const drinkTea = S('I drink tea.', 'أشرب', 'الشاي');
const noCoffee = S("I don't drink coffee.", 'لا', 'أشرب', 'القهوة');
const whatEatM = S('What do you eat? (to a man)', 'ماذا', 'تأكل');
const heEatsBread = S('He eats bread.', 'هو', 'يأكل', 'الخبز');
const likeEgyptianFood = S('I like Egyptian food.', 'أحب', 'الأكل', 'المصري');
const weLikeFalafel = S('We like falafel.', 'نحن', 'نحب', 'الفلافل');
const coffeeEveryDay = S('I drink coffee every day.', 'أشرب', 'القهوة', 'كل', 'يوم');
const eatFalafel = S('I eat falafel.', 'آكل', 'الفلافل');

const hotToday = S('The weather is hot today.', 'الجو', 'حار', 'اليوم');
const winterVeryCold = S('Winter is very cold.', 'الشتاء', 'بارد', 'جدا');
const noSummer = S("I don't like summer.", 'لا', 'أحب', 'الصيف');
const beautifulCity = S('This is a beautiful city.', 'هذه', 'مدينة', 'جميلة');
const beautifulHouse = S('This is a beautiful house.', 'هذا', 'بيت', 'جميل');
const tempThirty = S('The temperature is thirty.', 'درجة الحرارة', 'ثلاثون');
const likeWinter = S('I like winter.', 'أحب', 'الشتاء');
const coldToday = S('The weather is cold today.', 'الجو', 'بارد', 'اليوم');

const ch1: CourseLesson = {
  id: 'ak1-c1',
  number: 1,
  title: 'Who you are, where you live',
  titleAr: 'الدرس الأول',
  goal: 'Introduce yourself, say where you are from and where you live, and use the masculine and feminine of nisba adjectives such as مصري and مصرية.',
  dialogue: [
    line('Mona', 'مَرْحَبًا، أَنا مُنى. مَنْ أَنْتَ؟', 'marḥaban, anā Munā. man anta?', "Hi, I'm Mona. Who are you?"),
    line('Omar', 'أَنا عُمَر. أَنا طالِبٌ مِصْرِيّ.', 'anā ʿUmar. anā ṭālibun miṣrī.', "I'm Omar. I'm an Egyptian student."),
    line('Mona', 'أَهْلًا وَسَهْلًا! أَنا أَمْرِيكِيَّة.', 'ahlan wa-sahlan! anā amrīkiyya.', "Welcome! I'm American."),
    line('Omar', 'أَيْنَ تَسْكُنِين؟', 'ayna taskunīn?', 'Where do you live?'),
    line('Mona', 'أَسْكُنُ في شِيكاغُو. وَأَنْتَ؟', 'askunu fī shīkāghū. wa-anta?', 'I live in Chicago. And you?'),
    line('Omar', 'أَنا أَسْكُنُ في واشِنْطُن.', 'anā askunu fī wāshinṭun.', 'I live in Washington.'),
  ],
  words: ['أسكن', 'تسكن', 'تسكنين', 'في', 'مصري', 'مصرية', 'أمريكي', 'أمريكية', 'جامعة', 'الجامعة', 'من|who', 'ماذا'],
  parts: {
    written: [trace(sheEgyptian), copy(egyptianStudent), copy(imAmericanF), copy(liveChicago), recall(whereLiveM), recall(heAmerican)],
    drag: [
      match(['مصري', 'أمريكية', 'جامعة', 'أسكن', 'أين']),
      toArabic("I'm an Egyptian student.", ['أنا', 'طالب', 'مصري'], ['مصرية', 'طالبة']),
      toArabic('She is American.', ['هي', 'أمريكية'], ['هو', 'أمريكي']),
      toEnglish('أَسْكُنُ في واشِنْطُن', ['I', 'live', 'in', 'Washington'], ['Chicago', 'you', 'where']),
      toArabic('Where do you live? (to a man)', ['أين', 'تسكن'], ['تسكنين', 'من']),
      buildWord('مصرية', ['ص', 'ب']),
    ],
    listen: [
      dictate(egyptianStudent),
      dictate(liveChicago),
      dictate(sheEgyptian),
      respond({ voc: 'مِنْ أَيْنَ أَنْتَ؟', en: 'Where are you from? (to a man)' }, 'Answer: you are American.', [
        imAmericanM,
        S("I'm from America.", 'أنا من أمريكا'),
      ]),
      respond({ voc: 'أَيْنَ تَسْكُن؟', en: 'Where do you live?' }, 'Answer: you live in Washington.', [liveWashington]),
    ],
    together: [
      toArabic('The university is big.', ['الجامعة', 'كبيرة'], ['جامعة', 'كبير']),
      recall(whoAreYouM),
      respond({ voc: 'هَلْ أَنْتِ طالِبَة؟', en: 'Are you a student? (to a woman)' }, 'Answer as Mona: yes.', [yesStudentF]),
      dictate(uniBig),
      match(['هو', 'هي', 'مصرية', 'أمريكي']),
      toEnglish('هِيَ طالِبَةٌ مِصْرِيَّة', ['She', 'is', 'an', 'Egyptian', 'student'], ['American', 'he']),
    ],
  },
};

const ch2: CourseLesson = {
  id: 'ak1-c2',
  number: 2,
  title: 'On my own',
  titleAr: 'الدرس الثاني',
  goal: 'Talk about your family and what they do, use the subject pronouns, and say "they live" and "we are" with plural forms.',
  dialogue: [
    line('Omar', 'هَلْ تَسْكُنِينَ مَعَ عائِلَتِك؟', 'hal taskunīna maʿa ʿāʾilatik?', 'Do you live with your family?'),
    line(
      'Mona',
      'لا، أَسْكُنُ وَحْدِي. عائِلَتِي في كالِيفُورْنِيا.',
      'lā, askunu waḥdī. ʿāʾilatī fī kālīfūrniyā.',
      'No, I live alone. My family is in California.',
    ),
    line('Omar', 'مَاذا يَعْمَلُ أَبُوكِ؟', 'mādhā yaʿmalu abūki?', 'What does your father do?'),
    line('Mona', 'أَبِي مُهَنْدِس، وَأُمِّي أُسْتاذَة.', 'abī muhandis, wa-ummī ustādha.', 'My father is an engineer, and my mother is a professor.'),
    line('Omar', 'وَهَلْ عِنْدَكِ إِخْوَة؟', 'wa-hal ʿindaki ikhwa?', 'And do you have brothers and sisters?'),
    line('Mona', 'عِنْدِي أَخٌ واحِد. هُوَ يَعْمَلُ في بَنْك.', 'ʿindī akhun wāḥid. huwa yaʿmalu fī bank.', 'I have one brother. He works at a bank.'),
  ],
  words: ['وحدي', 'عائلتي', 'أبي', 'أمي', 'أختي', 'أعمل', 'يعمل', 'بنك', 'هم', 'يسكنون', 'نحن', 'طلاب', 'مع', 'عندي', 'واحد'],
  parts: {
    written: [trace(liveAlone), copy(fatherEngineer), copy(motherProfessor), copy(weStudents), recall(sisterStudent), recall(oneBrother)],
    drag: [
      match(['أبي', 'أمي', 'أختي', 'وحدي', 'نحن']),
      toArabic('My brother works at a bank.', ['أخي', 'يعمل', 'في', 'بنك'], ['أعمل', 'أختي']),
      toArabic('They live in California.', ['هم', 'يسكنون', 'في', 'كاليفورنيا'], ['نحن', 'أسكن']),
      toEnglish('نَحْنُ طُلّاب', ['We', 'are', 'students'], ['They', 'student', 'I']),
      toArabic('I live alone.', ['أسكن', 'وحدي'], ['تسكن', 'مع']),
      buildWord('وحدي', ['ح', 'ج']),
    ],
    listen: [
      dictate(fatherEngineer),
      dictate(theyLiveCalifornia),
      dictate(brotherBank),
      respond({ voc: 'هَلْ تَسْكُنُ مَعَ عائِلَتِك؟', en: 'Do you live with your family? (to a man)' }, 'Answer: no, you live alone.', [
        liveAlone,
        S('No, I live alone.', 'لا', 'أسكن', 'وحدي'),
      ]),
      respond({ voc: 'أَيْنَ تَعْمَل؟', en: 'Where do you work? (to a man)' }, 'Answer: at a bank.', [iWorkBank]),
    ],
    together: [
      recall(theyLiveCalifornia),
      toArabic("I'm an Egyptian student.", ['أنا', 'طالب', 'مصري'], ['نحن', 'طلاب']),
      respond({ voc: 'مَاذا تَعْمَلُ أُمُّك؟', en: 'What does your mother do? (to a man)' }, 'Answer: she is a professor.', [
        motherProfessor,
        S('She is a professor.', 'هي', 'أستاذة'),
      ]),
      dictate(weStudents),
      match(['هم', 'نحن', 'هو', 'هي']),
      recall(liveChicago),
    ],
  },
};

const ch3: CourseLesson = {
  id: 'ak1-c3',
  number: 3,
  title: "My father's family",
  titleAr: 'الدرس الثالث',
  goal: "Name the people in your extended family and join nouns with idafa: عائلة أبي, my father's family.",
  dialogue: [
    line('Mona', 'هَلْ عائِلَتُكَ كَبِيرَة؟', 'hal ʿāʾilatuka kabīra?', 'Is your family big?'),
    line(
      'Omar',
      'عائِلَةُ أَبِي كَبِيرَةٌ جِدًّا. عِنْدِي سَبْعَةُ أَعْمام!',
      'ʿāʾilatu abī kabīratun jiddan. ʿindī sabʿatu aʿmām!',
      "My father's family is very big. I have seven uncles!",
    ),
    line('Mona', 'سَبْعَة! وَعائِلَةُ أُمِّك؟', 'sabʿa! wa-ʿāʾilatu ummik?', "Seven! And your mother's family?"),
    line(
      'Omar',
      'عائِلَةُ أُمِّي صَغِيرَة. عِنْدِي خالٌ واحِد.',
      'ʿāʾilatu ummī ṣaghīra. ʿindī khālun wāḥid.',
      "My mother's family is small. I have one uncle.",
    ),
    line('Mona', 'وَأَيْنَ يَسْكُنُون؟', 'wa-ayna yaskunūn?', 'And where do they live?'),
    line(
      'Omar',
      'كُلُّهُم في القاهِرَة، في بَيْتِ جَدِّي.',
      'kulluhum fī l-qāhira, fī bayti jaddī.',
      "All of them are in Cairo, in my grandfather's house.",
    ),
  ],
  words: ['عائلة', 'عمي', 'خالي', 'عمتي', 'خالتي', 'ابن', 'بنت', 'جدي', 'قديم', 'أعمام', 'سبعة'],
  parts: {
    written: [
      trace(uncleEngineer),
      copy(fathersFamilyBig),
      copy(grandfatherHouseOld),
      copy(cousinStudent),
      recall(mothersFamilySmall),
      recall(cairoUniBig),
    ],
    drag: [
      match(['عمي', 'خالي', 'عمتي', 'خالتي', 'جدي']),
      toArabic("My father's family is big.", ['عائلة', 'أبي', 'كبيرة'], ['أمي', 'صغيرة']),
      toArabic("My grandfather's house is old.", ['بيت', 'جدي', 'قديم'], ['البيت', 'جديد']),
      toEnglish('اِبْنُ عَمِّي طالِب', ['My', 'cousin', 'is', 'a', 'student'], ['uncle', 'professor', 'house']),
      toArabic('I have seven uncles.', ['عندي', 'سبعة', 'أعمام'], ['عمي', 'واحد']),
      buildWord('خالتي', ['ح', 'ة']),
    ],
    listen: [
      dictate(sevenUncles),
      dictate(auntProfessor),
      dictate(fathersFamilyBig),
      respond({ voc: 'هَلْ عائِلَةُ أُمِّكَ كَبِيرَة؟', en: "Is your mother's family big? (to a man)" }, 'Answer: no, it is small.', [
        mothersFamilySmall,
        S("No, my mother's family is small.", 'لا', 'عائلة', 'أمي', 'صغيرة'),
      ]),
      respond({ voc: 'مَاذا يَعْمَلُ عَمُّك؟', en: 'What does your uncle do? (to a man)' }, 'Answer: he is an engineer.', [
        uncleEngineer,
        S('He is an engineer.', 'هو', 'مهندس'),
      ]),
    ],
    together: [
      recall(sevenUncles),
      toArabic('My sister is a student.', ['أختي', 'طالبة'], ['أخي', 'طالب']),
      respond({ voc: 'أَيْنَ تَسْكُنُ عائِلَتُك؟', en: 'Where does your family live? (to a man)' }, 'Answer: they live in California.', [
        theyLiveCalifornia,
      ]),
      dictate(cousinStudent),
      match(['ابن', 'بنت', 'قديم', 'سبعة']),
      recall(fatherEngineer),
    ],
  },
};

const ch4: CourseLesson = {
  id: 'ak1-c4',
  number: 4,
  title: 'Food and drink',
  titleAr: 'الدرس الرابع',
  goal: 'Say what you eat and drink and what you like, conjugate the present tense, and make it negative with لا.',
  dialogue: [
    line('Omar', 'مَاذا تَأْكُلِين؟', 'mādhā taʾkulīn?', 'What are you eating?'),
    line('Mona', 'آكُلُ الفَلافِل. أُحِبُّ الأَكْلَ المِصْرِيّ!', 'ākulu l-falāfil. uḥibbu l-akla l-miṣrī!', "I'm eating falafel. I love Egyptian food!"),
    line('Omar', 'وَمَاذا تَشْرَبِين؟', 'wa-mādhā tashrabīn?', 'And what are you drinking?'),
    line('Mona', 'أَشْرَبُ الشّاي. لا أَشْرَبُ القَهْوَة.', 'ashrabu sh-shāy. lā ashrabu l-qahwa.', "I'm drinking tea. I don't drink coffee."),
    line('Omar', 'أَنا أَشْرَبُ القَهْوَةَ كُلَّ يَوْم!', 'anā ashrabu l-qahwata kulla yawm!', 'I drink coffee every day!'),
  ],
  words: ['آكل', 'تأكل', 'يأكل', 'أشرب', 'تشرب', 'أحب', 'نحب', 'الشاي', 'القهوة', 'الخبز', 'الأكل', 'الفلافل', 'كل', 'يوم', 'مطعم'],
  parts: {
    written: [trace(drinkTea), copy(noCoffee), copy(eatFalafel), copy(likeEgyptianFood), recall(whatEatM), recall(heEatsBread)],
    drag: [
      match(['آكل', 'أشرب', 'أحب', 'الخبز', 'القهوة']),
      toArabic("I don't drink coffee.", ['لا', 'أشرب', 'القهوة'], ['الشاي', 'آكل']),
      toArabic('We like falafel.', ['نحن', 'نحب', 'الفلافل'], ['أحب', 'الخبز']),
      toEnglish('يَأْكُلُ الخُبْز', ['He', 'eats', 'bread'], ['drinks', 'tea', 'I']),
      toArabic('What do you eat? (to a man)', ['ماذا', 'تأكل'], ['تشرب', 'آكل']),
      buildWord('الشاي', ['س', 'ث']),
    ],
    listen: [
      dictate(coffeeEveryDay),
      dictate(weLikeFalafel),
      dictate(heEatsBread),
      respond({ voc: 'مَاذا تَشْرَب؟', en: 'What do you drink? (to a man)' }, 'Answer: you drink tea.', [drinkTea]),
      respond({ voc: 'هَلْ تَشْرَبُ القَهْوَة؟', en: 'Do you drink coffee? (to a man)' }, "Answer: you don't.", [noCoffee]),
    ],
    together: [
      recall(coffeeEveryDay),
      toArabic('I live in Washington.', ['أسكن', 'في', 'واشنطن'], ['تسكن', 'شيكاغو']),
      respond({ voc: 'هَلْ تُحِبُّ الأَكْلَ المِصْرِيّ؟', en: 'Do you like Egyptian food? (to a man)' }, 'Answer: yes.', [
        likeEgyptianFood,
        S('Yes, I like Egyptian food.', 'نعم', 'أحب', 'الأكل', 'المصري'),
      ]),
      dictate(eatFalafel),
      match(['مطعم', 'يوم', 'كل', 'الأكل']),
      recall(motherProfessor),
    ],
  },
};

const ch5: CourseLesson = {
  id: 'ak1-c5',
  number: 5,
  title: 'Hot summers, cold winters',
  titleAr: 'الدرس الخامس',
  goal: 'Talk about the weather and the seasons, point things out with هذا and هذه, and use the tens: twenty, thirty, forty.',
  dialogue: [
    line('Mona', 'الجَوُّ حارٌّ جِدًّا اليَوْم!', 'al-jawwu ḥārrun jiddan l-yawm!', "It's very hot today!"),
    line('Omar', 'نَعَم، دَرَجَةُ الحَرارَةِ أَرْبَعُون.', 'naʿam, darajatu l-ḥarārati arbaʿūn.', 'Yes, the temperature is forty.'),
    line('Mona', 'لا أُحِبُّ الصَّيْف. أُحِبُّ الشِّتاء.', 'lā uḥibbu ṣ-ṣayf. uḥibbu sh-shitāʾ.', "I don't like summer. I like winter."),
    line('Omar', 'الشِّتاءُ في واشِنْطُن بارِدٌ جِدًّا!', 'ash-shitāʾu fī wāshinṭun bāridun jiddan!', 'Winter in Washington is very cold!'),
    line(
      'Mona',
      'لٰكِنَّ هٰذِهِ مَدِينَةٌ جَمِيلَةٌ في كُلِّ فَصْل.',
      'lākinna hādhihi madīnatun jamīlatun fī kulli faṣl.',
      'But this is a beautiful city in every season.',
    ),
  ],
  words: ['الجو', 'حار', 'بارد', 'اليوم', 'الصيف', 'الشتاء', 'درجة الحرارة', 'عشرون', 'ثلاثون', 'أربعون', 'هذه'],
  parts: {
    written: [trace(hotToday), copy(winterVeryCold), copy(beautifulCity), copy(tempThirty), recall(noSummer), recall(beautifulHouse)],
    drag: [
      match(['حار', 'بارد', 'الصيف', 'الشتاء', 'اليوم']),
      match(['عشرون', 'ثلاثون', 'أربعون', 'سبعة'], 'Match the numbers.'),
      toArabic('The weather is cold today.', ['الجو', 'بارد', 'اليوم'], ['حار', 'الصيف']),
      toArabic('This is a beautiful city.', ['هذه', 'مدينة', 'جميلة'], ['هذا', 'جميل']),
      toEnglish('الشِّتاءُ بارِدٌ جِدًّا', ['Winter', 'is', 'very', 'cold'], ['hot', 'summer', 'today']),
      buildWord('بارد', ['ر', 'ذ']),
    ],
    listen: [
      dictate(hotToday),
      dictate(likeWinter),
      dictate(beautifulHouse),
      respond({ voc: 'كَيْفَ الجَوُّ اليَوْم؟', en: 'How is the weather today?' }, 'Answer: it is cold today.', [
        coldToday,
        S('The weather is cold.', 'الجو', 'بارد'),
      ]),
      respond({ voc: 'هَلْ تُحِبُّ الصَّيْف؟', en: 'Do you like summer? (to a man)' }, "Answer: you don't.", [noSummer]),
    ],
    together: [
      recall(winterVeryCold),
      toArabic('I drink tea.', ['أشرب', 'الشاي'], ['آكل', 'القهوة']),
      respond({ voc: 'ما دَرَجَةُ الحَرارَة؟', en: 'What is the temperature?' }, 'Answer: thirty.', [tempThirty, S('Thirty.', 'ثلاثون')]),
      dictate(beautifulCity),
      match(['هذا', 'هذه', 'جميل', 'جميلة']),
      recall(fathersFamilyBig),
    ],
  },
};

export const MODULE_AK1: CourseModule = {
  id: 'ak1',
  number: 3,
  focus: 'conversation',
  title: 'Al-Kitaab Part One',
  follows: 'Follows the topics and grammar of Al-Kitaab Part One, chapters 1 to 5',
  summary: 'Introductions, family, food, and weather, with the grammar each chapter of the textbook teaches.',
  lessons: [ch1, ch2, ch3, ch4, ch5],
};
