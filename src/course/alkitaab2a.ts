import { buildWord, copy, cue, dictate, joinArticle, match, recall, respond, said, S, toArabic, toEnglish, trace } from './build';
import type { CourseLesson, DialogueLine } from './types';

/**
 * Following Al-Kitaab Part Two (third edition), lessons 1 to 5: the same topics and grammar in
 * the same order (housing and settling, with place nouns, idafa, nominal sentences, verb
 * patterns, and تمنّى; Arab Americans and identity, with relative pronouns, negation, comparison
 * with مثل, كـ and كما, and "to remain"; shopping and markets, with verb forms II, IV and V,
 * colors, كان and her sisters, من الـ, and the verbs "to arrive" and "to buy"; arrangements for a
 * celebration, with case endings, pronoun suffixes, and the verbs "to invite" and "to put";
 * communication and opinions, with active participles, the dual, and the nominative).
 * The conversations, characters (Ziyad, a student who has just moved to Boston, and his cousin
 * Salma), and exercises are original to Qalam, not taken from the book.
 */

const line = (speaker: 'Ziyad' | 'Salma', voc: string, tr: string, en: string): DialogueLine => ({
  speaker,
  gender: speaker === 'Ziyad' ? 'm' : 'f',
  voc,
  tr,
  en,
});

// Lesson 1: finding a home
const hopeFindNear = joinArticle(
  S('I hope to find an apartment near the university.', 'أتمنى', 'أن', 'أجد', 'شقة', 'قريبة', 'من', 'الجامعة'),
);
const wantRentBoston = S('I want to rent a spacious apartment in Boston.', 'أريد', 'أن', 'أستأجر', 'شقة', 'واسعة', 'في', 'بوسطن');
const settledAfterWedding = S('We settled in this neighborhood after we married.', 'استقررنا', 'في', 'هذا', 'الحي', 'بعد', 'الزواج');
const bedroomKitchen = S('The apartment has a bedroom and a big kitchen.', 'في', 'الشقة', 'غرفة نوم', 'ومطبخ', 'كبير');
const sawApt = S('I saw an apartment in a quiet neighborhood.', 'شاهدت', 'شقة', 'في', 'حي', 'هادئ');
const rentReasonable = S("The apartment's rent is reasonable.", 'إيجار', 'الشقة', 'مناسب');
const landlordKind = S('The landlord is a kind man.', 'صاحب البيت', 'رجل', 'لطيف');
// The first term of an idafa keeps its case vowel, so its tāʾ marbūṭa is heard as t (40C-09).
const libraryNear = said(S('The university library is close.', 'مكتبة', 'الجامعة', 'قريبة'), 'مَكْتَبَةُ الجامِعَة قَرِيبَة');
const bakeryInNeighborhood = S('There is a bakery in the neighborhood.', 'في', 'الحي', 'مخبز');
const movedBoston = S('I moved to Boston.', 'انتقلت', 'إلى', 'بوسطن');
const neighborhoodQuiet = S('The neighborhood is quiet.', 'الحي', 'هادئ');
const aptSpacious = S('The apartment is spacious.', 'الشقة', 'واسعة');
const aptExpensive = S('The apartment is expensive.', 'الشقة', 'غالية');
const haveCar = S('I have a car.', 'عندي', 'سيارة');
const husbandEngineer = S('My husband is an engineer.', 'زوجي', 'مهندس');
// Asking about the rent, as the goal says (40C-14).
const rentHowMuch = S("How much is the apartment's rent?", 'كم', 'إيجار', 'الشقة');
// Part One, chapter 13, for the mixed round
const decidedStayHere = S('I decided to stay here.', 'قررت', 'أن', 'أبقى', 'هنا');

const l1: CourseLesson = {
  id: 'ak2-l1',
  number: 1,
  title: 'Finding a home',
  titleAr: 'بيت في مدينة جديدة',
  goal: 'Describe an apartment and a neighborhood, ask about the rent, say what you hope for with أتمنى, and use place nouns such as مطبخ and مكتبة and idafa such as صاحب البيت.',
  // Cues anyone can answer about themself, with a question where the goal asks one (40C-20).
  writeAbout: {
    cues: [
      cue('Say what you hope for, with أتمنى.', hopeFindNear),
      cue('Say what rooms an apartment you know has.', bedroomKitchen),
      cue('Say what a neighborhood you know is like.', neighborhoodQuiet),
      cue('Ask how much the rent is.', rentHowMuch),
    ],
  },
  dialogue: [
    line(
      'Salma',
      'أَهْلًا يا زِياد! مَتى انْتَقَلْتَ إِلى بُوسْطُن؟',
      'ahlan yā Ziyād! matā ntaqalta ilā būsṭun?',
      'Hi, Ziyad! When did you move to Boston?',
    ),
    line(
      'Ziyad',
      'اِنْتَقَلْتُ قَبْلَ أُسْبُوع، وَأُرِيدُ أَنْ أَسْتَأْجِرَ شَقَّةً قَرِيبَةً مِنَ الجامِعَة.',
      'intaqaltu qabla usbūʿ, wa-urīdu an astaʾjira shaqqatan qarībatan mina l-jāmiʿa.',
      'I moved a week ago, and I want to rent an apartment near the university.',
    ),
    line(
      'Salma',
      'أَتَمَنّى أَنْ تَجِدَ شَقَّةً مُرِيحَة. الإِيجاراتُ في بُوسْطُنَ غالِيَةٌ جِدًّا.',
      'atamannā an tajida shaqqatan murīḥa. al-ījārātu fī būsṭuna ghāliyatun jiddan.',
      'I hope you find a comfortable apartment. Rents in Boston are very expensive.',
    ),
    line(
      'Ziyad',
      'شاهَدْتُ شَقَّةً في حَيٍّ هادِئ. فِيها غُرْفَةُ نَوْمٍ واسِعَةٌ وَمَطْبَخٌ كَبِير.',
      'shāhadtu shaqqatan fī ḥayyin hādiʾ. fīhā ghurfatu nawmin wāsiʿatun wa-maṭbakhun kabīr.',
      'I saw an apartment in a quiet neighborhood. It has a spacious bedroom and a big kitchen.',
    ),
    line('Salma', 'جَمِيل! وَكَمْ إِيجارُ الشَّقَّة؟', 'jamīl! wa-kam ījāru sh-shaqqa?', 'Nice! And how much is the rent?'),
    line(
      'Ziyad',
      'الإِيجارُ مُناسِب، وَصاحِبُ البَيْتِ رَجُلٌ لَطِيف.',
      'al-ījāru munāsib, wa-ṣāḥibu l-bayti rajulun laṭīf.',
      'The rent is reasonable, and the landlord is a kind man.',
    ),
    line(
      'Salma',
      'مُمْتاز! وَهَلْ هِيَ قَرِيبَةٌ مِنْ مَكْتَبَةِ الجامِعَة؟',
      'mumtāz! wa-hal hiya qarībatun min maktabati l-jāmiʿa?',
      'Excellent! And is it near the university library?',
    ),
    line(
      'Ziyad',
      'نَعَم، المَكْتَبَةُ قَرِيبَة. وَفي الحَيِّ مَخْبَزٌ وَمَطْعَمٌ صَغِير.',
      'naʿam, al-maktabatu qarība. wa-fī l-ḥayyi makhbazun wa-maṭʿamun ṣaghīr.',
      'Yes, the library is close. And the neighborhood has a bakery and a small restaurant.',
    ),
    line(
      'Salma',
      'أَنا وَزَوْجِي اسْتَقْرَرْنا في حَيٍّ هادِئٍ أَيْضًا بَعْدَ الزَّواج.',
      'anā wa-zawjī staqrarnā fī ḥayyin hādiʾin ayḍan baʿda z-zawāj.',
      'My husband and I settled in a quiet neighborhood too, after we married.',
    ),
    line(
      'Ziyad',
      'أَتَمَنّى أَنْ أَسْتَقِرَّ هُنا أَيْضًا. هَلْ تُساعِدِينَنِي في نَقْلِ الأَثاث؟',
      'atamannā an astaqirra hunā ayḍan. hal tusāʿidīnanī fī naqli l-athāth?',
      'I hope to settle here too. Will you help me move the furniture?',
    ),
    line('Salma', 'طَبْعًا! زَوْجِي عِنْدَهُ سَيّارَةٌ كَبِيرَة.', 'ṭabʿan! zawjī ʿindahu sayyāratun kabīra.', 'Of course! My husband has a big car.'),
  ],
  words: [
    'انتقلت',
    'بوسطن',
    'أستأجر',
    'شقة',
    'قريبة',
    'أتمنى',
    'مريحة',
    'إيجار',
    'غالية',
    'شاهدت',
    'الحي',
    'هادئ',
    'غرفة نوم',
    'واسعة',
    'مطبخ',
    'صاحب البيت',
    'رجل',
    'مناسب',
    'مكتبة',
    'مخبز',
    'زوجي',
    'استقررنا',
    'الزواج',
    'الأثاث',
    'سيارة',
    // Taught here, where the conversation asks the rent, before Lesson 3 asks a price with it (40C-08).
    'كم',
  ],
  parts: {
    written: [
      copy(hopeFindNear),
      trace(movedBoston),
      copy(bedroomKitchen),
      copy(rentReasonable),
      copy(libraryNear),
      recall(aptSpacious),
      recall(haveCar),
    ],
    drag: [
      match(['شقة', 'مطبخ', 'مكتبة', 'مخبز', 'سيارة']),
      toArabic('The landlord is a kind man.', landlordKind.keys, ['زوجي', 'جميل']),
      toArabic('I moved to Boston.', movedBoston.keys, ['أستأجر', 'من']),
      toEnglish('عِنْدَهُ سَيّارَةٌ كَبِيرَة', ['He', 'has', 'a', 'big', 'car'], ['small', 'She', 'house']),
      toArabic('I hope to find an apartment near the university.', hopeFindNear, ['أستأجر', 'بعيد']),
      toEnglish('أَتَمَنّى أَنْ أَسْتَقِرَّ هُنا', ['I', 'hope', 'to', 'settle', 'here'], ['move', 'there', 'we']),
      buildWord('مطبخ', ['ح', 'ج']),
    ],
    listen: [
      dictate(movedBoston),
      dictate(aptExpensive),
      dictate(wantRentBoston),
      dictate(bakeryInNeighborhood),
      respond({ voc: 'كَيْفَ الشَّقَّة؟', en: 'How is the apartment?' }, 'Answer that the apartment is spacious.', [
        aptSpacious,
        S('Spacious.', 'واسعة'),
      ]),
      respond(
        { voc: 'مَاذا تَتَمَنّى؟', en: 'What do you hope for? (to a man)' },
        'Answer that you hope to find an apartment near the university.',
        [
          hopeFindNear,
          joinArticle(S('I hope to find an apartment near the university.', 'أنا', 'أتمنى', 'أن', 'أجد', 'شقة', 'قريبة', 'من', 'الجامعة')),
          joinArticle(S('To find an apartment near the university.', 'أن', 'أجد', 'شقة', 'قريبة', 'من', 'الجامعة')),
        ],
      ),
      respond({ voc: 'هَلْ عِنْدَكَ سَيّارَة؟', en: 'Do you have a car? (to a man)' }, 'Answer yes, in a full sentence: you have a car.', [
        haveCar,
        S('Yes, I have a car.', 'نعم', 'عندي', 'سيارة'),
      ]),
    ],
    together: [
      dictate(settledAfterWedding),
      recall(rentHowMuch),
      copy(sawApt),
      respond(
        { voc: 'أَيْنَ اسْتَقْرَرْتُما بَعْدَ الزَّواج؟', en: 'Where did you two settle after you married?' },
        'Answer as Salma: you and your husband settled in this neighborhood after you married.',
        [
          settledAfterWedding,
          S('We settled in this neighborhood after we married.', 'نحن', 'استقررنا', 'في', 'هذا', 'الحي', 'بعد', 'الزواج'),
          S('In this neighborhood.', 'في', 'هذا', 'الحي'),
        ],
      ),
      dictate(neighborhoodQuiet),
      match(['الحي', 'هادئ', 'واسعة', 'غالية', 'الأثاث']),
      toArabic(
        'The house is bigger than the apartment.',
        joinArticle(S('The house is bigger than the apartment.', 'البيت', 'أكبر', 'من', 'الشقة')),
        ['أصغر', 'شقة'],
      ),
      recall(husbandEngineer),
      dictate(decidedStayHere),
    ],
  },
};

// Lesson 2: from here and from there
const bornChicagoLebanon = S('I was born in Chicago, but my father is from Lebanon.', 'ولدت', 'في', 'شيكاغو', 'لكن', 'أبي', 'من', 'لبنان');
const stillSpeakArabic = joinArticle(S('I still speak Arabic with my mother.', 'ما زلت', 'أتكلم', 'العربية', 'مع', 'أمي'));
const fatherNoNight = S("My father doesn't let me go out at night.", 'أبي', 'لا', 'يسمح', 'لي', 'أن', 'أخرج', 'ليلا');
// أين keeps its fatha inside the sentence (40C-12).
const classmateAsked = S("My classmate asked me where I'm from.", 'سألني', 'زميلي', 'من', 'أين|q', 'أنا');
const arabOrAmerican = S('Are you Arab or American? (to a man)', 'هل', 'أنت', 'عربي', 'أم|or', 'أمريكي');
const americanArabOrigin = S("I'm an American of Arab origin.", 'أنا', 'أمريكي', 'من', 'أصل', 'عربي');
const friendsAtClub = S('My friends who are at the club are from Lebanon.', 'أصدقائي', 'الذين', 'في', 'النادي', 'من', 'لبنان');
const speakAsFather = joinArticle(S('I speak Arabic the way my father does.', 'أتكلم', 'العربية', 'كما', 'يتكلم', 'أبي'));
const speakWhenVisit = joinArticle(S('I speak Arabic when I visit my family.', 'أتكلم', 'العربية', 'عندما', 'أزور', 'عائلتي'));
const identityHard = S('The question of identity is hard.', 'سؤال', 'الهوية', 'صعب');
const thisNormal = S('This is normal.', 'هذا', 'طبيعي');
const clubNotFar = S("The club isn't far.", 'النادي', 'ليس', 'بعيدا');
const likeMyBrother = S('He is like my brother.', 'هو', 'مثل', 'أخي');
const thinksLikeGrandfather = S('My father thinks like my grandfather.', 'أبي', 'يفكر', 'مثل', 'جدي');
const ageTwenty = S("I'm twenty years old.", 'عمري', 'عشرون', 'سنة');
const arabAmericanTogether = S("I'm Arab and American together. (a woman speaking)", 'أنا', 'عربية', 'وأمريكية', 'معا');
const fromLebanon = S('My father is from Lebanon.', 'أبي', 'من', 'لبنان');
const bornBeirut = S('I was born in Beirut.', 'ولدت', 'في', 'بيروت');

const l2: CourseLesson = {
  id: 'ak2-l2',
  number: 2,
  title: 'From here and from there',
  titleAr: 'من هنا ومن هناك',
  goal: 'Say where you and your family come from, talk about identity and growing up between two cultures, compare with مثل and كما, and review saying "not" with لا, لم, لن and ليس.',
  // The learner's own family and places, not Ziyad's (40C-20).
  writeAbout: {
    cues: [
      cue('Say where you were born.', bornBeirut),
      cue('Say where someone in your family is from.', fromLebanon),
      cue('Say something you still do, with ما زلت.', stillSpeakArabic),
      cue('Say who someone is like, with مثل or كما.', thinksLikeGrandfather),
    ],
  },
  dialogue: [
    line(
      'Ziyad',
      'سَأَلَنِي زَمِيلِي في الجامِعَةِ مِنْ أَيْنَ أَنا، وَلَمْ أَعْرِفْ مَاذا أَقُول.',
      'saʾalanī zamīlī fī l-jāmiʿati min ayna anā, wa-lam aʿrif mādhā aqūl.',
      "My classmate at the university asked me where I'm from, and I didn't know what to say.",
    ),
    line(
      'Salma',
      'لِمَاذا؟ أَنْتَ أَمْرِيكِيٌّ مِنْ أَصْلٍ عَرَبِيّ، مِثْلِي.',
      'limādhā? anta amrīkiyyun min aṣlin ʿarabī, mithlī.',
      "Why? You're an American of Arab origin, like me.",
    ),
    line(
      'Ziyad',
      'صَحِيح. وُلِدْتُ في شِيكاغُو، لٰكِنَّ أَبِي وَأُمِّي مِنْ لُبْنان.',
      'ṣaḥīḥ. wulidtu fī shīkāghū, lākinna abī wa-ummī min lubnān.',
      'True. I was born in Chicago, but my father and mother are from Lebanon.',
    ),
    line(
      'Salma',
      'وَأَنا وُلِدْتُ في بَيْرُوت، وَجِئْتُ إِلى أَمْرِيكا عِنْدَما كانَ عُمْرِي عَشْرَ سَنَوات.',
      'wa-anā wulidtu fī bayrūt, wa-jiʾtu ilā amrīkā ʿindamā kāna ʿumrī ʿashra sanawāt.',
      'And I was born in Beirut, and came to America when I was ten.',
    ),
    line(
      'Ziyad',
      'أَتَشْعُرِينَ أَنَّكِ عَرَبِيَّةٌ أَمْ أَمْرِيكِيَّة؟',
      'a-tashʿurīna annaki ʿarabiyyatun am amrīkiyya?',
      'And do you feel that you are Arab or American?',
    ),
    line(
      'Salma',
      'أَنا عَرَبِيَّةٌ وَأَمْرِيكِيَّةٌ مَعًا. ما زِلْتُ أَتَكَلَّمُ العَرَبِيَّةَ مَعَ أُمِّي.',
      'anā ʿarabiyyatun wa-amrīkiyyatun maʿan. mā ziltu atakallamu l-ʿarabiyyata maʿa ummī.',
      "I'm Arab and American together. I still speak Arabic with my mother.",
    ),
    line(
      'Ziyad',
      'أَنا أَيْضًا. لٰكِنَّ أَبِي كانَ لا يَسْمَحُ لِي أَنْ أَخْرُجَ لَيْلًا كَأَصْدِقائِي.',
      'anā ayḍan. lākinna abī kāna lā yasmaḥu lī an akhruja laylan ka-aṣdiqāʾī.',
      "Me too. But my father didn't let me go out at night like my friends.",
    ),
    line(
      'Salma',
      'هٰذا طَبِيعِيّ. عائِلاتٌ كَثِيرَةٌ تُفَكِّرُ كَما يُفَكِّرُ أَبُوك.',
      'hādhā ṭabīʿī. ʿāʾilātun kathīratun tufakkiru kamā yufakkiru abūk.',
      'That is normal. Many families think the way your father does.',
    ),
    line(
      'Ziyad',
      'الطُّلّابُ الَّذِينَ أَعْرِفُهُمْ في النّادِي العَرَبِيِّ يَقُولُونَ الشَّيْءَ نَفْسَه.',
      'aṭ-ṭullābu lladhīna aʿrifuhum fī n-nādī l-ʿarabiyyi yaqūlūna sh-shayʾa nafsah.',
      'The students I know at the Arab club say the same thing.',
    ),
    line(
      'Salma',
      'النّادِي الَّذِي تَتَكَلَّمُ عَنْهُ لَيْسَ بَعِيدًا عَنْ بَيْتِي. سَأَذْهَبُ مَعَك!',
      'an-nādī lladhī tatakallamu ʿanhu laysa baʿīdan ʿan baytī. sa-adhhabu maʿak!',
      "The club you're talking about isn't far from my house. I'll go with you!",
    ),
    line('Ziyad', 'مُمْتاز! لَنْ أَبْقى وَحْدِي هٰذا الأُسْبُوع.', 'mumtāz! lan abqā waḥdī hādhā l-usbūʿ.', "Great! I won't stay on my own this week."),
  ],
  words: [
    'زميلي',
    'سألني',
    'أصل',
    'مثل',
    'ولدت',
    'لبنان',
    'بيروت',
    'عندما',
    'عمري',
    'الهوية',
    'أم|or', // written أم; |or marks the reading "or", as من|who does in Part One
    'معا',
    'ما زلت',
    'يسمح',
    'أخرج',
    'ليلا',
    'طبيعي',
    'كثيرة',
    'يفكر',
    'كما',
    'الذين',
    'النادي',
    'ليس',
  ],
  parts: {
    written: [
      copy(bornChicagoLebanon),
      trace(likeMyBrother),
      copy(classmateAsked),
      copy(stillSpeakArabic),
      copy(americanArabOrigin),
      // ليس first is as natural, and the course accepts it for "The topic is not easy." (40C-05).
      recall(clubNotFar, undefined, [S("The club isn't far.", 'ليس', 'النادي', 'بعيدا')]),
      recall(thisNormal),
    ],
    drag: [
      match(['زميلي', 'أصدقائي', 'النادي', 'الهوية', 'طبيعي']),
      toArabic('My friends who are at the club are from Lebanon.', friendsAtClub, ['الذي', 'التي']),
      toArabic("The club isn't far.", clubNotFar.keys, ['لم', 'قريب']),
      toEnglish('وُلِدْتُ في بَيْرُوت', ['I', 'was', 'born', 'in', 'Beirut'], ['Lebanon', 'live', 'we']),
      toEnglish('ما زِلْتُ أَتَكَلَّمُ العَرَبِيَّة', ['I', 'still', 'speak', 'Arabic'], ['never', 'French', 'understand']),
      toArabic('Are you Arab or American? (to a man)', arabOrAmerican.keys, ['أمريكية', 'لا']),
      buildWord('لبنان', ['ت', 'ل']),
    ],
    listen: [
      dictate(identityHard),
      dictate(speakWhenVisit),
      dictate(bornBeirut),
      dictate(thinksLikeGrandfather),
      respond({ voc: 'مِنْ أَيْنَ أَبُوك؟', en: 'Where is your father from? (to a man)' }, 'Answer that your father is from Lebanon.', [
        fromLebanon,
        S('He is from Lebanon.', 'هو', 'من', 'لبنان'),
        S('From Lebanon.', 'من', 'لبنان'),
      ]),
      respond(
        { voc: 'هَلْ تَتَكَلَّمُ العَرَبِيَّةَ في البَيْت؟', en: 'Do you speak Arabic at home? (to a man)' },
        'Answer yes, in a full sentence: you still speak Arabic with your mother.',
        [
          stillSpeakArabic,
          joinArticle(S('Yes, I still speak Arabic with my mother.', 'نعم', 'ما زلت', 'أتكلم', 'العربية', 'مع', 'أمي')),
          joinArticle(S('I still speak Arabic with my mother.', 'أنا', 'ما زلت', 'أتكلم', 'العربية', 'مع', 'أمي')),
          joinArticle(S('Yes, I still speak Arabic with my mother.', 'نعم', 'أنا', 'ما زلت', 'أتكلم', 'العربية', 'مع', 'أمي')),
        ],
      ),
      respond({ voc: 'كَمْ عُمْرُك؟', en: 'How old are you? (to a man)' }, 'Answer that you are twenty years old.', [
        ageTwenty,
        S('Twenty years.', 'عشرون', 'سنة'),
        S('Twenty.', 'عشرون'),
      ]),
    ],
    together: [
      dictate(fatherNoNight),
      // The English gives no gender, so a woman's form counts too (40A-10).
      recall(americanArabOrigin, undefined, [S("I'm an American of Arab origin.", 'أنا', 'أمريكية', 'من', 'أصل', 'عربي')]),
      toArabic('The landlord is a kind man.', landlordKind.keys, ['زوجي', 'جميل']),
      respond(
        { voc: 'أَأَنْتِ عَرَبِيَّةٌ أَمْ أَمْرِيكِيَّة؟', en: 'Are you Arab or American? (to a woman)' },
        'Answer as Salma: you are Arab and American together.',
        [arabAmericanTogether, S('Arab and American together. (a woman speaking)', 'عربية', 'وأمريكية', 'معا')],
      ),
      dictate(speakAsFather),
      match(['لا', 'لم', 'لن', 'ليس'], 'Match each way of saying not.'),
      recall(aptSpacious),
    ],
  },
};

// Lesson 3: a day at the market
const buyGiftMother = S('I want to buy a gift for my mother.', 'أريد', 'أن', 'أشتري', 'هدية', 'لأمي');
const arrivedLate = S('I arrived at the market late today.', 'وصلت', 'إلى', 'السوق', 'متأخرا', 'اليوم');
const roadLong = S('The road to the market was long.', 'كان', 'الطريق', 'إلى', 'السوق', 'طويلا');
const possibleTomorrow = S('Going to the market tomorrow is possible.', 'من الممكن', 'الذهاب', 'إلى', 'السوق', 'غدا');
const learnedBargaining = S('I learned to bargain in an old market.', 'تعلمت', 'المساومة', 'في', 'سوق', 'قديمة');
const hardToPay = S("It's hard for me to pay this price.", 'من الصعب', 'أن', 'أدفع', 'هذا', 'السعر');
const preferRed = joinArticle(S('I prefer red.', 'أفضل', 'الأحمر'));
const dontLikeBlue = joinArticle(S("I don't like blue.", 'لا', 'أحب', 'الأزرق'));
const priceShawl = S('How much is this shawl?', 'كم', 'سعر', 'هذا', 'الشال');
const marketCrowded = S('The market is crowded today.', 'السوق', 'مزدحمة', 'اليوم');
const beautifulGift = S('This is a beautiful gift.', 'هذه', 'هدية', 'جميلة');
const becameExpert = S("I've become an expert at bargaining. (a woman speaking)", 'أصبحت|I', 'خبيرة', 'في', 'المساومة');
const sellerBroughtRug = S('The seller brought a white rug.', 'أحضر', 'البائع', 'سجادة', 'بيضاء');
const birthdayTomorrow = S("My mother's birthday is tomorrow.", 'عيد ميلاد', 'أمي', 'غدا');
const shawlColor = S('What color is the shawl?', 'ما', 'لون', 'الشال');
const roadWasLong = S('The road was long.', 'كان', 'الطريق', 'طويلا');

const l3: CourseLesson = {
  id: 'ak2-l3',
  number: 3,
  title: 'A day at the market',
  titleAr: 'يوم في السوق',
  goal: 'Shop for a gift, name colors, ask prices and bargain, say how things were or became with كان and أصبح, and say what is hard or possible with من الصعب and من الممكن.',
  writeAbout: {
    cues: [
      cue('Say what you want to buy, and for whom.', buyGiftMother),
      cue('Ask how much something costs, with كم.', priceShawl),
      cue('Say how something was or what someone became, with كان or أصبح.', roadLong),
      cue('Say what is hard or possible for you, with من الصعب or من الممكن.', hardToPay),
    ],
  },
  dialogue: [
    line(
      'Salma',
      'وَصَلْتَ مُتَأَخِّرًا يا زِياد! السُّوقُ اليَوْمَ مُزْدَحِمَةٌ جِدًّا.',
      'waṣalta mutaʾakhkhiran yā Ziyād! as-sūqu l-yawma muzdaḥimatun jiddan.',
      "You're late, Ziyad! The market is very crowded today.",
    ),
    line(
      'Ziyad',
      'آسِف، كانَ الطَّرِيقُ طَوِيلًا. مَاذا تُرِيدِينَ أَنْ تَشْتَرِي؟',
      'āsif, kāna ṭ-ṭarīqu ṭawīlan. mādhā turīdīna an tashtarī?',
      'Sorry, the road was long. What do you want to buy?',
    ),
    line(
      'Salma',
      'أُرِيدُ أَنْ أَشْتَرِيَ هَدِيَّةً لِأُمِّي. عِيدُ مِيلادِها الأُسْبُوعَ القادِم.',
      'urīdu an ashtariya hadiyyatan li-ummī. ʿīdu mīlādihā l-usbūʿa l-qādim.',
      'I want to buy a gift for my mother. Her birthday is next week.',
    ),
    line(
      'Ziyad',
      'ما رَأْيُكِ في هٰذا الشّالِ الأَزْرَق؟ لَوْنُهُ جَمِيل.',
      'mā raʾyuki fī hādhā sh-shāli l-azraq? lawnuhu jamīl.',
      'What do you think of this blue shawl? Its color is pretty.',
    ),
    line(
      'Salma',
      'أُمِّي لا تُحِبُّ الأَزْرَق. تُفَضِّلُ الأَحْمَرَ أَوِ الأَخْضَر.',
      'ummī lā tuḥibbu l-azraq. tufaḍḍilu l-aḥmara awi l-akhḍar.',
      "My mother doesn't like blue. She prefers red or green.",
    ),
    line(
      'Ziyad',
      'هُناكَ شالٌ أَحْمَرُ عِنْدَ ذٰلِكَ البائِع، لٰكِنَّ سِعْرَهُ أَرْبَعُونَ دُولارًا.',
      'hunāka shālun aḥmaru ʿinda dhālika l-bāʾiʿ, lākinna siʿrahu arbaʿūna dūlāran.',
      "There's a red shawl at that seller's, but its price is forty dollars.",
    ),
    line(
      'Salma',
      'مِنَ الصَّعْبِ دَفْعُ أَرْبَعِينَ دُولارًا. سَأَتَكَلَّمُ مَعَه.',
      'mina ṣ-ṣaʿbi dafʿu arbaʿīna dūlāran. sa-atakallamu maʿah.',
      "Paying forty dollars is hard for me. I'll talk to him.",
    ),
    line(
      'Ziyad',
      'تَعَلَّمْتُ المُساوَمَةَ في سُوقٍ قَدِيمَةٍ في بَيْرُوت. هَلْ أُساعِدُكِ؟',
      'taʿallamtu l-musāwamata fī sūqin qadīmatin fī bayrūt. hal usāʿiduki?',
      'I learned to bargain in an old market in Beirut. Shall I help you?',
    ),
    line(
      'Salma',
      'لا، شُكْرًا! أَصْبَحْتُ خَبِيرَةً في المُساوَمَةِ هُنا.',
      'lā, shukran! aṣbaḥtu khabīratan fī l-musāwamati hunā.',
      "No, thanks! I've become an expert at bargaining here.",
    ),
    line('Ziyad', 'وَكَمْ دَفَعْتِ في النِّهايَة؟', 'wa-kam dafaʿti fī n-nihāya?', 'So how much did you pay in the end?'),
    line(
      'Salma',
      'ثَلاثِينَ دُولارًا، وَأَحْضَرَ لِيَ البائِعُ كِيسًا جَمِيلًا لِلْهَدِيَّة.',
      'thalāthīna dūlāran, wa-aḥḍara liya l-bāʾiʿu kīsan jamīlan li-l-hadiyya.',
      'Thirty dollars, and the seller brought me a nice bag for the gift.',
    ),
    line(
      'Ziyad',
      'مُمْتاز! الآنَ أُرِيدُ أَنْ أَشْتَرِيَ سَجّادَةً بَيْضاءَ لِشَقَّتِي.',
      'mumtāz! al-āna urīdu an ashtariya sajjādatan bayḍāʾa li-shaqqatī.',
      'Great! Now I want to buy a white rug for my apartment.',
    ),
  ],
  words: [
    'وصلت',
    'متأخرا',
    'السوق',
    'مزدحمة',
    'الطريق',
    'طويلا',
    'أشتري',
    'هدية',
    'عيد ميلاد',
    'لون',
    'الأزرق',
    'الأحمر',
    'الشال',
    'البائع',
    'سعر',
    'من الصعب',
    'أدفع',
    'المساومة',
    'قديمة',
    'أصبحت|I', // written أصبحت; |I marks the reading "I became"
    'خبيرة',
    'أحضر',
    'سجادة',
    'بيضاء',
    'من الممكن',
    'الذهاب',
  ],
  parts: {
    written: [
      copy(buyGiftMother),
      trace(preferRed),
      copy(arrivedLate),
      copy(marketCrowded),
      copy(becameExpert),
      recall(dontLikeBlue),
      recall(beautifulGift),
    ],
    drag: [
      match(['السوق', 'هدية', 'البائع', 'سجادة', 'سعر']),
      match(
        [
          ['الأحمر', 'red'],
          ['الأزرق', 'blue'],
          ['أبيض', 'white'],
          ['أخضر', 'green'],
        ],
        'Match the colors.',
      ),
      toArabic("It's hard for me to pay this price.", hardToPay.keys, ['أشتري', 'من الممكن']),
      toArabic('The road to the market was long.', roadLong.keys, ['أصبحت|I', 'قصير']),
      toEnglish('أُمِّي تُفَضِّلُ الأَحْمَر', ['My', 'mother', 'prefers', 'red'], ['blue', 'likes', 'sister']),
      toEnglish('أَحْضَرَ البائِعُ سَجّادَةً بَيْضاء', ['The', 'seller', 'brought', 'a', 'white', 'rug'], ['red', 'bought', 'gift']),
      buildWord('سجادة', ['ح', 'ب']),
    ],
    listen: [
      dictate(priceShawl),
      dictate(roadLong),
      dictate(sellerBroughtRug),
      dictate(birthdayTomorrow),
      respond(
        { voc: 'مَاذا تُرِيدُ أَنْ تَشْتَرِيَ؟', en: 'What do you want to buy? (to a man)' },
        'Answer that you want to buy a gift for your mother.',
        [
          buyGiftMother,
          S('I want to buy a gift for my mother.', 'أنا', 'أريد', 'أن', 'أشتري', 'هدية', 'لأمي'),
          S('A gift for my mother.', 'هدية', 'لأمي'),
        ],
      ),
      respond({ voc: 'أَيَّ لَوْنٍ تُفَضِّل؟', en: 'Which color do you prefer? (to a man)' }, 'Answer that you prefer red.', [
        preferRed,
        joinArticle(S('I prefer red.', 'أنا', 'أفضل', 'الأحمر')),
        S('Red.', 'الأحمر'),
      ]),
      respond(
        { voc: 'مَتى وَصَلْتَ إِلى السُّوق؟', en: 'When did you get to the market? (to a man)' },
        'Answer as a man, in a full sentence: you arrived at the market late today.',
        [arrivedLate, S('I arrived at the market late today.', 'أنا', 'وصلت', 'إلى', 'السوق', 'متأخرا', 'اليوم')],
      ),
    ],
    together: [
      dictate(possibleTomorrow),
      recall(learnedBargaining),
      toArabic('I still speak Arabic with my mother.', stillSpeakArabic, ['لن', 'الإنجليزية']),
      respond({ voc: 'كَيْفَ كانَ الطَّرِيق؟', en: 'How was the road?' }, 'Answer in a full sentence: the road was long.', [
        roadWasLong,
        roadLong,
        S('The road was long.', 'الطريق', 'كان', 'طويلا'),
        S('It was long.', 'كان', 'طويلا'),
      ]),
      dictate(hardToPay),
      match(['أشتري', 'أدفع', 'وصلت', 'تعلمت']),
      recall(shawlColor),
      recall(rentReasonable),
    ],
  },
};

// Lesson 4: an invitation to a wedding
// This lesson's grammar is case endings, so its own sentences are said with them, as its
// conversation says them; the last word keeps its pausal form (40C-10). said() checks each word.
const brotherMarryJune = said(
  S('My brother is getting married in June.', 'أخي', 'سيتزوج', 'في', 'شهر', 'يونيو'),
  'أَخِي سَيَتَزَوَّجُ في شَهْرِ يُونْيُو',
);
const inviteYouWedding = said(
  S('I invite you to the wedding in June. (to a man)', 'أدعوك', 'إلى', 'العرس', 'في', 'شهر', 'يونيو'),
  'أَدْعُوكَ إِلى العُرْسِ في شَهْرِ يُونْيُو',
);
// Thanking someone for an invitation, as the goal says (40C-14).
const thanksInvitation = S('Thanks for the invitation.', 'شكرا', 'على', 'الدعوة');
const brideFatherKind = said(S("The bride's father is a kind man.", 'أبو', 'العروس', 'رجل', 'لطيف'), 'أَبُو العَرُوسِ رَجُلٌ لَطِيف');
const putCardsEnvelopes = said(
  S('We put the invitation cards in the envelopes.', 'نضع', 'بطاقات', 'الدعوة', 'في', 'الظروف'),
  'نَضَعُ بِطاقاتِ الدَّعْوَةِ في الظُّرُوف',
);
const invitedRelatives = said(
  S('We invited all the relatives to the party.', 'دعونا', 'كل', 'الأقارب', 'إلى', 'الحفلة'),
  'دَعَوْنا كُلَّ الأَقارِبِ إِلى الحَفْلَة',
);
const sendInvitationMay = said(S('We send the invitation in May.', 'نرسل', 'الدعوة', 'في', 'شهر', 'مايو'), 'نُرْسِلُ الدَّعْوَةَ في شَهْرِ مايُو');
const happyHolidays = S('Happy holidays! (to a man)', 'كل عام وأنت بخير');
const partyInBigHall = said(S('The party is in a big hall.', 'الحفلة', 'في', 'قاعة', 'كبيرة'), 'الحَفْلَةُ في قاعَةٍ كَبِيرَة');
const noSuit = S("I don't have a suit.", 'ليس', 'عندي', 'بدلة');
const manyPreparations = said(S('We have a lot of preparations.', 'عندنا', 'تحضيرات', 'كثيرة'), 'عِنْدَنا تَحْضِيراتٌ كَثِيرَة');
const happyNews = said(S('I have happy news.', 'عندي', 'خبر', 'سعيد'), 'عِنْدِي خَبَرٌ سَعِيد');
const whatWearWedding = said(S('What do I wear to the wedding?', 'ماذا', 'ألبس', 'في', 'العرس'), 'مَاذَا أَلْبَسُ في العُرْس');
const holidayNear = said(S('The holiday is near.', 'العيد', 'قريب'), 'العِيدُ قَرِيب');
const weddingInJune = said(S('The wedding is in June.', 'العرس', 'في', 'شهر', 'يونيو'), 'العُرْسُ في شَهْرِ يُونْيُو');
const twoMonthsOnly = said(S('We have only two months.', 'عندنا', 'شهران', 'فقط'), 'عِنْدَنا شَهْرانِ فَقَط');
const needHelp = said(S('Yes, I need help.', 'نعم', 'أحتاج', 'إلى', 'مساعدة'), 'نَعَم أَحْتاجُ إِلى مُساعَدَة');

const l4: CourseLesson = {
  id: 'ak2-l4',
  number: 4,
  title: 'An invitation to a wedding',
  titleAr: 'دعوة إلى عرس',
  goal: 'Invite someone and thank them for an invitation, plan a celebration by the month, wish someone well for a holiday, and hear case endings and pronoun suffixes in full sentences.',
  writeAbout: {
    cues: [
      cue('Say you invite a man to a celebration, and when it is.', inviteYouWedding),
      cue('Say thank you for an invitation.', thanksInvitation),
      cue('Say in which month a celebration is.', weddingInJune),
      cue('Say happy holidays to a man.', happyHolidays),
    ],
  },
  dialogue: [
    line(
      'Salma',
      'زِياد، عِنْدِي خَبَرٌ سَعِيد! أَخِي كَرِيمٌ سَيَتَزَوَّجُ في شَهْرِ يُونْيُو.',
      'Ziyād, ʿindī khabarun saʿīd! akhī Karīmun sa-yatazawwaju fī shahri yūnyū.',
      'Ziyad, I have happy news! My brother Karim is getting married in June.',
    ),
    line('Ziyad', 'مَبْرُوك! مَتى العُرْسُ بِالضَّبْط؟', 'mabrūk! matā l-ʿursu bi-ḍ-ḍabṭ?', 'Congratulations! When exactly is the wedding?'),
    line(
      'Salma',
      'يَوْمَ السَّبْتِ، العِشْرِينَ مِنْ يُونْيُو. وَأَنا أَدْعُوكَ وَأَخاكَ بِاسْمِ العائِلَة.',
      'yawma s-sabti, al-ʿishrīna min yūnyū. wa-anā adʿūka wa-akhāka bi-smi l-ʿāʾila.',
      "Saturday, the twentieth of June. And I'm inviting you and your brother on behalf of the family.",
    ),
    line(
      'Ziyad',
      'شُكْرًا عَلى الدَّعْوَة! هَلْ تَحْتاجُونَ إِلى مُساعَدَة؟',
      'shukran ʿalā d-daʿwa! hal taḥtājūna ilā musāʿada?',
      'Thanks for the invitation! Do you need any help?',
    ),
    line(
      'Salma',
      'نَعَم! أَمامَنا شَهْرانِ فَقَط، وَعِنْدَنا تَحْضِيراتٌ كَثِيرَة.',
      'naʿam! amāmanā shahrāni faqaṭ, wa-ʿindanā taḥḍīrātun kathīra.',
      'Yes! We have only two months, and we have lots of preparations.',
    ),
    line('Ziyad', 'مَاذا تُرِيدِينَ أَنْ أَفْعَل؟', 'mādhā turīdīna an afʿal?', 'What do you want me to do?'),
    line(
      'Salma',
      'نُرِيدُ أَنْ نَضَعَ بِطاقاتِ الدَّعْوَةِ في الظُّرُوف، وَنُرْسِلَها في شَهْرِ مايُو.',
      'nurīdu an naḍaʿa biṭāqāti d-daʿwati fī ẓ-ẓurūf, wa-nursilahā fī shahri māyū.',
      'We want to put the invitation cards in the envelopes and send them in May.',
    ),
    line('Ziyad', 'سَهْل! وَأَيْنَ سَتَكُونُ الحَفْلَة؟', 'sahl! wa-ayna sa-takūnu l-ḥafla?', 'Easy! And where will the party be?'),
    line(
      'Salma',
      'في قاعَةٍ كَبِيرَةٍ قُرْبَ البَحْر. دَعَوْنا كُلَّ الأَقارِب، وَأَبُو العَرُوسِ دَعا أَصْدِقاءَه.',
      'fī qāʿatin kabīratin qurba l-baḥr. daʿawnā kulla l-aqārib, wa-abū l-ʿarūsi daʿā aṣdiqāʾah.',
      "In a big hall near the sea. We invited all the relatives, and the bride's father invited his friends.",
    ),
    line(
      'Ziyad',
      'وَمَاذا أَلْبَسُ في العُرْس؟ لَيْسَ عِنْدِي بَدْلَة.',
      'wa-mādhā albasu fī l-ʿurs? laysa ʿindī badla.',
      "And what do I wear to the wedding? I don't have a suit.",
    ),
    line(
      'Salma',
      'سَنَذْهَبُ إِلى السُّوقِ مَعًا. وَالعِيدُ قَرِيب، كُلُّ عامٍ وَأَنْتَ بِخَيْر!',
      'sa-nadhhabu ilā s-sūqi maʿan. wa-l-ʿīdu qarīb, kullu ʿāmin wa-anta bi-khayr!',
      "We'll go to the market together. And the holiday is near, so happy holidays!",
    ),
    line(
      'Ziyad',
      'وَأَنْتِ بِخَيْر! أَتَمَنّى لِأَخِيكِ وَعَرُوسِهِ حَياةً سَعِيدَة.',
      'wa-anti bi-khayr! atamannā li-akhīki wa-ʿarūsihi ḥayātan saʿīda.',
      'Same to you! I wish your brother and his bride a happy life.',
    ),
  ],
  words: [
    'خبر',
    'شهر',
    'يونيو',
    'مايو',
    'سيتزوج',
    'العرس',
    'أدعوك',
    'الدعوة',
    'مساعدة',
    'شهران',
    'فقط',
    'تحضيرات',
    'نضع',
    'بطاقات',
    'الظروف',
    'نرسل',
    'الحفلة',
    'قاعة',
    'دعونا',
    'الأقارب',
    'ألبس',
    'بدلة',
    'العيد',
    'كل عام وأنت بخير',
    'عروس',
    'أبو',
    // Asked for in Listen and answer 8, so taught here (40C-08).
    'أحتاج',
  ],
  parts: {
    written: [
      copy(brotherMarryJune),
      trace(happyNews),
      copy(inviteYouWedding),
      copy(thanksInvitation),
      copy(partyInBigHall),
      copy(noSuit),
      recall(weddingInJune),
      recall(holidayNear),
    ],
    drag: [
      match(['مبروك', 'العرس', 'الدعوة', 'الحفلة', 'عروس']),
      match(['مايو', 'يونيو', 'شهر', 'شهران']),
      toArabic('We put the invitation cards in the envelopes.', putCardsEnvelopes, ['نرسل', 'الحفلة']),
      toArabic('We invited all the relatives to the party.', invitedRelatives, ['أدعوك', 'العرس']),
      toEnglish('لَيْسَ عِنْدِي بَدْلَة', ['I', "don't", 'have', 'a', 'suit'], ['dress', 'we', 'need']),
      toEnglish('أَتَمَنّى لِأَخِيكَ حَياةً سَعِيدَة', ['I', 'wish', 'your', 'brother', 'a', 'happy', 'life'], ['them', 'sister', 'long']),
      buildWord('بدلة', ['ت', 'ذ']),
    ],
    listen: [
      dictate(sendInvitationMay),
      dictate(twoMonthsOnly),
      dictate(whatWearWedding),
      dictate(brideFatherKind),
      respond({ voc: 'مَتى العُرْس؟', en: 'When is the wedding?' }, 'Answer that the wedding is in June.', [
        weddingInJune,
        said(S('In June.', 'في', 'شهر', 'يونيو'), 'في شَهْرِ يُونْيُو'),
        said(S('The wedding is in June.', 'العرس', 'في', 'يونيو'), 'العُرْسُ في يُونْيُو'),
        S('In June.', 'في', 'يونيو'),
      ]),
      respond({ voc: 'كُلُّ عامٍ وَأَنْتَ بِخَيْر!', en: 'Happy holidays! (to a man)' }, 'Answer the wish: wish him the same back.', [
        S('Same to you! (to a man)', 'وأنت', 'بخير'),
      ]),
      respond(
        { voc: 'مَاذا تَضَعُونَ في الظُّرُوف؟', en: 'What are you putting in the envelopes? (to a group)' },
        'Answer for the group: we are putting the invitation cards in the envelopes.',
        [
          putCardsEnvelopes,
          said(
            S('We put the invitation cards in the envelopes.', 'نحن', 'نضع', 'بطاقات', 'الدعوة', 'في', 'الظروف'),
            'نَحْنُ نَضَعُ بِطاقاتِ الدَّعْوَةِ في الظُّرُوف',
          ),
          // What is put: the object, in the accusative.
          said(S('The invitation cards.', 'بطاقات', 'الدعوة'), 'بِطاقاتِ الدَّعْوَة'),
        ],
      ),
      respond({ voc: 'هَلْ تَحْتاجُ إِلى مُساعَدَة؟', en: 'Do you need help? (to a man)' }, 'Answer yes, in a full sentence: you need help.', [
        needHelp,
        said(S('I need help.', 'أحتاج', 'إلى', 'مساعدة'), 'أَحْتاجُ إِلى مُساعَدَة'),
        said(S('Yes, I need help.', 'نعم', 'أنا', 'أحتاج', 'إلى', 'مساعدة'), 'نَعَم أَنا أَحْتاجُ إِلى مُساعَدَة'),
        said(S('I need help.', 'أنا', 'أحتاج', 'إلى', 'مساعدة'), 'أَنا أَحْتاجُ إِلى مُساعَدَة'),
      ]),
    ],
    together: [
      dictate(invitedRelatives),
      recall(happyHolidays),
      toArabic('I want to buy a gift for my mother.', buyGiftMother.keys, ['أدفع', 'سجادة']),
      respond({ voc: 'أَيْنَ الحَفْلَة؟', en: 'Where is the party?' }, 'Answer that the party is in a big hall.', [
        partyInBigHall,
        said(S('In a big hall.', 'في', 'قاعة', 'كبيرة'), 'في قاعَةٍ كَبِيرَة'),
      ]),
      dictate(manyPreparations),
      match(['نضع', 'نرسل', 'ألبس', 'دعونا']),
      recall(preferRed),
    ],
  },
};

// Lesson 5: a misunderstanding
const sentTwoMessages = S('I sent two messages to my friend yesterday.', 'أرسلت', 'رسالتين', 'إلى', 'صديقي', 'أمس');
const talkBetter = joinArticle(S('In my opinion, talking is better than messages.', 'في', 'رأيي', 'الكلام', 'أحسن', 'من', 'الرسائل'));
const friendsComing = S('The two friends are coming to my house tomorrow.', 'الصديقان', 'قادمان', 'إلى', 'بيتي', 'غدا');
const sureNotEnough = S("I'm sure that messages aren't enough. (a man speaking)", 'أنا', 'متأكد', 'أن|that', 'الرسائل', 'لا', 'تكفي');
const misunderstanding = S('This is a simple misunderstanding.', 'هذا', 'سوء تفاهم', 'بسيط');
const youRightF = S("You're right. (to a woman)", 'أنت|f', 'على حق');
const shouldCall = S('You should call him. (to a man)', 'يجب', 'أن', 'تتصل', 'به');
const didntReply = S("My friend didn't reply.", 'لم', 'يرد', 'صديقي');
const imConfused = S("I'm confused. (a man speaking)", 'أنا', 'حائر');
const heAngry = S('He is very angry.', 'هو', 'غاضب', 'جدا');
const sisterHairBlack = S("My sister's hair is black.", 'شعر', 'أختي', 'أسود');
const girlTall = S('The girl is tall.', 'البنت', 'طويلة');
const sheTall = S('She is tall.', 'هي', 'طويلة');
const laughedLot = S('We laughed a lot.', 'ضحكنا', 'كثيرا');
const twoUnderstand = S('They (two) understand Arabic.', 'هما', 'يفهمان', 'العربية');
const wroteLongMessage = S('I wrote a long message.', 'كتبت', 'رسالة', 'طويلة');
const maybeAngry = S('Maybe he is angry.', 'ربما', 'هو', 'غاضب');

const l5: CourseLesson = {
  id: 'ak2-l5',
  number: 5,
  title: 'A misunderstanding',
  titleAr: 'سوء تفاهم',
  goal: 'Give your opinion, describe how someone looks, talk about two people with the dual, and describe states with active participles such as حائر, غاضب and متأكد.',
  // No cue fixes the writer as a man (40C-20).
  writeAbout: {
    cues: [
      cue('Say what you think, with في رأيي.', talkBetter),
      cue('Say what someone looks like.', sisterHairBlack),
      cue('Say something about two people.', friendsComing),
      cue('Say how someone feels.', heAngry),
    ],
  },
  dialogue: [
    line(
      'Ziyad',
      'أَنا حائِرٌ يا سَلْمى! أَرْسَلْتُ رِسالَتَيْنِ إِلى صَدِيقِي هادِي، وَلَمْ يَرُدّ.',
      'anā ḥāʾirun yā Salmā! arsaltu risālatayni ilā ṣadīqī Hādī, wa-lam yarudd.',
      "I'm confused, Salma! I sent two messages to my friend Hadi, and he didn't reply.",
    ),
    line(
      'Salma',
      'رُبَّما هُوَ غاضِبٌ مِنْك. مَاذا كَتَبْتَ لَه؟',
      'rubbamā huwa ghāḍibun mink. mādhā katabta lah?',
      'Maybe he is angry with you. What did you write to him?',
    ),
    line(
      'Ziyad',
      'كَتَبْتُ أَنِّي رَأَيْتُهُ في العُرْسِ مَعَ بِنْتٍ طَوِيلَةٍ شَعْرُها أَسْوَد.',
      'katabtu annī raʾaytuhu fī l-ʿursi maʿa bintin ṭawīlatin shaʿruhā aswad.',
      'I wrote that I saw him at the wedding with a tall girl with black hair.',
    ),
    line('Salma', 'وَما المُشْكِلَة؟', 'wa-mā l-mushkila?', "So what's the problem?"),
    line(
      'Ziyad',
      'تِلْكَ البِنْتُ أُخْتُه، وَأَنا ظَنَنْتُ أَنَّها صَدِيقَتُه!',
      'tilka l-bintu ukhtuh, wa-anā ẓanantu annahā ṣadīqatuh!',
      'That girl is his sister, and I thought she was his girlfriend!',
    ),
    line(
      'Salma',
      'هٰذا سُوءُ تَفاهُمٍ بَسِيط. في رَأْيِي، يَجِبُ أَنْ تَتَّصِلَ بِه.',
      'hādhā sūʾu tafāhumin basīṭ. fī raʾyī, yajibu an tattaṣila bih.',
      "That's a simple misunderstanding. In my opinion, you should call him.",
    ),
    line(
      'Ziyad',
      'أَنْتِ عَلى حَقّ. الكَلامُ أَحْسَنُ مِنَ الرَّسائِل.',
      'anti ʿalā ḥaqq. al-kalāmu aḥsanu mina r-rasāʾil.',
      "You're right. Talking is better than messages.",
    ),
    line('Salma', 'هَلْ تَكَلَّمْتُما؟', 'hal takallamtumā?', 'Did you two talk?'),
    line(
      'Ziyad',
      'نَعَم، وَضَحِكْنا كَثِيرًا. هُوَ وَأُخْتُهُ قادِمانِ إِلى بَيْتِي غَدًا.',
      'naʿam, wa-ḍaḥiknā kathīran. huwa wa-ukhtuhu qādimāni ilā baytī ghadan.',
      'Yes, and we laughed a lot. He and his sister are coming to my place tomorrow.',
    ),
    line(
      'Salma',
      'رائِع! الصَّدِيقانِ الحَقِيقِيّانِ يَتَفاهَمان.',
      'rāʾiʿ! aṣ-ṣadīqāni l-ḥaqīqiyyāni yatafāhamān.',
      'Wonderful! True friends understand each other.',
    ),
    line(
      'Ziyad',
      'وَأَنا الآنَ مُتَأَكِّدٌ أَنَّ الرَّسائِلَ وَحْدَها لا تَكْفِي.',
      'wa-anā l-āna mutaʾakkidun anna r-rasāʾila waḥdahā lā takfī.',
      "And now I'm sure that messages alone aren't enough.",
    ),
  ],
  words: [
    'حائر',
    'أرسلت',
    'رسالتين',
    'الرسائل',
    'يرد',
    'ربما',
    'غاضب',
    'كتبت',
    'طويلة',
    'شعر',
    'أسود',
    'ظننت',
    'سوء تفاهم',
    'بسيط',
    'رأيي',
    'يجب',
    'تتصل',
    'على حق',
    'الكلام',
    'تكلمتما',
    'ضحكنا',
    'قادمان',
    'الصديقان',
    'يفهمان',
    'متأكد',
    'تكفي',
    // Asked for in Write, Drag and drop and All together, so taught here (40C-08).
    'أمس',
    'رسالة',
  ],
  parts: {
    written: [
      copy(talkBetter),
      trace(imConfused),
      copy(sentTwoMessages),
      copy(misunderstanding),
      copy(sisterHairBlack),
      recall(didntReply),
      recall(youRightF),
    ],
    drag: [
      match(['حائر', 'غاضب', 'متأكد', 'بسيط', 'طويلة']),
      toArabic('The two friends are coming to my house tomorrow.', friendsComing.keys, ['صديقي', 'أمس']),
      toArabic('They (two) understand Arabic.', twoUnderstand.keys, ['هم', 'أفهم']),
      toEnglish('هٰذا سُوءُ تَفاهُمٍ بَسِيط', ['This', 'is', 'a', 'simple', 'misunderstanding'], ['big', 'problem', 'that']),
      toEnglish('في رَأْيِي، يَجِبُ أَنْ تَتَّصِلَ بِه', ['In', 'my', 'opinion', 'you', 'should', 'call', 'him'], ['write', 'her', 'never']),
      toArabic("I'm sure that messages aren't enough.", sureNotEnough.keys, ['أظن', 'الكلام']),
      buildWord('غاضب', ['ع', 'ط']),
    ],
    listen: [
      dictate(laughedLot),
      dictate(heAngry),
      dictate(friendsComing),
      respond(
        { voc: 'ما رَأْيُكَ في الرَّسائِلِ القَصِيرَة؟', en: 'What do you think of short messages? (to a man)' },
        'Answer that, in your opinion, talking is better than messages.',
        [talkBetter, joinArticle(S('Talking is better than messages.', 'الكلام', 'أحسن', 'من', 'الرسائل'))],
      ),
      respond(
        { voc: 'هَلْ رَدَّ صَدِيقُك؟', en: 'Did your friend reply? (to a man)' },
        'Answer no, in a full sentence: your friend did not reply.',
        [
          didntReply,
          S("No, my friend didn't reply.", 'لا', 'لم', 'يرد', 'صديقي'),
          S("My friend didn't reply.", 'صديقي', 'لم', 'يرد'),
          S("No, my friend didn't reply.", 'لا', 'صديقي', 'لم', 'يرد'),
          S("He didn't reply.", 'لم', 'يرد'),
          S("No, he didn't reply.", 'لا', 'لم', 'يرد'),
        ],
      ),
      respond({ voc: 'كَيْفَ شَكْلُ أُخْتِه؟', en: 'What does his sister look like?' }, 'Answer that she is tall.', [
        sheTall,
        girlTall,
        S('Tall.', 'طويلة'),
      ]),
      respond({ voc: 'هَلْ تَكَلَّمْتُما؟', en: 'Did you two talk?' }, 'Answer yes for the two of you, in a full sentence: we laughed a lot.', [
        laughedLot,
        S('Yes, we laughed a lot.', 'نعم', 'ضحكنا', 'كثيرا'),
        S('We laughed a lot.', 'نحن', 'ضحكنا', 'كثيرا'),
        S('Yes, we laughed a lot.', 'نعم', 'نحن', 'ضحكنا', 'كثيرا'),
      ]),
    ],
    together: [
      dictate(sureNotEnough),
      recall(shouldCall),
      toArabic('My brother is getting married in June.', brotherMarryJune.keys, ['أدعوك', 'مايو']),
      respond({ voc: 'لِمَاذا هُوَ غاضِب؟', en: 'Why is he angry?' }, 'Answer that it is a simple misunderstanding.', [
        misunderstanding,
        S('A simple misunderstanding.', 'سوء تفاهم', 'بسيط'),
      ]),
      dictate(wroteLongMessage),
      match(['يجب', 'ربما', 'أمس', 'كثيرا']),
      recall(maybeAngry),
      recall(classmateAsked, undefined, [S("My classmate asked me where I'm from.", 'زميلي', 'سألني', 'من', 'أين|q', 'أنا')]),
    ],
  },
};

export const LESSONS_AK2A: CourseLesson[] = [l1, l2, l3, l4, l5];
