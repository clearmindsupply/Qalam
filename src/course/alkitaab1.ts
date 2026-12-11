import { buildWord, copy, dictate, joinArticle, match, recall, respond, S, toArabic, toEnglish, trace } from './build';
import type { CourseLesson, CourseModule, DialogueLine } from './types';

/**
 * Following Al-Kitaab Part One (third edition), chapters 1 to 13: the same topics and grammar
 * in the same order (introductions and nisba adjectives; family, pronouns and plurals;
 * the extended family and idafa; food and the present tense; weather, "this", and numbers;
 * hobbies with the dual and verbal nouns; family and school exams with the superlative; studies
 * and plans with the past tense; ordinals and the daily routine; the family home with the
 * comparative, أن with a verb, إذا, and لو; friends with relative clauses and reported speech;
 * a hard decision with the future and لن; staying abroad with لم and أنّ/إنّ).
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
// Full sentences, written word by word.
const studentLiveWashington = S("I'm an Egyptian student and I live in Washington.", 'أنا', 'طالب', 'مصري', 'وأسكن', 'في', 'واشنطن');
const brotherBankCalifornia = S('My brother works at a bank in California.', 'أخي', 'يعمل', 'في', 'بنك', 'في', 'كاليفورنيا');
const familiesBigSmall = S("My father's family is big and my mother's family is small.", 'عائلة', 'أبي', 'كبيرة', 'وعائلة', 'أمي', 'صغيرة');
const coffeeNotTea = S("I drink coffee every day, but I don't drink tea.", 'أشرب', 'القهوة', 'كل', 'يوم', 'لكن', 'لا', 'أشرب', 'الشاي');
const noSummerHot = S("I don't like summer because the weather is very hot.", 'لا', 'أحب', 'الصيف', 'لأن', 'الجو', 'حار', 'جدا');
const freeTimeReading = S('In my free time I like reading and swimming.', 'في', 'وقت الفراغ', 'أحب', 'القراءة', 'والسباحة');
const cairoMostBeautiful = S('Cairo is the most beautiful city in the world.', 'القاهرة', 'أجمل', 'مدينة', 'في', 'العالم');
const studiedBusinessCairo = S(
  'I studied business at Cairo University last year.',
  'درست',
  'التجارة',
  'في',
  'جامعة',
  'القاهرة',
  'السنة',
  'الماضية',
);
const wakeSixWork = S('I wake up at six in the morning and go to work.', 'أستيقظ', 'الساعة', 'السادسة', 'صباحا', 'وأذهب', 'إلى', 'العمل');
const ifNiceSea = S('If the weather is nice, we go to the sea.', 'إذا', 'كان', 'الجو', 'جميلا', 'نذهب', 'إلى', 'البحر');
const friendCairoStudent = S('My friend who lives in Cairo is a student.', 'صديقي', 'الذي', 'يسكن', 'في', 'القاهرة', 'طالب');
const nextYearEgypt = S('Next year I will travel to Egypt, God willing.', 'السنة القادمة', 'سأسافر', 'إلى', 'مصر', 'إن شاء الله');
const stayLifeBeautiful = S(
  'I decided to stay here because life here is beautiful.',
  'قررت',
  'أن',
  'أبقى',
  'هنا',
  'لأن',
  'الحياة',
  'هنا',
  'جميلة',
);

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
const whatStudyF = S('What do you study? (to a woman)', 'ماذا', 'تدرسين');
const studyArabic = S('I study Arabic.', 'أدرس', 'العربية');
const studyAmericanHistory = S('I study American history at the university.', 'أدرس', 'التاريخ', 'الأمريكي', 'في', 'الجامعة');
const classmateMoroccan = S('My classmate (a woman) is Moroccan.', 'زميلتي', 'مغربية');
const heMoroccan = S('He is Moroccan.', 'هو', 'مغربي');
const herNameLayla = S('Her name is Layla.', 'اسمها', 'ليلى');
const liveBeautifulStreet = S('I live on a beautiful street.', 'أسكن', 'في', 'شارع', 'جميل');

const liveAlone = S('I live alone.', 'أسكن', 'وحدي');
const fatherEngineer = S('My father is an engineer.', 'أبي', 'مهندس');
const motherProfessor = S('My mother is a professor.', 'أمي', 'أستاذة');
const sisterStudent = S('My sister is a student.', 'أختي', 'طالبة');
const theyLiveCalifornia = S('They live in California.', 'هم', 'يسكنون', 'في', 'كاليفورنيا');
const weStudents = S('We are students.', 'نحن', 'طلاب');
const brotherBank = S('My brother works at a bank.', 'أخي', 'يعمل', 'في', 'بنك');
const oneBrother = S('I have one brother.', 'عندي', 'أخ', 'واحد');
const iWorkBank = S('I work at a bank.', 'أعمل', 'في', 'بنك');
const theyWorkUni = S('They work at the university.', 'هم', 'يعملون', 'في', 'الجامعة');
const theyEngineers = S('They are engineers.', 'هم', 'مهندسون');
const youPlStudents = S('You (plural) are students.', 'أنتم', 'طلاب');
const haveSiblings = S('I have brothers and sisters.', 'عندي', 'إخوة');
const cleanHouseAlone = S('I clean the house alone.', 'أنظف', 'البيت', 'وحدي');
const washClothes = S('I wash the clothes.', 'أغسل', 'الملابس');

const fathersFamilyBig = S("My father's family is big.", 'عائلة', 'أبي', 'كبيرة');
const mothersFamilySmall = S("My mother's family is small.", 'عائلة', 'أمي', 'صغيرة');
const uncleEngineer = S('My uncle is an engineer.', 'عمي', 'مهندس');
const cousinStudent = S('My cousin is a student.', 'ابن', 'عمي', 'طالب');
const grandfatherHouseOld = S("My grandfather's house is old.", 'بيت', 'جدي', 'قديم');
const cairoUniBig = S('Cairo University is big.', 'جامعة', 'القاهرة', 'كبيرة');
const sevenUncles = S('I have seven uncles.', 'عندي', 'سبعة', 'أعمام');
const auntProfessor = S('My aunt is a professor.', 'خالتي', 'أستاذة');
const uncleMarried = S("My uncle (my mother's brother) is married.", 'خالي', 'متزوج');
const hisWifeProfessor = S('His wife is a professor.', 'زوجته', 'أستاذة');
const fiveChildren = S('He has five children.', 'عنده', 'خمسة', 'أولاد');
const uncleDaughtersStudents = S("My uncle's daughters are students.", 'بنات', 'عمي', 'طالبات');
const auntsCairo = S("I have aunts (my father's sisters) in Cairo.", 'عندي', 'عمات', 'في', 'القاهرة');
const auntHouseBig = S("My aunt's house is big.", 'بيت', 'عمتي', 'كبير');
const thisCousinF = S("This is my cousin (my uncle's daughter).", 'هذه', 'بنت', 'خالي');
const cousinsGrandfatherHouse = S("My uncle's children live in my grandfather's house.", 'أولاد', 'عمي', 'يسكنون', 'في', 'بيت', 'جدي');

const drinkTea = S('I drink tea.', 'أشرب', 'الشاي');
const noCoffee = S("I don't drink coffee.", 'لا', 'أشرب', 'القهوة');
const whatEatM = S('What do you eat? (to a man)', 'ماذا', 'تأكل');
const heEatsBread = S('He eats bread.', 'هو', 'يأكل', 'الخبز');
const likeEgyptianFood = S('I like Egyptian food.', 'أحب', 'الأكل', 'المصري');
const weLikeFalafel = S('We like falafel.', 'نحن', 'نحب', 'الفلافل');
const coffeeEveryDay = S('I drink coffee every day.', 'أشرب', 'القهوة', 'كل', 'يوم');
const eatFalafel = S('I eat falafel.', 'آكل', 'الفلافل');
const lunchRestaurant = S('I eat lunch at a restaurant every day.', 'آكل', 'الغداء', 'في', 'مطعم', 'كل', 'يوم');
const whatLunchF = S('What do you eat for lunch? (to a woman)', 'ماذا', 'تأكلين', 'على', 'الغداء');
const eatHummusBread = S('I eat hummus with bread.', 'آكل', 'الحمص', 'مع', 'الخبز');
const likeHummus = S('I like hummus.', 'أحب', 'الحمص');
const heNoRice = S("He doesn't eat rice.", 'هو', 'لا', 'يأكل', 'الأرز');
const cookChicken = S('I cook chicken every day.', 'أطبخ', 'الدجاج', 'كل', 'يوم');
const dontRememberName = S("I don't remember his name.", 'لا', 'أتذكر', 'اسمه');
const hisNameSami = S('His name is Sami.', 'اسمه', 'سامي');
const knowHimUni = joinArticle(S('I know him from the university.', 'أعرفه', 'من', 'الجامعة'));

const hotToday = S('The weather is hot today.', 'الجو', 'حار', 'اليوم');
const winterVeryCold = S('Winter is very cold.', 'الشتاء', 'بارد', 'جدا');
const noSummer = S("I don't like summer.", 'لا', 'أحب', 'الصيف');
const beautifulCity = S('This is a beautiful city.', 'هذه', 'مدينة', 'جميلة');
const beautifulHouse = S('This is a beautiful house.', 'هذا', 'بيت', 'جميل');
const tempThirty = S('The temperature is thirty.', 'درجة الحرارة', 'ثلاثون');
const likeWinter = S('I like winter.', 'أحب', 'الشتاء');
const coldToday = S('The weather is cold today.', 'الجو', 'بارد', 'اليوم');
const thisCityBeautiful = S('This city is beautiful.', 'هذه', 'المدينة', 'جميلة');
const thatHouseOld = S('That house is old.', 'ذلك', 'البيت', 'قديم');
const thatUniBig = S('That university is big.', 'تلك', 'الجامعة', 'كبيرة');
const hotInSummer = S('The weather is hot in summer.', 'الجو', 'حار', 'صيفا');
const coldInWinter = S('The weather is cold in winter.', 'الجو', 'بارد', 'شتاء');
const autumnMild = S('The weather in autumn is mild.', 'الجو', 'في', 'الخريف', 'معتدل');
const springTwenty = S('The temperature in spring is twenty.', 'درجة الحرارة', 'في', 'الربيع', 'عشرون');
const desertFifty = S('The temperature in the desert is fifty.', 'درجة الحرارة', 'في', 'الصحراء', 'خمسون');
const likeSnow = S('I like snow.', 'أحب', 'الثلج');
const noRain = S("I don't like rain.", 'لا', 'أحب', 'المطر');
const somethingCold = S('Will you drink something cold? (to a man)', 'تشرب', 'شيئا', 'باردا');
const winterEleven = S('The temperature in winter is eleven.', 'درجة الحرارة', 'في', 'الشتاء', 'إحدى عشرة');
const autumnFifteen = S('The temperature in autumn is fifteen.', 'درجة الحرارة', 'في', 'الخريف', 'خمس عشرة');
const todayTwentyFive = S('The temperature today is twenty-five.', 'درجة الحرارة', 'اليوم', 'خمس وعشرون');

const ch1: CourseLesson = {
  id: 'ak1-c1',
  number: 1,
  title: 'Who you are, where you live',
  titleAr: 'الدرس الأول',
  goal: 'Introduce yourself, say where you are from, where you live, and what you study, and use the masculine and feminine of nisba adjectives such as مصري and مصرية.',
  dialogue: [
    line('Mona', 'مَرْحَبًا، أَنا مُنى. مَنْ أَنْتَ؟', 'marḥaban, anā Munā. man anta?', "Hi, I'm Mona. Who are you?"),
    line('Omar', 'أَنا عُمَر. أَنا طالِبٌ مِصْرِيّ.', 'anā ʿUmar. anā ṭālibun miṣrī.', "I'm Omar. I'm an Egyptian student."),
    line('Mona', 'أَهْلًا وَسَهْلًا! أَنا أَمْرِيكِيَّة.', 'ahlan wa-sahlan! anā amrīkiyya.', "Welcome! I'm American."),
    line('Omar', 'أَيْنَ تَسْكُنِين؟', 'ayna taskunīn?', 'Where do you live?'),
    line('Mona', 'أَسْكُنُ في شِيكاغُو. وَأَنْتَ؟', 'askunu fī shīkāghū. wa-anta?', 'I live in Chicago. And you?'),
    line('Omar', 'أَنا أَسْكُنُ في واشِنْطُن.', 'anā askunu fī wāshinṭun.', 'I live in Washington.'),
    line('Mona', 'مَاذا تَدْرُسُ في الجامِعَة؟', 'mādhā tadrusu fī l-jāmiʿa?', 'What do you study at the university?'),
    line(
      'Omar',
      'أَدْرُسُ التّارِيخَ الأَمْرِيكِيّ. وَأَنْتِ، مَاذا تَدْرُسِين؟',
      'adrusu t-tārīkha l-amrīkī. wa-anti, mādhā tadrusīn?',
      'I study American history. And you, what do you study?',
    ),
    line(
      'Mona',
      'أَدْرُسُ العَرَبِيَّة. أُسْتاذَتِي مَغْرِبِيَّة، اِسْمُها لَيْلى.',
      'adrusu l-ʿarabiyya. ustādhatī maghribiyya, ismuhā Laylā.',
      'I study Arabic. My professor is Moroccan; her name is Layla.',
    ),
  ],
  words: [
    'أسكن',
    'تسكن',
    'تسكنين',
    'في',
    'مصري',
    'مصرية',
    'أمريكي',
    'أمريكية',
    'مغربي',
    'مغربية',
    'جامعة',
    'الجامعة',
    'من|who',
    'ماذا',
    'تدرسين',
    'التاريخ',
    'الأمريكي',
    'اسمها',
    'زميلتي',
    'شارع',
  ],
  parts: {
    written: [
      copy(studentLiveWashington),
      trace(sheEgyptian),
      copy(egyptianStudent),
      copy(imAmericanF),
      copy(classmateMoroccan),
      copy(liveChicago),
      recall(whereLiveM),
      recall(heAmerican),
      recall(whatStudyF),
    ],
    drag: [
      match(['مصري', 'أمريكية', 'جامعة', 'أسكن', 'أين']),
      toArabic("I'm an Egyptian student.", ['أنا', 'طالب', 'مصري'], ['مصرية', 'طالبة']),
      toArabic('She is American.', ['هي', 'أمريكية'], ['هو', 'أمريكي']),
      toEnglish('أَسْكُنُ في واشِنْطُن', ['I', 'live', 'in', 'Washington'], ['Chicago', 'you', 'where']),
      toArabic('Where do you live? (to a man)', ['أين', 'تسكن'], ['تسكنين', 'من']),
      match(['مغربي', 'مغربية', 'زميلتي', 'التاريخ', 'شارع']),
      toEnglish('أَدْرُسُ التّارِيخَ الأَمْرِيكِيّ', ['I', 'study', 'American', 'history'], ['Arabic', 'live', 'the']),
      buildWord('مصرية', ['ص', 'ب']),
    ],
    listen: [
      dictate(egyptianStudent),
      dictate(liveChicago),
      dictate(sheEgyptian),
      dictate(heMoroccan),
      respond({ voc: 'مِنْ أَيْنَ أَنْتَ؟', en: 'Where are you from? (to a man)' }, 'Answer as a man: you are American.', [
        imAmericanM,
        S("I'm from America.", 'أنا', 'من', 'أمريكا'),
        S('From America.', 'من', 'أمريكا'),
        S('American. (a man speaking)', 'أمريكي'),
      ]),
      respond({ voc: 'أَيْنَ تَسْكُن؟', en: 'Where do you live? (to a man)' }, 'Answer that you live in Washington.', [
        liveWashington,
        S('I live in Washington.', 'أنا', 'أسكن', 'في', 'واشنطن'),
        S('In Washington.', 'في', 'واشنطن'),
      ]),
      respond({ voc: 'مَاذا تَدْرُسِين؟', en: 'What do you study? (to a woman)' }, 'Answer as Mona: you study Arabic.', [
        studyArabic,
        S('I study Arabic.', 'أنا', 'أدرس', 'العربية'),
        S('Arabic.', 'العربية'),
      ]),
    ],
    together: [
      dictate(studentLiveWashington),
      toArabic('The university is big.', ['الجامعة', 'كبيرة'], ['جامعة', 'كبير']),
      recall(whoAreYouM),
      respond({ voc: 'هَلْ أَنْتِ طالِبَة؟', en: 'Are you a student? (to a woman)' }, 'Answer as Mona, yes: you are a student.', [
        yesStudentF,
        S("I'm a student. (a woman speaking)", 'أنا', 'طالبة'),
        S('A student. (a woman speaking)', 'طالبة'),
        S('Yes, a student. (a woman speaking)', 'نعم', 'طالبة'),
      ]),
      dictate(studyAmericanHistory),
      recall(herNameLayla),
      dictate(uniBig),
      toArabic('Her name is Layla.', ['اسمها', 'ليلى'], ['اسمي', 'سامي']),
      recall(liveBeautifulStreet),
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
  goal: 'Talk about living alone or with others and who does the housework, use the subject pronouns, and say "they work" and "we are" with plural forms.',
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
    line('Omar', 'أَنا أَسْكُنُ مَعَ طُلّابٍ مِصْرِيِّين.', 'anā askunu maʿa ṭullābin miṣriyyīn.', 'I live with Egyptian students.'),
    line('Mona', 'وَمَنْ يُنَظِّفُ البَيْت؟', 'wa-man yunaẓẓifu l-bayt?', 'And who cleans the house?'),
    line(
      'Omar',
      'نَحْنُ نُنَظِّفُ البَيْتَ مَعًا، وَأَنا أَغْسِلُ المَلابِس.',
      'naḥnu nunaẓẓifu l-bayta maʿan, wa-anā aghsilu l-malābis.',
      'We clean the house together, and I wash the clothes.',
    ),
    line('Mona', 'أَنا أُنَظِّفُ وَأَغْسِلُ وَحْدِي!', 'anā unaẓẓifu wa-aghsilu waḥdī!', 'I clean and wash on my own!'),
  ],
  words: [
    'وحدي',
    'عائلتي',
    'أبي',
    'أمي',
    'أختي',
    'إخوة',
    'أعمل',
    'يعمل',
    'يعملون',
    'بنك',
    'هم',
    'يسكنون',
    'نحن',
    'أنتم',
    'طلاب',
    'مهندسون',
    'مع',
    'عندي',
    'واحد',
    'أنظف',
    'أغسل',
    'الملابس',
  ],
  parts: {
    written: [
      copy(brotherBankCalifornia),
      trace(liveAlone),
      copy(fatherEngineer),
      copy(motherProfessor),
      copy(cleanHouseAlone),
      copy(weStudents),
      recall(sisterStudent),
      recall(oneBrother),
      recall(washClothes),
    ],
    drag: [
      match(['أبي', 'أمي', 'أختي', 'وحدي', 'نحن']),
      toArabic('My brother works at a bank.', ['أخي', 'يعمل', 'في', 'بنك'], ['أعمل', 'أختي']),
      toArabic('They live in California.', ['هم', 'يسكنون', 'في', 'كاليفورنيا'], ['نحن', 'أسكن']),
      toEnglish('نَحْنُ طُلّاب', ['We', 'are', 'students'], ['They', 'student', 'I']),
      toArabic('They are engineers.', ['هم', 'مهندسون'], ['نحن', 'مهندس']),
      match(['أنتم', 'يعملون', 'مهندسون', 'الملابس', 'إخوة']),
      toArabic('I live alone.', ['أسكن', 'وحدي'], ['تسكن', 'مع']),
      buildWord('وحدي', ['ح', 'ج']),
    ],
    listen: [
      dictate(fatherEngineer),
      dictate(theyLiveCalifornia),
      dictate(brotherBank),
      dictate(theyWorkUni),
      // Not لا أسكن وحدي: written without the comma the pad cannot take, it reads "I don't live alone".
      respond({ voc: 'هَلْ تَسْكُنُ مَعَ عائِلَتِك؟', en: 'Do you live with your family? (to a man)' }, 'Answer no: you live alone.', [
        liveAlone,
        S('I live alone.', 'أنا', 'أسكن', 'وحدي'),
        S('No, I live alone.', 'لا', 'أنا', 'أسكن', 'وحدي'),
        S('Alone.', 'وحدي'),
        S('No, alone.', 'لا', 'وحدي'),
        S("I'm on my own.", 'أنا', 'وحدي'),
        S("No, I'm on my own.", 'لا', 'أنا', 'وحدي'),
      ]),
      respond({ voc: 'أَيْنَ تَعْمَل؟', en: 'Where do you work? (to a man)' }, 'Answer that you work at a bank.', [
        iWorkBank,
        S('I work at a bank.', 'أنا', 'أعمل', 'في', 'بنك'),
        S('At a bank.', 'في', 'بنك'),
      ]),
      respond({ voc: 'مَنْ يُنَظِّفُ البَيْت؟', en: 'Who cleans the house?' }, 'Answer that you clean the house alone.', [
        cleanHouseAlone,
        S('I clean the house.', 'أنظف', 'البيت'),
        S('I clean the house alone.', 'أنا', 'أنظف', 'البيت', 'وحدي'),
        S('I clean the house.', 'أنا', 'أنظف', 'البيت'),
        S('I do, alone.', 'أنا', 'وحدي'),
      ]),
    ],
    together: [
      dictate(brotherBankCalifornia),
      recall(theyLiveCalifornia),
      toArabic("I'm an Egyptian student.", ['أنا', 'طالب', 'مصري'], ['نحن', 'طلاب']),
      respond({ voc: 'مَاذا تَعْمَلُ أُمُّك؟', en: 'What does your mother do? (to a man)' }, 'Answer that your mother is a professor.', [
        motherProfessor,
        S('She is a professor.', 'هي', 'أستاذة'),
        S('A professor.', 'أستاذة'),
      ]),
      dictate(haveSiblings),
      recall(youPlStudents),
      dictate(theyEngineers),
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
  goal: "Name the people in your extended family, use plurals such as أولاد and بنات, and join nouns with idafa: عائلة أبي, my father's family.",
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
    line('Mona', 'وَخالُكَ، هَلْ هُوَ مُتَزَوِّج؟', 'wa-khāluka, hal huwa mutazawwij?', "And your mother's brother, is he married?"),
    line(
      'Omar',
      'نَعَم، زَوْجَتُهُ أُسْتاذَة، وَعِنْدَهُ خَمْسَةُ أَوْلاد.',
      'naʿam, zawjatuhu ustādha, wa-ʿindahu khamsatu awlād.',
      'Yes, his wife is a professor, and he has five children.',
    ),
    line('Mona', 'ما شاءَ اللّٰه! عائِلَتُكَ كَبِيرَةٌ جِدًّا.', 'mā shāʾa llāh! ʿāʾilatuka kabīratun jiddan.', 'Wonderful! Your family is very big.'),
  ],
  words: [
    'عائلة',
    'كبيرة',
    'عمي',
    'خالي',
    'عمتي',
    'خالتي',
    'أعمام',
    'عمات',
    'ابن',
    'بنت',
    'أولاد',
    'بنات',
    'طالبات',
    'جدي',
    'قديم',
    'سبعة',
    'خمسة',
    'متزوج',
    'زوجته',
    'عنده',
  ],
  parts: {
    written: [
      copy(familiesBigSmall),
      trace(uncleEngineer),
      copy(fathersFamilyBig),
      copy(grandfatherHouseOld),
      copy(cousinStudent),
      copy(uncleMarried),
      recall(mothersFamilySmall),
      recall(cairoUniBig),
      recall(fiveChildren),
    ],
    drag: [
      match(['عمي', 'خالي', 'عمتي', 'خالتي', 'جدي']),
      toArabic("My father's family is big.", ['عائلة', 'أبي', 'كبيرة'], ['أمي', 'صغيرة']),
      toArabic("My grandfather's house is old.", ['بيت', 'جدي', 'قديم'], ['البيت', 'جديد']),
      toEnglish('اِبْنُ عَمِّي طالِب', ['My', 'cousin', 'is', 'a', 'student'], ['uncle', 'professor', 'house']),
      toArabic('I have seven uncles.', ['عندي', 'سبعة', 'أعمام'], ['عمي', 'واحد']),
      match(['أولاد', 'بنات', 'عمات', 'طالبات', 'متزوج']),
      toArabic("My uncle's daughters are students.", ['بنات', 'عمي', 'طالبات'], ['أولاد', 'طلاب']),
      buildWord('خالتي', ['ح', 'ة']),
    ],
    listen: [
      dictate(sevenUncles),
      dictate(auntProfessor),
      dictate(fathersFamilyBig),
      dictate(hisWifeProfessor),
      dictate(auntsCairo),
      respond(
        { voc: 'هَلْ عائِلَةُ أُمِّكَ كَبِيرَة؟', en: "Is your mother's family big? (to a man)" },
        "Answer no, in a full sentence: your mother's family is small.",
        [
          mothersFamilySmall,
          S("No, my mother's family is small.", 'لا', 'عائلة', 'أمي', 'صغيرة'),
          S("It's small.", 'هي', 'صغيرة'),
          S("No, it's small.", 'لا', 'هي', 'صغيرة'),
        ],
      ),
      respond({ voc: 'مَاذا يَعْمَلُ عَمُّك؟', en: 'What does your uncle do? (to a man)' }, 'Answer that your uncle is an engineer.', [
        uncleEngineer,
        S('He is an engineer.', 'هو', 'مهندس'),
        S('An engineer.', 'مهندس'),
      ]),
      respond(
        { voc: 'هَلْ خالُكَ مُتَزَوِّج؟', en: "Is your mother's brother married? (to a man)" },
        "Answer yes: your mother's brother is married.",
        [
          uncleMarried,
          S('Yes, my uncle is married.', 'نعم', 'خالي', 'متزوج'),
          S('He is married.', 'هو', 'متزوج'),
          S('Yes, he is married.', 'نعم', 'هو', 'متزوج'),
          S('Married.', 'متزوج'),
          S('Yes, married.', 'نعم', 'متزوج'),
        ],
      ),
    ],
    together: [
      dictate(familiesBigSmall),
      recall(sevenUncles),
      toArabic('My sister is a student.', ['أختي', 'طالبة'], ['أخي', 'طالب']),
      respond({ voc: 'أَيْنَ تَسْكُنُ عائِلَتُك؟', en: 'Where does your family live? (to a man)' }, 'Answer that they live in California.', [
        theyLiveCalifornia,
        S('They live in California.', 'يسكنون', 'في', 'كاليفورنيا'),
        S('My family is in California.', 'عائلتي', 'في', 'كاليفورنيا'),
        S('In California.', 'في', 'كاليفورنيا'),
      ]),
      dictate(cousinsGrandfatherHouse),
      recall(auntHouseBig),
      dictate(cousinStudent),
      recall(thisCousinF),
      dictate(uncleDaughtersStudents),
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
  goal: 'Say what you eat, drink, and cook, talk about Arab dishes, remember people by name, conjugate the present tense, and make it negative with لا.',
  dialogue: [
    line('Omar', 'مَاذا تَأْكُلِين؟', 'mādhā taʾkulīn?', 'What are you eating?'),
    line('Mona', 'آكُلُ الفَلافِل. أُحِبُّ الأَكْلَ المِصْرِيّ!', 'ākulu l-falāfil. uḥibbu l-akla l-miṣrī!', "I'm eating falafel. I love Egyptian food!"),
    line('Omar', 'وَمَاذا تَشْرَبِين؟', 'wa-mādhā tashrabīn?', 'And what are you drinking?'),
    line('Mona', 'أَشْرَبُ الشّاي. لا أَشْرَبُ القَهْوَة.', 'ashrabu sh-shāy. lā ashrabu l-qahwa.', "I'm drinking tea. I don't drink coffee."),
    line('Omar', 'أَنا أَشْرَبُ القَهْوَةَ كُلَّ يَوْم!', 'anā ashrabu l-qahwata kulla yawm!', 'I drink coffee every day!'),
    line(
      'Mona',
      'مَنْ هٰذا الطّالِب؟ لا أَتَذَكَّرُ اسْمَه.',
      'man hādhā ṭ-ṭālib? lā atadhakkaru smah.',
      "Who is this student? I don't remember his name.",
    ),
    line(
      'Omar',
      'اِسْمُهُ سامِي. أَعْرِفُه، هُوَ يَسْكُنُ مَعِي.',
      'ismuhu Sāmī. aʿrifuh, huwa yaskunu maʿī.',
      'His name is Sami. I know him; he lives with me.',
    ),
    line('Mona', 'وَمَنْ يَطْبُخُ في البَيْت؟', 'wa-man yaṭbukhu fī l-bayt?', 'And who cooks at home?'),
    line(
      'Omar',
      'أَنا أَطْبُخُ الأَرُزَّ وَالدَّجاج. سامِي لا يَطْبُخ!',
      'anā aṭbukhu l-aruzza wa-d-dajāj. Sāmī lā yaṭbukh!',
      "I cook rice and chicken. Sami doesn't cook!",
    ),
  ],
  words: [
    'آكل',
    'تأكل',
    'تأكلين',
    'يأكل',
    'أشرب',
    'تشرب',
    'أحب',
    'نحب',
    'أطبخ',
    'الأكل',
    'الغداء',
    'الخبز',
    'الفلافل',
    'الحمص',
    'الأرز',
    'الدجاج',
    'الشاي',
    'القهوة',
    'مطعم',
    'كل',
    'يوم',
    'اسمه',
    'أعرفه',
    'أتذكر',
  ],
  parts: {
    written: [
      copy(coffeeNotTea),
      trace(drinkTea),
      copy(noCoffee),
      copy(eatFalafel),
      copy(likeEgyptianFood),
      copy(dontRememberName),
      recall(whatEatM),
      recall(heEatsBread),
      recall(cookChicken),
    ],
    drag: [
      match(['آكل', 'أشرب', 'أحب', 'الخبز', 'القهوة']),
      toArabic("I don't drink coffee.", ['لا', 'أشرب', 'القهوة'], ['الشاي', 'آكل']),
      toArabic('We like falafel.', ['نحن', 'نحب', 'الفلافل'], ['أحب', 'الخبز']),
      toEnglish('يَأْكُلُ الخُبْز', ['He', 'eats', 'bread'], ['drinks', 'tea', 'I']),
      toArabic("He doesn't eat rice.", ['هو', 'لا', 'يأكل', 'الأرز'], ['آكل', 'الخبز']),
      match(['الأرز', 'الدجاج', 'الحمص', 'الغداء', 'أطبخ']),
      toEnglish('اِسْمُهُ سامِي', ['His', 'name', 'is', 'Sami'], ['her', 'my', 'Omar']),
      toArabic('What do you eat? (to a man)', ['ماذا', 'تأكل'], ['تشرب', 'آكل']),
      buildWord('الشاي', ['س', 'ث']),
    ],
    listen: [
      dictate(coffeeEveryDay),
      dictate(weLikeFalafel),
      dictate(heEatsBread),
      dictate(likeHummus),
      respond({ voc: 'مَاذا تَشْرَب؟', en: 'What do you drink? (to a man)' }, 'Say what you drink: tea.', [
        drinkTea,
        S('I drink tea.', 'أنا', 'أشرب', 'الشاي'),
        S('Tea.', 'الشاي'),
        S('Tea.', 'شاي'),
      ]),
      respond({ voc: 'هَلْ تَشْرَبُ القَهْوَة؟', en: 'Do you drink coffee? (to a man)' }, "Answer no, in a full sentence: you don't drink coffee.", [
        noCoffee,
        S("I don't drink coffee.", 'أنا', 'لا', 'أشرب', 'القهوة'),
        S("No, I don't drink coffee.", 'لا', 'لا', 'أشرب', 'القهوة'),
        S("No, I don't drink coffee.", 'لا', 'أنا', 'لا', 'أشرب', 'القهوة'),
      ]),
      respond(
        { voc: 'مَاذا تَأْكُلِينَ عَلى الغَداء؟', en: 'What do you eat for lunch? (to a woman)' },
        'Answer as Mona: you eat hummus with bread.',
        [
          eatHummusBread,
          S('I eat hummus.', 'آكل', 'الحمص'),
          S('I eat hummus with bread.', 'أنا', 'آكل', 'الحمص', 'مع', 'الخبز'),
          S('I eat hummus.', 'أنا', 'آكل', 'الحمص'),
          S('Hummus with bread.', 'الحمص', 'مع', 'الخبز'),
        ],
      ),
    ],
    together: [
      dictate(coffeeNotTea),
      recall(coffeeEveryDay),
      toArabic('I live in Washington.', ['أسكن', 'في', 'واشنطن'], ['تسكن', 'شيكاغو']),
      respond(
        { voc: 'هَلْ تُحِبُّ الأَكْلَ المِصْرِيّ؟', en: 'Do you like Egyptian food? (to a man)' },
        'Answer yes, in a full sentence: you like Egyptian food.',
        [
          likeEgyptianFood,
          S('Yes, I like Egyptian food.', 'نعم', 'أحب', 'الأكل', 'المصري'),
          S('I like Egyptian food.', 'أنا', 'أحب', 'الأكل', 'المصري'),
          S('Yes, I like Egyptian food.', 'نعم', 'أنا', 'أحب', 'الأكل', 'المصري'),
        ],
      ),
      dictate(lunchRestaurant),
      recall(whatLunchF),
      respond({ voc: 'ما اسْمُه؟', en: "What's his name?" }, 'Answer that his name is Sami.', [
        hisNameSami,
        S('Sami.', 'سامي'),
        S("He's Sami.", 'هو', 'سامي'),
      ]),
      dictate(knowHimUni),
      recall(heNoRice),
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
  goal: 'Talk about the weather and the four seasons, point things out with هذا and هذه and ذلك and تلك, give temperatures from eleven to fifty, and say when with صيفا and شتاء.',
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
    line(
      'Omar',
      'صَحِيح، وَالجَوُّ في الرَّبِيعِ وَالخَرِيفِ مُعْتَدِل.',
      'ṣaḥīḥ, wa-l-jawwu fī r-rabīʿi wa-l-kharīfi muʿtadil.',
      'True, and the weather in spring and autumn is mild.',
    ),
    line('Mona', 'تَشْرَبُ شَيْئًا بارِدًا؟', 'tashrabu shayʾan bāridan?', 'Would you like something cold to drink?'),
    line(
      'Omar',
      'نَعَم، شُكْرًا. أَشْرَبُ الماءَ البارِدَ صَيْفًا، وَالشّايَ شِتاءً.',
      'naʿam, shukran. ashrabu l-māʾa l-bārida ṣayfan, wa-sh-shāya shitāʾan.',
      'Yes, thanks. I drink cold water in summer, and tea in winter.',
    ),
  ],
  words: [
    'الجو',
    'حار',
    'بارد',
    'اليوم',
    'الصيف',
    'الشتاء',
    'الربيع',
    'الخريف',
    'فصل',
    'معتدل',
    'صيفا',
    'شتاء',
    'الثلج',
    'المطر',
    'درجة الحرارة',
    'عشرون',
    'ثلاثون',
    'أربعون',
    'خمسون',
    'خمس عشرة',
    'خمس وعشرون',
    'هذه',
    'ذلك',
    'تلك',
  ],
  parts: {
    written: [
      copy(noSummerHot),
      trace(hotToday),
      copy(winterVeryCold),
      copy(beautifulCity),
      copy(thisCityBeautiful),
      copy(tempThirty),
      copy(autumnFifteen),
      recall(noSummer),
      recall(beautifulHouse),
      recall(coldInWinter),
    ],
    drag: [
      match(['حار', 'بارد', 'الصيف', 'الشتاء', 'اليوم']),
      match(['عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'سبعة'], 'Match the numbers.'),
      match(['إحدى عشرة', 'خمس عشرة', 'خمس وعشرون', 'خمسون'], 'Match the temperatures.'),
      toArabic('The weather is cold today.', ['الجو', 'بارد', 'اليوم'], ['حار', 'الصيف']),
      toArabic('This is a beautiful city.', ['هذه', 'مدينة', 'جميلة'], ['هذا', 'جميل']),
      toArabic('That university is big.', ['تلك', 'الجامعة', 'كبيرة'], ['ذلك', 'كبير']),
      match(['الربيع', 'الخريف', 'الثلج', 'المطر', 'الصحراء']),
      toEnglish('الشِّتاءُ بارِدٌ جِدًّا', ['Winter', 'is', 'very', 'cold'], ['hot', 'summer', 'today']),
      toEnglish('الرَّبِيعُ فَصْلٌ جَمِيل', ['Spring', 'is', 'a', 'beautiful', 'season'], ['summer', 'cold', 'the']),
      buildWord('بارد', ['ر', 'ذ']),
    ],
    listen: [
      dictate(hotToday),
      dictate(likeWinter),
      dictate(thatHouseOld),
      dictate(autumnMild),
      dictate(desertFifty),
      dictate(winterEleven),
      respond({ voc: 'كَيْفَ الجَوُّ اليَوْم؟', en: 'How is the weather today?' }, 'Answer that the weather is cold today.', [
        coldToday,
        S('The weather is cold.', 'الجو', 'بارد'),
        S('The weather is cold today.', 'الجو', 'اليوم', 'بارد'),
        S('The weather is cold today.', 'اليوم', 'الجو', 'بارد'),
        S('Cold.', 'بارد'),
      ]),
      respond({ voc: 'هَلْ تُحِبُّ الصَّيْف؟', en: 'Do you like summer? (to a man)' }, "Answer no, in a full sentence: you don't like summer.", [
        noSummer,
        S("I don't like summer.", 'أنا', 'لا', 'أحب', 'الصيف'),
        S("No, I don't like summer.", 'لا', 'لا', 'أحب', 'الصيف'),
        S("No, I don't like summer.", 'لا', 'أنا', 'لا', 'أحب', 'الصيف'),
      ]),
      respond({ voc: 'هَلْ تُحِبُّ المَطَر؟', en: 'Do you like rain? (to a man)' }, "Answer no, in a full sentence: you don't like rain.", [
        noRain,
        S("I don't like rain.", 'أنا', 'لا', 'أحب', 'المطر'),
        S("No, I don't like rain.", 'لا', 'لا', 'أحب', 'المطر'),
        S("No, I don't like rain.", 'لا', 'أنا', 'لا', 'أحب', 'المطر'),
      ]),
    ],
    together: [
      dictate(noSummerHot),
      recall(winterVeryCold),
      toArabic('I drink tea.', ['أشرب', 'الشاي'], ['آكل', 'القهوة']),
      respond({ voc: 'ما دَرَجَةُ الحَرارَة؟', en: 'What is the temperature?' }, 'Answer that the temperature is thirty.', [
        tempThirty,
        S('Thirty.', 'ثلاثون'),
      ]),
      dictate(springTwenty),
      respond(
        { voc: 'ما دَرَجَةُ الحَرارَةِ اليَوْم؟', en: 'What is the temperature today?' },
        'Answer that the temperature today is twenty-five.',
        [todayTwentyFive, S('Twenty-five.', 'خمس وعشرون'), S('The temperature is twenty-five.', 'درجة الحرارة', 'خمس وعشرون')],
      ),
      recall(hotInSummer),
      recall(somethingCold),
      recall(thatUniBig),
      recall(likeSnow),
      match(['هذا', 'هذه', 'ذلك', 'تلك']),
      recall(fathersFamilyBig),
    ],
  },
};

// Chapters 6 to 13
const likeReading = S('I like reading.', 'أحب', 'القراءة');
const hobbySwimming = S('My hobby is swimming.', 'هوايتي', 'السباحة');
const twoSisters = S('I have two sisters.', 'عندي', 'أختان');
const twoStudents = S('They (two) are students.', 'هما', 'طالبان');
const whyArabicM = S('Why do you study Arabic? (to a man)', 'لماذا', 'تدرس', 'العربية');
const becauseTravel = S('Because I like travel.', 'لأني', 'أحب', 'السفر');
const workCompany = S('I work at a company.', 'أعمل', 'في', 'شركة');
const likeMusic = S('I like music.', 'أحب', 'الموسيقى');
const readTwoHours = S('I read for two hours every day.', 'أقرأ', 'ساعتين', 'كل', 'يوم');
const playSoccer = S('I play soccer.', 'ألعب', 'كرة القدم');
const watchFilms = S('I watch films in my free time.', 'أشاهد', 'الأفلام', 'في', 'وقت الفراغ');
const likeCooking = S('I like cooking.', 'أحب', 'الطبخ');
const cousinTA = S('My cousin is a teaching assistant.', 'ابن', 'عمي', 'معيد');
const heIsTA = S('He is a teaching assistant.', 'هو', 'معيد');

const cairoBiggestShort = S('Cairo is the biggest city.', 'القاهرة', 'أكبر', 'مدينة');
const mostBeautifulShort = S('This is the most beautiful city.', 'هذه', 'أجمل', 'مدينة');
const oldestSiblings = S("I'm the oldest of my brothers and sisters.", 'أنا', 'أكبر', 'إخوتي');
const youngestSiblings = S("I'm the youngest of my brothers and sisters.", 'أنا', 'أصغر', 'إخوتي');
const examTomorrow = S('I have an exam tomorrow.', 'عندي', 'امتحان', 'غدا');
const generalExamTomorrow = S('I have the final high school exam tomorrow.', 'عندي', 'امتحان', 'الثانوية العامة', 'غدا');
const hardestExam = S('This is the hardest exam.', 'هذا', 'أصعب', 'امتحان');
const mostImportantExam = S('It is the most important exam.', 'هو', 'أهم', 'امتحان');
const brotherSchool = S('My brother is in school.', 'أخي', 'في', 'المدرسة');
const studyEveryDay = S('I study every day.', 'أذاكر', 'كل', 'يوم');
const importantExam = S('It is an important exam.', 'هو', 'امتحان', 'مهم');
const goodGrades = S('I have good grades.', 'عندي', 'درجات', 'جيدة');

const studiedBusiness = S('I studied business.', 'درست', 'التجارة');
const brotherStudied = S('My brother studied business.', 'درس|past', 'أخي', 'التجارة');
const didntStudyLit = S("I didn't study literature.", 'ما|not', 'درست', 'الأدب');
const graduatedUni = joinArticle(S('I graduated from the university.', 'تخرجت', 'من', 'الجامعة'));
const traveledFrance = S('I traveled to France.', 'سافرت', 'إلى', 'فرنسا');
const workedBank = S('I worked at a bank.', 'عملت', 'في', 'بنك');
const noTravelLastYear = S("I didn't travel last year.", 'ما|not', 'سافرت', 'السنة', 'الماضية');
const wantJobFuture = S('I want a good job in the future.', 'أريد', 'وظيفة', 'جيدة', 'في', 'المستقبل');
const cousinEngineering = S('My cousin studied engineering.', 'درس|past', 'ابن', 'عمي', 'الهندسة');
const sisterMedicine = S('My sister studies medicine.', 'أختي', 'تدرس|she', 'الطب');
const majorEconomics = S('My major is economics.', 'تخصصي', 'الاقتصاد');
const useDictionary = S('I use the dictionary every day.', 'أستعمل', 'القاموس', 'كل', 'يوم');
const didntReadBook = S("I didn't read the book.", 'ما|not', 'قرأت', 'الكتاب');
const studyImportant = S('Studying is important.', 'الدراسة', 'مهمة');

const wakeSix = S('I wake up at six.', 'أستيقظ', 'الساعة', 'السادسة');
const wakeSeven = S('I wake up at seven.', 'أستيقظ', 'الساعة', 'السابعة');
const breakfastEveryDay = S('I have breakfast every day.', 'أتناول', 'الفطور', 'كل', 'يوم');
const workEvening = S('I go to work in the evening.', 'أذهب', 'إلى', 'العمل', 'مساء');
const goUni = S('I go to the university.', 'أذهب', 'إلى', 'الجامعة');
const firstLesson = S('This is the first lesson.', 'هذا', 'هو', 'الدرس', 'الأول');
const secondLesson = S('This is the second lesson.', 'هذا', 'هو', 'الدرس', 'الثاني');
const sleepNine = S('I sleep at nine in the evening.', 'أنام', 'الساعة', 'التاسعة', 'مساء');
const homeAtSeven = S('I come back home at seven.', 'أعود', 'إلى', 'البيت', 'الساعة', 'السابعة');
const dinnerEight = S('I have dinner at eight.', 'أتناول', 'العشاء', 'الساعة', 'الثامنة');
const alwaysHungry = S("I'm always hungry in the morning. (a man speaking)", 'أنا', 'جائع', 'دائما', 'صباحا');
const wakeSevenThirty = S('I wake up at half past seven.', 'أستيقظ', 'الساعة', 'السابعة', 'والنصف');
const usuallyWorkMorning = S('I usually go to work in the morning.', 'عادة', 'أذهب', 'إلى', 'العمل', 'صباحا');

const houseBigger = joinArticle(S('The house is bigger than the apartment.', 'البيت', 'أكبر', 'من', 'الشقة'));
const houseRoomier = joinArticle(S('The house is roomier than the apartment.', 'البيت', 'أوسع', 'من', 'الشقة'));
const apartmentCloser = S('The apartment is closer to the university.', 'الشقة', 'أقرب', 'إلى', 'الجامعة');
const kitchenBigger = joinArticle(S('The kitchen is bigger than the room.', 'المطبخ', 'أكبر', 'من', 'الغرفة'));
const gardenSmall = S('The garden is small.', 'الحديقة', 'صغيرة');
const bathroomNew = S('The bathroom is new.', 'الحمام', 'جديد');
const weLiveBigHouse = S('We live in a big house.', 'نسكن', 'في', 'بيت', 'كبير');
const preferHouse = S('I prefer to live in a house.', 'أفضل', 'أن', 'أسكن', 'في', 'بيت');
const visitFamily = S('I want to visit my family.', 'أريد', 'أن', 'أزور', 'عائلتي');
const thisBetter = S('This is better.', 'هذا', 'أحسن');
const arabicEasier = joinArticle(S('Arabic is easier than French.', 'العربية', 'أسهل', 'من', 'الفرنسية'));
const wantTravel = S('I want to travel.', 'أريد', 'أن', 'أسافر');
const ifTravelVisit = S('If I travel, I visit my family.', 'إذا', 'سافرت', 'أزور', 'عائلتي');

const motherSaidThanks = S('My mother said thank you.', 'قالت', 'أمي', 'شكرا');
const friendSaidThanks = S('My friend said thank you.', 'قال', 'صديقي', 'شكرا');
const friendFSays = S('My friend says thank you.', 'يقول', 'صديقي', 'شكرا');
const feelHappy = S('I feel happy sometimes.', 'أشعر', 'بالسعادة', 'أحيانا');
const studentWithMe = S('the student who lives with me', 'الطالبة', 'التي', 'تسكن|she', 'معي');
const friendLivesHere = S('my friend who lives here', 'صديقي', 'الذي', 'يسكن', 'هنا');
const studentStudiesArabic = S('the student who studies Arabic', 'الطالب', 'الذي', 'يدرس', 'العربية');
const shyStudentWithMe = S('The student who lives with me is shy.', 'الطالب', 'الذي', 'يسكن', 'معي', 'خجول');
const shyLittle = S("I'm a little shy. (a man speaking)", 'أنا', 'خجول', 'قليلا');
const feelShyPeople = S('I feel shy with people.', 'أشعر', 'بالخجل', 'مع', 'الناس');
const friendshipImportant = S('Friendship is important.', 'الصداقة', 'مهمة');
const classmateFrench = S('I have a classmate who speaks French.', 'عندي', 'زميل', 'يتكلم', 'الفرنسية');
const friendFCairo = S('My friend lives in Cairo. (a woman)', 'صديقتي', 'تسكن|she', 'في', 'القاهرة');

const travelEgypt = S('I will travel to Egypt.', 'سأسافر', 'إلى', 'مصر');
const willWorkCairo = S('I will work in Cairo.', 'سوف', 'أعمل', 'في', 'القاهرة');
const wontTravelSummer = S("I won't travel in the summer.", 'لن', 'أسافر', 'في', 'الصيف');
const decisionHard = S('The decision is hard.', 'القرار', 'صعب');
const willStudyArabicCairo = S('I will study Arabic in Cairo.', 'سأدرس', 'العربية', 'في', 'القاهرة');
const haveScholarship = S('I have a scholarship.', 'عندي', 'منحة');
const leaveJobTwoYears = S('I will leave my job for two years.', 'سأترك', 'عملي', 'سنتين');
const familyWillStay = S('My family will stay in California.', 'ستبقى', 'عائلتي', 'في', 'كاليفورنيا');
const motherWorried = S('My mother is a little worried.', 'أمي', 'خائفة', 'قليلا');
const bigChance = S('This is a big opportunity.', 'هذه', 'فرصة', 'كبيرة');
const congratsChance = S('Congratulations! This is a big opportunity.', 'مبروك', 'هذه', 'فرصة', 'كبيرة');
const wontLeaveFamily = S("I won't leave my family.", 'لن', 'أترك', 'عائلتي');
const thinkingDecision = S("I'm thinking about the decision.", 'أفكر', 'في', 'القرار');

const decidedStay = S('I decided to stay here.', 'قررت', 'أن', 'أبقى', 'هنا');
const didntTravelEgypt = S("I didn't travel to Egypt.", 'لم', 'أسافر', 'إلى', 'مصر');
const thinkLifeBeautifulShort = S('I think that life is beautiful.', 'أظن', 'أن|that', 'الحياة', 'جميلة');
const knowWorkHard = S('I know that the work is hard.', 'أعرف', 'أن|that', 'العمل', 'صعب');
const didntStudyLitLam = S("I didn't study literature.", 'لم', 'أدرس', 'الأدب');
const saidCold = S('He said that the weather is cold.', 'قال', 'إن', 'الجو', 'بارد');
const didntFindWork = S("I didn't find work in Cairo.", 'لم', 'أجد', 'عملا', 'في', 'القاهرة');
const believeLifeEasy = S('I believe that life here is easy.', 'أعتقد', 'أن|that', 'الحياة', 'هنا', 'سهلة');
const missCountry = S('I miss my country.', 'أشتاق', 'إلى', 'بلدي');
const didntGoBack = S("I didn't go back to Egypt.", 'لم', 'أرجع', 'إلى', 'مصر');
const learnedALot = S('I learned a lot here.', 'تعلمت', 'كثيرا', 'هنا');
const stayedAfterUni = S('I stayed here after university.', 'بقيت', 'هنا', 'بعد', 'الجامعة');

const ch6: CourseLesson = {
  id: 'ak1-c6',
  number: 6,
  title: 'Free time',
  titleAr: 'الدرس السادس',
  goal: 'Talk about hobbies with verbal nouns such as القراءة, count two of something with the dual, ask and answer why, and say what a teaching assistant (معيد) does.',
  dialogue: [
    line('Mona', 'مَاذا تَفْعَلُ في وَقْتِ الفَراغ؟', 'mādhā tafʿalu fī waqti l-farāgh?', 'What do you do in your free time?'),
    line(
      'Omar',
      'أُحِبُّ القِراءَةَ وَالرِّياضَة. أَقْرَأُ ساعَتَيْنِ كُلَّ يَوْم. وَأَنْتِ؟',
      'uḥibbu l-qirāʾata wa-r-riyāḍa. aqraʾu sāʿatayni kulla yawm. wa-anti?',
      'I like reading and sports. I read for two hours every day. And you?',
    ),
    line(
      'Mona',
      'هِوايَتِي السِّباحَة، وَأُحِبُّ الرَّسْمَ أَيْضًا.',
      'hiwāyatī s-sibāḥa, wa-uḥibbu r-rasma ayḍan.',
      'My hobby is swimming, and I like drawing too.',
    ),
    line(
      'Omar',
      'اِبْنُ عَمِّي مُعِيدٌ في الجامِعَة، وَلَيْسَ عِنْدَهُ وَقْتُ فَراغٍ أَبَدًا!',
      'ibnu ʿammī muʿīdun fī l-jāmiʿa, wa-laysa ʿindahu waqtu farāghin abadan!',
      'My cousin is a teaching assistant at the university, and he never has any free time!',
    ),
    line('Mona', 'مُعِيد؟ مَاذا يَفْعَلُ المُعِيد؟', 'muʿīd? mādhā yafʿalu l-muʿīd?', 'A teaching assistant? What does a teaching assistant do?'),
    line(
      'Omar',
      'يُدَرِّسُ الطُّلّابَ في الكُلِّيَّة، وَيَدْرُسُ هُوَ أَيْضًا. وَأَنْتِ، لِماذا تَدْرُسِينَ العَرَبِيَّة؟',
      'yudarrisu ṭ-ṭullāba fī l-kulliyya, wa-yadrusu huwa ayḍan. wa-anti, limādhā tadrusīna l-ʿarabiyya?',
      'He teaches students at the college, and he studies too. And you, why do you study Arabic?',
    ),
    line(
      'Mona',
      'لِأَنِّي أُحِبُّ السَّفَر، وَأُرِيدُ أَنْ أَعْمَلَ في شَرِكَةٍ في مِصْر.',
      'li-annī uḥibbu s-safar, wa-urīdu an aʿmala fī sharikatin fī miṣr.',
      'Because I love to travel, and I want to work at a company in Egypt.',
    ),
  ],
  words: [
    'القراءة',
    'الرياضة',
    'السباحة',
    'الرسم',
    'الطبخ',
    'السفر',
    'الموسيقى',
    'الأفلام',
    'كرة القدم',
    'وقت الفراغ',
    'هوايتي',
    'أقرأ',
    'ألعب',
    'أشاهد',
    'معيد',
    'لماذا',
    'لأني',
    'أن',
    'أختان',
    'طالبان',
    'هما',
    'ساعتين',
    'شركة',
  ],
  parts: {
    written: [
      copy(freeTimeReading),
      trace(likeReading),
      copy(hobbySwimming),
      copy(watchFilms),
      copy(cousinTA),
      copy(twoSisters),
      recall(whyArabicM),
      recall(playSoccer),
    ],
    drag: [
      match(['القراءة', 'الرياضة', 'السباحة', 'السفر', 'الموسيقى']),
      match(['الرسم', 'الطبخ', 'الأفلام', 'كرة القدم', 'معيد']),
      toArabic('I like to travel in my free time.', ['أحب', 'السفر', 'في', 'وقت الفراغ'], ['القراءة', 'لماذا']),
      toArabic('They (two) are students.', ['هما', 'طالبان'], ['هم', 'طلاب']),
      toEnglish('عِنْدِي أُخْتان', ['I', 'have', 'two', 'sisters'], ['brothers', 'one', 'my']),
      toArabic('I read for two hours every day.', ['أقرأ', 'ساعتين', 'كل', 'يوم'], ['ألعب', 'أختان']),
      toArabic('Why do you study Arabic? (to a man)', ['لماذا', 'تدرس', 'العربية'], ['لأني', 'أين']),
      buildWord('هوايتي', ['ح', 'ة']),
    ],
    listen: [
      dictate(likeMusic),
      dictate(twoStudents),
      dictate(workCompany),
      dictate(readTwoHours),
      respond({ voc: 'مَاذا تُحِبُّ في وَقْتِ الفَراغ؟', en: 'What do you like in your free time? (to a man)' }, 'Answer that you like reading.', [
        likeReading,
        S('I like reading.', 'أنا', 'أحب', 'القراءة'),
        S('Reading.', 'القراءة'),
        S('I like reading in my free time.', 'أحب', 'القراءة', 'في', 'وقت الفراغ'),
        S('In my free time I like reading.', 'في', 'وقت الفراغ', 'أحب', 'القراءة'),
        S('In my free time I like reading.', 'أنا', 'في', 'وقت الفراغ', 'أحب', 'القراءة'),
        S('I like reading in my free time.', 'أنا', 'أحب', 'القراءة', 'في', 'وقت الفراغ'),
      ]),
      respond(
        { voc: 'مَاذا يَعْمَلُ ابْنُ عَمِّك؟', en: 'What does your cousin do? (to a man)' },
        'Answer that your cousin is a teaching assistant.',
        [heIsTA, cousinTA, S('A teaching assistant.', 'معيد')],
      ),
      respond({ voc: 'لِماذا تَدْرُسُ العَرَبِيَّة؟', en: 'Why do you study Arabic? (to a man)' }, 'Answer that it is because you like travel.', [
        becauseTravel,
        S('I study Arabic because I like travel.', 'أدرس', 'العربية', 'لأني', 'أحب', 'السفر'),
        S('I study Arabic because I like travel.', 'أنا', 'أدرس', 'العربية', 'لأني', 'أحب', 'السفر'),
      ]),
    ],
    together: [
      dictate(freeTimeReading),
      recall(hobbySwimming),
      toArabic('I work at a company.', ['أعمل', 'في', 'شركة'], ['بنك', 'يعمل']),
      respond({ voc: 'كَمْ أُخْتًا عِنْدَك؟', en: 'How many sisters do you have? (to a man)' }, 'Answer that you have two sisters.', [
        twoSisters,
        S('Two sisters.', 'أختان'),
      ]),
      dictate(becauseTravel),
      match(['أختان', 'أخوان', 'طالبان', 'هما']),
      recall(likeCooking),
      recall(likeEgyptianFood),
    ],
  },
};

const ch7: CourseLesson = {
  id: 'ak1-c7',
  number: 7,
  title: 'The oldest and the youngest',
  titleAr: 'الدرس السابع',
  goal: 'Say who is oldest, youngest, or most important with the superlative, talk about the final high school exam, and say what someone has with عند first: عندي امتحان.',
  dialogue: [
    line('Omar', 'هَلْ أَنْتِ أَكْبَرُ إِخْوَتِكِ؟', 'hal anti akbaru ikhwatiki?', 'Are you the oldest of your brothers and sisters?'),
    line(
      'Mona',
      'لا، أَخِي أَكْبَرُنا، وَأَنا أَصْغَرُ واحِدَة.',
      'lā, akhī akbarunā, wa-anā aṣgharu wāḥida.',
      "No, my brother is the oldest, and I'm the youngest.",
    ),
    line(
      'Omar',
      'أَنا أَكْبَرُ إِخْوَتِي. أَخِي الصَّغِيرُ في السَّنَةِ الأَخِيرَةِ مِنَ المَدْرَسَة.',
      'anā akbaru ikhwatī. akhī ṣ-ṣaghīru fī s-sanati l-akhīrati mina l-madrasa.',
      "I'm the oldest of my brothers and sisters. My little brother is in his last year of school.",
    ),
    line('Mona', 'هَلْ عِنْدَهُ امْتِحاناتٌ كَثِيرَة؟', 'hal ʿindahu mtiḥānātun kathīra?', 'Does he have a lot of exams?'),
    line(
      'Omar',
      'نَعَم، عِنْدَهُ امْتِحانُ الثّانَوِيَّةِ العامَّةِ غَدًا. هُوَ أَهَمُّ امْتِحانٍ في مِصْر.',
      'naʿam, ʿindahu mtiḥānu th-thānawiyyati l-ʿāmmati ghadan. huwa ahammu mtiḥānin fī miṣr.',
      "Yes, he has the final high school exam tomorrow. It's the most important exam in Egypt.",
    ),
    line('Mona', 'لِماذا هُوَ أَهَمُّ امْتِحان؟', 'limādhā huwa ahammu mtiḥān?', 'Why is it the most important exam?'),
    line(
      'Omar',
      'لِأَنَّ دَرَجاتِهِ مُهِمَّةٌ جِدًّا لِلْجامِعَة.',
      'li-anna darajātihi muhimmatun jiddan li-l-jāmiʿa.',
      'Because his grades matter a lot for university.',
    ),
    line(
      'Mona',
      'إِنْ شاءَ اللّٰهُ سَيَحْصُلُ عَلى أَعْلى الدَّرَجات!',
      'in shāʾa llāhu sa-yaḥṣulu ʿalā aʿlā d-darajāt!',
      "God willing, he'll get the highest grades!",
    ),
    line(
      'Omar',
      'شُكْرًا! كانَتْ جَدَّتِي، رَحِمَها اللّٰه، تَقُولُ إِنَّهُ أَذْكى واحِدٍ في العائِلَة.',
      'shukran! kānat jaddatī, raḥimahā llāh, taqūlu innahu adhkā wāḥidin fī l-ʿāʾila.',
      'Thanks! My grandmother, may God rest her soul, used to say he was the smartest one in the family.',
    ),
  ],
  words: [
    'أكبر',
    'أصغر',
    'أجمل',
    'أصعب',
    'أهم',
    'أعلى',
    'أذكى',
    'إخوتي',
    'العالم',
    'المدرسة',
    'الأخيرة',
    'امتحان',
    'الثانوية العامة',
    'درجات',
    'مهم',
    'غدا',
    'أذاكر',
    'جدتي',
    'رحمها الله',
  ],
  parts: {
    written: [
      copy(cairoMostBeautiful),
      trace(examTomorrow),
      copy(oldestSiblings),
      copy(hardestExam),
      copy(brotherSchool),
      copy(studyEveryDay),
      recall(youngestSiblings),
      recall(mostImportantExam),
    ],
    drag: [
      match(['أكبر', 'أصغر', 'أجمل', 'أهم', 'أعلى']),
      toArabic("I'm the oldest of my brothers and sisters.", ['أنا', 'أكبر', 'إخوتي'], ['أصغر', 'أخي']),
      toArabic('I have an exam tomorrow.', ['عندي', 'امتحان', 'غدا'], ['اليوم', 'درس']),
      toEnglish('القاهِرَةُ أَكْبَرُ مَدِينَةٍ في مِصْر', ['Cairo', 'is', 'the', 'biggest', 'city', 'in', 'Egypt'], ['smallest', 'world']),
      toArabic('It is the last year.', ['هي', 'السنة', 'الأخيرة'], ['هو', 'الماضية']),
      toEnglish('هُوَ أَذْكى طالِبٍ في المَدْرَسَة', ['He', 'is', 'the', 'smartest', 'student', 'in', 'the', 'school'], ['oldest', 'university']),
      buildWord('إخوتي', ['ح', 'ث']),
    ],
    listen: [
      dictate(mostBeautifulShort),
      dictate(youngestSiblings),
      dictate(examTomorrow),
      dictate(importantExam),
      respond(
        { voc: 'هَلْ أَنْتَ أَكْبَرُ إِخْوَتِك؟', en: 'Are you the oldest of your brothers and sisters? (to a man)' },
        'Answer yes, in a full sentence: you are the oldest of your brothers and sisters.',
        [oldestSiblings, S("Yes, I'm the oldest of my brothers and sisters.", 'نعم', 'أنا', 'أكبر', 'إخوتي')],
      ),
      respond({ voc: 'هَلْ تُذاكِرُ كُلَّ يَوْم؟', en: 'Do you study every day? (to a man)' }, 'Answer yes: you study every day.', [
        studyEveryDay,
        S('Yes, I study every day.', 'نعم', 'أذاكر', 'كل', 'يوم'),
        S('I study every day.', 'أنا', 'أذاكر', 'كل', 'يوم'),
        S('Yes, I study every day.', 'نعم', 'أنا', 'أذاكر', 'كل', 'يوم'),
        S('Every day.', 'كل', 'يوم'),
        S('Yes, every day.', 'نعم', 'كل', 'يوم'),
      ]),
    ],
    together: [
      dictate(cairoMostBeautiful),
      recall(cairoBiggestShort),
      toArabic('I like reading.', ['أحب', 'القراءة'], ['السباحة', 'أشرب']),
      respond({ voc: 'مَتى الامْتِحان؟', en: 'When is the exam?' }, 'Answer that you have the final high school exam tomorrow.', [
        generalExamTomorrow,
        examTomorrow,
        S('Tomorrow.', 'غدا'),
      ]),
      dictate(hardestExam),
      match(['إخوتي', 'العالم', 'المدرسة', 'رحمها الله']),
      recall(goodGrades),
      recall(twoSisters),
    ],
  },
};

const ch8: CourseLesson = {
  id: 'ak1-c8',
  number: 8,
  title: 'What I studied',
  titleAr: 'الدرس الثامن',
  goal: 'Talk about what you studied, your major, and your plans for the future with the past tense, and make it negative with ما.',
  dialogue: [
    line('Mona', 'مَاذا دَرَسْتَ في الجامِعَة؟', 'mādhā darasta fī l-jāmiʿa?', 'What did you study at university?'),
    line(
      'Omar',
      'دَرَسْتُ التِّجارَة، ثُمَّ عَمِلْتُ في بَنْك. وَأَنْتِ؟',
      'darastu t-tijāra, thumma ʿamiltu fī bank. wa-anti?',
      'I studied business, then I worked at a bank. And you?',
    ),
    line(
      'Mona',
      'دَرَسْتُ الأَدَب، وَسافَرْتُ إِلى فَرَنْسا سَنَةً.',
      'darastu l-adab, wa-sāfartu ilā faransā sanatan.',
      'I studied literature, and I went to France for a year.',
    ),
    line('Omar', 'أَنا ما سافَرْتُ إِلى أُورُوبّا قَطّ!', 'anā mā sāfartu ilā ūrūbbā qaṭṭ!', "I've never been to Europe!"),
    line('Mona', 'لِماذا دَرَسْتَ التِّجارَة؟', 'limādhā darasta t-tijāra?', 'Why did you study business?'),
    line(
      'Omar',
      'لِأَنِّي أُرِيدُ وَظِيفَةً جَيِّدَةً في المُسْتَقْبَل. وَما تَخَصُّصُكِ الْآن؟',
      'li-annī urīdu waẓīfatan jayyidatan fī l-mustaqbal. wa-mā takhaṣṣuṣuki l-ān?',
      "Because I want a good job in the future. And what's your major now?",
    ),
    line(
      'Mona',
      'تَخَصُّصِي الآنَ الاقْتِصاد. أَقْرَأُ بِالعَرَبِيَّةِ وَأَسْتَعْمِلُ القامُوسَ كَثِيرًا!',
      'takhaṣṣuṣī l-āna l-iqtiṣād. aqraʾu bi-l-ʿarabiyyati wa-astaʿmilu l-qāmūsa kathīran!',
      'My major now is economics. I read in Arabic and use the dictionary a lot!',
    ),
    line('Omar', 'وَهَلْ عِنْدَكِ وَقْتٌ لِلسِّباحَة؟', 'wa-hal ʿindaki waqtun li-s-sibāḥa?', 'And do you have time for swimming?'),
    line(
      'Mona',
      'لا، ما سَبَحْتُ مُنْذُ شَهْر! قَرَأْتُ كُتُبًا كَثِيرَةً فَقَط.',
      'lā, mā sabaḥtu mundhu shahr! qaraʾtu kutuban kathīratan faqaṭ.',
      "No, I haven't been swimming for a month! I've only read a lot of books.",
    ),
  ],
  words: [
    'درست',
    'درس|past',
    'عملت',
    'سافرت',
    'تخرجت',
    'قرأت',
    'ما|not',
    'التجارة',
    'الأدب',
    'الدراسة',
    'الاقتصاد',
    'الهندسة',
    'الطب',
    'كلية',
    'تخصصي',
    'القاموس',
    'أستعمل',
    'وظيفة',
    'المستقبل',
    'فرنسا',
    'السنة',
    'الماضية',
  ],
  parts: {
    written: [
      copy(studiedBusinessCairo),
      trace(studiedBusiness),
      copy(workedBank),
      copy(majorEconomics),
      copy(graduatedUni),
      copy(useDictionary),
      recall(didntStudyLit),
      recall(noTravelLastYear),
    ],
    drag: [
      match(['درست', 'عملت', 'سافرت', 'تخرجت', 'قرأت']),
      match(['الأدب', 'الاقتصاد', 'الهندسة', 'الطب', 'المستقبل']),
      toArabic("I didn't study literature.", ['ما|not', 'درست', 'الأدب'], ['التجارة', 'سافرت']),
      match(['درست', 'أدرس', 'الدراسة']),
      toEnglish('عَمِلْتُ في بَنْك', ['I', 'worked', 'at', 'a', 'bank'], ['studied', 'company', 'he']),
      toArabic('My brother studied at the business school.', ['درس|past', 'أخي', 'في', 'كلية', 'التجارة'], ['درست', 'الأدب']),
      toArabic('My cousin studied engineering.', ['درس|past', 'ابن', 'عمي', 'الهندسة'], ['درست', 'الطب']),
      buildWord('سافرت', ['ص', 'ث']),
    ],
    listen: [
      dictate(brotherStudied),
      dictate(wantJobFuture),
      dictate(sisterMedicine),
      dictate(studyImportant),
      respond({ voc: 'مَاذا دَرَسْت؟', en: 'What did you study? (to a man)' }, 'Answer in a full sentence: you studied business.', [
        studiedBusiness,
        S('I studied business.', 'أنا', 'درست', 'التجارة'),
      ]),
      respond(
        { voc: 'هَلْ سافَرْتَ السَّنَةَ الماضِيَة؟', en: 'Did you travel last year? (to a man)' },
        "Answer no, in a full sentence: you didn't travel last year.",
        [
          noTravelLastYear,
          S("No, I didn't travel last year.", 'لا', 'ما|not', 'سافرت', 'السنة', 'الماضية'),
          S("I didn't travel last year.", 'أنا', 'ما|not', 'سافرت', 'السنة', 'الماضية'),
          S("No, I didn't travel last year.", 'لا', 'أنا', 'ما|not', 'سافرت', 'السنة', 'الماضية'),
        ],
      ),
      respond({ voc: 'ما تَخَصُّصُك؟', en: "What's your major? (to a man)" }, 'Answer that your major is economics.', [
        majorEconomics,
        S('Economics.', 'الاقتصاد'),
      ]),
    ],
    together: [
      dictate(studiedBusinessCairo),
      recall(workedBank),
      toArabic("I'm the youngest of my brothers and sisters.", ['أنا', 'أصغر', 'إخوتي'], ['أكبر', 'أنت']),
      respond({ voc: 'أَيْنَ عَمِلْت؟', en: 'Where did you work? (to a man)' }, 'Answer in a full sentence: you worked at a bank.', [
        workedBank,
        S('I worked at a bank.', 'أنا', 'عملت', 'في', 'بنك'),
      ]),
      dictate(didntReadBook),
      match(['التجارة', 'كلية', 'فرنسا', 'السنة']),
      recall(cousinEngineering),
      recall(becauseTravel),
    ],
  },
};

const ch9: CourseLesson = {
  id: 'ak1-c9',
  number: 9,
  title: 'My day',
  titleAr: 'الدرس التاسع',
  goal: 'Describe your day hour by hour with الساعة and the ordinals, say first and second, and say how often with عادة and دائما.',
  dialogue: [
    line('Omar', 'مَتى تَسْتَيْقِظِينَ كُلَّ يَوْم؟', 'matā tastayqiẓīna kulla yawm?', 'When do you wake up every day?'),
    line('Mona', 'أَسْتَيْقِظُ السّاعَةَ السّادِسَة.', 'astayqiẓu s-sāʿata s-sādisa.', 'I wake up at six.'),
    line('Omar', 'السّادِسَة! لِماذا؟', 'as-sādisa! limādhā?', 'Six! Why?'),
    line(
      'Mona',
      'دَرْسِي الأَوَّلُ السّاعَةَ الثّامِنَة، وَأَتَناوَلُ الفُطُورَ أَوَّلًا.',
      'darsī l-awwalu s-sāʿata th-thāmina, wa-atanāwalu l-fuṭūra awwalan.',
      'My first class is at eight, and I have breakfast first.',
    ),
    line('Omar', 'أَنا أَسْتَيْقِظُ السّاعَةَ التّاسِعَة!', 'anā astayqiẓu s-sāʿata t-tāsiʿa!', 'I wake up at nine!'),
    line('Mona', 'التّاسِعَة! وَمَتى تَتَناوَلُ الفُطُور؟', 'at-tāsiʿa! wa-matā tatanāwalu l-fuṭūr?', 'Nine! And when do you have breakfast?'),
    line(
      'Omar',
      'لا أَتَناوَلُ الفُطُورَ عادَةً، لِذٰلِكَ أَنا جائِعٌ دائِمًا في الدَّرْسِ الثّانِي!',
      'lā atanāwalu l-fuṭūra ʿādatan, li-dhālika anā jāʾiʿun dāʾiman fī d-darsi th-thānī!',
      "I don't usually have breakfast, so I'm always hungry in my second class!",
    ),
    line('Mona', 'وَمَتى تَنامُ في اللَّيْل؟', 'wa-matā tanāmu fī l-layl?', 'And when do you go to sleep at night?'),
    line(
      'Omar',
      'أَعُودُ إِلى البَيْتِ السّاعَةَ السّابِعَة، وَأَتَناوَلُ العَشاء، ثُمَّ أَنامُ السّاعَةَ الواحِدَةَ وَالنِّصْف!',
      'aʿūdu ilā l-bayti s-sāʿata s-sābiʿa, wa-atanāwalu l-ʿashāʾ, thumma anāmu s-sāʿata l-wāḥidata wa-n-niṣf!',
      'I get home at seven and have dinner, then I go to sleep at half past one!',
    ),
  ],
  words: [
    'أستيقظ',
    'أذهب',
    'أعود',
    'أنام',
    'أتناول',
    'الفطور',
    'العشاء',
    'العمل',
    'الساعة',
    'السادسة',
    'السابعة',
    'الثامنة',
    'التاسعة',
    'النصف',
    'صباحا',
    'مساء',
    'عادة',
    'دائما',
    'جائع',
    'الدرس',
    'الأول',
    'الثاني',
    'متى',
  ],
  parts: {
    written: [
      copy(wakeSixWork),
      trace(wakeSix),
      copy(breakfastEveryDay),
      copy(firstLesson),
      copy(homeAtSeven),
      copy(dinnerEight),
      recall(goUni),
      recall(alwaysHungry),
    ],
    drag: [
      match(['السادسة', 'السابعة', 'الثامنة', 'صباحا', 'مساء']),
      toArabic('I wake up at seven.', ['أستيقظ', 'الساعة', 'السابعة'], ['السادسة', 'أذهب']),
      toArabic('This is the first lesson.', ['هذا', 'هو', 'الدرس', 'الأول'], ['الثاني', 'هذه']),
      toEnglish('أَذْهَبُ إِلى العَمَلِ مَساءً', ['I', 'go', 'to', 'work', 'in', 'the', 'evening'], ['morning', 'university']),
      toArabic('I have breakfast every day.', ['أتناول', 'الفطور', 'كل', 'يوم'], ['أذهب', 'اليوم']),
      toArabic('I wake up at half past seven.', ['أستيقظ', 'الساعة', 'السابعة', 'والنصف'], ['الثامنة', 'أنام']),
      buildWord('الساعة', ['ص', 'غ']),
    ],
    listen: [
      dictate(wakeSeven),
      dictate(sleepNine),
      dictate(usuallyWorkMorning),
      respond({ voc: 'مَتى تَسْتَيْقِظ؟', en: 'When do you wake up? (to a man)' }, 'Answer that you wake up at six.', [
        wakeSix,
        S('I wake up at six.', 'أنا', 'أستيقظ', 'الساعة', 'السادسة'),
        S('At six.', 'الساعة', 'السادسة'),
      ]),
      respond({ voc: 'مَتى تَذْهَبُ إِلى العَمَل؟', en: 'When do you go to work? (to a man)' }, 'Answer that you go to work in the evening.', [
        workEvening,
        S('I go to work in the evening.', 'أنا', 'أذهب', 'إلى', 'العمل', 'مساء'),
        S('In the evening.', 'مساء'),
      ]),
      respond({ voc: 'مَتى تَعُودُ إِلى البَيْت؟', en: 'When do you come back home? (to a man)' }, 'Answer that you come back home at seven.', [
        homeAtSeven,
        S('I come back home at seven.', 'أنا', 'أعود', 'إلى', 'البيت', 'الساعة', 'السابعة'),
        S('I come back at seven.', 'أعود', 'الساعة', 'السابعة'),
        S('I come back at seven.', 'أنا', 'أعود', 'الساعة', 'السابعة'),
        S('At seven.', 'الساعة', 'السابعة'),
      ]),
    ],
    together: [
      dictate(wakeSixWork),
      recall(wakeSevenThirty),
      toArabic('I studied business.', ['درست', 'التجارة'], ['ما|not', 'الأدب']),
      respond({ voc: 'هَلْ هٰذا هُوَ الدَّرْسُ الأَوَّل؟', en: 'Is this the first lesson?' }, 'Answer no: this is the second lesson.', [
        secondLesson,
        S('No, this is the second lesson.', 'لا', 'هذا', 'هو', 'الدرس', 'الثاني'),
        S("It's the second lesson.", 'هو', 'الدرس', 'الثاني'),
        S("No, it's the second lesson.", 'لا', 'هو', 'الدرس', 'الثاني'),
        S('The second lesson.', 'الدرس', 'الثاني'),
        S('No, the second lesson.', 'لا', 'الدرس', 'الثاني'),
        S('The second.', 'الثاني'),
        S('No, the second.', 'لا', 'الثاني'),
      ]),
      dictate(firstLesson),
      match(['أنام', 'أعود', 'عادة', 'دائما', 'العشاء']),
      recall(traveledFrance),
    ],
  },
};

const ch10: CourseLesson = {
  id: 'ak1-c10',
  number: 10,
  title: 'Where the family lives',
  titleAr: 'الدرس العاشر',
  goal: 'Describe a family home room by room, compare with أكبر من and أقرب, say what you want or prefer with أن and a verb, and say what happens if with إذا and لو.',
  dialogue: [
    line('Mona', 'هَلْ تَسْكُنُ عائِلَتُكَ في بَيْتٍ كَبِير؟', 'hal taskunu ʿāʾilatuka fī baytin kabīr?', 'Does your family live in a big house?'),
    line(
      'Omar',
      'نَعَم، بَيْتُهُم أَكْبَرُ مِنْ شَقَّتِي بِكَثِير.',
      'naʿam, baytuhum akbaru min shaqqatī bi-kathīr.',
      'Yes, their house is much bigger than my apartment.',
    ),
    line('Mona', 'كَمْ غُرْفَةً فِيه؟', 'kam ghurfatan fīh?', 'How many rooms does it have?'),
    line(
      'Omar',
      'فِيهِ سِتُّ غُرَف، وَمَطْبَخٌ واسِع، وَحَدِيقَةٌ صَغِيرَة.',
      'fīhi sittu ghuraf, wa-maṭbakhun wāsiʿ, wa-ḥadīqatun ṣaghīra.',
      'It has six rooms, a roomy kitchen, and a small garden.',
    ),
    line(
      'Mona',
      'لَوْ كانَ عِنْدِي بَيْتٌ بِحَدِيقَة، لَكُنْتُ سَعِيدَةً جِدًّا!',
      'law kāna ʿindī baytun bi-ḥadīqa, la-kuntu saʿīdatan jiddan!',
      "If I had a house with a garden, I'd be very happy!",
    ),
    line(
      'Omar',
      'البَيْتُ أَوْسَعُ مِنْ شَقَّتِي، لٰكِنَّ شَقَّتِي أَقْرَبُ إِلى الجامِعَة.',
      'al-baytu awsaʿu min shaqqatī, lākinna shaqqatī aqrabu ilā l-jāmiʿa.',
      'The house is roomier than my apartment, but my apartment is closer to the university.',
    ),
    line('Mona', 'هَلْ تُرِيدُ أَنْ تَزُورَهُم؟', 'hal turīdu an tazūrahum?', 'Do you want to visit them?'),
    line(
      'Omar',
      'طَبْعًا! إِذا كانَ عِنْدِي وَقْت، أُسافِرُ إِلى القاهِرَةِ في الصَّيْف.',
      'ṭabʿan! idhā kāna ʿindī waqt, usāfiru ilā l-qāhirati fī ṣ-ṣayf.',
      'Of course! If I have time, I go to Cairo in the summer.',
    ),
  ],
  words: [
    'غرفة',
    'غرف',
    'المطبخ',
    'الحديقة',
    'الحمام',
    'الشقة',
    'نسكن',
    'أحسن',
    'أسهل',
    'أوسع',
    'أقرب',
    'أفضل',
    'أزور',
    'لو',
    'كان',
    'جميلا',
    'نذهب',
    'البحر',
    'الفرنسية',
  ],
  parts: {
    written: [
      copy(ifNiceSea),
      trace(thisBetter),
      copy(houseBigger),
      copy(weLiveBigHouse),
      copy(kitchenBigger),
      copy(preferHouse),
      recall(gardenSmall),
      recall(ifTravelVisit),
    ],
    drag: [
      match(['أحسن', 'أسهل', 'أوسع', 'أقرب', 'البحر']),
      match(['غرفة', 'المطبخ', 'الحديقة', 'الحمام']),
      toArabic('The house is roomier than the apartment.', houseRoomier, ['أصغر', 'في']),
      toArabic('I want to visit my family.', ['أريد', 'أن', 'أزور', 'عائلتي'], ['أسكن', 'أمي']),
      toEnglish('العَرَبِيَّةُ أَسْهَلُ مِنَ الفَرَنْسِيَّة', ['Arabic', 'is', 'easier', 'than', 'French'], ['harder', 'English']),
      toEnglish('لَوْ كانَتْ عِنْدِي حَدِيقَةٌ لَكُنْتُ سَعِيدًا', ['If', 'I', 'had', 'a', 'garden', 'I', 'would', 'be', 'happy'], ['house', 'sad']),
      toArabic('If the weather is nice, we go to the sea.', ['إذا', 'كان', 'الجو', 'جميلا', 'نذهب', 'إلى', 'البحر'], ['بارد', 'أذهب']),
      buildWord('الشقة', ['ق', 'ث']),
    ],
    listen: [
      dictate(houseBigger),
      dictate(apartmentCloser),
      dictate(bathroomNew),
      respond(
        { voc: 'مَاذا تُرِيدُ أَنْ تَفْعَلَ في الصَّيْف؟', en: 'What do you want to do in the summer? (to a man)' },
        'Answer in a full sentence: you want to visit your family.',
        [
          visitFamily,
          S('I want to visit my family.', 'أنا', 'أريد', 'أن', 'أزور', 'عائلتي'),
          S('I want to visit my family in the summer.', 'أريد', 'أن', 'أزور', 'عائلتي', 'في', 'الصيف'),
          S('I want to visit my family in the summer.', 'أنا', 'أريد', 'أن', 'أزور', 'عائلتي', 'في', 'الصيف'),
        ],
      ),
      respond(
        { voc: 'أَيُّهُما أَسْهَل، العَرَبِيَّةُ أَمِ الفَرَنْسِيَّة؟', en: 'Which is easier, Arabic or French?' },
        'Answer in a full sentence: Arabic is easier than French.',
        [arabicEasier, S('Arabic is easier.', 'العربية', 'أسهل')],
      ),
      respond(
        { voc: 'هَلْ تُفَضِّلُ البَيْتَ أَمِ الشَّقَّة؟', en: 'Do you prefer a house or an apartment? (to a man)' },
        'Answer in a full sentence: you prefer to live in a house.',
        [
          preferHouse,
          S('I prefer to live in a house.', 'أنا', 'أفضل', 'أن', 'أسكن', 'في', 'بيت'),
          S('I prefer the house.', 'أفضل', 'البيت'),
          S('I prefer the house.', 'أنا', 'أفضل', 'البيت'),
        ],
      ),
    ],
    together: [
      dictate(ifNiceSea),
      recall(houseRoomier),
      toArabic('I wake up at six.', ['أستيقظ', 'الساعة', 'السادسة'], ['الثامنة', 'أذهب']),
      respond({ voc: 'هَلْ هٰذا أَحْسَن؟', en: 'Is this better?' }, 'Answer yes: this is better.', [
        S('Yes, this is better.', 'نعم', 'هذا', 'أحسن'),
        thisBetter,
        S('Better.', 'أحسن'),
        S('Yes, better.', 'نعم', 'أحسن'),
      ]),
      dictate(arabicEasier),
      match(['الشقة', 'غرف', 'كان', 'نذهب']),
      recall(wantTravel),
      recall(cairoBiggestShort),
    ],
  },
};

const ch11: CourseLesson = {
  id: 'ak1-c11',
  number: 11,
  title: 'Friends',
  titleAr: 'الدرس الحادي عشر',
  goal: 'Describe people with الذي and التي, report what someone said with قال and يقول, and talk about friends and feeling shy.',
  dialogue: [
    line(
      'Mona',
      'مَنْ هٰذا الشّابُّ الَّذِي يَتَكَلَّمُ مَعَ أُخْتِك؟',
      'man hādhā sh-shābbu lladhī yatakallamu maʿa ukhtik?',
      'Who is that young man talking with your sister?',
    ),
    line(
      'Omar',
      'هٰذا صَدِيقِي سامِي. هُوَ الطّالِبُ الَّذِي يَسْكُنُ مَعِي.',
      'hādhā ṣadīqī Sāmī. huwa ṭ-ṭālibu lladhī yaskunu maʿī.',
      "That's my friend Sami. He's the student who lives with me.",
    ),
    line(
      'Mona',
      'قالَتْ لِي زَمِيلَتِي إِنَّهُ لا يَتَكَلَّمُ كَثِيرًا.',
      'qālat lī zamīlatī innahu lā yatakallamu kathīran.',
      "My classmate told me he doesn't talk much.",
    ),
    line(
      'Omar',
      'نَعَم، هُوَ خَجُولٌ قَلِيلًا. يَشْعُرُ بِالخَجَلِ مَعَ ناسٍ لا يَعْرِفُهُم.',
      'naʿam, huwa khajūlun qalīlan. yashʿuru bi-l-khajali maʿa nāsin lā yaʿrifuhum.',
      "Yes, he's a little shy. He feels shy with people he doesn't know.",
    ),
    line(
      'Mona',
      'أَنا أَيْضًا أَشْعُرُ بِالخَجَلِ أَحْيانًا، خاصَّةً في الدَّرْس.',
      'anā ayḍan ashʿuru bi-l-khajali aḥyānan, khāṣṣatan fī d-dars.',
      'I feel shy sometimes too, especially in class.',
    ),
    line('Omar', 'حَقًّا؟ لٰكِنَّكِ تَتَكَلَّمِينَ كَثِيرًا مَعِي!', 'ḥaqqan? lākinnaki tatakallamīna kathīran maʿī!', 'Really? But you talk a lot with me!'),
    line(
      'Mona',
      'لِأَنَّكَ صَدِيقٌ قَدِيم. مَعَ الأَصْدِقاءِ أَشْعُرُ بِالسَّعادَة.',
      'li-annaka ṣadīqun qadīm. maʿa l-aṣdiqāʾi ashʿuru bi-s-saʿāda.',
      "Because you're an old friend. With friends I feel happy.",
    ),
    line(
      'Omar',
      'سامِي مِثْلُكِ. هُوَ لَطِيفٌ جِدًّا عِنْدَما تَعْرِفِينَه.',
      'Sāmī mithluki. huwa laṭīfun jiddan ʿindamā taʿrifīnah.',
      "Sami is like you. He's very nice once you get to know him.",
    ),
  ],
  words: [
    'صديقي',
    'صديقتي',
    'أصدقاء',
    'الصداقة',
    'زميل',
    'الناس',
    'الذي',
    'التي',
    'قال',
    'قالت',
    'يقول',
    'يتكلم',
    'كثيرا',
    'أشعر',
    'بالسعادة',
    'الخجل',
    'خجول',
    'أحيانا',
    'يسكن',
    'تسكن|she',
    'أعرف',
    'الطالبة',
    'معي',
  ],
  parts: {
    written: [
      copy(friendCairoStudent),
      trace(feelHappy),
      copy(friendLivesHere),
      copy(motherSaidThanks),
      copy(shyLittle),
      copy(classmateFrench),
      recall(friendFSays),
      recall(feelShyPeople),
    ],
    drag: [
      match(['الذي', 'التي', 'قال', 'قالت', 'أحيانا']),
      toArabic('This is the student who lives with me.', ['هذه', 'هي', 'الطالبة', 'التي', 'تسكن|she', 'معي'], ['الذي', 'يسكن']),
      toArabic('I know the student who studies Arabic.', ['أعرف', 'الطالب', 'الذي', 'يدرس', 'العربية'], ['التي', 'تدرس']),
      toEnglish('قالَتْ أُمِّي شُكْرًا', ['My', 'mother', 'said', 'thank', 'you'], ['father', 'says', 'sorry']),
      toArabic('I feel happy sometimes.', ['أشعر', 'بالسعادة', 'أحيانا'], ['يقول', 'كل']),
      toArabic('My friend talks a lot.', ['صديقي', 'يتكلم', 'كثيرا'], ['يقول', 'قليلا']),
      toArabic('I have friends in Cairo.', ['عندي', 'أصدقاء', 'في', 'القاهرة'], ['صديقي', 'معي']),
      buildWord('صديقتي', ['ض', 'ة']),
    ],
    listen: [
      dictate(studentStudiesArabic),
      dictate(shyStudentWithMe),
      dictate(friendFCairo),
      respond(
        { voc: 'مَنْ هٰذِهِ؟', en: 'Who is this (woman)?' },
        'Answer that she is the student who lives with you.',
        [
          studentWithMe,
          S("She's the student who lives with me.", 'هي', 'الطالبة', 'التي', 'تسكن|she', 'معي'),
          S('This is the student who lives with me.', 'هذه', 'هي', 'الطالبة', 'التي', 'تسكن|she', 'معي'),
        ],
        { hint: 'The student who lives with me.' },
      ),
      respond(
        { voc: 'مَاذا قالَتْ أُمُّك؟', en: 'What did your mother say? (to a man)' },
        'Answer in a full sentence: your mother said thank you.',
        [motherSaidThanks, S('My mother said thank you.', 'أمي', 'قالت', 'شكرا'), S('She said thank you.', 'قالت', 'شكرا')],
      ),
      respond({ voc: 'هَلْ أَنْتَ خَجُول؟', en: 'Are you shy? (to a man)' }, 'Answer as a man: you are a little shy.', [
        shyLittle,
        S("Yes, I'm a little shy.", 'نعم', 'أنا', 'خجول', 'قليلا'),
        S('A little.', 'قليلا'),
        S('Yes, a little.', 'نعم', 'قليلا'),
        S('A little shy.', 'خجول', 'قليلا'),
        S('Yes, a little shy.', 'نعم', 'خجول', 'قليلا'),
      ]),
    ],
    together: [
      dictate(friendCairoStudent),
      recall(studentWithMe),
      toArabic('I want to visit my family.', ['أريد', 'أن', 'أزور', 'عائلتي'], ['أسافر', 'الشقة']),
      respond({ voc: 'كَيْفَ تَشْعُر؟', en: 'How do you feel? (to a man)' }, 'Answer as a man: you feel happy sometimes.', [
        feelHappy,
        S('I feel happy sometimes.', 'أنا', 'أشعر', 'بالسعادة', 'أحيانا'),
        S('I feel happy sometimes.', 'أحيانا', 'أشعر', 'بالسعادة'),
        S('I feel happy sometimes.', 'أنا', 'أحيانا', 'أشعر', 'بالسعادة'),
        S('I feel happy.', 'أشعر', 'بالسعادة'),
        S('I feel happy.', 'أنا', 'أشعر', 'بالسعادة'),
        S('Happy sometimes. (a man speaking)', 'سعيد', 'أحيانا'),
        S("I'm happy sometimes. (a man speaking)", 'أنا', 'سعيد', 'أحيانا'),
        S('Happy. (a man speaking)', 'سعيد'),
        S("I'm happy. (a man speaking)", 'أنا', 'سعيد'),
      ]),
      dictate(friendSaidThanks),
      match(['أصدقاء', 'زميل', 'الناس', 'معي']),
      recall(friendshipImportant),
      recall(wakeSix),
    ],
  },
};

const ch12: CourseLesson = {
  id: 'ak1-c12',
  number: 12,
  title: 'A big decision',
  titleAr: 'الدرس الثاني عشر',
  goal: 'Talk through a hard decision and your plans with the future, سـ and سوف, say what will not happen with لن, and say for how long: سنتين.',
  dialogue: [
    line('Omar', 'مَاذا سَتَفْعَلِينَ بَعْدَ التَّخَرُّج؟', 'mādhā sa-tafʿalīna baʿda t-takharruj?', 'What will you do after you graduate?'),
    line(
      'Mona',
      'حَصَلْتُ عَلى مِنْحَة! سَأُسافِرُ إِلى القاهِرَةِ السَّنَةَ القادِمَة.',
      'ḥaṣaltu ʿalā minḥa! sa-usāfiru ilā l-qāhirati s-sanata l-qādima.',
      "I got a scholarship! I'm going to Cairo next year.",
    ),
    line('Omar', 'مَبْرُوك! هَلْ سَتَدْرُسِينَ هُناك؟', 'mabrūk! hal sa-tadrusīna hunāk?', 'Congratulations! Will you study there?'),
    line(
      'Mona',
      'نَعَم، سَأَدْرُسُ العَرَبِيَّة. لٰكِنَّ القَرارَ كانَ صَعْبًا.',
      'naʿam, sa-adrusu l-ʿarabiyya. lākinna l-qarāra kāna ṣaʿban.',
      "Yes, I'll study Arabic. But the decision was hard.",
    ),
    line('Omar', 'لِماذا كانَ صَعْبًا؟', 'limādhā kāna ṣaʿban?', 'Why was it hard?'),
    line(
      'Mona',
      'لِأَنِّي سَأَتْرُكُ عَمَلِي وَعائِلَتِي سَنَتَيْن، وَأُمِّي خائِفَةٌ قَلِيلًا.',
      'li-annī sa-atruku ʿamalī wa-ʿāʾilatī sanatayn, wa-ummī khāʾifatun qalīlan.',
      "Because I'll leave my job and my family for two years, and my mother is a little worried.",
    ),
    line(
      'Omar',
      'هٰذِهِ فُرْصَةٌ كَبِيرَة. ما رَأْيُ أَبِيكِ؟',
      'hādhihi furṣatun kabīra. mā raʾyu abīki?',
      'This is a big opportunity. What does your father think?',
    ),
    line(
      'Mona',
      'يَقُولُ إِنَّها فُرْصَةٌ مُمْتازَة، وَلَنْ أَتْرُكَها!',
      'yaqūlu innahā furṣatun mumtāza, wa-lan atrukahā!',
      "He says it's an excellent opportunity, and I won't let it go!",
    ),
    line('Omar', 'لَنْ تَنْدَمِي، إِنْ شاءَ اللّٰه!', 'lan tandamī, in shāʾa llāh!', "You won't regret it, God willing!"),
  ],
  words: [
    'القرار',
    'صعب',
    'فرصة',
    'رأي',
    'أفكر',
    'خائفة',
    'منحة',
    'مبروك',
    'عملي',
    'سأسافر',
    'سأدرس',
    'سأترك',
    'ستبقى',
    'سوف',
    'لن',
    'أسافر',
    'أترك',
    'سنتين',
    'السنة القادمة',
  ],
  parts: {
    written: [
      copy(nextYearEgypt),
      trace(decisionHard),
      copy(travelEgypt),
      copy(willWorkCairo),
      copy(leaveJobTwoYears),
      copy(familyWillStay),
      recall(wontTravelSummer),
      recall(bigChance),
    ],
    drag: [
      match(['سأسافر', 'سأدرس', 'لن', 'منحة', 'صعب']),
      match(['فرصة', 'سنتين', 'مبروك', 'أفكر']),
      toArabic('I will travel to Egypt next year.', ['سأسافر', 'إلى', 'مصر', 'السنة القادمة'], ['سافرت', 'لن']),
      toArabic("I won't leave my family.", ['لن', 'أترك', 'عائلتي'], ['سأترك', 'أسافر']),
      toEnglish('سَوْفَ أَعْمَلُ في القاهِرَة', ['I', 'will', 'work', 'in', 'Cairo'], ['worked', 'study', 'Egypt']),
      toArabic('The decision is hard.', ['القرار', 'صعب'], ['جميل', 'الحياة']),
      buildWord('منحة', ['ج', 'خ']),
    ],
    listen: [
      dictate(willStudyArabicCairo),
      dictate(haveScholarship),
      dictate(motherWorried),
      respond(
        { voc: 'مَاذا سَتَفْعَلُ السَّنَةَ القادِمَة؟', en: 'What will you do next year? (to a man)' },
        'Answer in a full sentence: you will travel to Egypt.',
        [
          travelEgypt,
          S('I will travel to Egypt.', 'أنا', 'سأسافر', 'إلى', 'مصر'),
          S('I will travel to Egypt.', 'سوف', 'أسافر', 'إلى', 'مصر'),
          S('I will travel to Egypt next year.', 'سأسافر', 'إلى', 'مصر', 'السنة القادمة'),
          S('Next year I will travel to Egypt.', 'السنة القادمة', 'سأسافر', 'إلى', 'مصر'),
          S('Next year I will travel to Egypt.', 'أنا', 'السنة القادمة', 'سأسافر', 'إلى', 'مصر'),
          S('I will travel to Egypt.', 'أنا', 'سوف', 'أسافر', 'إلى', 'مصر'),
          S('I will travel to Egypt next year.', 'أنا', 'سأسافر', 'إلى', 'مصر', 'السنة القادمة'),
        ],
      ),
      respond(
        { voc: 'هَلْ سَتُسافِرُ في الصَّيْف؟', en: 'Will you travel in the summer? (to a man)' },
        "Answer no, in a full sentence: you won't travel in the summer.",
        [
          wontTravelSummer,
          S("No, I won't travel in the summer.", 'لا', 'لن', 'أسافر', 'في', 'الصيف'),
          S("I won't travel in the summer.", 'أنا', 'لن', 'أسافر', 'في', 'الصيف'),
          S("No, I won't travel in the summer.", 'لا', 'أنا', 'لن', 'أسافر', 'في', 'الصيف'),
        ],
      ),
      respond({ voc: 'حَصَلْتُ عَلى مِنْحَة!', en: 'I got a scholarship!' }, 'Say congratulations, and that this is a big opportunity.', [
        congratsChance,
        bigChance,
        S('Congratulations!', 'مبروك'),
      ]),
    ],
    together: [
      dictate(nextYearEgypt),
      recall(travelEgypt),
      toArabic('I know the student who studies Arabic.', ['أعرف', 'الطالب', 'الذي', 'يدرس', 'العربية'], ['التي', 'أدرس']),
      // Not لا صعب: لا straight before an indefinite word can read "there is nothing hard" (as in لا مستحيل).
      respond({ voc: 'هَلِ القَرارُ سَهْل؟', en: 'Is the decision easy?' }, 'Answer no: the decision is hard.', [
        decisionHard,
        S('No, the decision is hard.', 'لا', 'القرار', 'صعب'),
        S("It's hard.", 'هو', 'صعب'),
        S("No, it's hard.", 'لا', 'هو', 'صعب'),
        S('Hard.', 'صعب'),
      ]),
      dictate(thinkingDecision),
      match(['سوف', 'القرار', 'السنة القادمة', 'خائفة']),
      recall(wontLeaveFamily),
      recall(houseBigger),
    ],
  },
};

const ch13: CourseLesson = {
  id: 'ak1-c13',
  number: 13,
  title: 'Why I stayed',
  titleAr: 'الدرس الثالث عشر',
  goal: 'Explain why you stayed: negate the past with لم, say what you think or believe with أنّ, and what someone said with إنّ.',
  dialogue: [
    line(
      'Mona',
      'لِماذا بَقِيتَ في واشِنْطُن بَعْدَ الجامِعَة؟',
      'limādhā baqīta fī wāshinṭun baʿda l-jāmiʿa?',
      'Why did you stay in Washington after university?',
    ),
    line(
      'Omar',
      'وَجَدْتُ عَمَلًا جَيِّدًا هُنا، وَأَظُنُّ أَنَّ الحَياةَ هُنا سَهْلَة.',
      'wajadtu ʿamalan jayyidan hunā, wa-aẓunnu anna l-ḥayāta hunā sahla.',
      'I found a good job here, and I think life here is easy.',
    ),
    line('Mona', 'أَلَمْ تَشْتَقْ إِلى عائِلَتِك؟', 'a-lam tashtaq ilā ʿāʾilatik?', "Didn't you miss your family?"),
    line(
      'Omar',
      'بَلى، كَثِيرًا. لٰكِنِّي لَمْ أَجِدْ عَمَلًا في القاهِرَة.',
      'balā, kathīran. lākinnī lam ajid ʿamalan fī l-qāhira.',
      "I did, a lot. But I didn't find work in Cairo.",
    ),
    line('Mona', 'هَلْ سَتَرْجِعُ إِلى مِصْرَ يَوْمًا ما؟', 'hal sa-tarjiʿu ilā miṣra yawman mā?', 'Will you go back to Egypt one day?'),
    line(
      'Omar',
      'لا أَعْرِف. أَشْتاقُ إِلى بَلَدِي، لٰكِنَّ أَصْدِقائِي هُنا الْآن.',
      'lā aʿrif. ashtāqu ilā baladī, lākinna aṣdiqāʾī hunā l-ān.',
      "I don't know. I miss my country, but my friends are here now.",
    ),
    line('Mona', 'وَهَلِ الغُرْبَةُ صَعْبَة؟', 'wa-hali l-ghurbatu ṣaʿba?', 'And is living far from home hard?'),
    line(
      'Omar',
      'في البِدايَةِ كانَتْ صَعْبَة، لٰكِنِّي تَعَلَّمْتُ الكَثِير. وَأُمِّي تَقُولُ إِنَّها فَخُورَةٌ بِي.',
      'fī l-bidāyati kānat ṣaʿba, lākinnī taʿallamtu l-kathīr. wa-ummī taqūlu innahā fakhūratun bī.',
      'At first it was hard, but I learned a lot. And my mother says she is proud of me.',
    ),
  ],
  words: [
    'لم',
    'أجد',
    'أرجع',
    'أدرس',
    'وجدت',
    'بقيت',
    'تعلمت',
    'قررت',
    'أبقى',
    'أن|that',
    'إن',
    'أظن',
    'أعتقد',
    'أشتاق',
    'بلدي',
    'الغربة',
    'أصدقائي',
    'الحياة',
    'سهلة',
    'هنا',
  ],
  parts: {
    written: [
      copy(stayLifeBeautiful),
      trace(decidedStay),
      copy(didntTravelEgypt),
      copy(thinkLifeBeautifulShort),
      copy(saidCold),
      copy(missCountry),
      recall(knowWorkHard),
      recall(didntGoBack),
    ],
    drag: [
      match(['لم', 'لن', 'هنا', 'الحياة', 'أظن']),
      toArabic("I didn't travel to Egypt.", ['لم', 'أسافر', 'إلى', 'مصر'], ['لن', 'سافرت']),
      toArabic('I decided to stay here.', ['قررت', 'أن', 'أبقى', 'هنا'], ['أن|that', 'أسافر']),
      toEnglish('أَظُنُّ أَنَّ الحَياةَ هُنا جَمِيلَة', ['I', 'think', 'that', 'life', 'here', 'is', 'beautiful'], ['know', 'hard']),
      toArabic('He said that the weather is cold.', ['قال', 'إن', 'الجو', 'بارد'], ['قالت', 'حار']),
      toArabic('My friends are here.', ['أصدقائي', 'هنا'], ['صديقي', 'بلدي']),
      buildWord('قررت', ['ف', 'ز']),
    ],
    listen: [
      dictate(knowWorkHard),
      dictate(didntFindWork),
      dictate(didntStudyLitLam),
      respond(
        { voc: 'هَلْ سافَرْتَ إِلى مِصْر؟', en: 'Did you travel to Egypt? (to a man)' },
        "Answer no with لم, in a full sentence: you didn't travel to Egypt.",
        [
          didntTravelEgypt,
          S("No, I didn't travel to Egypt.", 'لا', 'لم', 'أسافر', 'إلى', 'مصر'),
          S("I didn't travel to Egypt.", 'أنا', 'لم', 'أسافر', 'إلى', 'مصر'),
          S("No, I didn't travel to Egypt.", 'لا', 'أنا', 'لم', 'أسافر', 'إلى', 'مصر'),
        ],
      ),
      respond(
        { voc: 'مَاذا قالَ عَنِ الجَوّ؟', en: 'What did he say about the weather?' },
        'Answer in a full sentence: he said that the weather is cold.',
        [saidCold, S('He said that the weather is cold.', 'هو', 'قال', 'إن', 'الجو', 'بارد')],
      ),
      // Not لا أعتقد ...: written without the comma it reads "I don't believe that life here is easy".
      respond(
        { voc: 'هَلِ الحَياةُ هُنا صَعْبَة؟', en: 'Is life here hard?' },
        'Answer no, in a full sentence: you believe that life here is easy.',
        [
          believeLifeEasy,
          S('I believe that life here is easy.', 'أنا', 'أعتقد', 'أن|that', 'الحياة', 'هنا', 'سهلة'),
          S('No, I believe that life here is easy.', 'لا', 'أنا', 'أعتقد', 'أن|that', 'الحياة', 'هنا', 'سهلة'),
        ],
      ),
    ],
    together: [
      dictate(stayLifeBeautiful),
      recall(thinkLifeBeautifulShort),
      toArabic('I will travel to Egypt next year.', ['سأسافر', 'إلى', 'مصر', 'السنة القادمة'], ['لم', 'أسافر']),
      respond({ voc: 'مَاذا قَرَّرْت؟', en: 'What did you decide? (to a man)' }, 'Answer that you decided to stay here.', [
        decidedStay,
        S('I decided to stay here.', 'أنا', 'قررت', 'أن', 'أبقى', 'هنا'),
        S('To stay here.', 'أن', 'أبقى', 'هنا'),
      ]),
      dictate(stayedAfterUni),
      dictate(learnedALot),
      match(['أشتاق', 'الغربة', 'بلدي', 'أعتقد']),
      recall(studiedBusiness),
    ],
  },
};

export const MODULE_AK1: CourseModule = {
  id: 'ak1',
  number: 3,
  focus: 'conversation',
  title: 'Al-Kitaab Part One',
  follows: 'Follows the topics and grammar of Al-Kitaab Part One, chapters 1 to 13',
  summary:
    'Introductions, family, food, weather, free time, school exams, studies, daily life, the family home, friends, and big decisions, with the grammar each chapter of the textbook teaches.',
  lessons: [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9, ch10, ch11, ch12, ch13],
};
