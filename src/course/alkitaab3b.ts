import { orAlso } from './alkitaab3a';
import { buildWord, copy, cue, dictate, joinArticle, match, recall, respond, S, said, toArabic, toEnglish, trace } from './build';
import type { CourseLesson, DialogueLine } from './types';

/**
 * Following Al-Kitaab Part Three, lessons 6 to 10: the same topics and grammar in the same order
 * (the Arabic language today, with nouns that take no tanwin, the subjunctive, the absolute
 * object, and form VII beside the colloquial انكتب and اتكتب; religion and public life, with لا
 * that denies a whole kind, ليس and ليست, and the passive of hollow verbs; globalization and
 * four-letter verbs; citizenship, with the object of purpose and the verbs of beginning; and the
 * environment, which reviews the lessons before it).
 * The conversations, characters, and exercises are original to Qalam, not taken from the book.
 * Two speakers carry the conversations: Faris, who hosts a weekly radio talk program in Rabat,
 * and Lina, a researcher who is his guest for a five-part series.
 */

const line = (speaker: 'Faris' | 'Lina', voc: string, tr: string, en: string): DialogueLine => ({
  speaker,
  gender: speaker === 'Faris' ? 'm' : 'f',
  voc,
  tr,
  en,
});

// Lesson 6: the Arabic language today
const encourageReading = S('We must encourage children to read.', 'يجب', 'أن', 'نشجع|sub', 'الأطفال', 'على', 'القراءة');
const childrenManySchools = joinArticle(S('Children learn Arabic in many schools.', 'يتعلم', 'الأطفال', 'العربية', 'في', 'مدارس', 'كثيرة'));
const needBoth = S('We need standard and colloquial Arabic together.', 'نحتاج', 'إلى', 'الفصحى', 'والعامية', 'معا');
const languageChanged = joinArticle(S('The language has changed a great deal.', 'تغيرت', 'اللغة', 'تغيرا', 'كبيرا'));
// Says تَخْتَلِفُ اللَّهَجات once تختلف is in PRESENT_VERBS (TO-44 list, TO-41C).
const dialectsDiffer = joinArticle(S('The dialects differ a great deal.', 'تختلف', 'اللهجات', 'اختلافا', 'كبيرا'));
const fushaWontDie = S('Standard Arabic will not die.', 'لن', 'تموت|sub', 'الفصحى');
const youngLatin = joinArticle(S('Young people write in Latin letters.', 'يكتب', 'الشباب', 'بحروف', 'لاتينية'));
const listenersSplit = S('The listeners split into two groups.', 'انقسم', 'المستمعون', 'إلى', 'قسمين');
const fushaInDanger = S('Standard Arabic is in danger.', 'الفصحى', 'في', 'خطر');
const sciencesFrench = joinArticle(S('Children study the sciences in French.', 'يدرس', 'الأطفال', 'العلوم', 'بالفرنسية'));
const soTheyLove = S('So that they love standard Arabic.', 'كي', 'يحبوا', 'الفصحى');
const speakLittleArabic = joinArticle(S('I speak a little Arabic.', 'أتكلم', 'العربية', 'قليلا'));

// Lesson 7: religion and public life
const saidYouthPolitics = S(
  'It is said that young people are not interested in politics.',
  'يقال',
  'إن',
  'الشباب',
  'لا',
  'يهتمون',
  'بالسياسة',
);
// Says تُقامُ الانْتِخابات once تقام is in PRESENT_VERBS (TO-44 list, TO-41C).
const electionsFourYears = joinArticle(S('Elections are held every four years.', 'تقام', 'الانتخابات', 'كل', 'أربع', 'سنوات'));
const separateReligion = joinArticle(
  S('Some want religion kept separate from politics.', 'بعضهم', 'يريد', 'فصل|separate', 'الدين', 'عن', 'السياسة'),
);
const religionSource = S('Others see religion as a source of values.', 'يرى', 'آخرون', 'أن|that', 'الدين', 'مصدر', 'للقيم');
const turnoutHigh = S('It was said that turnout was high.', 'قيل', 'إن', 'المشاركة', 'كانت', 'عالية');
const mpsChosen = joinArticle(S('Members of parliament are chosen by election.', 'يختار|pass', 'النواب', 'بالانتخاب'));
const noDoubt = S('There is no doubt about that.', 'لا', 'شك', 'في', 'ذلك');
const pictureNotSimple = joinArticle(S('The picture is not simple.', 'ليست', 'الصورة', 'بسيطة'));
const topicNotEasy = S('The topic is not easy.', 'ليس', 'الموضوع', 'سهلا');
const describePositions = S('My job is to describe the positions.', 'عملي', 'أن', 'أصف|sub', 'المواقف');
const differentViews = S('We found different views.', 'وجدنا', 'آراء', 'مختلفة');
const someDontVote = S("Some young people don't vote.", 'بعض', 'الشباب', 'لا', 'يصوتون');

// Lesson 8: globalization
const brotherProgrammer = S('My brother works as a programmer at a foreign company.', 'يعمل', 'أخي', 'مبرمجا', 'في', 'شركة', 'أجنبية');
// Says تُسَيْطِرُ الشَّرِكات once تسيطر is in PRESENT_VERBS (TO-44 list, TO-41C).
const companiesControl = joinArticle(S('Big companies control the market.', 'تسيطر', 'الشركات', 'الكبرى', 'على', 'السوق'));
const translateArticles = joinArticle(
  S('I translate articles from French into Arabic.', 'أترجم', 'مقالات', 'من', 'الفرنسية', 'إلى', 'العربية'),
);
const sameShops = S('We see the same shops in every city.', 'نرى', 'المحلات', 'نفسها|acc', 'في', 'كل', 'مدينة');
const novelsTranslated = S('Many Arabic novels were translated.', 'ترجمت|pass', 'روايات', 'عربية', 'كثيرة');
const benefitsHarms = S('Globalization has benefits and harms.', 'للعولمة', 'فوائد', 'وأضرار');
const workersLost = S('Some workers lost their jobs.', 'خسر', 'بعض', 'العمال', 'أعمالهم|acc');
const smallVillage = S('The world has become a small village.', 'أصبح', 'العالم', 'قرية', 'صغيرة');
const programsApps = S('My brother programs apps.', 'يبرمج', 'أخي', 'تطبيقات');
const heProgrammer = S('He is a programmer.', 'هو', 'مبرمج');
const translationImportant = S('Translation is important.', 'الترجمة', 'مهمة');

// Lesson 9: citizenship and living together
const neighborsBegan = S('The neighbors began meeting every month.', 'بدأ', 'الجيران', 'يلتقون', 'كل', 'شهر');
const tookPartToKnow = S('I took part in the initiative to get to know people.', 'شاركت', 'في', 'المبادرة', 'رغبة', 'في', 'التعارف');
const youthOrganize = S('Young people started organizing activities for children.', 'أخذ', 'الشباب', 'ينظمون', 'أنشطة', 'للأطفال');
const noDifference = S('There is no difference between citizens before the law.', 'لا', 'فرق', 'بين', 'المواطنين', 'أمام', 'القانون');
const amazighOfficial = S('Amazigh is an official language in Morocco.', 'الأمازيغية', 'لغة', 'رسمية', 'في', 'المغرب');
const taxesRespect = joinArticle(S('We pay taxes out of respect for the law.', 'ندفع', 'الضرائب', 'احتراما', 'للقانون'));
const rightsDuties = S('Citizens have rights and duties.', 'للمواطنين', 'حقوق', 'وواجبات');
const peopleCooperate = S('People began to cooperate more.', 'شرع', 'الناس', 'يتعاونون', 'أكثر');
const sharedIdentity = S('Some focus on a shared national identity.', 'بعضهم', 'يركز', 'على', 'الهوية', 'الوطنية', 'المشتركة');
const eachGroupLanguage = S(
  "Others focus on each group's right to its language.",
  'يركز',
  'آخرون',
  'على',
  'حق',
  'كل',
  'جماعة',
  'في',
  'لغتها|gen',
);
const attendMeetings = joinArticle(
  S('We attend the meetings out of care for the neighborhood.', 'نحضر', 'الاجتماعات', 'حرصا', 'على', 'الحي'),
);

// Lesson 10: the environment
// قَطْرَةِ ماء: the tāʾ marbūṭa of an idafa is read (40C-09).
const saveEveryDrop = S('We must save every drop of water.', 'يجب', 'أن', 'نحافظ|sub', 'على', 'كل', 'قطرة|gen', 'ماء');
// Says تَنْتَشِرُ الطّاقَة once تنتشر is in PRESENT_VERBS (TO-44 list, TO-41C).
const solarSpreading = joinArticle(S('Solar energy is spreading fast.', 'تنتشر', 'الطاقة', 'الشمسية', 'انتشارا', 'سريعا'));
const beganPanels = S('We started putting solar panels on the roof.', 'بدأنا', 'نركب', 'ألواحا', 'شمسية', 'على', 'السطح');
const pollutionCities = S('Pollution is a big problem in cities.', 'التلوث', 'مشكلة', 'كبيرة', 'في', 'المدن');
const plantTrees = joinArticle(S('We plant trees out of care for the environment.', 'نزرع', 'الأشجار', 'حرصا', 'على', 'البيئة'));
const tempRises = S('The temperature rises every year.', 'ترتفع', 'درجة الحرارة', 'كل', 'سنة');
const sortWaste = joinArticle(S('I sort the waste at home.', 'أفصل', 'النفايات', 'في', 'البيت'));
const waterScarce = S('Water is scarce in the region.', 'المياه', 'قليلة', 'في', 'المنطقة');
const recyclingImportant = S('Recycling is important.', 'إعادة التدوير', 'مهمة');
const futureGenerations = S('We think of future generations.', 'نفكر', 'في', 'الأجيال', 'القادمة');
const climateChanging = S('The climate is changing.', 'المناخ', 'يتغير');
const treesInCities = joinArticle(S('We plant trees in the cities.', 'نزرع', 'الأشجار', 'في', 'المدن'));

const l6: CourseLesson = {
  id: 'ak3-l6',
  number: 6,
  title: 'Arabic today and tomorrow',
  titleAr: 'العربية اليوم وغدا',
  goal: 'Talk about standard Arabic, the dialects, and Arabic online; use the subjunctive after أن, لن and كي; stress a verb with its own noun (تغيرت تغيرا كبيرا); notice nouns like مدارس that never take tanwin; and compare form VII (انقسم) with the colloquial اتكتب and انكتب.',
  dialogue: [
    line(
      'Faris',
      'أَهْلًا بِكِ يا لِينا. مَوْضُوعُ حَلْقَةِ اليَوْمِ لُغَتُنا العَرَبِيَّة.',
      'ahlan biki yā Līnā. mawḍūʿu ḥalqati l-yawmi lughatunā l-ʿarabiyya.',
      "Welcome, Lina. Today's episode is about our language, Arabic.",
    ),
    line(
      'Lina',
      'شُكْرًا يا فارِس. هٰذا مَوْضُوعٌ أُحِبُّهُ حُبًّا شَدِيدًا.',
      'shukran yā Fāris. hādhā mawḍūʿun uḥibbuhu ḥubban shadīdan.',
      "Thank you, Faris. It's a topic I love dearly.",
    ),
    line(
      'Faris',
      'يَقُولُ بَعْضُ النّاسِ إِنَّ الفُصْحى في خَطَر. هَلْ تَخافِينَ عَلَيْها؟',
      'yaqūlu baʿḍu n-nāsi inna l-fuṣḥā fī khaṭar. hal takhāfīna ʿalayhā?',
      'Some people say standard Arabic is in danger. Do you fear for it?',
    ),
    line(
      'Lina',
      'لا، لَنْ تَمُوتَ الفُصْحى. لٰكِنَّ اللُّغَةَ تَغَيَّرَتْ تَغَيُّرًا كَبِيرًا.',
      'lā, lan tamūta l-fuṣḥā. lākinna l-lughata taghayyarat taghayyuran kabīran.',
      'No, standard Arabic will not die. But the language has changed a great deal.',
    ),
    line('Faris', 'كَيْفَ تَغَيَّرَتْ؟ أَعْطِينا مِثالًا.', 'kayfa taghayyarat? aʿṭīnā mithālan.', 'How has it changed? Give us an example.'),
    line(
      'Lina',
      'في مَدارِسَ كَثِيرَةٍ يَدْرُسُ الأَطْفالُ العُلُومَ بِالفَرَنْسِيَّةِ أَوِ الإِنْجِلِيزِيَّة.',
      'fī madārisa kathīratin yadrusu l-aṭfālu l-ʿulūma bi-l-faransiyyati awi l-injilīziyya.',
      'In many schools, children study the sciences in French or English.',
    ),
    line(
      'Faris',
      'وَأَرى الشَّبابَ يَكْتُبُونَ العَرَبِيَّةَ بِحُرُوفٍ لاتِينِيَّةٍ عَلى الإِنْتَرْنِت.',
      'wa-arā sh-shabāba yaktubūna l-ʿarabiyyata bi-ḥurūfin lātīniyyatin ʿalā l-intarnit.',
      'And I see young people writing Arabic in Latin letters online.',
    ),
    line(
      'Lina',
      'صَحِيح. لِذٰلِكَ يَجِبُ أَنْ نُشَجِّعَ الأَطْفالَ عَلى القِراءَةِ كَيْ يُحِبُّوا الفُصْحى.',
      'ṣaḥīḥ. li-dhālika yajibu an nushajjiʿa l-aṭfāla ʿalā l-qirāʾati kay yuḥibbū l-fuṣḥā.',
      'True. That is why we must encourage children to read, so that they love standard Arabic.',
    ),
    line(
      'Faris',
      'وَاللَّهَجات؟ هَلْ تَخْتَلِفُ اخْتِلافًا كَبِيرًا؟',
      'wa-l-lahajāt? hal takhtalifu khtilāfan kabīran?',
      'And the dialects? Do they differ a great deal?',
    ),
    line(
      'Lina',
      'أَحْيانًا. يَقُولُ المِصْرِيُّونَ «اِتْكَتَب»، وَالسُّورِيُّونَ «اِنْكَتَب»، وَفي الفُصْحى «كُتِبَ».',
      'aḥyānan. yaqūlu l-miṣriyyūna "itkatab", wa-s-sūriyyūna "inkatab", wa-fī l-fuṣḥā "kutiba".',
      'Sometimes. For "it was written", Egyptians say itkatab, Syrians inkatab, and standard Arabic kutiba.',
    ),
    line(
      'Faris',
      'اِنْقَسَمَ المُسْتَمِعُونَ إِلى قِسْمَيْن: قِسْمٌ مَعَ الفُصْحى، وَقِسْمٌ مَعَ العامِّيَّة.',
      'inqasama l-mustamiʿūna ilā qismayn: qismun maʿa l-fuṣḥā, wa-qismun maʿa l-ʿāmmiyya.',
      'The listeners have split into two camps: one for standard Arabic and one for the colloquial.',
    ),
    line(
      'Lina',
      'لا أَرى مُشْكِلَة. نَحْتاجُ إِلَيْهِما مَعًا، وَلِكُلِّ واحِدَةٍ مَكانُها.',
      'lā arā mushkila. naḥtāju ilayhimā maʿan, wa-li-kulli wāḥidatin makānuhā.',
      "I don't see a problem. We need both, and each one has its place.",
    ),
  ],
  words: [
    'اللغة',
    'الفصحى',
    'العامية',
    'اللهجات',
    'مدارس',
    'الأطفال',
    'العلوم',
    'حروف',
    'لاتينية',
    'يتعلم',
    'نشجع',
    'كي',
    'يحبوا',
    'تموت',
    'خطر',
    'تغيرت',
    'تغيرا',
    'اختلافا',
    'انقسم',
    'نحتاج',
    'اتكتب',
    'انكتب',
  ],
  parts: {
    written: [
      trace(fushaWontDie),
      copy(encourageReading),
      copy(languageChanged),
      copy(childrenManySchools),
      copy(dialectsDiffer),
      recall(youngLatin),
      recall(listenersSplit),
    ],
    drag: [
      match(['الفصحى', 'العامية', 'اللهجات', 'مدارس', 'الشباب']),
      match(
        [
          ['اتكتب', 'it was written (Egyptian colloquial)'],
          ['انكتب', 'it was written (Syrian colloquial)'],
          ['انقسم', 'it split'],
          ['تغيرت', 'it changed'],
        ],
        'Match each verb to its meaning.',
      ),
      toArabic('The language has changed a great deal.', languageChanged, ['اختلافا', 'اللهجات']),
      toArabic('so that they love standard Arabic', ['كي', 'يحبوا', 'الفصحى'], ['يحبون', 'العامية']),
      toEnglish('يَتَعَلَّمُ الأَطْفالُ في مَدارِسَ كَثِيرَةٍ لُغَتَيْن', ['Children', 'learn', 'two', 'languages', 'in', 'many', 'schools'], ['one', 'few']),
      toArabic('Young people write in Latin letters.', youngLatin, ['الأطفال', 'العامية']),
      buildWord('الفصحى', ['ض', 'خ']),
    ],
    listen: [
      dictate(fushaWontDie),
      dictate(languageChanged),
      dictate(sciencesFrench),
      respond(
        { voc: 'هَلْ سَتَمُوتُ الفُصْحى؟', en: 'Will standard Arabic die?' },
        'Answer no, in a full sentence: standard Arabic will not die.',
        [
          fushaWontDie,
          S('No, standard Arabic will not die.', 'لا', 'لن', 'تموت|sub', 'الفصحى'),
          // At the end of a sentence the verb is said in pause, تَمُوت, its citation form.
          S('Standard Arabic will not die.', 'الفصحى', 'لن', 'تموت'),
          S('No, standard Arabic will not die.', 'لا', 'الفصحى', 'لن', 'تموت'),
          S('It will not die.', 'لن', 'تموت'),
          S('No, it will not die.', 'لا', 'لن', 'تموت'),
        ],
      ),
      respond(
        { voc: 'بِأَيِّ حُرُوفٍ يَكْتُبُ الشَّبابُ عَلى الإِنْتَرْنِت؟', en: 'What letters do young people write in online?' },
        'Answer that young people write in Latin letters.',
        [
          youngLatin,
          S('In Latin letters.', 'بحروف', 'لاتينية'),
          S('Young people write in Latin letters.', 'الشباب', 'يكتبون', 'بحروف', 'لاتينية'),
          S('They write in Latin letters.', 'يكتبون', 'بحروف', 'لاتينية'),
        ],
      ),
      respond(
        { voc: 'لِمَاذا يَجِبُ أَنْ نُشَجِّعَ الأَطْفالَ عَلى القِراءَة؟', en: 'Why must we encourage children to read?' },
        'Answer with the reason: so that they love standard Arabic.',
        [soTheyLove],
      ),
      respond(
        { voc: 'هَلْ تَخْتَلِفُ اللَّهَجاتُ كَثِيرًا؟', en: 'Do the dialects differ much?' },
        'Answer yes, in a full sentence: the dialects differ a great deal.',
        [
          dialectsDiffer,
          joinArticle(S('Yes, the dialects differ a great deal.', 'نعم', 'تختلف', 'اللهجات', 'اختلافا', 'كبيرا')),
          S('The dialects differ a great deal.', 'اللهجات', 'تختلف', 'اختلافا', 'كبيرا'),
          S('Yes, the dialects differ a great deal.', 'نعم', 'اللهجات', 'تختلف', 'اختلافا', 'كبيرا'),
          S('They differ a great deal.', 'تختلف', 'اختلافا', 'كبيرا'),
          S('Yes, they differ a great deal.', 'نعم', 'تختلف', 'اختلافا', 'كبيرا'),
        ],
      ),
    ],
    together: [
      dictate(encourageReading),
      recall(fushaInDanger),
      toArabic('The listeners split into two groups.', ['انقسم', 'المستمعون', 'إلى', 'قسمين'], ['تختلف', 'الأطفال']),
      respond(
        { voc: 'أَنَحْتاجُ إِلى الفُصْحى أَمْ إِلى العامِّيَّة؟', en: 'Do we need standard Arabic or the colloquial?' },
        'Answer that we need standard Arabic and the colloquial together.',
        [
          needBoth,
          S('We need standard and colloquial Arabic together.', 'نحن', 'نحتاج', 'إلى', 'الفصحى', 'والعامية', 'معا'),
          S('Standard and colloquial Arabic together.', 'إلى', 'الفصحى', 'والعامية', 'معا'),
        ],
      ),
      dictate(childrenManySchools),
      match(['تغيرت', 'خطر', 'كي', 'نحتاج']),
      toEnglish('لَنْ تَمُوتَ الفُصْحى، لٰكِنَّها تَتَغَيَّر', ['Standard', 'Arabic', 'will', 'not', 'die', 'but', 'it', 'changes'], ['lives', 'always']),
      recall(speakLittleArabic),
    ],
  },
};

const l7: CourseLesson = {
  id: 'ak3-l7',
  number: 7,
  title: 'Religion and public life',
  titleAr: 'الدين في الحياة العامة',
  goal: 'Describe different positions on religion and politics without taking a side; deny a whole kind with لا (لا شك, لا جواب); match ليس and ليست to their subject; and use the passive of hollow verbs: قيل, يقال, يختار, تقام.',
  dialogue: [
    line(
      'Faris',
      'مَوْضُوعُنا اليَوْمَ الدِّينُ وَالسِّياسَة. إِنَّهُ مَوْضُوعٌ حَسّاس.',
      'mawḍūʿunā l-yawma d-dīnu wa-s-siyāsa. innahu mawḍūʿun ḥassās.',
      'Our topic today is religion and politics. It is a sensitive topic.',
    ),
    line(
      'Lina',
      'صَحِيح، وَلا شَكَّ أَنَّهُ مِنْ أَهَمِّ مَواضِيعِ النِّقاشِ اليَوْم.',
      'ṣaḥīḥ, wa-lā shakka annahu min ahammi mawāḍīʿi n-niqāshi l-yawm.',
      'True, and there is no doubt it is one of the most important topics of debate today.',
    ),
    line(
      'Faris',
      'أَجْرَيْتِ اسْتِطْلاعًا في عِدَّةِ بُلْدانٍ عَرَبِيَّة. مَاذا وَجَدْتِ؟',
      'ajrayti stiṭlāʿan fī ʿiddati buldānin ʿarabiyya. mādhā wajadti?',
      'You ran a survey in several Arab countries. What did you find?',
    ),
    line(
      'Lina',
      'وَجَدْنا آراءً مُخْتَلِفَة. بَعْضُهُمْ يُرِيدُ فَصْلَ الدِّينِ عَنِ السِّياسَة.',
      'wajadnā ārāʾan mukhtalifa. baʿḍuhum yurīdu faṣla d-dīni ʿani s-siyāsa.',
      'We found different views. Some want religion kept separate from politics.',
    ),
    line('Faris', 'وَالآخَرُون؟', 'wa-l-ākharūn?', 'And the others?'),
    line(
      'Lina',
      'يَرى آخَرُونَ أَنَّ الدِّينَ مَصْدَرٌ مُهِمٌّ لِلْقِيَمِ وَالقَوانِين، وَكَثِيرُونَ في الوَسَط.',
      'yarā ākharūna anna d-dīna maṣdarun muhimmun li-l-qiyami wa-l-qawānīn, wa-kathīrūna fī l-wasaṭ.',
      'Others see religion as an important source of values and laws, and many are somewhere in between.',
    ),
    line(
      'Faris',
      'يُقالُ إِنَّ الشَّبابَ لا يَهْتَمُّونَ بِالسِّياسَة. هَلْ هٰذا صَحِيح؟',
      'yuqālu inna sh-shabāba lā yahtammūna bi-s-siyāsa. hal hādhā ṣaḥīḥ?',
      'It is said that young people are not interested in politics. Is that true?',
    ),
    line(
      'Lina',
      'لَيْسَتِ الصُّورَةُ بَسِيطَة. بَعْضُهُمْ لا يُصَوِّت، لٰكِنَّهُمْ يَتَطَوَّعُونَ في أَحْيائِهِم.',
      'laysati ṣ-ṣūratu basīṭa. baʿḍuhum lā yuṣawwit, lākinnahum yataṭawwaʿūna fī aḥyāʾihim.',
      "The picture isn't simple. Some of them don't vote, but they volunteer in their neighborhoods.",
    ),
    line(
      'Faris',
      'وَكَيْفَ يُخْتارُ النُّوّابُ في هٰذِهِ البُلْدان؟',
      'wa-kayfa yukhtāru n-nuwwābu fī hādhihi l-buldān?',
      'And how are members of parliament chosen in these countries?',
    ),
    line(
      'Lina',
      'في أَغْلَبِها بِالانْتِخاب، وَتُقامُ الانْتِخاباتُ كُلَّ أَرْبَعِ سَنَواتٍ أَوْ خَمْس.',
      'fī aghlabihā bi-l-intikhāb, wa-tuqāmu l-intikhābātu kulla arbaʿi sanawātin aw khams.',
      'In most of them by election, and elections are held every four or five years.',
    ),
    line('Faris', 'وَما رَأْيُكِ أَنْتِ يا لِينا؟', 'wa-mā raʾyuki anti yā Līnā?', 'And what is your own view, Lina?'),
    line(
      'Lina',
      'لا جَوابَ واحِدًا هُنا. عَمَلِي أَنْ أَصِفَ المَواقِف، لا أَنْ أَخْتارَ بَيْنَها.',
      'lā jawāba wāḥidan hunā. ʿamalī an aṣifa l-mawāqif, lā an akhtāra baynahā.',
      'There is no single answer here. My job is to describe the positions, not to choose between them.',
    ),
  ],
  words: [
    'الدين',
    'السياسة',
    'حساس',
    'شك',
    'استطلاع',
    'آراء',
    'مختلفة',
    'المواقف',
    'فصل|separate',
    'مصدر',
    'يقال',
    'قيل',
    'يختار|pass',
    'تقام',
    'الانتخابات',
    'النواب',
    'ليست',
    'الصورة',
    'بسيطة',
    'الموضوع',
    'المشاركة',
    'يصوتون',
    'يهتمون',
    'أصف',
  ],
  // Cues the learner answers about their own world, one idea each, none a character's own line (TO-41D IV&V F3).
  writeAbout: {
    cues: [
      cue('Say what some people want, without taking a side.', separateReligion),
      cue('Say how often elections are held where you live, with تقام.', electionsFourYears),
      cue('Say a topic is not easy, with ليس.', topicNotEasy),
      cue('Say there is no doubt about something, with لا شك.', noDoubt),
    ],
  },
  parts: {
    written: [
      trace(pictureNotSimple),
      copy(saidYouthPolitics),
      copy(electionsFourYears),
      copy(noDoubt),
      copy(describePositions),
      recall(topicNotEasy),
      recall(mpsChosen),
    ],
    drag: [
      match(['الدين', 'السياسة', 'الانتخابات', 'النواب', 'المواقف']),
      toArabic('The picture is not simple.', pictureNotSimple, ['ليس', 'بسيط']),
      toArabic('The topic is not easy.', ['ليس', 'الموضوع', 'سهلا'], ['ليست', 'بسيطة']),
      toEnglish('لا شَكَّ أَنَّ المَوْضُوعَ حَسّاس', ['There', 'is', 'no', 'doubt', 'that', 'the', 'topic', 'is', 'sensitive'], ['simple', 'easy']),
      toEnglish('تُقامُ الانْتِخاباتُ كُلَّ خَمْسِ سَنَوات', ['Elections', 'are', 'held', 'every', 'five', 'years'], ['four', 'chosen']),
      toArabic('Members of parliament are chosen by election.', mpsChosen, ['يقال', 'الدين']),
      buildWord('السياسة', ['ص', 'ش']),
    ],
    listen: [
      dictate(electionsFourYears),
      dictate(pictureNotSimple),
      dictate(noDoubt),
      respond(
        { voc: 'كَيْفَ يُخْتارُ النُّوّاب؟', en: 'How are members of parliament chosen?' },
        'Answer that members of parliament are chosen by election.',
        [mpsChosen, S('By election.', 'بالانتخاب')],
      ),
      respond(
        { voc: 'مَاذا يُقالُ عَنِ الشَّباب؟', en: 'What is said about young people?' },
        'Answer in a full sentence: it is said that young people are not interested in politics.',
        [saidYouthPolitics],
      ),
      respond({ voc: 'هَلِ المَوْضُوعُ سَهْل؟', en: 'Is the topic easy?' }, 'Answer no, in a full sentence: the topic is not easy.', [
        topicNotEasy,
        S('No, the topic is not easy.', 'لا', 'ليس', 'الموضوع', 'سهلا'),
        S('The topic is not easy.', 'الموضوع', 'ليس', 'سهلا'),
        S('No, the topic is not easy.', 'لا', 'الموضوع', 'ليس', 'سهلا'),
        S('It is not easy.', 'ليس', 'سهلا'),
        S('No, it is not easy.', 'لا', 'ليس', 'سهلا'),
      ]),
      respond(
        { voc: 'ما عَمَلُكِ في هٰذا البَحْث؟', en: 'What is your job in this study? (to a woman)' },
        'Answer as Lina: your job is to describe the positions.',
        [describePositions, S('To describe the positions.', 'أن', 'أصف|sub', 'المواقف')],
      ),
    ],
    together: [
      dictate(saidYouthPolitics),
      recall(differentViews),
      copy(separateReligion),
      copy(religionSource),
      respond(
        { voc: 'هَلْ يُصَوِّتُ كُلُّ الشَّباب؟', en: 'Do all young people vote?' },
        "Answer no, in a full sentence: some young people don't vote.",
        [
          someDontVote,
          S("No, some young people don't vote.", 'لا', 'بعض', 'الشباب', 'لا', 'يصوتون'),
          S("Some of them don't vote.", 'بعضهم', 'لا', 'يصوتون'),
          S("No, some of them don't vote.", 'لا', 'بعضهم', 'لا', 'يصوتون'),
        ],
      ),
      dictate(turnoutHigh),
      match(['قيل', 'يقال', 'تقام', 'شك']),
      recall(languageChanged),
    ],
  },
};

const l8: CourseLesson = {
  id: 'ak3-l8',
  number: 8,
  title: 'A smaller world',
  titleAr: 'عالم أصغر',
  goal: 'Weigh what globalization brings and what it costs, and use four-letter verbs and the words made from them: ترجم and الترجمة, سيطر, برمج and مبرمج, and العولمة itself.',
  dialogue: [
    line(
      'Faris',
      'يا لِينا، مَوْضُوعُ اليَوْمِ العَوْلَمَة. مَاذا تَعْنِي لَكِ هٰذِهِ الكَلِمَة؟',
      'yā Līnā, mawḍūʿu l-yawmi l-ʿawlama. mādhā taʿnī laki hādhihi l-kalima?',
      "Lina, today's topic is globalization. What does the word mean to you?",
    ),
    line(
      'Lina',
      'تَعْنِي لِي أَنَّ العالَمَ أَصْبَحَ قَرْيَةً صَغِيرَة.',
      'taʿnī lī anna l-ʿālama aṣbaḥa qaryatan ṣaghīra.',
      'To me it means the world has become a small village.',
    ),
    line(
      'Faris',
      'هٰذِهِ جُمْلَةٌ مَشْهُورَة! هَلْ عِنْدَكِ مِثالٌ مِنْ حَياتِكِ؟',
      'hādhihi jumlatun mashhūra! hal ʿindaki mithālun min ḥayātiki?',
      "That's a well-known phrase! Do you have an example from your own life?",
    ),
    line(
      'Lina',
      'أَخِي يُبَرْمِجُ تَطْبِيقاتٍ لِشَرِكَةٍ أَجْنَبِيَّة، وَأَنا أُتَرْجِمُ مَقالاتٍ مِنَ الفَرَنْسِيَّةِ إِلى العَرَبِيَّة.',
      'akhī yubarmiju taṭbīqātin li-sharikatin ajnabiyya, wa-anā utarjimu maqālātin mina l-faransiyyati ilā l-ʿarabiyya.',
      'My brother programs apps for a foreign company, and I translate articles from French into Arabic.',
    ),
    line(
      'Faris',
      'وَالثَّقافَة؟ يَخافُ بَعْضُ النّاسِ أَنْ تُسَيْطِرَ الشَّرِكاتُ الكُبْرى عَلى أَذْواقِنا.',
      'wa-th-thaqāfa? yakhāfu baʿḍu n-nāsi an tusayṭira sh-sharikātu l-kubrā ʿalā adhwāqinā.',
      'And culture? Some people fear that big companies will take control of our tastes.',
    ),
    line(
      'Lina',
      'هٰذا خَوْفٌ مَفْهُوم. نَرى المَحَلّاتِ نَفْسَها وَالمَطاعِمَ نَفْسَها في كُلِّ مَدِينَة.',
      'hādhā khawfun mafhūm. narā l-maḥallāti nafsahā wa-l-maṭāʿima nafsahā fī kulli madīna.',
      "That's an understandable fear. We see the same shops and the same restaurants in every city.",
    ),
    line(
      'Faris',
      'لٰكِنَّ لِلْعَوْلَمَةِ فَوائِدَ أَيْضًا، أَلَيْسَ كَذٰلِك؟',
      'lākinna li-l-ʿawlamati fawāʾida ayḍan, a-laysa kadhālik?',
      "But globalization has benefits too, doesn't it?",
    ),
    line(
      'Lina',
      'طَبْعًا. تُرْجِمَتْ رِواياتٌ عَرَبِيَّةٌ كَثِيرَةٌ إِلى لُغاتٍ أُخْرى، وَوَجَدَتْ قُرّاءً جُدُدًا.',
      'ṭabʿan. turjimat riwāyātun ʿarabiyyatun kathīratun ilā lughātin ukhrā, wa-wajadat qurrāʾan jududan.',
      'Of course. Many Arabic novels have been translated into other languages and found new readers.',
    ),
    line(
      'Faris',
      'وَالعَمَل؟ هَلْ تَسْتَفِيدُ مِنْها كُلُّ البُلْدان؟',
      'wa-l-ʿamal? hal tastafīdu minhā kullu l-buldān?',
      'And work? Do all countries benefit from it?',
    ),
    line(
      'Lina',
      'لا، الفَوائِدُ لا تُوَزَّعُ بِالتَّساوِي. بَعْضُ العُمّالِ خَسِرُوا أَعْمالَهُمْ عِنْدَما انْتَقَلَتِ المَصانِع.',
      'lā, al-fawāʾidu lā tuwazzaʿu bi-t-tasāwī. baʿḍu l-ʿummāli khasirū aʿmālahum ʿindamā ntaqalati l-maṣāniʿ.',
      'No, the benefits are not shared equally. Some workers lost their jobs when factories moved away.',
    ),
    line('Faris', 'إِذَنْ، هِيَ سِلاحٌ ذُو حَدَّيْن.', 'idhan, hiya silāḥun dhū ḥaddayn.', "So it's a double-edged sword."),
    line(
      'Lina',
      'بِالضَّبْط. المُهِمُّ أَنْ نُتَرْجِمَ ثَقافَتَنا لِلْعالَم، وَلا نَكْتَفِيَ بِالاسْتِهْلاك.',
      'bi-ḍ-ḍabṭ. al-muhimmu an nutarjima thaqāfatanā li-l-ʿālam, wa-lā naktafiya bi-l-istihlāk.',
      'Exactly. What matters is that we translate our culture for the world, and not settle for consuming.',
    ),
  ],
  words: [
    'العولمة',
    'الثقافة',
    'فوائد',
    'أضرار',
    'مبرمج',
    'يبرمج',
    'برمج',
    'تطبيقات',
    'أجنبية',
    'تسيطر',
    'سيطر',
    'الشركات',
    'الكبرى',
    'ترجم',
    'ترجمت|pass',
    'أترجم',
    'الترجمة',
    'روايات',
    'مقالات',
    'العمال',
    'خسر',
    'المحلات',
    'نفسها',
    'المصانع',
    'الاستهلاك',
    'نرى',
  ],
  // One idea per cue, and Lina's brother once (40C-20).
  writeAbout: {
    cues: [
      cue('Say what globalization brings, good and bad.', benefitsHarms),
      cue('Say what someone in your family does for work.', brotherProgrammer),
      cue('Say something that is the same in every city now.', sameShops),
      cue('Say who controls the market.', companiesControl),
    ],
  },
  parts: {
    written: [
      trace(smallVillage),
      copy(brotherProgrammer),
      copy(companiesControl),
      copy(novelsTranslated),
      copy(benefitsHarms),
      orAlso(recall(programsApps), S('My brother programs apps.', 'أخي', 'يبرمج', 'تطبيقات')),
      recall(translationImportant),
    ],
    drag: [
      match(['العولمة', 'الثقافة', 'الترجمة', 'فوائد', 'العمال']),
      match(['ترجم', 'سيطر', 'برمج', 'خسر'], 'Match the verbs.'),
      toArabic('Big companies control the market.', companiesControl, ['سيطر', 'المحلات']),
      toEnglish('لِلْعَوْلَمَةِ فَوائِدُ وَأَضْرار', ['Globalization', 'has', 'benefits', 'and', 'harms'], ['no', 'only']),
      toEnglish(
        'تُرْجِمَتْ رِواياتٌ عَرَبِيَّةٌ كَثِيرَةٌ إِلى لُغاتٍ أُخْرى',
        ['Many', 'Arabic', 'novels', 'were', 'translated', 'into', 'other', 'languages'],
        ['written', 'French'],
      ),
      toArabic('My brother programs apps.', ['يبرمج', 'أخي', 'تطبيقات'], ['برمج', 'مقالات']),
      buildWord('العولمة', ['غ', 'ق']),
    ],
    listen: [
      dictate(novelsTranslated),
      dictate(benefitsHarms),
      dictate(sameShops),
      respond(
        { voc: 'مَاذا يَعْمَلُ أَخُوكِ؟', en: 'What does your brother do? (to a woman)' },
        'Answer as Lina: your brother works as a programmer at a foreign company.',
        [
          brotherProgrammer,
          heProgrammer,
          S('My brother works as a programmer at a foreign company.', 'أخي', 'يعمل', 'مبرمجا', 'في', 'شركة', 'أجنبية'),
          S('He works as a programmer at a foreign company.', 'يعمل', 'مبرمجا', 'في', 'شركة', 'أجنبية'),
          S('A programmer.', 'مبرمج'),
        ],
      ),
      respond({ voc: 'مَنْ يُسَيْطِرُ عَلى السُّوق؟', en: 'Who controls the market?' }, 'Answer that big companies control the market.', [
        companiesControl,
        S('Big companies.', 'الشركات', 'الكبرى'),
        S('Big companies control the market.', 'الشركات', 'الكبرى', 'تسيطر', 'على', 'السوق'),
      ]),
      respond(
        { voc: 'مَاذا تَفْعَلِينَ في عَمَلِكِ؟', en: 'What do you do in your job? (to a woman)' },
        'Answer as Lina, in a full sentence: you translate articles from French into Arabic.',
        [
          translateArticles,
          joinArticle(S('I translate articles from French into Arabic.', 'أنا', 'أترجم', 'مقالات', 'من', 'الفرنسية', 'إلى', 'العربية')),
        ],
      ),
      respond(
        { voc: 'هَلْ لِلْعَوْلَمَةِ فَوائِد؟', en: 'Does globalization have benefits?' },
        'Answer yes, in a full sentence: globalization has benefits and harms.',
        [benefitsHarms, S('Yes, globalization has benefits and harms.', 'نعم', 'للعولمة', 'فوائد', 'وأضرار')],
      ),
    ],
    together: [
      dictate(brotherProgrammer),
      orAlso(
        recall(smallVillage),
        // صار and أصبح are taught as equal (ak2-l9), in either order (40C-04).
        S('The world has become a small village.', 'صار', 'العالم', 'قرية', 'صغيرة'),
        S('The world has become a small village.', 'العالم', 'أصبح', 'قرية', 'صغيرة'),
        S('The world has become a small village.', 'العالم', 'صار', 'قرية', 'صغيرة'),
      ),
      toArabic('Some workers lost their jobs.', ['خسر', 'بعض', 'العمال', 'أعمالهم|acc'], ['ترجم', 'الشركات']),
      respond({ voc: 'هَلْ خَسِرَ العُمّالُ أَعْمالَهُم؟', en: 'Did the workers lose their jobs?' }, 'Answer that some workers lost their jobs.', [
        workersLost,
        S('Some workers lost their jobs.', 'بعض', 'العمال', 'خسروا', 'أعمالهم|acc'),
        // Said on its own, as the subject of the full answer (R-111 F-3).
        said(S('Some workers.', 'بعض', 'العمال'), 'بَعْضُ العُمّال'),
      ]),
      dictate(translateArticles),
      match(['المحلات', 'المصانع', 'روايات', 'الاستهلاك']),
      recall(electionsFourYears),
      toEnglish(
        'أَخِي يُبَرْمِجُ تَطْبِيقاتٍ لِشَرِكَةٍ أَجْنَبِيَّة',
        ['My', 'brother', 'programs', 'apps', 'for', 'a', 'foreign', 'company'],
        ['translates', 'local'],
      ),
    ],
  },
};

const l9: CourseLesson = {
  id: 'ak3-l9',
  number: 9,
  title: 'Citizens and neighbors',
  titleAr: 'مواطنون وجيران',
  goal: 'Talk about citizenship, rights and duties, and a mixed neighborhood from several points of view; give a reason with a noun such as رغبة, احتراما or حرصا; and say what people began to do with بدأ, أخذ or شرع and a present verb.',
  dialogue: [
    line(
      'Faris',
      'يا لِينا، ما مَعْنى المُواطَنَةِ في رَأْيِكِ؟',
      'yā Līnā, mā maʿnā l-muwāṭanati fī raʾyiki?',
      'Lina, what does citizenship mean, in your view?',
    ),
    line(
      'Lina',
      'هِيَ حُقُوقٌ وَواجِباتٌ مُتَساوِيَةٌ لِكُلِّ المُواطِنِين، مَهْما كانَ دِينُهُمْ أَوْ لُغَتُهُم.',
      'hiya ḥuqūqun wa-wājibātun mutasāwiyatun li-kulli l-muwāṭinīn, mahmā kāna dīnuhum aw lughatuhum.',
      'It means equal rights and duties for all citizens, whatever their religion or language.',
    ),
    line('Faris', 'وَهَلْ يَتَّفِقُ الجَمِيعُ عَلى ذٰلِك؟', 'wa-hal yattafiqu l-jamīʿu ʿalā dhālik?', 'And does everyone agree on that?'),
    line(
      'Lina',
      'في المَبْدَأِ نَعَم، وَفي التَّفاصِيلِ لا. بَعْضُهُمْ يُرَكِّزُ عَلى الهُوِيَّةِ الوَطَنِيَّةِ المُشْتَرَكَة.',
      'fī l-mabdaʾi naʿam, wa-fī t-tafāṣīli lā. baʿḍuhum yurakkizu ʿalā l-huwiyyati l-waṭaniyyati l-mushtaraka.',
      'On the principle, yes; on the details, no. Some focus on a shared national identity.',
    ),
    line('Faris', 'وَغَيْرُهُم؟', 'wa-ghayruhum?', 'And the others?'),
    line(
      'Lina',
      'يُرَكِّزُ آخَرُونَ عَلى حَقِّ كُلِّ جَماعَةٍ في لُغَتِها، وَيَجْمَعُ كَثِيرُونَ بَيْنَ الرَّأْيَيْن.',
      'yurakkizu ākharūna ʿalā ḥaqqi kulli jamāʿatin fī lughatihā, wa-yajmaʿu kathīrūna bayna r-raʾyayn.',
      "Others focus on each group's right to its own language, and many hold both views at once.",
    ),
    line(
      'Faris',
      'سَمِعْتُ أَنَّكِ شارَكْتِ في مُبادَرَةٍ في حَيِّكِ.',
      'samiʿtu annaki shārakti fī mubādaratin fī ḥayyiki.',
      'I heard you took part in an initiative in your neighborhood.',
    ),
    line(
      'Lina',
      'في حَيِّنا جِيرانٌ مِنْ مُدُنٍ وَأَدْيانٍ وَلُغاتٍ مُخْتَلِفَة، فَشارَكْتُ رَغْبَةً في التَّعارُف.',
      'fī ḥayyinā jīrānun min mudunin wa-adyānin wa-lughātin mukhtalifa, fa-shāraktu raghbatan fī t-taʿāruf.',
      'Our neighbors come from different cities, religions and languages, so I joined out of a wish to get to know them.',
    ),
    line('Faris', 'وَمَاذا حَدَثَ بَعْدَ ذٰلِك؟', 'wa-mādhā ḥadatha baʿda dhālik?', 'And what happened after that?'),
    line(
      'Lina',
      'بَدَأَ الجِيرانُ يَلْتَقُونَ كُلَّ شَهْر، ثُمَّ أَخَذُوا يُنَظِّمُونَ أَنْشِطَةً لِلْأَطْفال.',
      'badaʾa l-jīrānu yaltaqūna kulla shahr, thumma akhadhū yunaẓẓimūna anshiṭatan li-l-aṭfāl.',
      'The neighbors began meeting every month, then they started organizing activities for the children.',
    ),
    line('Faris', 'وَهَلْ تَغَيَّرَ شَيْءٌ في الحَيّ؟', 'wa-hal taghayyara shayʾun fī l-ḥayy?', 'And has anything changed in the neighborhood?'),
    line(
      'Lina',
      'شَرَعَ النّاسُ يَتَعاوَنُونَ أَكْثَر، وَصارُوا يَحْضُرُونَ اجْتِماعاتِ البَلَدِيَّةِ حِرْصًا عَلى الحَيّ.',
      'sharaʿa n-nāsu yataʿāwanūna akthar, wa-ṣārū yaḥḍurūna jtimāʿāti l-baladiyyati ḥirṣan ʿalā l-ḥayy.',
      'People began to cooperate more, and now they attend town council meetings out of care for the neighborhood.',
    ),
  ],
  words: [
    'المواطنة',
    'المواطنين',
    'واجبات',
    'فرق',
    'بين',
    'أمام',
    'رسمية',
    'بدأ',
    'يلتقون',
    'شاركت',
    'المبادرة',
    'رغبة',
    'التعارف',
    'أخذ',
    'ينظمون',
    'أنشطة',
    'ندفع',
    'الضرائب',
    'احتراما',
    'شرع',
    'يتعاونون',
    'يركز',
    'الوطنية',
    'المشتركة',
    'جماعة',
    'حرصا',
  ],
  // A task line that keeps the words to use (R-101 F-5), and a cue for each of them.
  writeAbout: {
    task: 'talk about citizenship, its rights and duties and your neighborhood, give a reason with رغبة, احتراما or حرصا, and say what people began to do with بدأ, أخذ or شرع',
    cues: [
      cue('Say what rights and duties citizens have.', rightsDuties),
      cue('Say why you took part in something, with رغبة.', tookPartToKnow),
      cue('Say why people do something, with احتراما or حرصا.', taxesRespect),
      cue('Say what people in your neighborhood began to do, with بدأ, أخذ or شرع.', neighborsBegan),
    ],
  },
  parts: {
    written: [
      trace(rightsDuties),
      copy(tookPartToKnow),
      copy(neighborsBegan),
      copy(amazighOfficial),
      copy(taxesRespect),
      // The lesson teaches بدأ, أخذ and شرع as equal: each counts (40C-04).
      orAlso(
        recall(peopleCooperate),
        S('People began to cooperate more.', 'بدأ', 'الناس', 'يتعاونون', 'أكثر'),
        S('People began to cooperate more.', 'أخذ', 'الناس', 'يتعاونون', 'أكثر'),
      ),
      orAlso(
        recall(youthOrganize),
        S('Young people started organizing activities for children.', 'بدأ', 'الشباب', 'ينظمون', 'أنشطة', 'للأطفال'),
        S('Young people started organizing activities for children.', 'شرع', 'الشباب', 'ينظمون', 'أنشطة', 'للأطفال'),
      ),
    ],
    drag: [
      match(['المواطنة', 'حقوق', 'واجبات', 'المبادرة', 'الضرائب']),
      toEnglish('شارَكْتُ في المُبادَرَةِ رَغْبَةً في التَّعارُف', ['I', 'joined', 'the', 'initiative', 'to', 'meet', 'people'], ['out', 'law']),
      toArabic('We pay taxes out of respect for the law.', taxesRespect, ['حرصا', 'المواطنين']),
      toEnglish('بَدَأَ الجِيرانُ يَلْتَقُونَ كُلَّ شَهْر', ['The', 'neighbors', 'began', 'meeting', 'every', 'month'], ['week', 'stopped']),
      toArabic('People began to cooperate more.', ['شرع', 'الناس', 'يتعاونون', 'أكثر'], ['يلتقون', 'المواطنين']),
      toArabic(
        'There is no difference between citizens before the law.',
        ['لا', 'فرق', 'بين', 'المواطنين', 'أمام', 'القانون'],
        ['ليس', 'حقوق'],
      ),
      buildWord('المواطنة', ['ض', 'ث']),
    ],
    listen: [
      dictate(rightsDuties),
      dictate(amazighOfficial),
      dictate(youthOrganize),
      dictate(attendMeetings),
      respond(
        { voc: 'لِمَاذا شارَكْتِ في المُبادَرَة؟', en: 'Why did you take part in the initiative? (to a woman)' },
        'Answer as Lina: you took part out of a wish to get to know people.',
        [
          tookPartToKnow,
          S('Out of a wish to get to know people.', 'رغبة', 'في', 'التعارف'),
          S('I took part in the initiative to get to know people.', 'أنا', 'شاركت', 'في', 'المبادرة', 'رغبة', 'في', 'التعارف'),
        ],
      ),
      respond(
        { voc: 'مَاذا بَدَأَ الجِيرانُ يَفْعَلُون؟', en: 'What did the neighbors begin to do?' },
        'Answer in a full sentence: the neighbors began meeting every month.',
        [
          neighborsBegan,
          S('The neighbors began meeting every month.', 'أخذ', 'الجيران', 'يلتقون', 'كل', 'شهر'),
          S('The neighbors began meeting every month.', 'شرع', 'الجيران', 'يلتقون', 'كل', 'شهر'),
        ],
      ),
      respond(
        { voc: 'هَلْ هُناكَ فَرْقٌ بَيْنَ المُواطِنِينَ أَمامَ القانُون؟', en: 'Is there any difference between citizens before the law?' },
        'Answer with لا: there is no difference between citizens before the law.',
        [noDifference, S('No difference.', 'لا', 'فرق')],
      ),
    ],
    together: [
      dictate(sharedIdentity),
      copy(eachGroupLanguage),
      toArabic('Citizens have rights and duties.', ['للمواطنين', 'حقوق', 'وواجبات'], ['المواطنة', 'القانون']),
      respond(
        { voc: 'لِمَاذا تَدْفَعُونَ الضَّرائِب؟', en: 'Why do you pay taxes? (to a group)' },
        'Answer for the group: we pay them out of respect for the law.',
        [
          taxesRespect,
          S('Out of respect for the law.', 'احتراما', 'للقانون'),
          joinArticle(S('We pay taxes out of respect for the law.', 'نحن', 'ندفع', 'الضرائب', 'احتراما', 'للقانون')),
        ],
      ),
      recall(noDifference),
      match(['المبادرة', 'جماعة', 'رغبة', 'احتراما']),
      recall(companiesControl),
      toEnglish(
        'نَحْضُرُ الاجْتِماعاتِ حِرْصًا عَلى الحَيّ',
        ['We', 'attend', 'the', 'meetings', 'out', 'of', 'care', 'for', 'the', 'neighborhood'],
        ['fear', 'city'],
      ),
    ],
  },
};

const l10: CourseLesson = {
  id: 'ak3-l10',
  number: 10,
  title: 'A greener future',
  titleAr: 'مستقبل أخضر',
  goal: 'Describe problems in the environment (water, heat, energy, waste) and what people and governments do about them, reviewing the grammar of lessons 6 to 9 on a new topic.',
  dialogue: [
    line(
      'Faris',
      'هٰذِهِ آخِرُ حَلْقَةٍ في سِلْسِلَتِنا، وَمَوْضُوعُها البِيئَة.',
      'hādhihi ākhiru ḥalqatin fī silsilatinā, wa-mawḍūʿuhā l-bīʾa.',
      'This is the last episode in our series, and its topic is the environment.',
    ),
    line(
      'Lina',
      'مَوْضُوعٌ لا يَحْتَمِلُ التَّأْجِيل. حَرارَةُ الصَّيْفِ تَرْتَفِعُ سَنَةً بَعْدَ سَنَة.',
      'mawḍūʿun lā yaḥtamilu t-taʾjīl. ḥarāratu ṣ-ṣayfi tartafiʿu sanatan baʿda sana.',
      'A topic that cannot wait. Summer heat is rising year after year.',
    ),
    line(
      'Faris',
      'وَالمِياه؟ يُقالُ إِنَّ مِنْطَقَتَنا مِنْ أَفْقَرِ مَناطِقِ العالَمِ في المِياه.',
      'wa-l-miyāh? yuqālu inna minṭaqatanā min afqari manāṭiqi l-ʿālami fī l-miyāh.',
      'And water? It is said that our region is one of the poorest in the world in water.',
    ),
    line(
      'Lina',
      'صَحِيح، وَلِذٰلِكَ يَجِبُ أَنْ نُحافِظَ عَلى كُلِّ قَطْرَة.',
      'ṣaḥīḥ, wa-li-dhālika yajibu an nuḥāfiẓa ʿalā kulli qaṭra.',
      'True, and that is why we must save every drop.',
    ),
    line(
      'Faris',
      'وَمَاذا عَنِ الطّاقَة؟ أَرى أَلْواحًا شَمْسِيَّةً عَلى سُطُوحٍ كَثِيرَة.',
      'wa-mādhā ʿani ṭ-ṭāqa? arā alwāḥan shamsiyyatan ʿalā suṭūḥin kathīra.',
      'And what about energy? I see solar panels on a lot of roofs.',
    ),
    line(
      'Lina',
      'نَعَم، الطّاقَةُ الشَّمْسِيَّةُ تَنْتَشِرُ انْتِشارًا سَرِيعًا، وَفي المَغْرِبِ مَحَطّاتٌ شَمْسِيَّةٌ كَبِيرَةٌ جِدًّا.',
      'naʿam, aṭ-ṭāqatu sh-shamsiyyatu tantashiru ntishāran sarīʿan, wa-fī l-maghribi maḥaṭṭātun shamsiyyatun kabīratun jiddan.',
      'Yes, solar energy is spreading fast, and Morocco has some very large solar plants.',
    ),
    line(
      'Faris',
      'وَنَحْنُ في الإِذاعَةِ بَدَأْنا نُرَكِّبُ أَلْواحًا عَلى السَّطْحِ هٰذا الشَّهْر!',
      'wa-naḥnu fī l-idhāʿati badaʾnā nurakkibu alwāḥan ʿalā s-saṭḥi hādhā sh-shahr!',
      'And here at the station we started putting panels on the roof this month!',
    ),
    line(
      'Lina',
      'رائِع! وَأَنا أَخَذْتُ أَفْصِلُ النُّفاياتِ في البَيْتِ لِإِعادَةِ التَّدْوِير.',
      'rāʾiʿ! wa-anā akhadhtu afṣilu n-nufāyāti fī l-bayti li-iʿādati t-tadwīr.',
      "Great! And I've started sorting the waste at home for recycling.",
    ),
    line('Faris', 'هَلْ تَكْفِي هٰذِهِ الخُطُواتُ الصَّغِيرَة؟', 'hal takfī hādhihi l-khuṭuwātu ṣ-ṣaghīra?', 'Are these small steps enough?'),
    line(
      'Lina',
      'وَحْدَها، لا. يَرى بَعْضُ الخُبَراءِ أَنَّ الحُكُوماتِ وَالمَصانِعَ هِيَ المَسْؤُولَةُ الأُولى.',
      'waḥdahā, lā. yarā baʿḍu l-khubarāʾi anna l-ḥukūmāti wa-l-maṣāniʿa hiya l-masʾūlatu l-ūlā.',
      'On their own, no. Some experts think governments and factories carry the main responsibility.',
    ),
    line(
      'Faris',
      'وَما رِسالَتُكِ الأَخِيرَةُ لِلْمُسْتَمِعِين؟',
      'wa-mā risālatuki l-akhīratu li-l-mustamiʿīn?',
      'And what is your last message for the listeners?',
    ),
    line(
      'Lina',
      'أَنْ نُفَكِّرَ في الأَجْيالِ القادِمَة، حِرْصًا عَلى أَرْضٍ نَعِيشُ عَلَيْها جَمِيعًا.',
      'an nufakkira fī l-ajyāli l-qādima, ḥirṣan ʿalā arḍin naʿīshu ʿalayhā jamīʿan.',
      'That we think of future generations, out of care for the earth we all live on.',
    ),
  ],
  words: [
    'البيئة',
    'التلوث',
    'المدن',
    'الطاقة',
    'الشمسية',
    'تنتشر',
    'انتشارا',
    'سريعا',
    'ألواح',
    'السطح',
    'نركب',
    'أفصل',
    'النفايات',
    'نحافظ',
    'قطرة',
    'نزرع',
    'الأشجار',
    'ترتفع',
    'المنطقة',
    'إعادة التدوير',
    'الأجيال',
    'القادمة',
    'المناخ',
    'يتغير',
    'الإذاعة',
    'الخبراء',
    'الحكومات',
  ],
  parts: {
    written: [
      trace(climateChanging),
      copy(saveEveryDrop),
      copy(solarSpreading),
      copy(pollutionCities),
      copy(sortWaste),
      recall(recyclingImportant),
      recall(waterScarce),
    ],
    drag: [
      match(['البيئة', 'التلوث', 'الطاقة', 'النفايات', 'المناخ']),
      toArabic('Solar energy is spreading fast.', solarSpreading, ['ترتفع', 'المياه']),
      toEnglish('يَجِبُ أَنْ نُحافِظَ عَلى كُلِّ قَطْرَةِ مَاء', ['We', 'must', 'save', 'every', 'drop', 'of', 'water'], ['energy', 'waste']),
      toArabic('I sort the waste at home.', sortWaste, ['نزرع', 'السطح']),
      toEnglish(
        'بَدَأْنا نُرَكِّبُ أَلْواحًا شَمْسِيَّةً عَلى السَّطْح',
        ['We', 'started', 'putting', 'solar', 'panels', 'on', 'the', 'roof'],
        ['trees', 'stopped'],
      ),
      match(['تغيرت', 'سيطر', 'المواطنة', 'الانتخابات'], 'Words from lessons 6 to 9.'),
      buildWord('البيئة', ['ث', 'ن']),
    ],
    listen: [
      dictate(pollutionCities),
      dictate(tempRises),
      dictate(futureGenerations),
      respond(
        { voc: 'مَاذا تَفْعَلِينَ في البَيْتِ مِنْ أَجْلِ البِيئَة؟', en: 'What do you do at home for the environment? (to a woman)' },
        'Answer as Lina, in a full sentence: you sort the waste at home.',
        [sortWaste, joinArticle(S('I sort the waste at home.', 'أنا', 'أفصل', 'النفايات', 'في', 'البيت'))],
      ),
      respond({ voc: 'كَيْفَ تَنْتَشِرُ الطّاقَةُ الشَّمْسِيَّة؟', en: 'How is solar energy spreading?' }, 'Answer that it is spreading fast.', [
        solarSpreading,
        S('Quickly.', 'بسرعة'),
        S('Solar energy is spreading fast.', 'الطاقة', 'الشمسية', 'تنتشر', 'انتشارا', 'سريعا'),
        S('It is spreading fast.', 'تنتشر', 'انتشارا', 'سريعا'),
        S('Fast.', 'انتشارا', 'سريعا'),
        joinArticle(S('Solar energy is spreading fast.', 'تنتشر', 'الطاقة', 'الشمسية', 'بسرعة')),
        S('Solar energy is spreading fast.', 'الطاقة', 'الشمسية', 'تنتشر', 'بسرعة'),
        S('It is spreading fast.', 'تنتشر', 'بسرعة'),
      ]),
      respond(
        { voc: 'لِمَاذا تَزْرَعُونَ الأَشْجار؟', en: 'Why do you plant trees? (to a group)' },
        'Answer for the group: we plant them out of care for the environment.',
        [
          plantTrees,
          S('Out of care for the environment.', 'حرصا', 'على', 'البيئة'),
          joinArticle(S('We plant trees out of care for the environment.', 'نحن', 'نزرع', 'الأشجار', 'حرصا', 'على', 'البيئة')),
        ],
      ),
      respond(
        { voc: 'هَلِ المِياهُ كَثِيرَةٌ في المِنْطَقَة؟', en: 'Is there plenty of water in the region?' },
        'Answer no, in a full sentence: water is scarce in the region.',
        [waterScarce, S('No, water is scarce in the region.', 'لا', 'المياه', 'قليلة', 'في', 'المنطقة')],
      ),
    ],
    together: [
      dictate(saveEveryDrop),
      toArabic('We think of future generations.', ['نفكر', 'في', 'الأجيال', 'القادمة'], ['نزرع', 'المدن']),
      respond(
        { voc: 'مَاذا بَدَأْتُمْ تَفْعَلُونَ في الإِذاعَة؟', en: 'What did you start doing at the station? (to a group)' },
        'Answer for the group, in a full sentence: we started putting solar panels on the roof.',
        [beganPanels, S('We started putting solar panels on the roof.', 'نحن', 'بدأنا', 'نركب', 'ألواحا', 'شمسية', 'على', 'السطح')],
      ),
      dictate(plantTrees),
      match(['قطرة', 'السطح', 'الأشجار', 'الخبراء']),
      orAlso(
        recall(neighborsBegan),
        S('The neighbors began meeting every month.', 'أخذ', 'الجيران', 'يلتقون', 'كل', 'شهر'),
        S('The neighbors began meeting every month.', 'شرع', 'الجيران', 'يلتقون', 'كل', 'شهر'),
      ),
      toEnglish(
        'يَرى بَعْضُ الخُبَراءِ أَنَّ الحُكُوماتِ هِيَ المَسْؤُولَةُ الأُولى',
        ['Some', 'experts', 'think', 'governments', 'are', 'mainly', 'responsible'],
        ['never', 'factories'],
      ),
      recall(treesInCities),
    ],
  },
};

export const LESSONS_AK3B: CourseLesson[] = [l6, l7, l8, l9, l10];
