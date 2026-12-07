import { buildWord, copy, dictate, match, recall, respond, S, toArabic, toEnglish, trace } from './build';
import type { CourseLesson, CourseModule, DialogueLine } from './types';

/**
 * Following Al-Kitaab Part One (third edition), chapters 1 to 13: the same topics and grammar
 * in the same order (introductions and nisba adjectives; family, pronouns and plurals;
 * the extended family and idafa; food and the present tense; weather, "this", and numbers;
 * the dual and verbal nouns; the superlative; the past tense; ordinals and the daily routine;
 * the comparative, أن with a verb, and إذا; relative clauses and reported speech; the future
 * and لن; لم and أنّ/إنّ).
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
const knowHimUni = S('I know him from the university.', 'أعرفه', 'من', 'الجامعة');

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
      respond({ voc: 'مِنْ أَيْنَ أَنْتَ؟', en: 'Where are you from? (to a man)' }, 'Answer: you are American.', [
        imAmericanM,
        S("I'm from America.", 'أنا من أمريكا'),
      ]),
      respond({ voc: 'أَيْنَ تَسْكُن؟', en: 'Where do you live?' }, 'Answer: you live in Washington.', [liveWashington]),
      respond({ voc: 'مَاذا تَدْرُسِين؟', en: 'What do you study? (to a woman)' }, 'Answer as Mona: you study Arabic.', [studyArabic]),
    ],
    together: [
      dictate(studentLiveWashington),
      toArabic('The university is big.', ['الجامعة', 'كبيرة'], ['جامعة', 'كبير']),
      recall(whoAreYouM),
      respond({ voc: 'هَلْ أَنْتِ طالِبَة؟', en: 'Are you a student? (to a woman)' }, 'Answer as Mona: yes.', [yesStudentF]),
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
      respond({ voc: 'هَلْ تَسْكُنُ مَعَ عائِلَتِك؟', en: 'Do you live with your family? (to a man)' }, 'Answer: no, you live alone.', [
        liveAlone,
        S('No, I live alone.', 'لا', 'أسكن', 'وحدي'),
      ]),
      respond({ voc: 'أَيْنَ تَعْمَل؟', en: 'Where do you work? (to a man)' }, 'Answer: at a bank.', [iWorkBank]),
      respond({ voc: 'مَنْ يُنَظِّفُ البَيْت؟', en: 'Who cleans the house?' }, 'Answer: you clean the house alone.', [
        cleanHouseAlone,
        S('I clean the house.', 'أنظف', 'البيت'),
      ]),
    ],
    together: [
      dictate(brotherBankCalifornia),
      recall(theyLiveCalifornia),
      toArabic("I'm an Egyptian student.", ['أنا', 'طالب', 'مصري'], ['نحن', 'طلاب']),
      respond({ voc: 'مَاذا تَعْمَلُ أُمُّك؟', en: 'What does your mother do? (to a man)' }, 'Answer: she is a professor.', [
        motherProfessor,
        S('She is a professor.', 'هي', 'أستاذة'),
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
      respond({ voc: 'هَلْ عائِلَةُ أُمِّكَ كَبِيرَة؟', en: "Is your mother's family big? (to a man)" }, 'Answer: no, it is small.', [
        mothersFamilySmall,
        S("No, my mother's family is small.", 'لا', 'عائلة', 'أمي', 'صغيرة'),
      ]),
      respond({ voc: 'مَاذا يَعْمَلُ عَمُّك؟', en: 'What does your uncle do? (to a man)' }, 'Answer: he is an engineer.', [
        uncleEngineer,
        S('He is an engineer.', 'هو', 'مهندس'),
      ]),
      respond({ voc: 'هَلْ خالُكَ مُتَزَوِّج؟', en: "Is your mother's brother married? (to a man)" }, 'Answer: yes, he is married.', [
        uncleMarried,
        S('Yes, my uncle is married.', 'نعم', 'خالي', 'متزوج'),
      ]),
    ],
    together: [
      dictate(familiesBigSmall),
      recall(sevenUncles),
      toArabic('My sister is a student.', ['أختي', 'طالبة'], ['أخي', 'طالب']),
      respond({ voc: 'أَيْنَ تَسْكُنُ عائِلَتُك؟', en: 'Where does your family live? (to a man)' }, 'Answer: they live in California.', [
        theyLiveCalifornia,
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
      respond({ voc: 'مَاذا تَشْرَب؟', en: 'What do you drink? (to a man)' }, 'Answer: you drink tea.', [drinkTea]),
      respond({ voc: 'هَلْ تَشْرَبُ القَهْوَة؟', en: 'Do you drink coffee? (to a man)' }, "Answer: you don't.", [noCoffee]),
      respond({ voc: 'مَاذا تَأْكُلِينَ عَلى الغَداء؟', en: 'What do you eat for lunch? (to a woman)' }, 'Answer as Mona: hummus with bread.', [
        eatHummusBread,
        S('I eat hummus.', 'آكل', 'الحمص'),
      ]),
    ],
    together: [
      dictate(coffeeNotTea),
      recall(coffeeEveryDay),
      toArabic('I live in Washington.', ['أسكن', 'في', 'واشنطن'], ['تسكن', 'شيكاغو']),
      respond({ voc: 'هَلْ تُحِبُّ الأَكْلَ المِصْرِيّ؟', en: 'Do you like Egyptian food? (to a man)' }, 'Answer: yes.', [
        likeEgyptianFood,
        S('Yes, I like Egyptian food.', 'نعم', 'أحب', 'الأكل', 'المصري'),
      ]),
      dictate(lunchRestaurant),
      recall(whatLunchF),
      respond({ voc: 'ما اسْمُه؟', en: "What's his name?" }, 'Answer: his name is Sami.', [hisNameSami]),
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
      respond({ voc: 'كَيْفَ الجَوُّ اليَوْم؟', en: 'How is the weather today?' }, 'Answer: it is cold today.', [
        coldToday,
        S('The weather is cold.', 'الجو', 'بارد'),
      ]),
      respond({ voc: 'هَلْ تُحِبُّ الصَّيْف؟', en: 'Do you like summer? (to a man)' }, "Answer: you don't.", [noSummer]),
      respond({ voc: 'هَلْ تُحِبُّ المَطَر؟', en: 'Do you like rain? (to a man)' }, "Answer: you don't.", [noRain]),
    ],
    together: [
      dictate(noSummerHot),
      recall(winterVeryCold),
      toArabic('I drink tea.', ['أشرب', 'الشاي'], ['آكل', 'القهوة']),
      respond({ voc: 'ما دَرَجَةُ الحَرارَة؟', en: 'What is the temperature?' }, 'Answer: thirty.', [tempThirty, S('Thirty.', 'ثلاثون')]),
      dictate(springTwenty),
      respond({ voc: 'ما دَرَجَةُ الحَرارَةِ اليَوْم؟', en: 'What is the temperature today?' }, 'Answer: twenty-five.', [
        todayTwentyFive,
        S('Twenty-five.', 'خمس وعشرون'),
      ]),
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
const cairoBiggestShort = S('Cairo is the biggest city.', 'القاهرة', 'أكبر', 'مدينة');
const mostBeautifulShort = S('This is the most beautiful city.', 'هذه', 'أجمل', 'مدينة');
const brotherStudied = S('My brother studied business.', 'درس|past', 'أخي', 'التجارة');
const goUni = S('I go to the university.', 'أذهب', 'إلى', 'الجامعة');
const ifTravelVisit = S('If I travel, I visit my family.', 'إذا', 'سافرت', 'أزور', 'عائلتي');
const studentWithMe = S('the student who lives with me', 'الطالبة', 'التي', 'تسكن|she', 'معي');
const friendLivesHere = S('my friend who lives here', 'صديقي', 'الذي', 'يسكن', 'هنا');
const studentStudiesArabic = S('the student who studies Arabic', 'الطالب', 'الذي', 'يدرس', 'العربية');
const friendEngineerShort = S('My friend is an engineer.', 'صديقي', 'مهندس');
const travelEgypt = S('I will travel to Egypt.', 'سأسافر', 'إلى', 'مصر');
const thinkLifeBeautifulShort = S('I think that life is beautiful.', 'أظن', 'أن|that', 'الحياة', 'جميلة');

const oldestSiblings = S("I'm the oldest of my brothers and sisters.", 'أنا', 'أكبر', 'إخوتي');
const youngestSiblings = S("I'm the youngest of my brothers and sisters.", 'أنا', 'أصغر', 'إخوتي');
const examTomorrow = S('I have an exam tomorrow.', 'عندي', 'امتحان', 'غدا');
const restaurantAtUni = S('There is a restaurant at the university.', 'في', 'الجامعة', 'مطعم');
const imHungry = S("I'm hungry. (a man speaking)", 'أنا', 'جائع');

const studiedBusiness = S('I studied business.', 'درست', 'التجارة');
const didntStudyLit = S("I didn't study literature.", 'ما|not', 'درست', 'الأدب');
const graduatedUni = S('I graduated from the university.', 'تخرجت', 'من', 'الجامعة');
const traveledFrance = S('I traveled to France.', 'سافرت', 'إلى', 'فرنسا');
const workedBank = S('I worked at a bank.', 'عملت', 'في', 'بنك');
const noTravelLastYear = S("I didn't travel last year.", 'ما|not', 'سافرت', 'السنة', 'الماضية');

const wakeSix = S('I wake up at six.', 'أستيقظ', 'الساعة', 'السادسة');
const breakfastEveryDay = S('I have breakfast every day.', 'أتناول', 'الفطور', 'كل', 'يوم');
const workEvening = S('I go to work in the evening.', 'أذهب', 'إلى', 'العمل', 'مساء');
const firstLesson = S('This is the first lesson.', 'هذا', 'الدرس', 'الأول');
const secondLesson = S('This is the second lesson.', 'هذا', 'الدرس', 'الثاني');
const wakeSeven = S('I wake up at seven.', 'أستيقظ', 'الساعة', 'السابعة');

const houseBigger = S('The house is bigger than the apartment.', 'البيت', 'أكبر', 'من', 'الشقة');
const visitFamily = S('I want to visit my family.', 'أريد', 'أن', 'أزور', 'عائلتي');
const thisBetter = S('This is better.', 'هذا', 'أحسن');
const arabicEasier = S('Arabic is easier than French.', 'العربية', 'أسهل', 'من', 'الفرنسية');
const wantTravel = S('I want to travel.', 'أريد', 'أن', 'أسافر');

const motherSaidThanks = S('My mother said thank you.', 'قالت', 'أمي', 'شكرا');
const feelHappy = S('I feel happy sometimes.', 'أشعر', 'بالسعادة', 'أحيانا');
const friendFSays = S('My friend says thank you.', 'يقول', 'صديقي', 'شكرا');

const willWorkCairo = S('I will work in Cairo.', 'سوف', 'أعمل', 'في', 'القاهرة');
const wontTravelSummer = S("I won't travel in the summer.", 'لن', 'أسافر', 'في', 'الصيف');
const decisionHard = S('The decision is hard.', 'القرار', 'صعب');
const willStudyArabicCairo = S('I will study Arabic in Cairo.', 'سأدرس', 'العربية', 'في', 'القاهرة');
const haveScholarship = S('I have a scholarship.', 'عندي', 'منحة');

const didntTravelEgypt = S("I didn't travel to Egypt.", 'لم', 'أسافر', 'إلى', 'مصر');
const decidedStay = S('I decided to stay here.', 'قررت', 'أن', 'أبقى', 'هنا');
const knowWorkHard = S('I know that the work is hard.', 'أعرف', 'أن|that', 'العمل', 'صعب');
const didntStudyLitLam = S("I didn't study literature.", 'لم', 'أدرس', 'الأدب');
const saidCold = S('He said that the weather is cold.', 'قال', 'إن', 'الجو', 'بارد');

const ch6: CourseLesson = {
  id: 'ak1-c6',
  number: 6,
  title: 'Free time',
  titleAr: 'الدرس السادس',
  goal: 'Talk about hobbies with verbal nouns such as القراءة, count two of something with the dual, and ask and answer why.',
  dialogue: [
    line('Mona', 'مَاذا تَفْعَلُ في وَقْتِ الفَراغ؟', 'mādhā tafʿalu fī waqti l-farāgh?', 'What do you do in your free time?'),
    line('Omar', 'أُحِبُّ القِراءَةَ وَالرِّياضَة. وَأَنْتِ؟', 'uḥibbu l-qirāʾata wa-r-riyāḍa. wa-anti?', 'I like reading and sports. And you?'),
    line('Mona', 'هِوايَتِي السِّباحَة.', 'hiwāyatī s-sibāḥa.', 'My hobby is swimming.'),
    line('Omar', 'لِماذا تَدْرُسِينَ العَرَبِيَّة؟', 'limādhā tadrusīna l-ʿarabiyya?', 'Why do you study Arabic?'),
    line(
      'Mona',
      'لِأَنِّي أُحِبُّ السَّفَر، وَأُرِيدُ أَنْ أَعْمَلَ في مِصْر.',
      'li-annī uḥibbu s-safar, wa-urīdu an aʿmala fī miṣr.',
      'Because I love to travel, and I want to work in Egypt.',
    ),
  ],
  words: [
    'القراءة',
    'الرياضة',
    'السباحة',
    'السفر',
    'الموسيقى',
    'وقت الفراغ',
    'هوايتي',
    'لماذا',
    'لأني',
    'أختان',
    'طالبان',
    'هما',
    'شركة',
    'أن',
  ],
  parts: {
    written: [
      copy(freeTimeReading),
      trace(likeReading),
      copy(hobbySwimming),
      copy(twoSisters),
      copy(workCompany),
      recall(whyArabicM),
      recall(becauseTravel),
    ],
    drag: [
      match(['القراءة', 'الرياضة', 'السباحة', 'السفر', 'الموسيقى']),
      toArabic('I like to travel in my free time.', ['أحب', 'السفر', 'في', 'وقت الفراغ'], ['القراءة', 'لماذا']),
      toArabic('They (two) are students.', ['هما', 'طالبان'], ['هم', 'طلاب']),
      toEnglish('عِنْدِي أُخْتان', ['I', 'have', 'two', 'sisters'], ['brothers', 'one', 'my']),
      toArabic('Why do you study Arabic? (to a man)', ['لماذا', 'تدرس', 'العربية'], ['لأني', 'أين']),
      buildWord('هوايتي', ['ح', 'ة']),
    ],
    listen: [
      dictate(likeMusic),
      dictate(twoStudents),
      dictate(workCompany),
      respond({ voc: 'مَاذا تُحِبُّ في وَقْتِ الفَراغ؟', en: 'What do you like in your free time? (to a man)' }, 'Answer: reading.', [likeReading]),
      respond({ voc: 'لِماذا تَدْرُسُ العَرَبِيَّة؟', en: 'Why do you study Arabic? (to a man)' }, 'Answer: because you like travel.', [
        becauseTravel,
      ]),
    ],
    together: [
      dictate(freeTimeReading),
      recall(hobbySwimming),
      toArabic('I work at a company.', ['أعمل', 'في', 'شركة'], ['بنك', 'يعمل']),
      respond({ voc: 'كَمْ أُخْتًا عِنْدَك؟', en: 'How many sisters do you have? (to a man)' }, 'Answer: two.', [twoSisters]),
      dictate(becauseTravel),
      match(['أختان', 'أخوان', 'طالبان', 'هما']),
      recall(likeEgyptianFood),
    ],
  },
};

const ch7: CourseLesson = {
  id: 'ak1-c7',
  number: 7,
  title: 'The oldest and the youngest',
  titleAr: 'الدرس السابع',
  goal: 'Say who is oldest and youngest with the superlative, and start a sentence with where or who has something: عندي امتحان.',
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
      'أَنا أَكْبَرُ إِخْوَتِي. عِنْدِي امْتِحانٌ غَدًا، وَأَنا جائِعٌ جِدًّا!',
      'anā akbaru ikhwatī. ʿindī mtiḥānun ghadan, wa-anā jāʾiʿun jiddan!',
      "I'm the oldest of mine. I have an exam tomorrow, and I'm very hungry!",
    ),
    line(
      'Mona',
      'في الجامِعَةِ مَطْعَمٌ صَغِير. هَيّا!',
      'fī l-jāmiʿati maṭʿamun ṣaghīr. hayyā!',
      "There's a small restaurant at the university. Let's go!",
    ),
  ],
  words: ['أكبر', 'أصغر', 'أجمل', 'إخوتي', 'العالم', 'جائع', 'امتحان', 'غدا', 'رحمها الله'],
  parts: {
    written: [
      copy(cairoMostBeautiful),
      trace(examTomorrow),
      copy(oldestSiblings),
      copy(cairoBiggestShort),
      copy(imHungry),
      recall(youngestSiblings),
      recall(restaurantAtUni),
    ],
    drag: [
      match(['أكبر', 'أصغر', 'أجمل', 'غدا', 'امتحان']),
      toArabic("I'm the oldest of my brothers and sisters.", ['أنا', 'أكبر', 'إخوتي'], ['أصغر', 'أخي']),
      toArabic('I have an exam tomorrow.', ['عندي', 'امتحان', 'غدا'], ['اليوم', 'درس']),
      toEnglish('القاهِرَةُ أَكْبَرُ مَدِينَةٍ في مِصْر', ['Cairo', 'is', 'the', 'biggest', 'city', 'in', 'Egypt'], ['smallest', 'world']),
      toArabic('There is a restaurant at the university.', ['في', 'الجامعة', 'مطعم'], ['البيت', 'شركة']),
      buildWord('إخوتي', ['ح', 'ث']),
    ],
    listen: [
      dictate(mostBeautifulShort),
      dictate(youngestSiblings),
      dictate(examTomorrow),
      respond({ voc: 'هَلْ أَنْتَ أَكْبَرُ إِخْوَتِك؟', en: 'Are you the oldest of your brothers and sisters? (to a man)' }, 'Answer: yes, you are.', [
        oldestSiblings,
        S("Yes, I'm the oldest of my brothers and sisters.", 'نعم', 'أنا', 'أكبر', 'إخوتي'),
      ]),
      respond({ voc: 'كَيْفَ حالُك؟', en: 'How are you? (to a man)' }, 'Answer: you are hungry.', [imHungry]),
    ],
    together: [
      dictate(cairoMostBeautiful),
      recall(cairoBiggestShort),
      toArabic('I like reading.', ['أحب', 'القراءة'], ['السباحة', 'أشرب']),
      respond({ voc: 'مَتى الامْتِحان؟', en: 'When is the exam?' }, 'Answer: you have an exam tomorrow.', [examTomorrow]),
      dictate(restaurantAtUni),
      match(['إخوتي', 'العالم', 'جائع', 'رحمها الله']),
      recall(twoSisters),
    ],
  },
};

const ch8: CourseLesson = {
  id: 'ak1-c8',
  number: 8,
  title: 'What I studied',
  titleAr: 'الدرس الثامن',
  goal: 'Talk about what you studied and did with the past tense, and make it negative with ما.',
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
    line('Omar', 'أَنا ما سافَرْتُ إِلى أُورُوبّا أَبَدًا!', 'anā mā sāfartu ilā ūrūbbā abadan!', "I've never been to Europe!"),
  ],
  words: ['درست', 'درس|past', 'عملت', 'سافرت', 'تخرجت', 'ما|not', 'التجارة', 'الأدب', 'كلية', 'فرنسا', 'السنة', 'الماضية'],
  parts: {
    written: [
      copy(studiedBusinessCairo),
      trace(studiedBusiness),
      copy(workedBank),
      copy(traveledFrance),
      copy(graduatedUni),
      recall(didntStudyLit),
      recall(noTravelLastYear),
    ],
    drag: [
      match(['درست', 'عملت', 'سافرت', 'تخرجت', 'الأدب']),
      toArabic("I didn't study literature.", ['ما|not', 'درست', 'الأدب'], ['التجارة', 'سافرت']),
      toArabic('I traveled to France.', ['سافرت', 'إلى', 'فرنسا'], ['مصر', 'من']),
      toEnglish('عَمِلْتُ في بَنْك', ['I', 'worked', 'at', 'a', 'bank'], ['studied', 'company', 'he']),
      toArabic('My brother studied at the business school.', ['درس|past', 'أخي', 'في', 'كلية', 'التجارة'], ['درست', 'الأدب']),
      buildWord('سافرت', ['ص', 'ث']),
    ],
    listen: [
      dictate(brotherStudied),
      dictate(studiedBusiness),
      dictate(graduatedUni),
      respond({ voc: 'مَاذا دَرَسْت؟', en: 'What did you study? (to a man)' }, 'Answer: business.', [studiedBusiness]),
      respond({ voc: 'هَلْ سافَرْتَ السَّنَةَ الماضِيَة؟', en: 'Did you travel last year? (to a man)' }, "Answer: you didn't.", [noTravelLastYear]),
    ],
    together: [
      dictate(studiedBusinessCairo),
      recall(workedBank),
      toArabic("I'm the youngest of my brothers and sisters.", ['أنا', 'أصغر', 'إخوتي'], ['أكبر', 'أنت']),
      respond({ voc: 'أَيْنَ عَمِلْت؟', en: 'Where did you work? (to a man)' }, 'Answer: at a bank.', [workedBank]),
      dictate(didntStudyLit),
      match(['التجارة', 'كلية', 'فرنسا', 'السنة']),
      recall(becauseTravel),
    ],
  },
};

const ch9: CourseLesson = {
  id: 'ak1-c9',
  number: 9,
  title: 'My day',
  titleAr: 'الدرس التاسع',
  goal: 'Describe your day hour by hour with الساعة and the ordinals, and say first and second.',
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
  ],
  words: [
    'أستيقظ',
    'أذهب',
    'أتناول',
    'الفطور',
    'العمل',
    'الساعة',
    'السادسة',
    'السابعة',
    'الثامنة',
    'صباحا',
    'مساء',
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
      copy(workEvening),
      recall(goUni),
      recall(secondLesson),
    ],
    drag: [
      match(['السادسة', 'السابعة', 'الثامنة', 'صباحا', 'مساء']),
      toArabic('I wake up at seven.', ['أستيقظ', 'الساعة', 'السابعة'], ['السادسة', 'أذهب']),
      toArabic('This is the first lesson.', ['هذا', 'الدرس', 'الأول'], ['الثاني', 'هذه']),
      toEnglish('أَذْهَبُ إِلى العَمَلِ مَساءً', ['I', 'go', 'to', 'work', 'in', 'the', 'evening'], ['morning', 'university']),
      toArabic('I have breakfast every day.', ['أتناول', 'الفطور', 'كل', 'يوم'], ['أذهب', 'اليوم']),
      buildWord('الساعة', ['ص', 'غ']),
    ],
    listen: [
      dictate(wakeSeven),
      dictate(goUni),
      dictate(breakfastEveryDay),
      respond({ voc: 'مَتى تَسْتَيْقِظ؟', en: 'When do you wake up? (to a man)' }, 'Answer: at six.', [wakeSix]),
      respond({ voc: 'مَتى تَذْهَبُ إِلى العَمَل؟', en: 'When do you go to work? (to a man)' }, 'Answer: in the evening.', [workEvening]),
    ],
    together: [
      dictate(wakeSixWork),
      recall(wakeSeven),
      toArabic('I studied business.', ['درست', 'التجارة'], ['ما|not', 'الأدب']),
      respond({ voc: 'هَلْ هٰذا الدَّرْسُ الأَوَّل؟', en: 'Is this the first lesson?' }, 'Answer: it is the second lesson.', [secondLesson]),
      dictate(firstLesson),
      match(['أستيقظ', 'أذهب', 'أتناول', 'متى']),
      recall(traveledFrance),
    ],
  },
};

const ch10: CourseLesson = {
  id: 'ak1-c10',
  number: 10,
  title: 'Bigger than',
  titleAr: 'الدرس العاشر',
  goal: 'Compare two things with أكبر من, say what you want to do with أن and a verb, and say what happens if: إذا.',
  dialogue: [
    line('Mona', 'هَلْ تَسْكُنُ عائِلَتُكَ في بَيْتٍ كَبِير؟', 'hal taskunu ʿāʾilatuka fī baytin kabīr?', 'Does your family live in a big house?'),
    line(
      'Omar',
      'نَعَم، بَيْتُهُم أَكْبَرُ مِنْ شَقَّتِي بِكَثِير.',
      'naʿam, baytuhum akbaru min shaqqatī bi-kathīr.',
      'Yes, their house is much bigger than my apartment.',
    ),
    line('Mona', 'هَلْ تُرِيدُ أَنْ تَزُورَهُم؟', 'hal turīdu an tazūrahum?', 'Do you want to visit them?'),
    line(
      'Omar',
      'طَبْعًا! إِذا كانَ عِنْدِي وَقْت، أُسافِرُ إِلى القاهِرَةِ في الصَّيْف.',
      'ṭabʿan! idhā kāna ʿindī waqt, usāfiru ilā l-qāhirati fī ṣ-ṣayf.',
      'Of course! If I have time, I go to Cairo in the summer.',
    ),
  ],
  words: ['أحسن', 'أسهل', 'الشقة', 'أزور', 'كان', 'جميلا', 'نذهب', 'البحر', 'الفرنسية'],
  parts: {
    written: [
      copy(ifNiceSea),
      trace(thisBetter),
      copy(houseBigger),
      copy(visitFamily),
      copy(arabicEasier),
      recall(wantTravel),
      recall(ifTravelVisit),
    ],
    drag: [
      match(['أحسن', 'أسهل', 'أكبر', 'أصغر', 'البحر']),
      toArabic('The house is bigger than the apartment.', ['البيت', 'أكبر', 'من', 'الشقة'], ['أصغر', 'في']),
      toArabic('I want to visit my family.', ['أريد', 'أن', 'أزور', 'عائلتي'], ['أسكن', 'أمي']),
      toEnglish('العَرَبِيَّةُ أَسْهَلُ مِنَ الفَرَنْسِيَّة', ['Arabic', 'is', 'easier', 'than', 'French'], ['harder', 'English']),
      toArabic('If the weather is nice, we go to the sea.', ['إذا', 'كان', 'الجو', 'جميلا', 'نذهب', 'إلى', 'البحر'], ['بارد', 'أذهب']),
      buildWord('الشقة', ['ق', 'ث']),
    ],
    listen: [
      dictate(houseBigger),
      dictate(wantTravel),
      dictate(ifTravelVisit),
      respond(
        { voc: 'مَاذا تُرِيدُ أَنْ تَفْعَلَ في الصَّيْف؟', en: 'What do you want to do in the summer? (to a man)' },
        'Answer: visit your family.',
        [visitFamily],
      ),
      respond(
        { voc: 'أَيُّهُما أَسْهَل، العَرَبِيَّةُ أَمِ الفَرَنْسِيَّة؟', en: 'Which is easier, Arabic or French?' },
        'Answer: Arabic is easier than French.',
        [arabicEasier],
      ),
    ],
    together: [
      dictate(ifNiceSea),
      recall(houseBigger),
      toArabic('I wake up at six.', ['أستيقظ', 'الساعة', 'السادسة'], ['الثامنة', 'أذهب']),
      respond({ voc: 'هَلْ هٰذا أَحْسَن؟', en: 'Is this better?' }, 'Answer: yes, this is better.', [
        S('Yes, this is better.', 'نعم', 'هذا', 'أحسن'),
        thisBetter,
      ]),
      dictate(arabicEasier),
      match(['الشقة', 'البحر', 'كان', 'نذهب']),
      recall(cairoBiggestShort),
    ],
  },
};

const ch11: CourseLesson = {
  id: 'ak1-c11',
  number: 11,
  title: 'Friends',
  titleAr: 'الدرس الحادي عشر',
  goal: 'Describe people with الذي and التي, report what someone said with قال and يقول, and talk about how you feel.',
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
    line('Mona', 'يَقُولُ إِنَّهُ لا يَتَكَلَّمُ كَثِيرًا.', 'yaqūlu innahu lā yatakallamu kathīran.', "He says he doesn't talk much."),
    line(
      'Omar',
      'نَعَم، يَشْعُرُ بِالخَجَلِ أَحْيانًا، لٰكِنَّهُ لَطِيفٌ جِدًّا.',
      'naʿam, yashʿuru bi-l-khajali aḥyānan, lākinnahu laṭīfun jiddan.',
      "Yes, he's shy at times, but he's very nice.",
    ),
  ],
  words: [
    'صديقي',
    'صديقتي',
    'الذي',
    'التي',
    'قال',
    'قالت',
    'يقول',
    'أشعر',
    'بالسعادة',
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
      copy(studentWithMe),
      recall(studentStudiesArabic),
      recall(friendFSays),
    ],
    drag: [
      match(['الذي', 'التي', 'قال', 'قالت', 'أحيانا']),
      toArabic('This is the student who lives with me.', ['هذه', 'الطالبة', 'التي', 'تسكن|she', 'معي'], ['الذي', 'يسكن']),
      toArabic('I know the student who studies Arabic.', ['أعرف', 'الطالب', 'الذي', 'يدرس', 'العربية'], ['التي', 'تدرس']),
      toEnglish('قالَتْ أُمِّي شُكْرًا', ['My', 'mother', 'said', 'thank', 'you'], ['father', 'says', 'sorry']),
      toArabic('I feel happy sometimes.', ['أشعر', 'بالسعادة', 'أحيانا'], ['يقول', 'كل']),
      buildWord('صديقتي', ['ض', 'ة']),
    ],
    listen: [
      dictate(studentStudiesArabic),
      dictate(feelHappy),
      dictate(friendEngineerShort),
      respond({ voc: 'مَنْ هٰذِهِ؟', en: 'Who is this (woman)?' }, 'Answer: the student who lives with you.', [studentWithMe]),
      respond({ voc: 'مَاذا قالَتْ أُمُّك؟', en: 'What did your mother say? (to a man)' }, 'Answer: she said thank you.', [motherSaidThanks]),
    ],
    together: [
      dictate(friendCairoStudent),
      recall(studentWithMe),
      toArabic('I want to visit my family.', ['أريد', 'أن', 'أزور', 'عائلتي'], ['أسافر', 'الشقة']),
      respond({ voc: 'كَيْفَ تَشْعُر؟', en: 'How do you feel? (to a man)' }, 'Answer: happy, sometimes.', [feelHappy]),
      dictate(motherSaidThanks),
      match(['صديقي', 'صديقتي', 'معي', 'أعرف']),
      recall(wakeSix),
    ],
  },
};

const ch12: CourseLesson = {
  id: 'ak1-c12',
  number: 12,
  title: 'Next year',
  titleAr: 'الدرس الثاني عشر',
  goal: 'Talk about plans with the future, سـ and سوف, and say what will not happen with لن.',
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
    line('Omar', 'لَنْ تَنْدَمِي، إِنْ شاءَ اللّٰه!', 'lan tandamī, in shāʾa llāh!', "You won't regret it, God willing!"),
  ],
  words: ['سأسافر', 'سأدرس', 'سوف', 'لن', 'أسافر', 'القرار', 'صعب', 'منحة', 'السنة القادمة'],
  parts: {
    written: [
      copy(nextYearEgypt),
      trace(decisionHard),
      copy(travelEgypt),
      copy(willWorkCairo),
      copy(haveScholarship),
      recall(wontTravelSummer),
      recall(willStudyArabicCairo),
    ],
    drag: [
      match(['سأسافر', 'سأدرس', 'لن', 'منحة', 'صعب']),
      toArabic('I will travel to Egypt next year.', ['سأسافر', 'إلى', 'مصر', 'السنة القادمة'], ['سافرت', 'لن']),
      toArabic("I won't travel in the summer.", ['لن', 'أسافر', 'في', 'الصيف'], ['سأسافر', 'الشتاء']),
      toEnglish('سَوْفَ أَعْمَلُ في القاهِرَة', ['I', 'will', 'work', 'in', 'Cairo'], ['worked', 'study', 'Egypt']),
      toArabic('The decision is hard.', ['القرار', 'صعب'], ['جميل', 'الحياة']),
      buildWord('منحة', ['ج', 'خ']),
    ],
    listen: [
      dictate(willStudyArabicCairo),
      dictate(haveScholarship),
      dictate(wontTravelSummer),
      respond({ voc: 'مَاذا سَتَفْعَلُ السَّنَةَ القادِمَة؟', en: 'What will you do next year? (to a man)' }, 'Answer: travel to Egypt.', [
        travelEgypt,
      ]),
      respond({ voc: 'هَلْ سَتُسافِرُ في الصَّيْف؟', en: 'Will you travel in the summer? (to a man)' }, "Answer: you won't.", [wontTravelSummer]),
    ],
    together: [
      dictate(nextYearEgypt),
      recall(travelEgypt),
      toArabic('I know the student who studies Arabic.', ['أعرف', 'الطالب', 'الذي', 'يدرس', 'العربية'], ['التي', 'أدرس']),
      respond({ voc: 'هَلِ القَرارُ سَهْل؟', en: 'Is the decision easy?' }, 'Answer: no, the decision is hard.', [
        decisionHard,
        S('No, the decision is hard.', 'لا', 'القرار', 'صعب'),
      ]),
      dictate(willWorkCairo),
      match(['سوف', 'القرار', 'السنة القادمة', 'منحة']),
      recall(houseBigger),
    ],
  },
};

const ch13: CourseLesson = {
  id: 'ak1-c13',
  number: 13,
  title: 'Why I stayed',
  titleAr: 'الدرس الثالث عشر',
  goal: 'Negate the past with لم, and say what you think or know with أنّ and what someone said with إنّ.',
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
  ],
  words: ['لم', 'أدرس', 'أن|that', 'إن', 'قررت', 'أبقى', 'هنا', 'أظن', 'الحياة'],
  parts: {
    written: [
      copy(stayLifeBeautiful),
      trace(decidedStay),
      copy(didntTravelEgypt),
      copy(thinkLifeBeautifulShort),
      copy(saidCold),
      recall(knowWorkHard),
      recall(didntStudyLitLam),
    ],
    drag: [
      match(['لم', 'لن', 'هنا', 'الحياة', 'أظن']),
      toArabic("I didn't travel to Egypt.", ['لم', 'أسافر', 'إلى', 'مصر'], ['لن', 'سافرت']),
      toArabic('I decided to stay here.', ['قررت', 'أن', 'أبقى', 'هنا'], ['أن|that', 'أسافر']),
      toEnglish('أَظُنُّ أَنَّ الحَياةَ هُنا جَمِيلَة', ['I', 'think', 'that', 'life', 'here', 'is', 'beautiful'], ['know', 'hard']),
      toArabic('He said that the weather is cold.', ['قال', 'إن', 'الجو', 'بارد'], ['قالت', 'حار']),
      buildWord('قررت', ['ف', 'ز']),
    ],
    listen: [
      dictate(knowWorkHard),
      dictate(decidedStay),
      dictate(didntStudyLitLam),
      respond({ voc: 'هَلْ سافَرْتَ إِلى مِصْر؟', en: 'Did you travel to Egypt? (to a man)' }, "Answer with لم: you didn't.", [didntTravelEgypt]),
      respond({ voc: 'مَاذا قالَ عَنِ الجَوّ؟', en: 'What did he say about the weather?' }, 'Answer: he said it is cold.', [saidCold]),
    ],
    together: [
      dictate(stayLifeBeautiful),
      recall(thinkLifeBeautifulShort),
      toArabic('I will travel to Egypt next year.', ['سأسافر', 'إلى', 'مصر', 'السنة القادمة'], ['لم', 'أسافر']),
      respond({ voc: 'لِماذا بَقِيتَ هُنا؟', en: 'Why did you stay here? (to a man)' }, 'Answer: you decided to stay here.', [decidedStay]),
      dictate(saidCold),
      match(['قررت', 'أبقى', 'إن', 'أعرف']),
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
    'Introductions, family, food, weather, free time, studies, daily life, friends, and plans, with the grammar each chapter of the textbook teaches.',
  lessons: [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9, ch10, ch11, ch12, ch13],
};
