import type { WordBankExercise, WriteExercise } from '../exercises/types';
import {
  buildWord,
  copy,
  cue,
  dictate,
  joinArticle,
  match,
  recall,
  rekeyed,
  respond,
  S,
  said,
  toArabic,
  toEnglish,
  trace,
  vocOf,
  type Sentence,
} from './build';
import type { CourseLesson, DialogueLine } from './types';
import { written } from './vocab';

/**
 * Following Al-Kitaab Part One (third edition), chapters 1 to 5: the same topics and grammar in
 * the same order (introductions and nisba adjectives; family, pronouns and plurals; the extended
 * family and idafa; food and the present tense; weather, "this", and numbers). Chapters 6 to 13
 * are in alkitaab1b.ts, and alkitaab1.ts joins the two into the module.
 * The conversations, characters, and exercises are original to Qalam, not taken from the book.
 */

/**
 * Another way to write the sentence that says the same English (TO-41B, R-70): the subject pronoun
 * where the verb already shows who, the other natural word order, or a form the chapter teaches as
 * equal (سوف beside سـ). It keeps the model's English, joining vowel and said() vowels (rekeyed), so a
 * drill made from the item keeps them too.
 */
const sameAs = (s: Sentence, keys: string[]) => ({ text: keys.map(written).join(' '), say: vocOf(rekeyed(s, keys)), keys, en: s.en });

/** Write from memory, also accepting the other natural forms listed, each a list of vocabulary keys. */
export function recallAlso(s: Sentence, ...others: string[][]): WriteExercise {
  return { ...recall(s), answers: others.map((keys) => sameAs(s, keys)) };
}

/** A word bank that also accepts these other orders of its tiles (or the answer without its pronoun). */
export function bankAlso(bank: WordBankExercise, ...others: string[][]): WordBankExercise {
  return { ...bank, answers: [...bank.answers, ...others.map((keys) => keys.map(written))] };
}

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
// The first term of an idafa that ends in ة takes its case vowel, so its t is heard (TO-41E, as 40C-09).
const familiesBigSmall = said(
  S("My father's family is big and my mother's family is small.", 'عائلة', 'أبي', 'كبيرة', 'وعائلة', 'أمي', 'صغيرة'),
  'عائِلَةُ أَبِي كَبِيرَة وَعائِلَةُ أُمِّي صَغِيرَة',
);
const coffeeNotTea = joinArticle(
  S("I drink coffee every day, but I don't drink tea.", 'أشرب', 'القهوة', 'كل', 'يوم', 'لكن', 'لا', 'أشرب', 'الشاي'),
);
const noSummerHot = joinArticle(
  S("I don't like summer because the weather is very hot.", 'لا', 'أحب', 'الصيف', 'لأن', 'الجو', 'حار', 'جدا'),
);

const egyptianStudent = S("I'm an Egyptian student.", 'أنا', 'طالب', 'مصري');
const imAmericanF = S("I'm American. (a woman speaking)", 'أنا', 'أمريكية');
const imAmericanM = S("I'm American. (a man speaking)", 'أنا', 'أمريكي');
const liveChicago = S('I live in Chicago.', 'أسكن', 'في', 'شيكاغو');
const liveWashington = S('I live in Washington.', 'أسكن', 'في', 'واشنطن');
/** أَيْنَ keeps its fatha inside the sentence (أين|q), as the dialogue says it (40A-09, R-95). */
const whereLiveM = S('Where do you live? (to a man)', 'أين|q', 'تسكن');
const sheEgyptian = S('She is Egyptian.', 'هي', 'مصرية');
const heAmerican = S('He is American.', 'هو', 'أمريكي');
const uniBig = S('The university is big.', 'الجامعة', 'كبيرة');
const whoAreYouM = S('Who are you? (to a man)', 'من|who', 'أنت');
const yesStudentF = S("Yes, I'm a student. (a woman speaking)", 'نعم', 'أنا', 'طالبة');
const whatStudyF = S('What do you study? (to a woman)', 'ماذا', 'تدرسين');
const studyArabic = joinArticle(S('I study Arabic.', 'أدرس', 'العربية'));
const studyAmericanHistory = joinArticle(S('I study American history at the university.', 'أدرس', 'التاريخ', 'الأمريكي', 'في', 'الجامعة'));
const classmateMoroccan = S('My classmate (a woman) is Moroccan.', 'زميلتي', 'مغربية');
const heMoroccan = S('He is Moroccan.', 'هو', 'مغربي');
const herNameLayla = S('Her name is Layla.', 'اسمها', 'ليلى');
const liveBeautifulStreet = S('I live on a beautiful street.', 'أسكن', 'في', 'شارع', 'جميل');
const studyArabicUni = joinArticle(S('I study Arabic at the university.', 'أدرس', 'العربية', 'في', 'الجامعة'));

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
const cleanHouseAlone = joinArticle(S('I clean the house alone.', 'أنظف', 'البيت', 'وحدي'));
const washClothes = joinArticle(S('I wash the clothes.', 'أغسل', 'الملابس'));

// Idafa with a first term in ة, and numbers before their noun, said with the case vowel (TO-41E).
const fathersFamilyBig = said(S("My father's family is big.", 'عائلة', 'أبي', 'كبيرة'), 'عائِلَةُ أَبِي كَبِيرَة');
const mothersFamilySmall = said(S("My mother's family is small.", 'عائلة', 'أمي', 'صغيرة'), 'عائِلَةُ أُمِّي صَغِيرَة');
const uncleEngineer = S('My uncle is an engineer.', 'عمي', 'مهندس');
const cousinStudent = S('My cousin is a student.', 'ابن', 'عمي', 'طالب');
const grandfatherHouseOld = S("My grandfather's house is old.", 'بيت', 'جدي', 'قديم');
const cairoUniBig = said(S('Cairo University is big.', 'جامعة', 'القاهرة', 'كبيرة'), 'جامِعَةُ القاهِرَة كَبِيرَة');
const sevenUncles = said(S('I have seven uncles.', 'عندي', 'سبعة', 'أعمام'), 'عِنْدِي سَبْعَةُ أَعْمام');
const auntProfessor = S('My aunt is a professor.', 'خالتي', 'أستاذة');
const uncleMarried = S("My uncle (my mother's brother) is married.", 'خالي', 'متزوج');
const hisWifeProfessor = S('His wife is a professor.', 'زوجته', 'أستاذة');
const fiveChildren = said(S('He has five children.', 'عنده', 'خمسة', 'أولاد'), 'عِنْدَه خَمْسَةُ أَوْلاد');
const uncleDaughtersStudents = S("My uncle's daughters are students.", 'بنات', 'عمي', 'طالبات');
const auntsCairo = S("I have aunts (my father's sisters) in Cairo.", 'عندي', 'عمات', 'في', 'القاهرة');
const auntHouseBig = S("My aunt's house is big.", 'بيت', 'عمتي', 'كبير');
const thisCousinF = S("This is my cousin (my uncle's daughter).", 'هذه', 'بنت', 'خالي');
const cousinsGrandfatherHouse = S("My uncle's children live in my grandfather's house.", 'أولاد', 'عمي', 'يسكنون', 'في', 'بيت', 'جدي');

const drinkTea = joinArticle(S('I drink tea.', 'أشرب', 'الشاي'));
const noCoffee = joinArticle(S("I don't drink coffee.", 'لا', 'أشرب', 'القهوة'));
const whatEatM = S('What do you eat? (to a man)', 'ماذا', 'تأكل');
const heEatsBread = joinArticle(S('He eats bread.', 'هو', 'يأكل', 'الخبز'));
/** Also written in chapter 6 (alkitaab1b.ts). */
export const likeEgyptianFood = joinArticle(S('I like Egyptian food.', 'أحب', 'الأكل', 'المصري'));
const weLikeFalafel = joinArticle(S('We like falafel.', 'نحن', 'نحب', 'الفلافل'));
const coffeeEveryDay = joinArticle(S('I drink coffee every day.', 'أشرب', 'القهوة', 'كل', 'يوم'));
const eatFalafel = joinArticle(S('I eat falafel.', 'آكل', 'الفلافل'));
const lunchRestaurant = joinArticle(S('I eat lunch at a restaurant every day.', 'آكل', 'الغداء', 'في', 'مطعم', 'كل', 'يوم'));
const whatLunchF = S('What do you eat for lunch? (to a woman)', 'ماذا', 'تأكلين', 'على', 'الغداء');
const eatHummusBread = joinArticle(S('I eat hummus with bread.', 'آكل', 'الحمص', 'مع', 'الخبز'));
const likeHummus = joinArticle(S('I like hummus.', 'أحب', 'الحمص'));
const heNoRice = joinArticle(S("He doesn't eat rice.", 'هو', 'لا', 'يأكل', 'الأرز'));
const cookChicken = joinArticle(S('I cook chicken every day.', 'أطبخ', 'الدجاج', 'كل', 'يوم'));
const dontRememberName = S("I don't remember his name.", 'لا', 'أتذكر', 'اسمه');
const hisNameSami = S('His name is Sami.', 'اسمه', 'سامي');
const knowHimUni = joinArticle(S('I know him from the university.', 'أعرفه', 'من', 'الجامعة'));

const hotToday = S('The weather is hot today.', 'الجو', 'حار', 'اليوم');
const winterVeryCold = S('Winter is very cold.', 'الشتاء', 'بارد', 'جدا');
const noSummer = joinArticle(S("I don't like summer.", 'لا', 'أحب', 'الصيف'));
const beautifulCity = S('This is a beautiful city.', 'هذه', 'مدينة', 'جميلة');
const beautifulHouse = S('This is a beautiful house.', 'هذا', 'بيت', 'جميل');
const tempThirty = S('The temperature is thirty.', 'درجة الحرارة', 'ثلاثون');
const likeWinter = joinArticle(S('I like winter.', 'أحب', 'الشتاء'));
const coldToday = S('The weather is cold today.', 'الجو', 'بارد', 'اليوم');
const thisCityBeautiful = S('This city is beautiful.', 'هذه', 'المدينة', 'جميلة');
const thatHouseOld = S('That house is old.', 'ذلك', 'البيت', 'قديم');
const thatUniBig = S('That university is big.', 'تلك', 'الجامعة', 'كبيرة');
const hotInSummer = S('The weather is hot in summer.', 'الجو', 'حار', 'صيفا');
const coldInWinter = S('The weather is cold in winter.', 'الجو', 'بارد', 'شتاء');
const autumnMild = S('The weather in autumn is mild.', 'الجو', 'في', 'الخريف', 'معتدل');
const springTwenty = S('The temperature in spring is twenty.', 'درجة الحرارة', 'في', 'الربيع', 'عشرون');
const desertFifty = S('The temperature in the desert is fifty.', 'درجة الحرارة', 'في', 'الصحراء', 'خمسون');
const likeSnow = joinArticle(S('I like snow.', 'أحب', 'الثلج'));
const noRain = joinArticle(S("I don't like rain.", 'لا', 'أحب', 'المطر'));
const somethingCold = S('Would you like something cold to drink? (to a man)', 'تشرب', 'شيئا', 'باردا');
const teaInWinter = joinArticle(S('I drink tea in winter.', 'أشرب', 'الشاي', 'شتاء'));
const winterEleven = S('The temperature in winter is eleven.', 'درجة الحرارة', 'في', 'الشتاء', 'إحدى عشرة');
const autumnFifteen = S('The temperature in autumn is fifteen.', 'درجة الحرارة', 'في', 'الخريف', 'خمس عشرة');
const todayTwentyFive = S('The temperature today is twenty-five.', 'درجة الحرارة', 'اليوم', 'خمس وعشرون');

const ch1: CourseLesson = {
  id: 'ak1-c1',
  number: 1,
  title: 'Who you are, where you live',
  titleAr: 'الدرس الأول',
  goal: 'Say who you are, where you are from (مصري or مصرية), where you live, and what you study.',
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
    'كبيرة',
    'من|who',
    'أنت',
    'ماذا',
    'أدرس',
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
      toArabic('Where do you live? (to a man)', ['أين|q', 'تسكن'], ['تسكنين', 'من']),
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
        joinArticle(S('I study Arabic.', 'أنا', 'أدرس', 'العربية')),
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
      recallAlso(liveBeautifulStreet, ['أنا', 'أسكن', 'في', 'شارع', 'جميل']),
      recallAlso(studyArabicUni, ['أنا', 'أدرس', 'العربية', 'في', 'الجامعة']),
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
  goal: 'Say whether you live alone or with others, what the people in your family do, and who does the housework.',
  // Write about it covers the goal, and the plural forms with هم (TO-41B F-2, 40B-13).
  writeAbout: {
    task: 'say whether you live alone or with others, what the people in your family do and where they live, and who does the housework',
    cues: [
      cue('Say whether you live alone or with your family.', liveAlone),
      cue('Say what someone in your family does for work.', brotherBank),
      cue('Say where some of your family live, with هم.', theyLiveCalifornia),
      cue('Say who does the housework.', cleanHouseAlone),
    ],
  },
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
    'مهندسون',
    'أستاذة',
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
      recallAlso(washClothes, ['أنا', 'أغسل', 'الملابس']),
    ],
    drag: [
      match(['أبي', 'أمي', 'أختي', 'وحدي', 'نحن']),
      bankAlso(toArabic('My brother works at a bank.', ['أخي', 'يعمل', 'في', 'بنك'], ['أعمل', 'أختي']), ['يعمل', 'أخي', 'في', 'بنك']),
      bankAlso(toArabic('They live in California.', ['هم', 'يسكنون', 'في', 'كاليفورنيا'], ['نحن', 'أسكن']), ['يسكنون', 'في', 'كاليفورنيا']),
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
        joinArticle(S('I clean the house.', 'أنظف', 'البيت')),
        joinArticle(S('I clean the house alone.', 'أنا', 'أنظف', 'البيت', 'وحدي')),
        joinArticle(S('I clean the house.', 'أنا', 'أنظف', 'البيت')),
        S('I do, alone.', 'أنا', 'وحدي'),
      ]),
    ],
    together: [
      dictate(brotherBankCalifornia),
      recallAlso(theyLiveCalifornia, ['يسكنون', 'في', 'كاليفورنيا']),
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
      recallAlso(liveChicago, ['أنا', 'أسكن', 'في', 'شيكاغو']),
    ],
  },
};

const ch3: CourseLesson = {
  id: 'ak1-c3',
  number: 3,
  title: "My father's family",
  titleAr: 'الدرس الثالث',
  goal: "Name the people in your extended family, use plurals such as أولاد and بنات, and say whose by putting two nouns together: عائلة أبي, my father's family.",
  // A task line that keeps the plurals and the whose the plain goal lost (R-101 F-5), and cues with
  // the learner's own relatives (40B-13).
  writeAbout: {
    task: 'name the people in your extended family, say how many children someone has with أولاد or بنات, and say whose someone or something is, as in عائلة أبي',
    cues: [
      cue('Say whose family is big or small, as in عائلة أبي.', fathersFamilyBig),
      cue('Say how many children someone in your family has, with أولاد or بنات.', fiveChildren),
      cue('Say what someone in your family does.', uncleEngineer),
      cue('Say where some of your relatives live.', cousinsGrandfatherHouse),
    ],
  },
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
      toArabic("My father's family is big.", fathersFamilyBig, ['أمي', 'صغيرة']),
      toArabic("My grandfather's house is old.", ['بيت', 'جدي', 'قديم'], ['البيت', 'جديد']),
      toEnglish('اِبْنُ عَمِّي طالِب', ['My', 'cousin', 'is', 'a', 'student'], ['uncle', 'professor', 'house']),
      toArabic('I have seven uncles.', sevenUncles, ['عمي', 'واحد']),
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
          said(S("No, my mother's family is small.", 'لا', 'عائلة', 'أمي', 'صغيرة'), 'لا عائِلَةُ أُمِّي صَغِيرَة'),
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
        S('My family lives in California.', 'عائلتي', 'تسكن|she', 'في', 'كاليفورنيا'),
        S('In California.', 'في', 'كاليفورنيا'),
      ]),
      dictate(cousinsGrandfatherHouse),
      // "My aunt" is عمتي or خالتي: the English names neither side, so both count (40B-01).
      recallAlso(auntHouseBig, ['بيت', 'خالتي', 'كبير']),
      dictate(cousinStudent),
      // "My uncle" is عمي or خالي: both count (40B-01).
      recallAlso(thisCousinF, ['هذه', 'بنت', 'عمي']),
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
  goal: 'Say what you eat, drink, and cook, name some Arab dishes, and say what you do not eat or drink with لا.',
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
    'المصري',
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
      recallAlso(heEatsBread, ['يأكل', 'الخبز']),
      recallAlso(cookChicken, ['أنا', 'أطبخ', 'الدجاج', 'كل', 'يوم'], ['كل', 'يوم', 'أطبخ', 'الدجاج']),
    ],
    drag: [
      match(['آكل', 'أشرب', 'أحب', 'الخبز', 'القهوة']),
      toArabic("I don't drink coffee.", joinArticle(S("I don't drink coffee.", 'لا', 'أشرب', 'القهوة')), ['الشاي', 'آكل']),
      bankAlso(toArabic('We like falafel.', joinArticle(S('We like falafel.', 'نحن', 'نحب', 'الفلافل')), ['أحب', 'الخبز']), [
        'نحب',
        'الفلافل',
      ]),
      toEnglish('يَأْكُلُ الخُبْز', ['He', 'eats', 'bread'], ['drinks', 'tea', 'I']),
      bankAlso(toArabic("He doesn't eat rice.", joinArticle(S("He doesn't eat rice.", 'هو', 'لا', 'يأكل', 'الأرز')), ['آكل', 'الخبز']), [
        'لا',
        'يأكل',
        'الأرز',
      ]),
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
        joinArticle(S('I drink tea.', 'أنا', 'أشرب', 'الشاي')),
        S('Tea.', 'الشاي'),
        S('Tea.', 'شاي'),
      ]),
      respond({ voc: 'هَلْ تَشْرَبُ القَهْوَة؟', en: 'Do you drink coffee? (to a man)' }, "Answer no, in a full sentence: you don't drink coffee.", [
        noCoffee,
        joinArticle(S("I don't drink coffee.", 'أنا', 'لا', 'أشرب', 'القهوة')),
        joinArticle(S("No, I don't drink coffee.", 'لا', 'لا', 'أشرب', 'القهوة')),
        joinArticle(S("No, I don't drink coffee.", 'لا', 'أنا', 'لا', 'أشرب', 'القهوة')),
      ]),
      respond(
        { voc: 'مَاذا تَأْكُلِينَ عَلى الغَداء؟', en: 'What do you eat for lunch? (to a woman)' },
        'Answer as Mona: you eat hummus with bread.',
        [
          eatHummusBread,
          joinArticle(S('I eat hummus.', 'آكل', 'الحمص')),
          joinArticle(S('I eat hummus with bread.', 'أنا', 'آكل', 'الحمص', 'مع', 'الخبز')),
          joinArticle(S('I eat hummus.', 'أنا', 'آكل', 'الحمص')),
          S('Hummus with bread.', 'الحمص', 'مع', 'الخبز'),
        ],
      ),
    ],
    together: [
      dictate(coffeeNotTea),
      recallAlso(coffeeEveryDay, ['أنا', 'أشرب', 'القهوة', 'كل', 'يوم'], ['كل', 'يوم', 'أشرب', 'القهوة']),
      toArabic('I live in Washington.', ['أسكن', 'في', 'واشنطن'], ['تسكن', 'شيكاغو']),
      respond(
        { voc: 'هَلْ تُحِبُّ الأَكْلَ المِصْرِيّ؟', en: 'Do you like Egyptian food? (to a man)' },
        'Answer yes, in a full sentence: you like Egyptian food.',
        [
          likeEgyptianFood,
          joinArticle(S('Yes, I like Egyptian food.', 'نعم', 'أحب', 'الأكل', 'المصري')),
          joinArticle(S('I like Egyptian food.', 'أنا', 'أحب', 'الأكل', 'المصري')),
          joinArticle(S('Yes, I like Egyptian food.', 'نعم', 'أنا', 'أحب', 'الأكل', 'المصري')),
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
      recallAlso(heNoRice, ['لا', 'يأكل', 'الأرز']),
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
  goal: 'Talk about the weather and the seasons, say what you like and do not like and why with لأن, and say when you do something with صيفا or شتاء.',
  // The weather and the temperature get cues of their own (40B-13).
  writeAbout: {
    task: 'talk about the weather and the temperature, say what you like or do not like and why with لأن, and say when you do something with صيفا or شتاء',
    cues: [
      cue('Say what the weather is like today.', hotToday),
      cue('Say what the temperature is in winter where you live.', winterEleven),
      cue('Say which season you like or do not like, and why, with لأن.', noSummerHot),
      cue('Say something you do in winter or in summer, with شتاء or صيفا.', teaInWinter),
    ],
  },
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
    'الصحراء',
    'لأن',
    'شيئا',
    'باردا',
    'درجة الحرارة',
    'عشرون',
    'ثلاثون',
    'أربعون',
    'خمسون',
    'إحدى عشرة',
    'خمس عشرة',
    'خمس وعشرون',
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
      recallAlso(noSummer, ['أنا', 'لا', 'أحب', 'الصيف']),
      recall(beautifulHouse),
      // في الشتاء says "in winter" as well as شتاء does (40B-02).
      recallAlso(coldInWinter, ['الجو', 'بارد', 'في', 'الشتاء'], ['الجو', 'في', 'الشتاء', 'بارد'], ['في', 'الشتاء', 'الجو', 'بارد']),
    ],
    drag: [
      match(['حار', 'بارد', 'الصيف', 'الشتاء', 'اليوم']),
      match(['عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'سبعة'], 'Match the numbers.'),
      match(['إحدى عشرة', 'خمس عشرة', 'خمس وعشرون', 'خمسون'], 'Match the temperatures.'),
      bankAlso(
        toArabic('The weather is cold today.', ['الجو', 'بارد', 'اليوم'], ['حار', 'الصيف']),
        ['اليوم', 'الجو', 'بارد'],
        ['الجو', 'اليوم', 'بارد'],
      ),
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
        joinArticle(S("I don't like summer.", 'أنا', 'لا', 'أحب', 'الصيف')),
        joinArticle(S("No, I don't like summer.", 'لا', 'لا', 'أحب', 'الصيف')),
        joinArticle(S("No, I don't like summer.", 'لا', 'أنا', 'لا', 'أحب', 'الصيف')),
      ]),
      respond({ voc: 'هَلْ تُحِبُّ المَطَر؟', en: 'Do you like rain? (to a man)' }, "Answer no, in a full sentence: you don't like rain.", [
        noRain,
        joinArticle(S("I don't like rain.", 'أنا', 'لا', 'أحب', 'المطر')),
        joinArticle(S("No, I don't like rain.", 'لا', 'لا', 'أحب', 'المطر')),
        joinArticle(S("No, I don't like rain.", 'لا', 'أنا', 'لا', 'أحب', 'المطر')),
      ]),
    ],
    together: [
      dictate(noSummerHot),
      recall(winterVeryCold),
      toArabic('I drink tea.', joinArticle(S('I drink tea.', 'أشرب', 'الشاي')), ['آكل', 'القهوة']),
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
      recallAlso(hotInSummer, ['الجو', 'حار', 'في', 'الصيف'], ['الجو', 'في', 'الصيف', 'حار'], ['في', 'الصيف', 'الجو', 'حار']),
      recallAlso(somethingCold, ['هل', 'تشرب', 'شيئا', 'باردا']),
      recall(thatUniBig),
      recallAlso(likeSnow, ['أنا', 'أحب', 'الثلج']),
      recallAlso(
        teaInWinter,
        ['أنا', 'أشرب', 'الشاي', 'شتاء'],
        ['أشرب', 'الشاي', 'في', 'الشتاء'],
        ['أنا', 'أشرب', 'الشاي', 'في', 'الشتاء'],
        ['في', 'الشتاء', 'أشرب', 'الشاي'],
      ),
      match(['هذا', 'هذه', 'ذلك', 'تلك']),
      recall(fathersFamilyBig),
    ],
  },
};
export const LESSONS_AK1A: CourseLesson[] = [ch1, ch2, ch3, ch4, ch5];
