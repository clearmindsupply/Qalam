import { buildWord, copy, cue, dictate, joinArticle, match, recall, respond, S, said, toArabic, toEnglish, trace } from './build';
import { bankAlso, likeEgyptianFood, recallAlso } from './alkitaab1a';
import type { CourseLesson, DialogueLine } from './types';

/**
 * Following Al-Kitaab Part One (third edition), chapters 6 to 13: the same topics and grammar in
 * the same order (hobbies with the dual and verbal nouns; family and school exams with the
 * superlative; studies and plans with the past tense; ordinals and the daily routine; the family
 * home with the comparative, أن with a verb, إذا, and لو; friends with relative clauses and
 * reported speech; a hard decision with the future and لن; staying abroad with لم and أنّ/إنّ).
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
const freeTimeReading = joinArticle(
  S('In my free time I like reading and swimming.', 'في', 'وقت الفراغ|gen', 'أحب', 'القراءة', 'والسباحة'),
);
const cairoMostBeautiful = S('Cairo is the most beautiful city in the world.', 'القاهرة', 'أجمل', 'مدينة', 'في', 'العالم');
// The first term of an idafa that ends in ة takes its case vowel, so its t is heard (TO-41E, as 40C-09).
const studiedBusinessCairo = said(
  S('I studied business at Cairo University last year.', 'درست', 'التجارة', 'في', 'جامعة', 'القاهرة', 'السنة', 'الماضية'),
  'دَرَسْتُ التِّجارَة في جامِعَةِ القاهِرَة السَّنَة الماضِيَة',
);
const wakeSixWork = joinArticle(
  S('I wake up at six in the morning and go to work.', 'أستيقظ', 'الساعة', 'السادسة', 'صباحا', 'وأذهب', 'إلى', 'العمل'),
);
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

// Chapters 6 to 13
const likeReading = joinArticle(S('I like reading.', 'أحب', 'القراءة'));
const hobbySwimming = S('My hobby is swimming.', 'هوايتي', 'السباحة');
const twoSisters = S('I have two sisters.', 'عندي', 'أختان');
const twoStudents = S('They (two) are students.', 'هما', 'طالبان');
const whyArabicM = joinArticle(S('Why do you study Arabic? (to a man)', 'لماذا', 'تدرس', 'العربية'));
const becauseTravel = joinArticle(S('Because I like travel.', 'لأني', 'أحب', 'السفر'));
const workCompany = S('I work at a company.', 'أعمل', 'في', 'شركة');
const likeMusic = joinArticle(S('I like music.', 'أحب', 'الموسيقى'));
const readTwoHours = S('I read for two hours every day.', 'أقرأ', 'ساعتين', 'كل', 'يوم');
const playSoccer = said(S('I play soccer.', 'ألعب', 'كرة القدم'), 'أَلْعَب كُرَةَ القَدَم');
const watchFilms = joinArticle(S('I watch films in my free time.', 'أشاهد', 'الأفلام', 'في', 'وقت الفراغ|gen'));
const likeCooking = joinArticle(S('I like cooking.', 'أحب', 'الطبخ'));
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
const businessSchool = said(
  S('My brother studied at the business school.', 'درس|past', 'أخي', 'في', 'كلية', 'التجارة'),
  'دَرَسَ أَخِي في كُلِّيَّةِ التِّجارَة',
);
const brotherStudied = S('My brother studied business.', 'درس|past', 'أخي', 'التجارة');
const didntStudyLit = S("I didn't study literature.", 'ما|not', 'درست', 'الأدب');
const graduatedUni = joinArticle(S('I graduated from the university.', 'تخرجت', 'من', 'الجامعة'));
const traveledFrance = S('I traveled to France.', 'سافرت', 'إلى', 'فرنسا');
const workedBank = S('I worked at a bank.', 'عملت', 'في', 'بنك');
const noTravelLastYear = S("I didn't travel last year.", 'ما|not', 'سافرت', 'السنة', 'الماضية');
const wantJobFuture = S('I want a good job in the future.', 'أريد', 'وظيفة', 'جيدة', 'في', 'المستقبل');
const cousinEngineering = S('My cousin studied engineering.', 'درس|past', 'ابن', 'عمي', 'الهندسة');
const sisterMedicine = joinArticle(S('My sister studies medicine.', 'أختي', 'تدرس|she', 'الطب'));
const majorEconomics = S('My major is economics.', 'تخصصي', 'الاقتصاد');
const useDictionary = joinArticle(S('I use the dictionary every day.', 'أستعمل', 'القاموس', 'كل', 'يوم'));
const didntReadBook = S("I didn't read the book.", 'ما|not', 'قرأت', 'الكتاب');
const studyImportant = S('Studying is important.', 'الدراسة', 'مهمة');

const wakeSix = joinArticle(S('I wake up at six.', 'أستيقظ', 'الساعة', 'السادسة'));
const wakeSeven = joinArticle(S('I wake up at seven.', 'أستيقظ', 'الساعة', 'السابعة'));
const breakfastEveryDay = joinArticle(S('I have breakfast every day.', 'أتناول', 'الفطور', 'كل', 'يوم'));
const workEvening = S('I go to work in the evening.', 'أذهب', 'إلى', 'العمل', 'مساء');
const goUni = S('I go to the university.', 'أذهب', 'إلى', 'الجامعة');
const firstLesson = S('This is the first lesson.', 'هذا', 'هو', 'الدرس', 'الأول');
const secondLesson = S('This is the second lesson.', 'هذا', 'هو', 'الدرس', 'الثاني');
const sleepNine = joinArticle(S('I sleep at nine in the evening.', 'أنام', 'الساعة', 'التاسعة', 'مساء'));
const homeAtSeven = S('I come back home at seven.', 'أعود', 'إلى', 'البيت', 'الساعة', 'السابعة');
const dinnerEight = joinArticle(S('I have dinner at eight.', 'أتناول', 'العشاء', 'الساعة', 'الثامنة'));
const alwaysHungry = S("I'm always hungry in the morning. (a man speaking)", 'أنا', 'جائع', 'دائما', 'صباحا');
const wakeSevenThirty = joinArticle(S('I wake up at half past seven.', 'أستيقظ', 'الساعة', 'السابعة', 'والنصف'));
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
const ifTravelVisit = S('I visit my family if I travel.', 'إذا', 'سافرت', 'أزور', 'عائلتي');
const familyHouseBigger = joinArticle(S("My family's house is bigger than the apartment.", 'بيت', 'عائلتي', 'أكبر', 'من', 'الشقة'));

const motherSaidThanks = S('My mother said thank you.', 'قالت', 'أمي', 'شكرا');
const friendSaidThanks = S('My friend said thank you.', 'قال', 'صديقي', 'شكرا');
const friendFSays = S('My friend (a man) says thank you.', 'يقول', 'صديقي', 'شكرا');
const feelHappy = S('I feel happy sometimes.', 'أشعر', 'بالسعادة', 'أحيانا');
const studentWithMe = S('the student who lives with me', 'الطالبة', 'التي', 'تسكن|she', 'معي');
// The full sentence with التي, the model of Listen and answer 4 and of the التي cue (R-102, TO-46 observation).
const sheStudentWithMe = S("She's the student who lives with me.", 'هي', 'الطالبة', 'التي', 'تسكن|she', 'معي');
// Words this chapter teaches: هنا waits for chapter 13 (R-110, TO-41F D).
const friendTalksALot = S('my friend who talks a lot', 'صديقي', 'الذي', 'يتكلم', 'كثيرا');
const studentStudiesArabic = joinArticle(S('the student who studies Arabic', 'الطالب', 'الذي', 'يدرس', 'العربية'));
const shyStudentWithMe = S('The student who lives with me is shy.', 'الطالب', 'الذي', 'يسكن', 'معي', 'خجول');
const shyLittle = S("I'm a little shy. (a man speaking)", 'أنا', 'خجول', 'قليلا');
const feelShyPeople = S('I feel shy with people.', 'أشعر', 'بالخجل', 'مع', 'الناس');
const friendshipImportant = S('Friendship is important.', 'الصداقة', 'مهمة');
const classmateFrench = joinArticle(S('I have a classmate who speaks French.', 'عندي', 'زميل', 'يتكلم', 'الفرنسية'));
const friendFCairo = S('My friend lives in Cairo. (a woman)', 'صديقتي', 'تسكن|she', 'في', 'القاهرة');
const friendWithMeSaid = S('My friend who lives with me said thank you.', 'صديقي', 'الذي', 'يسكن', 'معي', 'قال', 'شكرا');

const travelEgypt = S('I will travel to Egypt.', 'سأسافر', 'إلى', 'مصر');
const willWorkCairo = S('I will work in Cairo.', 'سوف', 'أعمل', 'في', 'القاهرة');
const wontTravelSummer = S("I won't travel in the summer.", 'لن', 'أسافر', 'في', 'الصيف');
const decisionHard = S('The decision is hard.', 'القرار', 'صعب');
const willStudyArabicCairo = joinArticle(S('I will study Arabic in Cairo.', 'سأدرس', 'العربية', 'في', 'القاهرة'));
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
const didntStudyLitLam = joinArticle(S("I didn't study literature.", 'لم', 'أدرس', 'الأدب'));
const saidCold = S('He said that the weather is cold.', 'قال', 'إن', 'الجو', 'بارد');
const didntFindWork = S("I didn't find work in Cairo.", 'لم', 'أجد', 'عملا', 'في', 'القاهرة');
const believeLifeEasy = S('I believe that life here is easy.', 'أعتقد', 'أن|that', 'الحياة', 'هنا', 'سهلة');
const missCountry = S('I miss my country.', 'أشتاق', 'إلى', 'بلدي');
const didntGoBack = S("I didn't go back to Egypt.", 'لم', 'أرجع', 'إلى', 'مصر');
const learnedALot = S('I learned a lot here.', 'تعلمت', 'كثيرا', 'هنا');
const stayedAfterUni = S('I stayed here after university.', 'بقيت', 'هنا', 'بعد', 'الجامعة');
const friendSaidEasy = S('My friend said that life here is easy.', 'قال', 'صديقي', 'إن', 'الحياة', 'هنا', 'سهلة');

const ch6: CourseLesson = {
  id: 'ak1-c6',
  number: 6,
  title: 'Free time',
  titleAr: 'الدرس السادس',
  goal: 'Talk about your hobbies (القراءة and السباحة), say two of something (أختان and ساعتين), ask and answer why, and say what a teaching assistant (معيد) does.',
  // A cue answers why, and one names the teaching assistant (TO-41B F-2, 40B-13).
  writeAbout: {
    task: 'talk about your hobbies and how long you spend on them with ساعتين, ask why and answer with لأني, and say who in your family is a teaching assistant (معيد)',
    cues: [
      cue('Say what your hobby is and how long you spend on it every day, with ساعتين.', readTwoHours),
      cue('Ask a man why he studies Arabic.', whyArabicM),
      cue('Say why you study Arabic, with لأني.', becauseTravel),
      cue('Say who in your family is a teaching assistant.', cousinTA),
    ],
  },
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
    'تدرس',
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
      trace(likeReading),
      copy(freeTimeReading),
      copy(hobbySwimming),
      copy(watchFilms),
      copy(cousinTA),
      copy(twoSisters),
      recall(whyArabicM),
      recallAlso(playSoccer, ['أنا', 'ألعب', 'كرة القدم']),
    ],
    drag: [
      match(['القراءة', 'الرياضة', 'السباحة', 'السفر', 'الموسيقى']),
      match(['الرسم', 'الطبخ', 'الأفلام', 'كرة القدم', 'معيد']),
      bankAlso(
        toArabic(
          'I like to travel in my free time.',
          joinArticle(S('I like to travel in my free time.', 'أحب', 'السفر', 'في', 'وقت الفراغ|gen')),
          ['القراءة', 'لماذا'],
        ),
        ['في', 'وقت الفراغ|gen', 'أحب', 'السفر'],
      ),
      toArabic('They (two) are students.', ['هما', 'طالبان'], ['هم', 'طلاب']),
      toEnglish('عِنْدِي أُخْتان', ['I', 'have', 'two', 'sisters'], ['brothers', 'one', 'my']),
      bankAlso(toArabic('I read for two hours every day.', ['أقرأ', 'ساعتين', 'كل', 'يوم'], ['ألعب', 'أختان']), [
        'كل',
        'يوم',
        'أقرأ',
        'ساعتين',
      ]),
      toArabic('Why do you study Arabic? (to a man)', joinArticle(S('Why do you study Arabic? (to a man)', 'لماذا', 'تدرس', 'العربية')), [
        'لأني',
        'أين',
      ]),
      buildWord('هوايتي', ['ح', 'ة']),
    ],
    listen: [
      dictate(likeMusic),
      dictate(twoStudents),
      dictate(workCompany),
      dictate(readTwoHours),
      respond({ voc: 'مَاذا تُحِبُّ في وَقْتِ الفَراغ؟', en: 'What do you like in your free time? (to a man)' }, 'Answer that you like reading.', [
        likeReading,
        joinArticle(S('I like reading.', 'أنا', 'أحب', 'القراءة')),
        S('Reading.', 'القراءة'),
        joinArticle(S('I like reading in my free time.', 'أحب', 'القراءة', 'في', 'وقت الفراغ|gen')),
        joinArticle(S('In my free time I like reading.', 'في', 'وقت الفراغ|gen', 'أحب', 'القراءة')),
        joinArticle(S('In my free time I like reading.', 'أنا', 'في', 'وقت الفراغ|gen', 'أحب', 'القراءة')),
        joinArticle(S('I like reading in my free time.', 'أنا', 'أحب', 'القراءة', 'في', 'وقت الفراغ|gen')),
      ]),
      respond(
        { voc: 'مَاذا يَعْمَلُ ابْنُ عَمِّك؟', en: 'What does your cousin do? (to a man)' },
        'Answer that your cousin is a teaching assistant.',
        [heIsTA, cousinTA, S('A teaching assistant.', 'معيد')],
      ),
      respond({ voc: 'لِماذا تَدْرُسُ العَرَبِيَّة؟', en: 'Why do you study Arabic? (to a man)' }, 'Answer that it is because you like travel.', [
        becauseTravel,
        joinArticle(S('I study Arabic because I like travel.', 'أدرس', 'العربية', 'لأني', 'أحب', 'السفر')),
        joinArticle(S('I study Arabic because I like travel.', 'أنا', 'أدرس', 'العربية', 'لأني', 'أحب', 'السفر')),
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
      match(['أختان', 'ساعتين', 'طالبان', 'هما']),
      recallAlso(likeCooking, ['أنا', 'أحب', 'الطبخ']),
      recallAlso(likeEgyptianFood, ['أنا', 'أحب', 'الأكل', 'المصري']),
    ],
  },
};

const ch7: CourseLesson = {
  id: 'ak1-c7',
  number: 7,
  title: 'The oldest and the youngest',
  titleAr: 'الدرس السابع',
  goal: 'Say who is the oldest or youngest in your family with أكبر and أصغر, talk about exams and the final high school exam, and say what you have with عندي: عندي امتحان.',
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
      "I'm the oldest of my brothers and sisters. My little brother is in his final year of school.",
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
    'السنة',
    'الأخيرة',
    'امتحان',
    'الثانوية العامة',
    'درجات',
    'جيدة',
    'مهم',
    'غدا',
    'أذاكر',
    'جدتي',
    'رحمها الله',
  ],
  parts: {
    written: [
      trace(examTomorrow),
      copy(cairoMostBeautiful),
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
      bankAlso(toArabic('I have an exam tomorrow.', ['عندي', 'امتحان', 'غدا'], ['اليوم', 'درس']), ['غدا', 'عندي', 'امتحان']),
      toEnglish('القاهِرَةُ أَكْبَرُ مَدِينَةٍ في مِصْر', ['Cairo', 'is', 'the', 'biggest', 'city', 'in', 'Egypt'], ['smallest', 'world']),
      // الأخيرة is the final one; السنة الماضية, last year, the one just gone, comes in chapter 8 (40B-07).
      toArabic('It is the final year.', ['هي', 'السنة', 'الأخيرة'], ['هو', 'المدرسة']),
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
        // Said on its own, the time phrase keeps the fatha the question gives it (R-111 F-3).
        said(S('Every day.', 'كل', 'يوم'), 'كُلَّ يَوْم'),
        said(S('Yes, every day.', 'نعم', 'كل', 'يوم'), 'نَعَم كُلَّ يَوْم'),
      ]),
    ],
    together: [
      dictate(cairoMostBeautiful),
      recall(cairoBiggestShort),
      toArabic('I like reading.', joinArticle(S('I like reading.', 'أحب', 'القراءة')), ['السباحة', 'أشرب']),
      respond({ voc: 'مَتى الامْتِحان؟', en: 'When is the exam?' }, 'Answer that you have the final high school exam tomorrow.', [
        generalExamTomorrow,
        examTomorrow,
        S('The exam is tomorrow.', 'الامتحان', 'غدا'),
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
  goal: 'Say what you studied, what you did not do with ما, and what you want in the future.',
  // The major gets a cue of its own (40B-13).
  writeAbout: {
    task: 'say what you studied and what your major is, what you did not do with ما, and what you want in the future',
    cues: [
      cue('Say what you studied, and where.', studiedBusinessCairo),
      cue('Say what your major is.', majorEconomics),
      cue('Say something you did not do last year, with ما.', noTravelLastYear),
      cue('Say what you want in the future.', wantJobFuture),
    ],
  },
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
    'مهمة',
    'الاقتصاد',
    'الهندسة',
    'الطب',
    'تدرس|she',
    'كلية',
    'تخصصي',
    'القاموس',
    'أستعمل',
    'وظيفة',
    'المستقبل',
    'فرنسا',
    'الماضية',
  ],
  parts: {
    written: [
      trace(studiedBusiness),
      copy(studiedBusinessCairo),
      copy(workedBank),
      copy(majorEconomics),
      copy(graduatedUni),
      copy(useDictionary),
      recallAlso(didntStudyLit, ['أنا', 'ما|not', 'درست', 'الأدب']),
      recallAlso(noTravelLastYear, ['أنا', 'ما|not', 'سافرت', 'السنة', 'الماضية'], ['السنة', 'الماضية', 'ما|not', 'سافرت']),
    ],
    drag: [
      match(['درست', 'عملت', 'سافرت', 'تخرجت', 'قرأت']),
      match(['الأدب', 'الاقتصاد', 'الهندسة', 'الطب', 'المستقبل']),
      toArabic("I didn't study literature.", ['ما|not', 'درست', 'الأدب'], ['التجارة', 'سافرت']),
      // Last year is السنة الماضية, not الأخيرة, the final one (40B-07).
      bankAlso(toArabic("I didn't travel last year.", noTravelLastYear, ['الأخيرة', 'درست']), ['السنة', 'الماضية', 'ما|not', 'سافرت']),
      match(['درست', 'أدرس', 'الدراسة']),
      toEnglish('عَمِلْتُ في بَنْك', ['I', 'worked', 'at', 'a', 'bank'], ['studied', 'company', 'he']),
      bankAlso(toArabic('My brother studied at the business school.', businessSchool, ['درست', 'الأدب']), [
        'أخي',
        'درس|past',
        'في',
        'كلية',
        'التجارة',
      ]),
      bankAlso(toArabic('My cousin studied engineering.', ['درس|past', 'ابن', 'عمي', 'الهندسة'], ['درست', 'الطب']), [
        'ابن',
        'عمي',
        'درس|past',
        'الهندسة',
      ]),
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
      recallAlso(workedBank, ['أنا', 'عملت', 'في', 'بنك']),
      toArabic("I'm the youngest of my brothers and sisters.", ['أنا', 'أصغر', 'إخوتي'], ['أكبر', 'أنت']),
      respond({ voc: 'أَيْنَ عَمِلْت؟', en: 'Where did you work? (to a man)' }, 'Answer in a full sentence: you worked at a bank.', [
        workedBank,
        S('I worked at a bank.', 'أنا', 'عملت', 'في', 'بنك'),
      ]),
      dictate(didntReadBook),
      match(['التجارة', 'كلية', 'فرنسا', 'السنة']),
      // "My cousin" is the son of any uncle or aunt (chapter 3), and the subject may come first (40B-01, 40B-04).
      recallAlso(
        cousinEngineering,
        ['ابن', 'عمي', 'درس|past', 'الهندسة'],
        ['درس|past', 'ابن', 'خالي', 'الهندسة'],
        ['ابن', 'خالي', 'درس|past', 'الهندسة'],
        ['درس|past', 'ابن', 'عمتي', 'الهندسة'],
        ['ابن', 'عمتي', 'درس|past', 'الهندسة'],
        ['درس|past', 'ابن', 'خالتي', 'الهندسة'],
        ['ابن', 'خالتي', 'درس|past', 'الهندسة'],
      ),
      recall(becauseTravel),
    ],
  },
};

const ch9: CourseLesson = {
  id: 'ak1-c9',
  number: 9,
  title: 'My day',
  titleAr: 'الدرس التاسع',
  goal: 'Describe your day hour by hour with الساعة, and say how often you do things with عادة and كل يوم.',
  // Cues about the learner's own day, not fixed times (40B-13).
  writeAbout: {
    cues: [
      cue('Say what time you wake up, with الساعة.', wakeSix),
      cue('Say something you do every day, with كل يوم.', breakfastEveryDay),
      cue('Say what time you come back home.', homeAtSeven),
      cue('Say what you usually do in the morning, with عادة.', usuallyWorkMorning),
    ],
  },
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
    'والنصف',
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
      trace(wakeSix),
      copy(wakeSixWork),
      copy(breakfastEveryDay),
      copy(firstLesson),
      copy(homeAtSeven),
      copy(dinnerEight),
      recallAlso(goUni, ['أنا', 'أذهب', 'إلى', 'الجامعة']),
      recallAlso(alwaysHungry, ['أنا', 'دائما', 'جائع', 'صباحا']),
    ],
    drag: [
      match(['السادسة', 'السابعة', 'الثامنة', 'صباحا', 'مساء']),
      toArabic('I wake up at seven.', joinArticle(S('I wake up at seven.', 'أستيقظ', 'الساعة', 'السابعة')), ['السادسة', 'أذهب']),
      toArabic('This is the first lesson.', ['هذا', 'هو', 'الدرس', 'الأول'], ['الثاني', 'هذه']),
      toEnglish('أَذْهَبُ إِلى العَمَلِ مَساءً', ['I', 'go', 'to', 'work', 'in', 'the', 'evening'], ['morning', 'university']),
      bankAlso(
        toArabic('I have breakfast every day.', joinArticle(S('I have breakfast every day.', 'أتناول', 'الفطور', 'كل', 'يوم')), [
          'أذهب',
          'اليوم',
        ]),
        ['كل', 'يوم', 'أتناول', 'الفطور'],
      ),
      toArabic('I wake up at half past seven.', joinArticle(S('I wake up at half past seven.', 'أستيقظ', 'الساعة', 'السابعة', 'والنصف')), [
        'الثامنة',
        'أنام',
      ]),
      buildWord('الساعة', ['ص', 'غ']),
    ],
    listen: [
      dictate(wakeSeven),
      dictate(sleepNine),
      dictate(usuallyWorkMorning),
      respond({ voc: 'مَتى تَسْتَيْقِظ؟', en: 'When do you wake up? (to a man)' }, 'Answer that you wake up at six.', [
        wakeSix,
        joinArticle(S('I wake up at six.', 'أنا', 'أستيقظ', 'الساعة', 'السادسة')),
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
        joinArticle(S('I come back at seven.', 'أعود', 'الساعة', 'السابعة')),
        joinArticle(S('I come back at seven.', 'أنا', 'أعود', 'الساعة', 'السابعة')),
        S('At seven.', 'الساعة', 'السابعة'),
      ]),
    ],
    together: [
      dictate(wakeSixWork),
      recallAlso(wakeSevenThirty, ['أنا', 'أستيقظ', 'الساعة', 'السابعة', 'والنصف']),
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
      recallAlso(traveledFrance, ['أنا', 'سافرت', 'إلى', 'فرنسا']),
    ],
  },
};

const ch10: CourseLesson = {
  id: 'ak1-c10',
  number: 10,
  title: 'Where the family lives',
  titleAr: 'الدرس العاشر',
  goal: "Describe your family's home and compare it with أكبر من, say what you want or prefer to do with أن and a verb, and say what happens if with إذا.",
  // Cues about the learner's own home and plans (40B-13). The task line keeps "with أن", which the
  // plain form of the goal dropped with "and a verb" (R-101 F-5).
  writeAbout: {
    task: "describe your family's home and compare it with أكبر من, say what you want or prefer to do with أن, and say what happens if with إذا",
    cues: [
      cue("Say how your family's home compares with another place, with أكبر من.", familyHouseBigger),
      cue('Say where you prefer to live, with أن.', preferHouse),
      cue('Say what you want to do, with أن.', visitFamily),
      cue('Say what you do if something happens, with إذا.', ifTravelVisit),
    ],
  },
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
    'أسافر',
    'لو',
    'كان',
    'جميلا',
    'نذهب',
    'البحر',
    'الفرنسية',
  ],
  parts: {
    written: [
      trace(thisBetter),
      copy(ifNiceSea),
      copy(houseBigger),
      copy(weLiveBigHouse),
      copy(kitchenBigger),
      copy(preferHouse),
      recall(gardenSmall),
      recallAlso(ifTravelVisit, ['أزور', 'عائلتي', 'إذا', 'سافرت']),
    ],
    drag: [
      match(['أحسن', 'أسهل', 'أوسع', 'أقرب', 'البحر']),
      match(['غرفة', 'المطبخ', 'الحديقة', 'الحمام']),
      toArabic('The house is roomier than the apartment.', houseRoomier, ['أصغر', 'في']),
      toArabic('I want to visit my family.', ['أريد', 'أن', 'أزور', 'عائلتي'], ['أسكن', 'أمي']),
      toEnglish('العَرَبِيَّةُ أَسْهَلُ مِنَ الفَرَنْسِيَّة', ['Arabic', 'is', 'easier', 'than', 'French'], ['harder', 'English']),
      toEnglish('لَوْ كانَتْ عِنْدِي حَدِيقَةٌ لَكُنْتُ سَعِيدًا', ['If', 'I', 'had', 'a', 'garden', 'I', 'would', 'be', 'happy'], ['house', 'sad']),
      bankAlso(
        toArabic('If the weather is nice, we go to the sea.', ['إذا', 'كان', 'الجو', 'جميلا', 'نذهب', 'إلى', 'البحر'], ['بارد', 'أذهب']),
        ['نذهب', 'إلى', 'البحر', 'إذا', 'كان', 'الجو', 'جميلا'],
      ),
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
          joinArticle(S('I prefer the house.', 'أفضل', 'البيت')),
          joinArticle(S('I prefer the house.', 'أنا', 'أفضل', 'البيت')),
        ],
      ),
    ],
    together: [
      dictate(ifNiceSea),
      recall(houseRoomier),
      toArabic('I wake up at six.', joinArticle(S('I wake up at six.', 'أستيقظ', 'الساعة', 'السادسة')), ['الثامنة', 'أذهب']),
      respond({ voc: 'هَلْ هٰذا أَحْسَن؟', en: 'Is this better?' }, 'Answer yes: this is better.', [
        S('Yes, this is better.', 'نعم', 'هذا', 'أحسن'),
        thisBetter,
        S('Better.', 'أحسن'),
        S('Yes, better.', 'نعم', 'أحسن'),
      ]),
      dictate(arabicEasier),
      match(['الشقة', 'غرف', 'كان', 'نذهب']),
      recallAlso(wantTravel, ['أنا', 'أريد', 'أن', 'أسافر']),
      recall(familyHouseBigger),
      recall(cairoBiggestShort),
    ],
  },
};

const ch11: CourseLesson = {
  id: 'ak1-c11',
  number: 11,
  title: 'Friends',
  titleAr: 'الدرس الحادي عشر',
  goal: 'Describe people with الذي and التي, say what someone said with قال, and talk about your friends and feeling shy.',
  // التي gets a cue of its own: the chosen sentences used الذي twice and never التي (TO-44 IV&V F3).
  writeAbout: {
    cues: [
      cue('Say something about one of your friends, with الذي.', friendCairoStudent),
      cue('Say who a woman you know is, with التي.', sheStudentWithMe),
      cue('Say what someone said, with قال or قالت.', friendSaidThanks),
      cue('Say when you feel shy.', feelShyPeople),
    ],
  },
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
    'يدرس',
    'كثيرا',
    'أشعر',
    'بالسعادة',
    'بالخجل',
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
      trace(feelHappy),
      copy(friendCairoStudent),
      copy(friendTalksALot),
      copy(motherSaidThanks),
      copy(shyLittle),
      copy(classmateFrench),
      recallAlso(friendFSays, ['صديقي', 'يقول', 'شكرا']),
      recallAlso(feelShyPeople, ['أنا', 'أشعر', 'بالخجل', 'مع', 'الناس']),
    ],
    drag: [
      match(['الذي', 'التي', 'قال', 'قالت', 'أحيانا']),
      toArabic('This is the student who lives with me.', ['هذه', 'هي', 'الطالبة', 'التي', 'تسكن|she', 'معي'], ['الذي', 'يسكن']),
      toArabic(
        'I know the student who studies Arabic.',
        joinArticle(S('I know the student who studies Arabic.', 'أعرف', 'الطالب', 'الذي', 'يدرس', 'العربية')),
        ['التي', 'تدرس'],
      ),
      toEnglish('قالَتْ أُمِّي شُكْرًا', ['My', 'mother', 'said', 'thank', 'you'], ['father', 'says', 'sorry']),
      bankAlso(toArabic('I feel happy sometimes.', ['أشعر', 'بالسعادة', 'أحيانا'], ['يقول', 'كل']), ['أحيانا', 'أشعر', 'بالسعادة']),
      bankAlso(toArabic('My friend talks a lot.', ['صديقي', 'يتكلم', 'كثيرا'], ['يقول', 'قليلا']), ['يتكلم', 'صديقي', 'كثيرا']),
      toArabic('I have friends in Cairo.', ['عندي', 'أصدقاء', 'في', 'القاهرة'], ['صديقي', 'معي']),
      buildWord('صديقتي', ['ض', 'ة']),
    ],
    listen: [
      dictate(studentStudiesArabic),
      dictate(shyStudentWithMe),
      dictate(friendFCairo),
      respond({ voc: 'مَنْ هٰذِهِ؟', en: 'Who is this (woman)?' }, 'Answer that she is the student who lives with you.', [
        sheStudentWithMe,
        studentWithMe,
        S('This is the student who lives with me.', 'هذه', 'هي', 'الطالبة', 'التي', 'تسكن|she', 'معي'),
      ]),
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
      // "The student" is الطالب or الطالبة: the English names neither, so both count (40B-01).
      recallAlso(studentWithMe, ['الطالب', 'الذي', 'يسكن', 'معي']),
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
      recallAlso(
        friendWithMeSaid,
        ['قال', 'صديقي', 'الذي', 'يسكن', 'معي', 'شكرا'],
        ['صديقتي', 'التي', 'تسكن|she', 'معي', 'قالت', 'شكرا'],
        ['قالت', 'صديقتي', 'التي', 'تسكن|she', 'معي', 'شكرا'],
      ),
      recall(friendshipImportant),
      recallAlso(wakeSix, ['أنا', 'أستيقظ', 'الساعة', 'السادسة']),
    ],
  },
};

const ch12: CourseLesson = {
  id: 'ak1-c12',
  number: 12,
  title: 'A big decision',
  titleAr: 'الدرس الثاني عشر',
  goal: 'Talk about your plans: say what you will do with سـ or سوف, and what you will not do with لن.',
  // The decision and how long get cues of their own (40B-13).
  writeAbout: {
    task: 'talk about a decision and your plans: say what you will do with سـ or سوف and for how long, and what you will not do with لن',
    cues: [
      cue('Say whether your decision is hard or easy.', decisionHard),
      cue('Say what you will do for work, with سوف.', willWorkCairo),
      cue('Say what you will leave, and for how long, with سـ and سنتين.', leaveJobTwoYears),
      cue('Say what you will not do, with لن.', wontTravelSummer),
    ],
  },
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
    'أترك',
    'سنتين',
    'السنة القادمة',
    'إن شاء الله',
  ],
  parts: {
    written: [
      trace(decisionHard),
      copy(nextYearEgypt),
      copy(travelEgypt),
      copy(willWorkCairo),
      copy(leaveJobTwoYears),
      copy(familyWillStay),
      // صيفا, taught in chapter 5, says "in the summer" too (TO-41B IV&V F-1).
      recallAlso(
        wontTravelSummer,
        ['أنا', 'لن', 'أسافر', 'في', 'الصيف'],
        ['في', 'الصيف', 'لن', 'أسافر'],
        ['لن', 'أسافر', 'صيفا'],
        ['أنا', 'لن', 'أسافر', 'صيفا'],
      ),
      recall(bigChance),
    ],
    drag: [
      match(['سأسافر', 'سأدرس', 'لن', 'منحة', 'صعب']),
      match(['فرصة', 'سنتين', 'مبروك', 'أفكر']),
      bankAlso(toArabic('I will travel to Egypt next year.', ['سأسافر', 'إلى', 'مصر', 'السنة القادمة'], ['سافرت', 'لن']), [
        'السنة القادمة',
        'سأسافر',
        'إلى',
        'مصر',
      ]),
      toArabic("I won't leave my family.", ['لن', 'أترك', 'عائلتي'], ['سأترك', 'أسافر']),
      toEnglish('سَوْفَ أَعْمَلُ في القاهِرَة', ['I', 'will', 'work', 'in', 'Cairo'], ['worked', 'study', 'Egypt']),
      toArabic('The decision is hard.', ['القرار', 'صعب'], ['جميل', 'كبير']),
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
          // سوف beside سـ wherever سـ is accepted (40B-02).
          S('I will travel to Egypt next year.', 'سوف', 'أسافر', 'إلى', 'مصر', 'السنة القادمة'),
          S('Next year I will travel to Egypt.', 'السنة القادمة', 'سوف', 'أسافر', 'إلى', 'مصر'),
          S('Next year I will travel to Egypt.', 'أنا', 'السنة القادمة', 'سوف', 'أسافر', 'إلى', 'مصر'),
          S('I will travel to Egypt next year.', 'أنا', 'سوف', 'أسافر', 'إلى', 'مصر', 'السنة القادمة'),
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
          // صيفا, taught in chapter 5, as the recall above accepts it (TO-44 IV&V F2).
          S("I won't travel in the summer.", 'لن', 'أسافر', 'صيفا'),
          S("I won't travel in the summer.", 'أنا', 'لن', 'أسافر', 'صيفا'),
          // And with لا first, as the item takes the في الصيف forms (TO-46 NOT DONE, R-102).
          S("No, I won't travel in the summer.", 'لا', 'لن', 'أسافر', 'صيفا'),
          S("No, I won't travel in the summer.", 'لا', 'أنا', 'لن', 'أسافر', 'صيفا'),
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
      recallAlso(travelEgypt, ['أنا', 'سأسافر', 'إلى', 'مصر'], ['سوف', 'أسافر', 'إلى', 'مصر'], ['أنا', 'سوف', 'أسافر', 'إلى', 'مصر']),
      toArabic(
        'I know the student who studies Arabic.',
        joinArticle(S('I know the student who studies Arabic.', 'أعرف', 'الطالب', 'الذي', 'يدرس', 'العربية')),
        ['التي', 'أدرس'],
      ),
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
      recallAlso(wontLeaveFamily, ['أنا', 'لن', 'أترك', 'عائلتي']),
      recall(houseBigger),
    ],
  },
};

const ch13: CourseLesson = {
  id: 'ak1-c13',
  number: 13,
  title: 'Why I stayed',
  titleAr: 'الدرس الثالث عشر',
  goal: 'Explain why you stayed: say what you did not do with لم, what you think or believe with أنّ, and what someone said with إنّ.',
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
    'عملا',
    'بعد',
  ],
  parts: {
    written: [
      trace(decidedStay),
      copy(stayLifeBeautiful),
      // The New words card for إن takes this, its own example, not قررت أن أبقى هنا with أن: a card's example is
      // chosen by vocabulary key, whatever the order of these items (40B-06).
      copy(saidCold),
      copy(didntTravelEgypt),
      copy(thinkLifeBeautifulShort),
      copy(missCountry),
      recallAlso(knowWorkHard, ['أنا', 'أعرف', 'أن|that', 'العمل', 'صعب']),
      recallAlso(didntGoBack, ['أنا', 'لم', 'أرجع', 'إلى', 'مصر']),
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
      recallAlso(thinkLifeBeautifulShort, ['أنا', 'أظن', 'أن|that', 'الحياة', 'جميلة']),
      bankAlso(toArabic('I will travel to Egypt next year.', ['سأسافر', 'إلى', 'مصر', 'السنة القادمة'], ['لم', 'أسافر']), [
        'السنة القادمة',
        'سأسافر',
        'إلى',
        'مصر',
      ]),
      respond({ voc: 'مَاذا قَرَّرْت؟', en: 'What did you decide? (to a man)' }, 'Answer that you decided to stay here.', [
        decidedStay,
        S('I decided to stay here.', 'أنا', 'قررت', 'أن', 'أبقى', 'هنا'),
        S('To stay here.', 'أن', 'أبقى', 'هنا'),
      ]),
      dictate(stayedAfterUni),
      dictate(learnedALot),
      match(['أشتاق', 'الغربة', 'بلدي', 'أعتقد']),
      recallAlso(
        friendSaidEasy,
        ['صديقي', 'قال', 'إن', 'الحياة', 'هنا', 'سهلة'],
        ['قالت', 'صديقتي', 'إن', 'الحياة', 'هنا', 'سهلة'],
        ['صديقتي', 'قالت', 'إن', 'الحياة', 'هنا', 'سهلة'],
      ),
      recallAlso(studiedBusiness, ['أنا', 'درست', 'التجارة']),
    ],
  },
};

export const LESSONS_AK1B: CourseLesson[] = [ch6, ch7, ch8, ch9, ch10, ch11, ch12, ch13];
