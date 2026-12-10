import { buildWord, copy, dictate, joinArticle, match, recall, respond, S, toArabic, toEnglish, trace } from './build';
import type { CourseLesson, DialogueLine } from './types';

/**
 * Following Al-Kitaab Part Two (third edition), lessons 6 to 10: the same topics and grammar
 * in the same order (migration, doubled verbs, hundreds, thousands and years, the accusative,
 * to give and to choose; travel, the passive, feminine plurals and numbers with nouns; holidays,
 * participles, and verb forms III and VI; the media, weak verbs, kaana's sisters, long idafa
 * chains, and the uses of ما; universities, ذو and ذات, verbs ending in a vowel, إنّ and its
 * sisters, the passive, and to see).
 * The conversations, characters, and exercises are original to Qalam, not taken from the book.
 * Two cousins carry the conversations: Yusuf, who moved from Amman to Boston to study, and
 * Nadia, a journalism student in Amman.
 */

const line = (speaker: 'Yusuf' | 'Nadia', voc: string, tr: string, en: string): DialogueLine => ({
  speaker,
  gender: speaker === 'Yusuf' ? 'm' : 'f',
  voc,
  tr,
  en,
});

// Lesson 6: migration
const someEmigrate = joinArticle(
  S('Some people emigrate because of war or poverty.', 'يهاجر', 'بعض', 'الناس', 'بسبب', 'الحرب', 'أو', 'الفقر'),
);
const grandfatherLeft = S(
  "My grandfather left the village because he didn't find work.",
  'ترك',
  'جدي',
  'القرية',
  'لأنه',
  'لم',
  'يجد',
  'عملا',
);
const uncleTwentyYears = S('My uncle lived in Canada for twenty years.', 'عاش', 'عمي', 'في', 'كندا', 'عشرين', 'عاما');
const thousandsEveryYear = S('Thousands of people emigrate every year.', 'يهاجر', 'آلاف', 'الناس', 'كل', 'عام');
const grandfatherGaveHouse = S('My grandfather gave my father his house in the village.', 'أعطى', 'جدي', 'أبي', 'بيته', 'في', 'القرية');
const thousandInVillage = S('A thousand people live in the village.', 'يسكن', 'في', 'القرية', 'ألف', 'شخص');
const hundredsOfStudents = S('Hundreds of students emigrate every year.', 'يهاجر', 'مئات', 'الطلاب', 'كل', 'عام');
const choseBecauseUni = S('Because the university there is excellent.', 'لأن', 'الجامعة', 'هناك', 'ممتازة');
const missHomeland = S('I miss the homeland.', 'أشتاق', 'إلى', 'الوطن');
const lifeAwayHard = S('Life away from home is hard.', 'الحياة', 'في', 'الغربة', 'صعبة');
const reasonsMany = S('The reasons for migration are many.', 'أسباب', 'الهجرة', 'كثيرة');
const unemploymentHigh = S('Unemployment is high in the village.', 'البطالة', 'عالية', 'في', 'القرية');
const havePassport = S('I have a passport.', 'عندي', 'جواز سفر');
const haveVisa = S('I have a visa.', 'عندي', 'تأشيرة');
const hundredBooks = S('I have a hundred books.', 'عندي', 'مئة', 'كتاب');
const lovedBoston = joinArticle(S('I loved Boston from the first day.', 'أحببت', 'بوسطن', 'من', 'اليوم', 'الأول'));
const grandfatherKeptWorking = S('My grandfather kept on working.', 'استمر', 'جدي', 'في', 'العمل');
const heEmigratedCanada = S('He emigrated to Canada.', 'هاجر', 'إلى', 'كندا');

// Lesson 7: travel
const bornTangier = S('Ibn Battuta was born in the city of Tangier.', 'ولد|pass', 'ابن', 'بطوطة', 'في', 'مدينة', 'طنجة');
const fourCitiesTenDays = S('We visited four cities in ten days.', 'زرنا', 'أربع', 'مدن', 'في', 'عشرة', 'أيام');
const translatedMany = S('The book was translated into many languages.', 'ترجم|pass', 'الكتاب', 'إلى', 'لغات', 'كثيرة');
const readManyCountries = S('The book is read in many countries today.', 'يقرأ|pass', 'الكتاب', 'في', 'بلاد', 'كثيرة', 'اليوم');
const flewSixHours = S('We flew for six hours.', 'سافرنا', 'بالطائرة', 'ست', 'ساعات');
const bornAmman = S('I was born in Amman.', 'ولدت', 'في', 'عمان');
const writtenFez = S('The book was written in Fez.', 'كتب|pass', 'الكتاب', 'في', 'فاس');
const threeLanguages = S('I speak three languages.', 'أتكلم', 'ثلاث', 'لغات');
const tripTenHours = S('The trip is ten hours.', 'الرحلة', 'عشر', 'ساعات');
const tripOrganized = joinArticle(S('The trip was well organized.', 'نظمت|pass', 'الرحلة', 'جيدا'));
const mapMorocco = S('I have a map of Morocco.', 'عندي', 'خريطة', 'المغرب');
const boughtCopy = joinArticle(S('I bought a copy of the book.', 'اشتريت', 'نسخة', 'من', 'الكتاب'));
const ticketAndBag = S('I bought a ticket and a small bag.', 'اشتريت', 'تذكرة', 'وحقيبة', 'صغيرة');
const niceHotel = S('This is a nice hotel.', 'هذا', 'فندق', 'جميل');
const planeBig = S('The plane is big.', 'الطائرة', 'كبيرة');
const visitedFourCities = S('We visited four cities.', 'زرنا', 'أربع', 'مدن');

// Lesson 8: holidays and celebrations
const exchangeSweets = S('We exchange sweets with the neighbors on the holiday.', 'نتبادل', 'الحلويات', 'مع', 'الجيران', 'في', 'العيد');
const helpMotherKitchen = S('I help my mother in the kitchen before the holiday.', 'أساعد', 'أمي', 'في', 'المطبخ', 'قبل', 'العيد');
const fastDawnSunset = joinArticle(S('People fast from dawn until sunset.', 'يصوم', 'الناس', 'من', 'الفجر', 'إلى', 'غروب', 'الشمس'));
const cookiesKnownJordan = S('Holiday cookies are well known in Jordan.', 'كعك', 'العيد', 'معروف', 'في', 'الأردن');
const celebrateThreeDays = S('People celebrate the holiday for three days.', 'يحتفل', 'الناس', 'بالعيد', 'ثلاثة', 'أيام');
const amazighNewYear = S('The Amazigh new year is in January.', 'رأس السنة', 'الأمازيغية', 'في', 'يناير');
const fastingToday = S("I'm fasting today. (a man speaking)", 'أنا', 'صائم', 'اليوم');
const happyHolidays = S('Happy holidays! (to a man)', 'كل عام وأنت بخير');
const famousRestaurant = S('This is a famous restaurant.', 'هذا', 'مطعم', 'مشهور');
const niceGift = S('This is a beautiful gift.', 'هذه', 'هدية', 'جميلة');
const iftarTogether = S('We have iftar together.', 'نتناول', 'الإفطار', 'معا');
const brotherTakesPart = S('My brother takes part in the celebration.', 'يشارك', 'أخي', 'في', 'الاحتفال');
const goingUniversity = S("I'm going to the university. (a man speaking)", 'أنا', 'ذاهب', 'إلى', 'الجامعة');
const fastingSummerHard = S('Fasting in the summer is hard.', 'الصيام', 'في', 'الصيف', 'صعب');
const easterSpring = S('Easter is in the spring.', 'عيد الفصح', 'في', 'الربيع');
const fastInRamadan = S('People fast in Ramadan.', 'يصوم', 'الناس', 'في', 'رمضان');

// Lesson 9: journalism and media
const stillReadsPaper = S('My grandfather still reads the newspaper every morning.', 'ما زال', 'جدي', 'يقرأ', 'الجريدة', 'كل', 'صباح');
const newsOnPhone = S('I read the news on my phone every day.', 'أقرأ', 'الأخبار', 'على', 'هاتفي', 'كل', 'يوم');
const newsReachesPeople = S('The news reaches people quickly.', 'يصل', 'الخبر', 'إلى', 'الناس', 'بسرعة');
const sisterJournalist = S('My sister became a journalist at a big newspaper.', 'أصبحت', 'أختي', 'صحفية', 'في', 'جريدة', 'كبيرة');
const libraryMidnight = S('The library is open until midnight.', 'المكتبة', 'مفتوحة', 'حتى', 'منتصف الليل');
const newsImportant = S('This news is important.', 'هذا', 'الخبر', 'مهم');
const notPolitical = S('This is not political news.', 'هذا', 'ليس', 'خبرا', 'سياسيا');
const internshipPaper = S('I have an internship at a newspaper.', 'عندي', 'تدريب', 'في', 'جريدة');
const whatLovelyNews = S('What lovely news!', 'ما أجمل', 'هذا', 'الخبر');
const studyMedia = S('I study media at the university.', 'أدرس', 'الإعلام', 'في', 'الجامعة');
const didntReadPaper = S("I didn't read the newspaper today.", 'ما|not', 'قرأت', 'الجريدة', 'اليوم');
const journalismHard = S('Journalism is hard work.', 'الصحافة', 'عمل', 'صعب');
const dontUnderstandWhat = S("I don't understand what he says.", 'لا', 'أفهم', 'ما', 'يقول');
const brotherStillStudent = S('My brother is still a student.', 'ما زال', 'أخي', 'طالبا');
const editorBusy = S('The editor in chief is busy.', 'رئيس التحرير', 'مشغول');
const newsOnPhoneShort = S('I read the news on my phone.', 'أقرأ', 'الأخبار', 'على', 'هاتفي');

// Lesson 10: education and universities
const acceptedCairo = S(
  "I was accepted into the master's program at Cairo University.",
  'قبلت|pass',
  'في',
  'برنامج',
  'الماجستير',
  'في',
  'جامعة',
  'القاهرة',
);
const fatherThinksEducation = S('My father thinks that education is very important.', 'يرى', 'أبي', 'أن|that', 'التعليم', 'مهم', 'جدا');
const arabicTaughtMany = S(
  'Arabic is taught at many universities in America.',
  'تدرس|pass',
  'العربية',
  'في',
  'جامعات',
  'كثيرة',
  'في',
  'أمريكا',
);
const wantDoctorate = S('I want to study for a doctorate in Boston.', 'أريد', 'أن', 'أدرس', 'الدكتوراه', 'في', 'بوسطن');
const wishAbroad = S('I wish I could study at a university abroad.', 'ليتني', 'أدرس', 'في', 'جامعة', 'في', 'الخارج');
const professorExperience = S('My professor is a man of long experience.', 'أستاذي', 'رجل', 'ذو', 'خبرة', 'طويلة');
const cairoUniHistory = S('Cairo University has a long history.', 'جامعة', 'القاهرة', 'ذات', 'تاريخ', 'طويل');
const tuitionExpensive = S('Tuition is expensive.', 'الرسوم الدراسية', 'غالية');
const campusBeautiful = S('The campus is very beautiful.', 'الحرم الجامعي', 'جميل', 'جدا');
const examsEnded = joinArticle(S('The exams ended last week.', 'انتهت', 'الامتحانات', 'الأسبوع', 'الماضي'));
const classesEndFour = S('Classes end at four.', 'تنتهي', 'المحاضرات', 'الساعة', 'الرابعة');
const seeProfessor = S('I will see the professor tomorrow.', 'سأرى', 'الأستاذ', 'غدا');
const sawCampus = S('I saw the lecture hall.', 'رأيت', 'القاعة');
const programTaught = S("The master's program is taught in Arabic.", 'يدرس|pass', 'برنامج', 'الماجستير', 'بالعربية');
const acceptedCairoShort = S('I was accepted at Cairo University.', 'قبلت|pass', 'في', 'جامعة', 'القاهرة');

const l6: CourseLesson = {
  id: 'ak2-l6',
  number: 6,
  title: 'Leaving home',
  titleAr: 'لماذا يهاجر الناس',
  goal: 'Say why people move abroad and what life away from home is like, give years and large numbers with مئة and ألف, and use doubled verbs such as أحببت and استمررت.',
  dialogue: [
    line(
      'Nadia',
      'يا يُوسُف، أَكْتُبُ بَحْثًا عَنِ الهِجْرَة. لِماذا هاجَرَ جَدُّنا إِلى عَمّان؟',
      'yā Yūsuf, aktubu baḥthan ʿani l-hijra. limādhā hājara jaddunā ilā ʿammān?',
      "Yusuf, I'm writing a paper on migration. Why did our grandfather move to Amman?",
    ),
    line(
      'Yusuf',
      'هاجَرَ عامَ أَلْفٍ وَتِسْعِمِئَةٍ وَخَمْسَةٍ وَسِتِّين، لِأَنَّهُ لَمْ يَجِدْ عَمَلًا في القَرْيَة.',
      'hājara ʿāma alfin wa-tisʿimiʾatin wa-khamsatin wa-sittīn, li-annahu lam yajid ʿamalan fī l-qarya.',
      "He moved in 1965, because he couldn't find work in the village.",
    ),
    line('Nadia', 'وَعَمُّنا؟ لِماذا اخْتارَ كَنَدا؟', 'wa-ʿammunā? limādhā khtāra kanadā?', 'And our uncle? Why did he choose Canada?'),
    line(
      'Yusuf',
      'كانَتِ البَطالَةُ عالِيَةً، وَأَعْطَتْهُ شَرِكَةٌ في تُورُنْتُو عَمَلًا جَيِّدًا.',
      'kānati l-baṭālatu ʿāliyatan, wa-aʿṭathu sharikatun fī tūrūntū ʿamalan jayyidan.',
      'Unemployment was high, and a company in Toronto gave him a good job.',
    ),
    line('Nadia', 'وَأَنْتَ؟ لِماذا اخْتَرْتَ بُوسْطُن؟', 'wa-anta? limādhā khtarta būsṭun?', 'And you? Why did you choose Boston?'),
    line(
      'Yusuf',
      'لِلدِّراسَة. أَعْطَتْنِي الجامِعَةُ مِنْحَةً، فَقَرَّرْتُ أَنْ أُسافِر.',
      'li-d-dirāsa. aʿṭatnī l-jāmiʿatu minḥatan, fa-qarrartu an usāfir.',
      'To study. The university gave me a scholarship, so I decided to go.',
    ),
    line(
      'Nadia',
      'كَيْفَ الحَياةُ في الغُرْبَة؟ هَلْ تَشْتاقُ إِلى عَمّان؟',
      'kayfa l-ḥayātu fī l-ghurba? hal tashtāqu ilā ʿammān?',
      'What is life away from home like? Do you miss Amman?',
    ),
    line(
      'Yusuf',
      'أَحْبَبْتُ بُوسْطُنَ مِنَ اليَوْمِ الأَوَّل، لٰكِنِّي أَشْتاقُ إِلى أَهْلِي كَثِيرًا.',
      'aḥbabtu būsṭuna mina l-yawmi l-awwal, lākinnī ashtāqu ilā ahlī kathīran.',
      'I loved Boston from the first day, but I miss my family a lot.',
    ),
    line('Nadia', 'وَاللُّغَة؟ هَلْ كانَتْ مُشْكِلَة؟', 'wa-l-lugha? hal kānat mushkila?', 'And the language? Was it a problem?'),
    line(
      'Yusuf',
      'في البِدايَة، نَعَم. لٰكِنِّي اسْتَمْرَرْتُ في الدِّراسَة، وَالآنَ أَتَكَلَّمُ بِسُهُولَة.',
      'fī l-bidāya, naʿam. lākinnī stamrartu fī d-dirāsa, wa-l-āna atakallamu bi-suhūla.',
      'At first, yes. But I kept on studying, and now I speak easily.',
    ),
    line(
      'Nadia',
      'مَرَّتْ ثَلاثُ سَنَواتٍ بِسُرْعَة! سَأَكْتُبُ قِصَّتَكَ في بَحْثِي.',
      'marrat thalāthu sanawātin bi-surʿa! sa-aktubu qiṣṣataka fī baḥthī.',
      'Three years went by fast! I will put your story in my paper.',
    ),
  ],
  words: [
    'الهجرة',
    'هاجر',
    'يهاجر',
    'أسباب',
    'بسبب',
    'الوطن',
    'القرية',
    'ترك',
    'البطالة',
    'الحرب',
    'الفقر',
    'جواز سفر',
    'تأشيرة',
    'مئة',
    'ألف',
    'مئات',
    'آلاف',
    'عام',
    'عاما',
    'أعطى',
    'اختار',
    'اخترت',
    'استمر',
    'استمررت',
    'أحببت',
  ],
  parts: {
    written: [
      copy(someEmigrate),
      trace(missHomeland),
      copy(thousandsEveryYear),
      copy(lifeAwayHard),
      copy(hundredBooks),
      recall(heEmigratedCanada),
      recall(lovedBoston),
    ],
    drag: [
      match(['الهجرة', 'الوطن', 'الحرب', 'الفقر', 'البطالة']),
      match(['مئة', 'ألف', 'مئات', 'آلاف'], 'Match the numbers.'),
      toArabic('My uncle lived in Canada for twenty years.', ['عاش', 'عمي', 'في', 'كندا', 'عشرين', 'عاما'], ['عشرون', 'عام']),
      toArabic('He chose Canada.', ['اختار', 'كندا'], ['اخترت', 'بوسطن']),
      toEnglish('أَعْطى جَدِّي أَبِي بَيْتَه', ['My', 'grandfather', 'gave', 'my', 'father', 'his', 'house'], ['mother', 'left']),
      toArabic('Thousands of people emigrate every year.', ['يهاجر', 'آلاف', 'الناس', 'كل', 'عام'], ['مئة', 'هاجر']),
      buildWord('تأشيرة', ['ث', 'ب']),
    ],
    listen: [
      dictate(missHomeland),
      dictate(unemploymentHigh),
      dictate(hundredsOfStudents),
      respond(
        { voc: 'لِماذا اخْتَرْتَ بُوسْطُن؟', en: 'Why did you choose Boston? (to a man)' },
        'Answer that you chose it because the university there is excellent.',
        [
          choseBecauseUni,
          S('I chose Boston because the university there is excellent.', 'اخترت', 'بوسطن', 'لأن', 'الجامعة', 'هناك', 'ممتازة'),
          S('I chose Boston because the university there is excellent.', 'أنا', 'اخترت', 'بوسطن', 'لأن', 'الجامعة', 'هناك', 'ممتازة'),
        ],
      ),
      respond(
        { voc: 'هَلْ عِنْدَكَ جَوازُ سَفَر؟', en: 'Do you have a passport? (to a man)' },
        'Answer yes, in a full sentence: you have a passport.',
        [havePassport, S('Yes, I have a passport.', 'نعم', 'عندي', 'جواز سفر')],
      ),
      respond({ voc: 'هَلْ عِنْدَكَ تَأْشِيرَة؟', en: 'Do you have a visa? (to a man)' }, 'Answer yes, in a full sentence: you have a visa.', [
        haveVisa,
        S('Yes, I have a visa.', 'نعم', 'عندي', 'تأشيرة'),
      ]),
      respond({ voc: 'كَيْفَ الحَياةُ في الغُرْبَة؟', en: 'What is life away from home like?' }, 'Answer that life away from home is hard.', [
        lifeAwayHard,
        S('Life is hard.', 'الحياة', 'صعبة'),
        S('Hard.', 'صعبة'),
      ]),
    ],
    together: [
      dictate(grandfatherLeft),
      recall(reasonsMany),
      toArabic('I kept on studying.', ['استمررت', 'في', 'الدراسة'], ['استمر', 'العمل']),
      respond(
        { voc: 'كَمْ عامًا عاشَ عَمُّكَ في كَنَدا؟', en: 'How many years did your uncle live in Canada? (to a man)' },
        'Answer that your uncle lived there for twenty years.',
        [
          uncleTwentyYears,
          S('Twenty years.', 'عشرين', 'عاما'),
          S('My uncle lived in Canada for twenty years.', 'عمي', 'عاش', 'في', 'كندا', 'عشرين', 'عاما'),
          S('He lived in Canada for twenty years.', 'عاش', 'في', 'كندا', 'عشرين', 'عاما'),
        ],
      ),
      dictate(grandfatherGaveHouse),
      match(['أعطى', 'اختار', 'ترك', 'أحببت']),
      recall(thousandInVillage),
      copy(grandfatherKeptWorking),
      recall(S('I study Arabic at the university.', 'أدرس', 'العربية', 'في', 'الجامعة')),
    ],
  },
};

const l7: CourseLesson = {
  id: 'ak2-l7',
  number: 7,
  title: 'On the road',
  titleAr: 'رحلات بعيدة',
  goal: 'Tell the story of a trip, say what was done with the passive (وُلِدَ, كُتِبَ, يُقْرَأُ), count things with the right number form, and use feminine plurals such as لغات and ساعات.',
  dialogue: [
    line(
      'Yusuf',
      'أَهْلًا يا نادِيَة! كَيْفَ كانَتْ رِحْلَتُكِ إِلى المَغْرِب؟',
      'ahlan yā Nādiya! kayfa kānat riḥlatuki ilā l-maghrib?',
      'Hi Nadia! How was your trip to Morocco?',
    ),
    line(
      'Nadia',
      'رائِعَة! نُظِّمَتِ الرِّحْلَةُ جَيِّدًا، وَزُرْنا أَرْبَعَ مُدُنٍ في عَشَرَةِ أَيّام.',
      'rāʾiʿa! nuẓẓimati r-riḥlatu jayyidan, wa-zurnā arbaʿa mudunin fī ʿasharati ayyām.',
      'Wonderful! The trip was well organized, and we visited four cities in ten days.',
    ),
    line('Yusuf', 'وَأَيُّ مَدِينَةٍ أَعْجَبَتْكِ أَكْثَر؟', 'wa-ayyu madīnatin aʿjabatki akthar?', 'And which city did you like most?'),
    line(
      'Nadia',
      'طَنْجَة. هُناكَ وُلِدَ ابْنُ بَطُّوطَة، الرَّحّالَةُ المَشْهُور.',
      'ṭanja. hunāka wulida bnu baṭṭūṭa, ar-raḥḥālatu l-mashhūr.',
      'Tangier. That is where Ibn Battuta, the famous traveler, was born.',
    ),
    line('Yusuf', 'سَمِعْتُ عَنْه. كَمْ سَنَةً سافَر؟', 'samiʿtu ʿanh. kam sanatan sāfar?', 'I have heard of him. How many years did he travel?'),
    line(
      'Nadia',
      'سافَرَ نَحْوَ ثَلاثِينَ عامًا، وَزارَ عَشَراتِ البُلْدان.',
      'sāfara naḥwa thalāthīna ʿāman, wa-zāra ʿasharāti l-buldān.',
      'He traveled for about thirty years and visited dozens of countries.',
    ),
    line('Yusuf', 'وَهَلْ كَتَبَ عَنْ رِحْلاتِه؟', 'wa-hal kataba ʿan riḥlātih?', 'And did he write about his journeys?'),
    line(
      'Nadia',
      'لا، رَواها لِكاتِبٍ في فَاس، وَكُتِبَتْ في كِتابٍ واحِد.',
      'lā, rawāhā li-kātibin fī fās, wa-kutibat fī kitābin wāḥid.',
      'No, he told them to a writer in Fez, and they were written down in one book.',
    ),
    line('Yusuf', 'وَهَلْ يُقْرَأُ الكِتابُ اليَوْم؟', 'wa-hal yuqraʾu l-kitābu l-yawm?', 'And is the book read today?'),
    line(
      'Nadia',
      'نَعَم، وَتُرْجِمَ إِلى لُغاتٍ كَثِيرَة. اِشْتَرَيْتُ نُسْخَةً في طَنْجَة!',
      'naʿam, wa-turjima ilā lughātin kathīra. ishtaraytu nuskhatan fī ṭanja!',
      'Yes, and it has been translated into many languages. I bought a copy in Tangier!',
    ),
    line(
      'Yusuf',
      'رائِع! سَأَقْرَؤُهُ في الصَّيْف، قَبْلَ رِحْلَتِي إِلى تُونِس.',
      'rāʾiʿ! sa-aqraʾuhu fī ṣ-ṣayf, qabla riḥlatī ilā tūnis.',
      "Great! I'll read it in the summer, before my trip to Tunisia.",
    ),
  ],
  words: [
    'رحلة',
    'رحلات',
    'الرحالة',
    'زرنا',
    'مدن',
    'أيام',
    'كم',
    'ثلاث',
    'أربع',
    'عشرة',
    'عشر',
    'ساعات',
    'لغات',
    'ولدت',
    'ولد|pass',
    'كتب|pass',
    'ترجم|pass',
    'يقرأ|pass',
    'نظمت|pass',
    'الطائرة',
    'فندق',
    'حقيبة',
    'تذكرة',
    'خريطة',
    'نسخة',
    'المغرب',
    'طنجة',
  ],
  parts: {
    written: [
      copy(bornTangier),
      trace(bornAmman),
      copy(threeLanguages),
      copy(mapMorocco),
      copy(writtenFez),
      recall(tripTenHours),
      recall(niceHotel),
      recall(tripOrganized),
    ],
    drag: [
      match(['رحلة', 'الطائرة', 'فندق', 'حقيبة', 'تذكرة']),
      toArabic('We visited four cities in ten days.', ['زرنا', 'أربع', 'مدن', 'في', 'عشرة', 'أيام'], ['أربعة', 'عشر']),
      toArabic('I speak three languages.', ['أتكلم', 'ثلاث', 'لغات'], ['ثلاثة', 'لغة']),
      toEnglish('تُرْجِمَ الكِتابُ إِلى لُغاتٍ كَثِيرَة', ['The', 'book', 'was', 'translated', 'into', 'many', 'languages'], ['wrote', 'one']),
      toArabic('The book was written in Fez.', ['كتب|pass', 'الكتاب', 'في', 'فاس'], ['طنجة', 'يقرأ|pass']),
      match(['ساعات', 'لغات', 'رحلات', 'مدن']),
      buildWord('خريطة', ['ح', 'ظ']),
    ],
    listen: [
      dictate(boughtCopy),
      dictate(tripTenHours),
      dictate(readManyCountries),
      dictate(flewSixHours),
      respond({ voc: 'أَيْنَ وُلِدْتَ؟', en: 'Where were you born? (to a man)' }, 'Answer that you were born in Amman.', [
        bornAmman,
        S('In Amman.', 'في', 'عمان'),
        S('I was born in Amman.', 'أنا', 'ولدت', 'في', 'عمان'),
      ]),
      respond({ voc: 'كَمْ لُغَةً تَتَكَلَّم؟', en: 'How many languages do you speak? (to a man)' }, 'Answer that you speak three languages.', [
        threeLanguages,
        S('Three languages.', 'ثلاث', 'لغات'),
        S('I speak three languages.', 'أنا', 'أتكلم', 'ثلاث', 'لغات'),
      ]),
      respond({ voc: 'أَيْنَ كُتِبَ الكِتاب؟', en: 'Where was the book written?' }, 'Answer that the book was written in Fez.', [
        writtenFez,
        S('In Fez.', 'في', 'فاس'),
        S('The book was written in Fez.', 'الكتاب', 'كتب|pass', 'في', 'فاس'),
        S('It was written in Fez.', 'كتب|pass', 'في', 'فاس'),
      ]),
    ],
    together: [
      dictate(fourCitiesTenDays),
      recall(translatedMany),
      toArabic('Ibn Battuta was born in the city of Tangier.', ['ولد|pass', 'ابن', 'بطوطة', 'في', 'مدينة', 'طنجة'], ['ولدت', 'فاس']),
      respond({ voc: 'كَمْ مَدِينَةً زُرْتُم؟', en: 'How many cities did you all visit?' }, 'Answer for the group: we visited four cities.', [
        visitedFourCities,
        S('We visited four cities.', 'نحن', 'زرنا', 'أربع', 'مدن'),
        S('Four cities.', 'أربع', 'مدن'),
      ]),
      dictate(ticketAndBag),
      copy(planeBig),
      match(['المغرب', 'طنجة', 'خريطة', 'نسخة']),
      recall(lifeAwayHard),
    ],
  },
};

const l8: CourseLesson = {
  id: 'ak2-l8',
  number: 8,
  title: 'Holidays and feasts',
  titleAr: 'أيام العيد',
  goal: 'Describe how people mark Ramadan, Eid, Easter, and the Amazigh new year, use participles such as صائم and معروف, and use verbs of forms III and VI such as أساعد and نتبادل.',
  dialogue: [
    line(
      'Nadia',
      'رَمَضانُ كَرِيم يا يُوسُف! هَلْ أَنْتَ صائِمٌ في بُوسْطُن؟',
      'ramaḍānu karīm yā Yūsuf! hal anta ṣāʾimun fī būsṭun?',
      'Happy Ramadan, Yusuf! Are you fasting in Boston?',
    ),
    line(
      'Yusuf',
      'نَعَم، أَنا صائِم. وَاليَوْمَ أَنا ذاهِبٌ إِلى إِفْطارٍ في المَرْكَزِ الإِسْلامِيّ.',
      'naʿam, anā ṣāʾim. wa-l-yawma anā dhāhibun ilā ifṭārin fī l-markazi l-islāmī.',
      "Yes, I'm fasting. And today I'm going to an iftar at the Islamic center.",
    ),
    line(
      'Nadia',
      'جَمِيل! نَحْنُ نَتَناوَلُ الإِفْطارَ عِنْدَ جَدَّتِنا كُلَّ جُمُعَة.',
      'jamīl! naḥnu natanāwalu l-ifṭāra ʿinda jaddatinā kulla jumuʿa.',
      "Nice! We have iftar at our grandmother's every Friday.",
    ),
    line(
      'Yusuf',
      'أَشْتاقُ إِلى إِفْطارِ جَدَّتِي! هَلْ تُساعِدِينَها في الطَّبْخ؟',
      'ashtāqu ilā ifṭāri jaddatī! hal tusāʿidīnahā fī ṭ-ṭabkh?',
      "I miss Grandma's iftar! Do you help her with the cooking?",
    ),
    line(
      'Nadia',
      'طَبْعًا. وَفي العِيدِ نَصْنَعُ الكَعْكَ وَنَتَبادَلُهُ مَعَ الجِيران.',
      'ṭabʿan. wa-fī l-ʿīdi naṣnaʿu l-kaʿka wa-natabādaluhu maʿa l-jīrān.',
      'Of course. And for the Eid we make cookies and swap them with the neighbors.',
    ),
    line(
      'Yusuf',
      'وَجِيرانُنا يَصْنَعُونَ المَعْمُولَ في عِيدِ الفِصْح، صَحِيح؟',
      'wa-jīrānunā yaṣnaʿūna l-maʿmūla fī ʿīdi l-fiṣḥ, ṣaḥīḥ?',
      'And our neighbors make maamoul at Easter, right?',
    ),
    line(
      'Nadia',
      'نَعَم، المَعْمُولُ مَعْرُوفٌ في العِيدِ وَفي الفِصْح. وَهُمْ يُشارِكُونَنا في كُلِّ احْتِفال.',
      'naʿam, al-maʿmūlu maʿrūfun fī l-ʿīdi wa-fī l-fiṣḥ. wa-hum yushārikūnanā fī kulli ḥtifāl.',
      'Yes, maamoul is known at both Eid and Easter. And they join us in every celebration.',
    ),
    line(
      'Yusuf',
      'في جامِعَتِي طُلّابٌ مِنْ بِلادٍ كَثِيرَة. زَمِيلِي المَغْرِبِيُّ أَمازِيغِيّ.',
      'fī jāmiʿatī ṭullābun min bilādin kathīra. zamīlī l-maghribiyyu amāzīghī.',
      'At my university there are students from many countries. My Moroccan classmate is Amazigh.',
    ),
    line(
      'Nadia',
      'هَلْ يَحْتَفِلُ بِرَأْسِ السَّنَةِ الأَمازِيغِيَّة؟',
      'hal yaḥtafilu bi-raʾsi s-sanati l-amāzīghiyya?',
      'Does he celebrate the Amazigh new year?',
    ),
    line(
      'Yusuf',
      'نَعَم، في يَنايِر. دَعانا إِلى عَشاء، وَكُلُّ الطَّعامِ كانَ مَصْنُوعًا في البَيْت.',
      'naʿam, fī yanāyir. daʿānā ilā ʿashāʾ, wa-kullu ṭ-ṭaʿāmi kāna maṣnūʿan fī l-bayt.',
      'Yes, in January. He invited us to dinner, and all the food was homemade.',
    ),
    line(
      'Nadia',
      'ما أَجْمَلَ الأَعْيادَ مَعَ الأَصْدِقاء! كُلُّ عامٍ وَأَنْتَ بِخَيْر.',
      'mā ajmala l-aʿyāda maʿa l-aṣdiqāʾ! kullu ʿāmin wa-anta bi-khayr.',
      'How lovely holidays are with friends! Happy holidays.',
    ),
  ],
  words: [
    'رمضان',
    'صائم',
    'الصيام',
    'يصوم',
    'الإفطار',
    'ذاهب',
    'الأعياد',
    'عيد الفصح',
    'رأس السنة',
    'احتفال',
    'يحتفل',
    'الجيران',
    'نتبادل',
    'نتناول',
    'أساعد',
    'يشارك',
    'معروف',
    'مصنوع',
    'مشهور',
    'الحلويات',
    'الكعك',
    'أمازيغي',
  ],
  parts: {
    written: [
      copy(exchangeSweets),
      trace(fastingToday),
      copy(happyHolidays),
      copy(famousRestaurant),
      copy(niceGift),
      recall(iftarTogether),
      recall(brotherTakesPart),
    ],
    drag: [
      match(['رمضان', 'الصيام', 'العيد', 'الجيران', 'هدية']),
      match(['معروف', 'مصنوع', 'مشهور', 'صائم', 'ذاهب'], 'Match the participles.'),
      toArabic('People fast from dawn until sunset.', fastDawnSunset, ['الإفطار', 'صائم']),
      toArabic("I'm going to the university. (a man speaking)", ['أنا', 'ذاهب', 'إلى', 'الجامعة'], ['صائم', 'من']),
      toEnglish('المَعْمُولُ مَعْرُوفٌ في الأُرْدُن', ['Maamoul', 'is', 'well', 'known', 'in', 'Jordan'], ['made', 'Egypt']),
      toArabic('Easter is in the spring.', ['عيد الفصح', 'في', 'الربيع'], ['العيد', 'الشتاء']),
      buildWord('هدية', ['ح', 'ت']),
    ],
    listen: [
      dictate(fastingSummerHard),
      dictate(cookiesKnownJordan),
      dictate(helpMotherKitchen),
      dictate(fastInRamadan),
      respond(
        { voc: 'هَلْ أَنْتَ صائِم؟', en: 'Are you fasting? (to a man)' },
        'Answer yes as a man, in a full sentence: you are fasting today.',
        [
          fastingToday,
          S("Yes, I'm fasting. (a man speaking)", 'نعم', 'أنا', 'صائم'),
          S("Yes, I'm fasting today. (a man speaking)", 'نعم', 'أنا', 'صائم', 'اليوم'),
          S("I'm fasting. (a man speaking)", 'أنا', 'صائم'),
        ],
      ),
      respond({ voc: 'إِلى أَيْنَ أَنْتَ ذاهِب؟', en: 'Where are you going? (to a man)' }, 'Answer as a man: you are going to the university.', [
        goingUniversity,
        S('To the university.', 'إلى', 'الجامعة'),
        S('Going to the university. (a man speaking)', 'ذاهب', 'إلى', 'الجامعة'),
      ]),
      respond({ voc: 'عِيدٌ سَعِيد!', en: 'Happy Eid! (said to a man)' }, 'Answer the greeting: wish him happy holidays back.', [
        happyHolidays,
      ]),
    ],
    together: [
      dictate(exchangeSweets),
      recall(celebrateThreeDays),
      toArabic('All the food was made at home.', ['كل', 'الطعام', 'كان', 'مصنوعا', 'في', 'البيت'], ['مصنوع', 'الحلويات']),
      respond({ voc: 'مَتى رَأْسُ السَّنَةِ الأَمازِيغِيَّة؟', en: 'When is the Amazigh new year?' }, 'Answer that it is in January.', [
        amazighNewYear,
        S('In January.', 'في', 'يناير'),
      ]),
      dictate(fastDawnSunset),
      copy(easterSpring),
      match(['احتفال', 'يحتفل', 'يشارك', 'أساعد']),
      recall(fourCitiesTenDays),
    ],
  },
};

const l9: CourseLesson = {
  id: 'ak2-l9',
  number: 9,
  title: 'In the news',
  titleAr: 'أخبار اليوم',
  goal: 'Talk about newspapers, news sites, and how news travels, use verbs with و or ي in the root (وصل, يصل), say "still" and "became" with ما زال and أصبح, and use ما as a question, a negation, and "what".',
  dialogue: [
    line(
      'Yusuf',
      'سَمِعْتُ أَنَّكِ بَدَأْتِ تَدْرِيبًا في جَرِيدَة! ما عَمَلُكِ هُناك؟',
      'samiʿtu annaki badaʾti tadrīban fī jarīda! mā ʿamaluki hunāk?',
      'I heard you started an internship at a newspaper! What do you do there?',
    ),
    line(
      'Nadia',
      'أَعْمَلُ في قِسْمِ أَخْبارِ المَدِينَة، وَأَكْتُبُ لِمَوْقِعِ الجَرِيدَة.',
      'aʿmalu fī qismi akhbāri l-madīna, wa-aktubu li-mawqiʿi l-jarīda.',
      "I work in the city news section, and I write for the paper's website.",
    ),
    line(
      'Yusuf',
      'أَما زالَ النّاسُ يَقْرَؤُونَ الجَرائِدَ الوَرَقِيَّة؟',
      'a-mā zāla n-nāsu yaqraʾūna l-jarāʾida l-waraqiyya?',
      'Do people still read paper newspapers?',
    ),
    line(
      'Nadia',
      'قَلِيلًا. أَصْبَحَ مُعْظَمُ القُرّاءِ يَقْرَؤُونَ الأَخْبارَ عَلى هَواتِفِهِم.',
      'qalīlan. aṣbaḥa muʿẓamu l-qurrāʾi yaqraʾūna l-akhbāra ʿalā hawātifihim.',
      'A little. Most readers now read the news on their phones.',
    ),
    line(
      'Yusuf',
      'وَكَيْفَ تَصِلُ الأَخْبارُ إِلَيْكُم بِهٰذِهِ السُّرْعَة؟',
      'wa-kayfa taṣilu l-akhbāru ilaykum bi-hādhihi s-surʿa?',
      'And how does the news reach you so fast?',
    ),
    line(
      'Nadia',
      'لَنا مُراسِلُونَ في كُلِّ مُدُنِ البَلَد. وَصَلَ خَبَرٌ مُهِمٌّ قَبْلَ ساعَة.',
      'lanā murāsilūna fī kulli muduni l-balad. waṣala khabarun muhimmun qabla sāʿa.',
      'We have reporters in every city in the country. An important story came in an hour ago.',
    ),
    line('Yusuf', 'وَما الخَبَر؟', 'wa-mā l-khabar?', "And what's the story?"),
    line(
      'Nadia',
      'لَيْسَ خَبَرًا سِياسِيًّا. صارَتِ المَكْتَبَةُ العامَّةُ مَفْتُوحَةً حَتّى مُنْتَصَفِ اللَّيْل!',
      'laysa khabaran siyāsiyyan. ṣārati l-maktabatu l-ʿāmmatu maftūḥatan ḥattā muntaṣafi l-layl!',
      "It isn't political news. The public library is now open until midnight!",
    ),
    line(
      'Yusuf',
      'ما أَجْمَلَ هٰذا الخَبَر! هَلْ كَتَبْتِهِ أَنْتِ؟',
      'mā ajmala hādhā l-khabar! hal katabtihi anti?',
      'What lovely news! Did you write it?',
    ),
    line(
      'Nadia',
      'نَعَم، لٰكِنَّ رَئِيسَ تَحْرِيرِ الجَرِيدَةِ غَيَّرَ العُنْوان.',
      'naʿam, lākinna raʾīsa taḥrīri l-jarīdati ghayyara l-ʿunwān.',
      "Yes, but the newspaper's editor in chief changed the headline.",
    ),
    line(
      'Yusuf',
      'ما قَرَأْتُهُ بَعْد. سَأَقْرَأُ ما كَتَبْتِ اللَّيْلَة.',
      'mā qaraʾtuhu baʿd. sa-aqraʾu mā katabti l-layla.',
      "I haven't read it yet. I'll read what you wrote tonight.",
    ),
    line('Nadia', 'وَلا تَنْسَ أَنْ تَكْتُبَ تَعْلِيقًا!', 'wa-lā tansa an taktuba taʿlīqan!', "And don't forget to leave a comment!"),
  ],
  words: [
    'الصحافة',
    'الإعلام',
    'جريدة',
    'الجرائد',
    'تدريب',
    'قسم',
    'أخبار',
    'موقع',
    'القراء',
    'هاتف',
    'مراسل',
    'رئيس التحرير',
    'العنوان',
    'التلفزيون',
    'تعليق',
    'سياسي',
    'وصل',
    'يصل',
    'أصبح',
    'صار',
    'ما زال',
    'ما أجمل',
    'المكتبة',
    'مفتوحة',
  ],
  parts: {
    written: [
      copy(stillReadsPaper),
      trace(newsImportant),
      copy(notPolitical),
      copy(internshipPaper),
      copy(whatLovelyNews),
      recall(studyMedia),
      recall(didntReadPaper),
    ],
    drag: [
      match(['جريدة', 'خبر', 'موقع', 'مراسل', 'العنوان']),
      match(['أصبح', 'ليس', 'ما زال', 'مفتوحة']),
      toArabic('My sister became a journalist at a big newspaper.', ['أصبحت', 'أختي', 'صحفية', 'في', 'جريدة', 'كبيرة'], ['أصبح', 'صغيرة']),
      toEnglish('رَئِيسُ تَحْرِيرِ الجَرِيدَةِ مَشْغُول', ['The', 'editor', 'in', 'chief', 'of', 'the', 'newspaper', 'is', 'busy'], ['reporter', 'open']),
      toArabic("I don't understand what he says.", ['لا', 'أفهم', 'ما', 'يقول'], ['ماذا', 'قال']),
      toArabic('The news reaches people quickly.', ['يصل', 'الخبر', 'إلى', 'الناس', 'بسرعة'], ['وصل', 'الأخبار']),
      buildWord('موقع', ['ف', 'غ']),
    ],
    listen: [
      dictate(newsOnPhone),
      dictate(journalismHard),
      dictate(libraryMidnight),
      respond({ voc: 'أَيْنَ تَقْرَأُ الأَخْبار؟', en: 'Where do you read the news? (to a man)' }, 'Answer that you read the news on your phone.', [
        newsOnPhoneShort,
        S('I read the news on my phone.', 'أنا', 'أقرأ', 'الأخبار', 'على', 'هاتفي'),
        S('On my phone.', 'على', 'هاتفي'),
      ]),
      respond({ voc: 'هَلْ هٰذا خَبَرٌ سِياسِيّ؟', en: 'Is this political news?' }, 'Answer no, in a full sentence: it is not political news.', [
        notPolitical,
        S('No, it is not political.', 'لا', 'ليس', 'سياسيا'),
        S('No, this is not political news.', 'لا', 'هذا', 'ليس', 'خبرا', 'سياسيا'),
        S('It is not political news.', 'ليس', 'خبرا', 'سياسيا'),
        S('No, it is not political news.', 'لا', 'ليس', 'خبرا', 'سياسيا'),
        S('It is not political.', 'ليس', 'سياسيا'),
      ]),
      respond(
        { voc: 'هَلْ ما زالَ أَخُوكَ طالِبًا؟', en: 'Is your brother still a student? (to a man)' },
        'Answer yes, in a full sentence: your brother is still a student.',
        [
          brotherStillStudent,
          S('Yes, my brother is still a student.', 'نعم', 'ما زال', 'أخي', 'طالبا'),
          S('My brother is still a student.', 'أخي', 'ما زال', 'طالبا'),
          S('Yes, my brother is still a student.', 'نعم', 'أخي', 'ما زال', 'طالبا'),
          S('He is still a student.', 'ما زال', 'طالبا'),
          S('Yes, he is still a student.', 'نعم', 'ما زال', 'طالبا'),
        ],
      ),
    ],
    together: [
      dictate(newsReachesPeople),
      recall(sisterJournalist),
      toArabic("I don't watch television.", ['لا', 'أشاهد', 'التلفزيون'], ['لن', 'أقرأ']),
      respond({ voc: 'مَاذا تَدْرُسُ في الجامِعَة؟', en: 'What do you study at the university? (to a man)' }, 'Answer that you study media.', [
        studyMedia,
        S('I study media.', 'أدرس', 'الإعلام'),
        S('I study media at the university.', 'أنا', 'أدرس', 'الإعلام', 'في', 'الجامعة'),
        S('I study media.', 'أنا', 'أدرس', 'الإعلام'),
        S('Media.', 'الإعلام'),
      ]),
      dictate(editorBusy),
      copy(dontUnderstandWhat),
      match(['الإعلام', 'الصحافة', 'التلفزيون', 'تعليق']),
      recall(exchangeSweets),
    ],
  },
};

const l10: CourseLesson = {
  id: 'ak2-l10',
  number: 10,
  title: 'University today',
  titleAr: 'الجامعة اليوم',
  goal: 'Talk about applying to university, programs, and studying online, describe with ذو and ذات, use إنّ and its sisters such as لعلّ and ليت, and say what you saw and think with رأى and يرى.',
  dialogue: [
    line(
      'Nadia',
      'يا يُوسُف، قُبِلْتُ في بَرْنامَجِ الماجِسْتِير في جامِعَةِ القاهِرَة!',
      'yā Yūsuf, qubiltu fī barnāmaji l-mājistīr fī jāmiʿati l-qāhira!',
      "Yusuf, I've been accepted into the master's program at Cairo University!",
    ),
    line(
      'Yusuf',
      'مَبْرُوك! إِنَّها جامِعَةٌ ذاتُ تارِيخٍ طَوِيل.',
      'mabrūk! innahā jāmiʿatun dhātu tārīkhin ṭawīl.',
      'Congratulations! It is a university with a long history.',
    ),
    line(
      'Nadia',
      'نَعَم، وَالبَرْنامَجُ يُدَرَّسُ بِالعَرَبِيَّةِ وَالإِنْجِلِيزِيَّة.',
      'naʿam, wa-l-barnāmaju yudarrasu bi-l-ʿarabiyyati wa-l-injilīziyya.',
      'Yes, and the program is taught in Arabic and English.',
    ),
    line(
      'Yusuf',
      'هَلْ رَأَيْتِ الحَرَمَ الجامِعِيَّ قَبْلَ التَّقْدِيم؟',
      'hal raʾayti l-ḥarama l-jāmiʿiyya qabla t-taqdīm?',
      'Did you see the campus before you applied?',
    ),
    line(
      'Nadia',
      'لا، لٰكِنِّي رَأَيْتُ كُلَّ شَيْءٍ في يَوْمٍ مَفْتُوحٍ عَلى الإِنْتَرْنِت.',
      'lā, lākinnī raʾaytu kulla shayʾin fī yawmin maftūḥin ʿalā l-intarnit.',
      'No, but I saw everything at an open day online.',
    ),
    line(
      'Yusuf',
      'تَغَيَّرَ التَّعْلِيمُ كَثِيرًا. أَرى أَنَّ الطُّلّابَ الآنَ يَتَعَلَّمُونَ عَنْ بُعْدٍ أَكْثَر.',
      'taghayyara t-taʿlīmu kathīran. arā anna ṭ-ṭullāba l-āna yataʿallamūna ʿan buʿdin akthar.',
      'Education has changed a lot. I think students learn online more now.',
    ),
    line(
      'Nadia',
      'صَحِيح، لٰكِنَّ الحُضُورَ في القاعَةِ ما زالَ مُهِمًّا. مَتى تَنْتَهِي دِراسَتُك؟',
      'ṣaḥīḥ, lākinna l-ḥuḍūra fī l-qāʿati mā zāla muhimman. matā tantahī dirāsatuk?',
      'True, but being there in the lecture hall still matters. When do your studies end?',
    ),
    line(
      'Yusuf',
      'تَنْتَهِي في الرَّبِيع، وَلَعَلِّي أَبْقى في بُوسْطُنَ لِلدُّكْتُوراه.',
      'tantahī fī r-rabīʿ, wa-laʿallī abqā fī būsṭuna li-d-duktūrāh.',
      'They end in the spring, and perhaps I will stay in Boston for the doctorate.',
    ),
    line(
      'Nadia',
      'أَلَيْسَتِ الرُّسُومُ الدِّراسِيَّةُ غالِيَةً في أَمْرِيكا؟',
      'a-laysati r-rusūmu d-dirāsiyyatu ghāliyatan fī amrīkā?',
      "Isn't tuition expensive in America?",
    ),
    line(
      'Yusuf',
      'بَلى، لٰكِنَّ الجامِعَةَ تُعْطِي مِنَحًا لِلطُّلّابِ ذَوِي المُعَدَّلاتِ العالِيَة.',
      'balā, lākinna l-jāmiʿata tuʿṭī minaḥan li-ṭ-ṭullābi dhawī l-muʿaddalāti l-ʿāliya.',
      'It is, but the university gives scholarships to students with high grades.',
    ),
    line(
      'Nadia',
      'لَيْتَنِي أَدْرُسُ مَعَكَ هُناك! لٰكِنَّ القاهِرَةَ أَقْرَبُ إِلى أَهْلِي.',
      'laytanī adrusu maʿaka hunāk! lākinna l-qāhirata aqrabu ilā ahlī.',
      'I wish I could study with you there! But Cairo is closer to my family.',
    ),
    line(
      'Yusuf',
      'سَأَزُورُكِ هُناك، وَسَنَرى الجامِعَةَ مَعًا!',
      'sa-azūruki hunāk, wa-sa-narā l-jāmiʿata maʿan!',
      "I'll visit you there, and we'll see the university together!",
    ),
  ],
  words: [
    'التعليم',
    'برنامج',
    'الماجستير',
    'الدكتوراه',
    'المحاضرات',
    'القاعة',
    'الحرم الجامعي',
    'الرسوم الدراسية',
    'غالية',
    'منح',
    'خبرة',
    'تاريخ',
    'الخارج',
    'عن بعد',
    'قبلت|pass',
    'يدرس|pass',
    'ذو',
    'ذات',
    'رأيت',
    'أرى',
    'يرى',
    'تنتهي',
    'انتهت',
    'لعل',
    'ليت',
  ],
  parts: {
    written: [
      copy(acceptedCairo),
      trace(tuitionExpensive),
      copy(campusBeautiful),
      copy(examsEnded),
      copy(classesEndFour),
      recall(seeProfessor),
      recall(cairoUniHistory),
    ],
    drag: [
      match(['برنامج', 'الماجستير', 'الدكتوراه', 'القاعة', 'تاريخ']),
      match(['لعل', 'ليت', 'ذو', 'ذات']),
      toArabic('My father thinks that education is very important.', ['يرى', 'أبي', 'أن|that', 'التعليم', 'مهم', 'جدا'], ['رأيت', 'إن']),
      toArabic('My professor is a man of long experience.', ['أستاذي', 'رجل', 'ذو', 'خبرة', 'طويلة'], ['ذات', 'طويل']),
      toEnglish(
        'تُدَرَّسُ العَرَبِيَّةُ في جامِعاتٍ كَثِيرَةٍ في أَمْرِيكا',
        ['Arabic', 'is', 'taught', 'at', 'many', 'universities', 'in', 'America'],
        ['studies', 'few'],
      ),
      toArabic('I saw the lecture hall.', ['رأيت', 'القاعة'], ['أرى', 'الحرم الجامعي']),
      buildWord('برنامج', ['ح', 'خ']),
    ],
    listen: [
      dictate(arabicTaughtMany),
      dictate(wantDoctorate),
      dictate(tuitionExpensive),
      dictate(sawCampus),
      respond({ voc: 'أَيْنَ قُبِلْتَ؟', en: 'Where were you accepted? (to a man)' }, 'Answer that you were accepted at Cairo University.', [
        acceptedCairoShort,
        S('At Cairo University.', 'في', 'جامعة', 'القاهرة'),
        S('I was accepted at Cairo University.', 'أنا', 'قبلت|pass', 'في', 'جامعة', 'القاهرة'),
      ]),
      respond({ voc: 'مَتى تَنْتَهِي المُحاضَرات؟', en: 'When do classes end?' }, "Answer that classes end at four o'clock.", [
        classesEndFour,
        S("At four o'clock.", 'الساعة', 'الرابعة'),
        S('Classes end at four.', 'المحاضرات', 'تنتهي', 'الساعة', 'الرابعة'),
        S("They end at four o'clock.", 'تنتهي', 'الساعة', 'الرابعة'),
        S("At four o'clock.", 'في', 'الساعة', 'الرابعة'),
        S('Classes end at four.', 'تنتهي', 'المحاضرات', 'في', 'الساعة', 'الرابعة'),
        S('Classes end at four.', 'المحاضرات', 'تنتهي', 'في', 'الساعة', 'الرابعة'),
        S("They end at four o'clock.", 'تنتهي', 'في', 'الساعة', 'الرابعة'),
      ]),
      respond(
        { voc: 'بِأَيِّ لُغَةٍ يُدَرَّسُ البَرْنامَج؟', en: 'What language is the program taught in?' },
        "Answer that the master's program is taught in Arabic.",
        [
          programTaught,
          S("The master's program is taught in Arabic.", 'برنامج', 'الماجستير', 'يدرس|pass', 'بالعربية'),
          S('It is taught in Arabic.', 'يدرس|pass', 'بالعربية'),
          S('In Arabic.', 'بالعربية'),
        ],
      ),
    ],
    together: [
      dictate(wishAbroad),
      recall(fatherThinksEducation),
      toArabic('I think that studying online is easy.', ['أرى', 'أن|that', 'التعليم', 'عن بعد', 'سهل'], ['رأيت', 'صعب']),
      respond(
        { voc: 'مَاذا تُرِيدُ أَنْ تَدْرُسَ بَعْدَ الماجِسْتِير؟', en: "What do you want to study after the master's? (to a man)" },
        'Answer that you want to study for a doctorate in Boston.',
        [
          wantDoctorate,
          S('I want to study for a doctorate in Boston.', 'أنا', 'أريد', 'أن', 'أدرس', 'الدكتوراه', 'في', 'بوسطن'),
          S('A doctorate in Boston.', 'الدكتوراه', 'في', 'بوسطن'),
        ],
      ),
      dictate(seeProfessor),
      copy(professorExperience),
      match(['أرى', 'رأيت', 'تنتهي', 'انتهت']),
      recall(newsOnPhone),
    ],
  },
};

/** Al-Kitaab Part Two, lessons 6 to 10. Original lessons; see program-file/CONTENT-STANDARD.md. */
export const LESSONS_AK2B: CourseLesson[] = [l6, l7, l8, l9, l10];
