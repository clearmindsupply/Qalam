import type { WriteExercise } from '../exercises/types';
import {
  buildWord,
  copy,
  dictate,
  joinArticle,
  match,
  recall,
  respond,
  S,
  toArabic,
  toEnglish,
  trace,
  vocOf,
  type Sentence,
} from './build';
import type { CourseLesson, DialogueLine } from './types';
import { written } from './vocab';

/**
 * Following Al-Kitaab Part Three, lessons 1 to 5: the same topics and grammar in the same order
 * (literature and writers, with قد and لقد, the descriptive idafa such as سهلة الأسلوب, the
 * superlative أفعل, and the accusative of specification such as أكثر إنتاجا; women in work and
 * law, with case endings and defective nouns such as محامٍ and القاضي; folklore today, with the
 * uses of و, the imperative, أيها, and كان and its sisters in narration; civic institutions such
 * as the waqf, with hollow verbs; young people, with verb forms and the moods of the present).
 * The conversations, characters (Nabil and Rana, two colleagues who make a weekly culture program
 * on the radio), and exercises are original to Qalam, not taken from the book. Where a lesson
 * touches on a social question, the dialogue reports several views and takes no side.
 */

const line = (speaker: 'Nabil' | 'Rana', voc: string, tr: string, en: string): DialogueLine => ({
  speaker,
  gender: speaker === 'Nabil' ? 'm' : 'f',
  voc,
  tr,
  en,
});

/**
 * A writing item that also accepts other correct sentences, each with its English (R-70): a word the
 * course teaches as equal (صار and أصبح, أحسن and أفضل), the shorter complete answer, or the other
 * natural order (TO-40C findings 40C-04 to 40C-07). The pool (pool.ts) then gives them to every item
 * with the same English.
 */
export const orAlso = (ex: WriteExercise, ...others: Sentence[]): WriteExercise => ({
  ...ex,
  answers: [...(ex.answers ?? []), ...others.map((a) => ({ text: a.keys.map(written).join(' '), say: vocOf(a), keys: a.keys, en: a.en }))],
});

// Lesson 1: writers and their books
const guestNovelist = S('Our guest is a young novelist.', 'ضيفتنا', 'روائية', 'شابة');
const wonPrize = S('Her novel has won a big prize.', 'لقد', 'فازت', 'روايتها', 'بجائزة', 'كبيرة');
const readTwice = S('I have read this novel twice.', 'قد', 'قرأت', 'هذه', 'الرواية', 'مرتين');
const bestKnownWriter = S('She is the best-known writer in her country.', 'هي', 'أشهر', 'كاتبة', 'في', 'بلدها|gen');
const mostProductive = S('He is the most productive of the writers.', 'هو', 'أكثر', 'الكتاب|writers', 'إنتاجا');
// The tāʾ marbūṭa of a phrase like سهلة الأسلوب is read, with its case ending (40C-09).
const easyStyle = S('The novel has an easy style.', 'الرواية', 'سهلة|nom', 'الأسلوب');
const deepIdeas = S('She is a writer with deep ideas.', 'هي', 'كاتبة', 'عميقة|nom', 'الأفكار');
const mayTakeYears = joinArticle(
  S('A writer may write a novel over several years.', 'قد', 'يكتب', 'الكاتب', 'رواية', 'في', 'عدة|gen', 'سنوات'),
);
const youngerThanMe = S('She is younger than me.', 'هي', 'أصغر', 'مني', 'سنا');
const twentyStories = S('I have read twenty short stories.', 'قرأت', 'عشرين', 'قصة', 'قصيرة');
const mahfouzKnown = S('Naguib Mahfouz is one of the best-known Arab writers.', 'نجيب محفوظ', 'من', 'أشهر', 'الكتاب|writers', 'العرب');
const wonNobel = S('He won the Nobel Prize in literature.', 'فاز', 'بجائزة|gen', 'نوبل', 'للأدب');
const criticsSay = joinArticle(S('The critics say her style is beautiful.', 'يقول', 'النقاد', 'إن', 'أسلوبها|acc', 'جميل'));
const poetNovelist = S('He is a poet and a novelist.', 'هو', 'شاعر', 'وروائي');
// Says تَكُونُ الحَلْقَة once تكون is in PRESENT_VERBS (TO-44 list, TO-41C).
const episodeLong = joinArticle(S('The episode may be long.', 'قد', 'تكون', 'الحلقة', 'طويلة'));
const manyQuestions = S('I have a lot of questions.', 'عندي', 'أسئلة', 'كثيرة');
const willWriteSummary = S("I'll write a short summary of each novel.", 'سأكتب', 'ملخصا', 'قصيرا', 'لكل', 'رواية');
const summaryEachChapter = S('I wrote a summary of each chapter.', 'كتبت', 'ملخصا', 'لكل', 'فصل');
// Part One, for the mixed round
const hobbyReading = S('My hobby is reading.', 'هوايتي', 'القراءة');
const studiedLiterature = S('I studied literature.', 'درست', 'الأدب');

const l1: CourseLesson = {
  id: 'ak3-l1',
  number: 1,
  title: 'Writers and their books',
  titleAr: 'الأدباء وكتبهم',
  goal: 'Talk about writers, novels and prizes, say what has happened with قد and لقد and what may happen with قد, compare with أشهر and أكثر إنتاجا, and describe with phrases such as سهلة الأسلوب.',
  dialogue: [
    line(
      'Nabil',
      'ضَيْفَتُنا في الحَلْقَةِ القادِمَةِ رِوائِيَّةٌ شابَّة. هَلْ تَعْرِفِينَها يا رَنا؟',
      'ḍayfatunā fī l-ḥalqati l-qādimati riwāʾiyyatun shābba. hal taʿrifīnahā yā Ranā?',
      'Our guest in the next episode is a young novelist. Do you know her, Rana?',
    ),
    line(
      'Rana',
      'نَعَم، لَقَدْ قَرَأْتُ رِواياتِها الثَّلاثَ كُلَّها. الأُولى أَجْمَلُها.',
      'naʿam, laqad qaraʾtu riwāyātihā th-thalātha kullahā. al-ūlā ajmaluhā.',
      "Yes, I've read all three of her novels. The first is the most beautiful.",
    ),
    line(
      'Nabil',
      'سَمِعْتُ أَنَّ رِوايَتَها الأُولى قَدْ فازَتْ بِجائِزَةٍ أَدَبِيَّةٍ كَبِيرَة.',
      'samiʿtu anna riwāyatahā l-ūlā qad fāzat bi-jāʾizatin adabiyyatin kabīra.',
      'I heard that her first novel has won a big literary prize.',
    ),
    line(
      'Rana',
      'صَحِيح، وَهِيَ مِنْ أَشْهَرِ الرِّواياتِ العَرَبِيَّةِ هٰذا العَام.',
      'ṣaḥīḥ, wa-hiya min ashhari r-riwāyāti l-ʿarabiyyati hādhā l-ʿām.',
      "That's right, and it's one of the best-known Arabic novels this year.",
    ),
    line('Nabil', 'وَما رَأْيُكِ في أُسْلُوبِها؟', 'wa-mā raʾyuki fī uslūbihā?', 'And what do you think of her style?'),
    line(
      'Rana',
      'هِيَ كاتِبَةٌ سَهْلَةُ الأُسْلُوبِ عَمِيقَةُ الأَفْكار، وَأَكْثَرُ الكُتّابِ الشَّبابِ إِنْتاجًا.',
      'hiya kātibatun sahlatu l-uslūbi ʿamīqatu l-afkār, wa-aktharu l-kuttābi sh-shabābi intājan.',
      "She's a writer with an easy style and deep ideas, and the most productive of the young writers.",
    ),
    line('Nabil', 'كَمْ كِتابًا كَتَبَتْ حَتّى الآنْ؟', 'kam kitāban katabat ḥattā l-ān?', 'How many books has she written so far?'),
    line(
      'Rana',
      'ثَلاثَ رِواياتٍ وَعِشْرِينَ قِصَّةً قَصِيرَة، وَهِيَ أَصْغَرُ مِنِّي سِنًّا!',
      'thalātha riwāyātin wa-ʿishrīna qiṣṣatan qaṣīra, wa-hiya aṣgharu minnī sinnan!',
      "Three novels and twenty short stories, and she's younger than me!",
    ),
    line(
      'Nabil',
      'ما شاءَ اللّه! وَمَنْ أَحَبُّ الكُتّابِ إِلَيْها؟',
      'mā shāʾa llāh! wa-man aḥabbu l-kuttābi ilayhā?',
      'Impressive! And who is her favorite writer?',
    ),
    line(
      'Rana',
      'نَجِيبُ مَحْفُوظ، أَوَّلُ كاتِبٍ عَرَبِيٍّ فازَ بِجائِزَةِ نُوبِل لِلْأَدَب.',
      'Najību Maḥfūẓ, awwalu kātibin ʿarabiyyin fāza bi-jāʾizati Nūbil lil-adab.',
      'Naguib Mahfouz, the first Arab writer to win the Nobel Prize in literature.',
    ),
    line(
      'Nabil',
      'قَدْ تَكُونُ الحَلْقَةُ طَوِيلَة، فَعِنْدِي أَسْئِلَةٌ كَثِيرَةٌ لَها.',
      'qad takūnu l-ḥalqatu ṭawīla, fa-ʿindī asʾilatun kathīratun lahā.',
      'The episode may be long, because I have a lot of questions for her.',
    ),
    line(
      'Rana',
      'سَأَكْتُبُ لَكَ مُلَخَّصًا قَصِيرًا لِكُلِّ رِوايَة.',
      'sa-aktubu laka mulakhkhaṣan qaṣīran li-kulli riwāya.',
      "I'll write you a short summary of each novel.",
    ),
  ],
  words: [
    'رواية',
    'روائية',
    'كاتب',
    'كاتبة',
    'الكتاب|writers', // written الكتاب; |writers marks the plural of كاتب, not "the book"
    'شاعر',
    'قصة قصيرة',
    'أسلوب',
    'النقاد',
    'جائزة',
    'فازت',
    'أدبية',
    'لقد',
    'قد',
    'أشهر',
    'أكثر',
    'عميقة',
    'الأفكار',
    'إنتاج',
    'سنا',
    'ملخص',
    'حلقة',
    'ضيف',
    'شابة',
    'أسئلة',
    'حتى الآن',
  ],
  parts: {
    written: [
      trace(guestNovelist),
      copy(wonPrize),
      copy(readTwice),
      copy(bestKnownWriter),
      copy(deepIdeas),
      orAlso(recall(easyStyle), S('The novel has an easy style.', 'أسلوب', 'الرواية', 'سهل')),
      // The English does not say "in age": the shorter sentence is complete, and Done is offered (40C-06).
      orAlso(recall(youngerThanMe), S('She is younger than me.', 'هي', 'أصغر', 'مني')),
    ],
    drag: [
      match(['رواية', 'قصة قصيرة', 'شاعر', 'جائزة', 'أسلوب']),
      toArabic('He is the most productive of the writers.', mostProductive.keys, ['أصغر', 'كاتبة']),
      toArabic('A writer may write a novel over several years.', mayTakeYears, ['لقد', 'قصة']),
      toEnglish('هِيَ أَصْغَرُ مِنِّي سِنًّا', ['She', 'is', 'younger', 'than', 'me'], ['older', 'he', 'you']),
      toEnglish('لَقَدْ فازَتْ رِوايَتُها بِجائِزَةٍ كَبِيرَة', ['Her', 'novel', 'has', 'won', 'a', 'big', 'prize'], ['his', 'small', 'story']),
      toArabic('Naguib Mahfouz is one of the best-known Arab writers.', mahfouzKnown.keys, ['أكثر', 'شاعر']),
      buildWord('جائزة', ['ح', 'ر']),
    ],
    listen: [
      dictate(episodeLong),
      dictate(wonNobel),
      dictate(criticsSay),
      dictate(twentyStories),
      respond({ voc: 'مَنْ ضَيْفَةُ الحَلْقَة؟', en: "Who is the episode's guest?" }, 'Answer that the guest is a young novelist.', [
        guestNovelist,
        S('She is a young novelist.', 'هي', 'روائية', 'شابة'),
        S('A young novelist.', 'روائية', 'شابة'),
      ]),
      respond(
        { voc: 'هَلْ قَرَأْتَ هٰذِهِ الرِّوايَة؟', en: 'Have you read this novel? (to a man)' },
        'Answer yes, in a full sentence: you have read it twice.',
        [
          readTwice,
          S('Yes, I have read this novel twice.', 'نعم', 'قد', 'قرأت', 'هذه', 'الرواية', 'مرتين'),
          // Without قد, with لقد, and with the pronoun for the novel: all full, correct answers (40C-07).
          S('I have read this novel twice.', 'قرأت', 'هذه', 'الرواية', 'مرتين'),
          S('Yes, I have read this novel twice.', 'نعم', 'قرأت', 'هذه', 'الرواية', 'مرتين'),
          S('I have read this novel twice.', 'لقد', 'قرأت', 'هذه', 'الرواية', 'مرتين'),
          S('Yes, I have read this novel twice.', 'نعم', 'لقد', 'قرأت', 'هذه', 'الرواية', 'مرتين'),
          S('I have read it twice.', 'قرأتها', 'مرتين'),
          S('Yes, I have read it twice.', 'نعم', 'قرأتها', 'مرتين'),
        ],
      ),
      respond(
        { voc: 'مَاذا سَتَكْتُبِينَ لِي؟', en: 'What will you write for me? (to a woman)' },
        'Answer as Rana: you will write a short summary of each novel.',
        [
          willWriteSummary,
          S("I'll write a short summary of each novel.", 'أنا', 'سأكتب', 'ملخصا', 'قصيرا', 'لكل', 'رواية'),
          S('A short summary of each novel.', 'ملخصا', 'قصيرا', 'لكل', 'رواية'),
          // Rana's own words in the dialogue (40C-07).
          S("I'll write you a short summary of each novel.", 'سأكتب', 'لك', 'ملخصا', 'قصيرا', 'لكل', 'رواية'),
        ],
      ),
    ],
    together: [
      dictate(mahfouzKnown),
      recall(poetNovelist),
      respond(
        { voc: 'ما رَأْيُكَ في أُسْلُوبِها؟', en: 'What do you think of her style? (to a man)' },
        'Answer that the novel has an easy style.',
        [
          easyStyle,
          S('Easy in style.', 'سهلة|nom', 'الأسلوب'),
          // Natural answers to a question about her style (40C-07).
          S('Her style is easy.', 'أسلوبها', 'سهل'),
          S('The novel has an easy style.', 'أسلوب', 'الرواية', 'سهل'),
        ],
      ),
      toArabic('I have a lot of questions.', manyQuestions.keys, ['سؤال', 'قليلا']),
      match(['ملخص', 'حلقة', 'ضيف', 'النقاد']),
      dictate(summaryEachChapter),
      recall(hobbyReading),
      dictate(studiedLiterature),
    ],
  },
};

// Lesson 2: women, work and the law
const fatherLawyer = S('My father is a lawyer.', 'أبي', 'محام');
const becomeLawyer = S('I want to become a lawyer.', 'أريد', 'أن', 'أصبح|I', 'محاميا');
const talkedLawyer = S('I talked with the lawyer.', 'تكلمت', 'مع', 'المحامي');
// Says يُطَبِّقُ القانُون once يطبق is in PRESENT_VERBS (TO-44 list, TO-41C).
const judgeApplies = joinArticle(S('The judge applies the law.', 'القاضي', 'يطبق', 'القانون'));
const pastFewJudges = S('In the past, there were few women judges.', 'في', 'الماضي', 'كان', 'عدد', 'القاضيات', 'قليلا|few');
const topicRights = S("Today's episode is about women's rights.", 'موضوع', 'حلقة|gen', 'اليوم', 'حقوق', 'المرأة');
const listenersDecide = S('The listeners decide for themselves.', 'المستمعون', 'يقررون', 'بأنفسهم');
const askedListeners = S('We asked the listeners for their opinion.', 'سألنا', 'المستمعين', 'عن', 'رأيهم|gen');
const hearBothViews = joinArticle(S("We'll hear both views in the episode.", 'سنسمع', 'الرأيين', 'في', 'الحلقة'));
const shareDiffers = S('The share differs from country to country.', 'النسبة', 'تختلف', 'من', 'بلد', 'إلى', 'بلد');
const quotaSystem = S('Some countries have set up a quota system.', 'بعض', 'الدول', 'وضعت', 'نظام', 'الحصص');
const someSeeFair = S('Some people think the quotas are fair.', 'يرى', 'بعض', 'الناس', 'أن|that', 'الحصص', 'عادلة');
const othersSeeUnfair = S('Others see them as unfair.', 'يراها', 'آخرون', 'غير', 'عادلة');
const moreWomenStudents = joinArticle(
  S('In some universities, there are more women students than men.', 'في', 'بعض', 'الجامعات', 'الطالبات', 'أكثر', 'من', 'الطلاب'),
);
// After أن the verb takes the subjunctive fatha (40C-10).
const judgesRole = joinArticle(S("A judge's role is to apply the law.", 'دور', 'القاضي', 'أن', 'يطبق|sub', 'القانون'));
const calledRetiredJudge = S('I called a retired judge.', 'اتصلت', 'بقاض', 'متقاعد');
const someLawsChange = S('Some laws should change.', 'بعض', 'القوانين', 'يجب', 'أن', 'تتغير');

const l2: CourseLesson = {
  id: 'ak3-l2',
  number: 2,
  title: 'Women, work and the law',
  titleAr: 'المرأة بين العمل والقانون',
  goal: 'Talk about women as judges, lawyers and members of parliament, report different views without taking a side, read the case endings in the dialogue, and use defective nouns in their cases, such as محامٍ and محاميا (a lawyer), القاضي (the judge) and الماضي (the past).',
  dialogue: [
    line(
      'Rana',
      'مَوْضُوعُ حَلْقَتِنا اليَوْمَ المَرْأَةُ وَالعَمَل. ضَيْفُنا مُحامٍ مَعْرُوف، وَضَيْفَتُنا قاضِيَة.',
      'mawḍūʿu ḥalqatinā l-yawma l-marʾatu wal-ʿamal. ḍayfunā muḥāmin maʿrūf, wa-ḍayfatunā qāḍiya.',
      'Our topic today is women and work. Our guests are a well-known lawyer and a woman judge.',
    ),
    line(
      'Nabil',
      'في الماضِي كانَ عَدَدُ القاضِياتِ قَلِيلًا جِدًّا. وَاليَوْم؟',
      'fī l-māḍī kāna ʿadadu l-qāḍiyāti qalīlan jiddan. wal-yawm?',
      'In the past, there were very few women judges. And today?',
    ),
    line(
      'Rana',
      'اليَوْمَ في بَعْضِ الجامِعاتِ الطّالِباتُ أَكْثَرُ مِنَ الطُّلّاب، وَفي بَعْضِ الدُّوَلِ قاضِياتٌ كَثِيرات.',
      'al-yawma fī baʿḍi l-jāmiʿāti ṭ-ṭālibātu aktharu mina ṭ-ṭullāb, wa-fī baʿḍi d-duwali qāḍiyātun kathīrāt.',
      'Today, some universities have more women students than men, and some countries have many women judges.',
    ),
    line(
      'Nabil',
      'وَماذا يَقُولُ المُحامِي عَنْ قَوانِينِ الأُسْرَة؟',
      'wa-mādhā yaqūlu l-muḥāmī ʿan qawānīni l-usra?',
      'And what does the lawyer say about family law?',
    ),
    line(
      'Rana',
      'يَرى أَنَّ بَعْضَ القَوانِينِ يَجِبُ أَنْ تَتَغَيَّر، وَآخَرُونَ يَرَوْنَها مُناسِبَة.',
      'yarā anna baʿḍa l-qawānīni yajibu an tataghayyar, wa-ākharūna yarawnahā munāsiba.',
      'He thinks some laws should change, and others think they work as they are.',
    ),
    line('Nabil', 'وَما رَأْيُ القاضِيَة؟', 'wa-mā raʾyu l-qāḍiya?', "And what is the judge's view?"),
    line(
      'Rana',
      'تَقُولُ إِنَّ دَوْرَ القاضِي أَنْ يُطَبِّقَ القانُون، لا أَنْ يُغَيِّرَه.',
      'taqūlu inna dawra l-qāḍī an yuṭabbiqa l-qānūn, lā an yughayyirah.',
      "She says a judge's role is to apply the law, not to change it.",
    ),
    line(
      'Nabil',
      'رَأْيانِ مُخْتَلِفان. وَماذا عَنِ المَرْأَةِ في البَرْلَمان؟',
      'raʾyāni mukhtalifān. wa-mādhā ʿani l-marʾati fī l-barlamān?',
      'Two different views. And what about women in parliament?',
    ),
    line(
      'Rana',
      'النِّسْبَةُ تَخْتَلِفُ مِنْ بَلَدٍ إِلى بَلَد، وَبَعْضُ الدُّوَلِ وَضَعَتْ نِظامَ الحِصَص.',
      'an-nisbatu takhtalifu min baladin ilā balad, wa-baʿḍu d-duwali waḍaʿat niẓāma l-ḥiṣaṣ.',
      'The share differs from country to country, and some countries have set up a quota system.',
    ),
    line(
      'Nabil',
      'يَرى بَعْضُ النّاسِ أَنَّ الحِصَصَ عادِلَة، وَيَراها آخَرُونَ غَيْرَ عادِلَة.',
      'yarā baʿḍu n-nāsi anna l-ḥiṣaṣa ʿādila, wa-yarāhā ākharūna ghayra ʿādila.',
      'Some people think quotas are fair, and others see them as unfair.',
    ),
    line(
      'Rana',
      'لِذٰلِكَ سَنَسْمَعُ الرَّأْيَيْن، وَالمُسْتَمِعُونَ يُقَرِّرُونَ بِأَنْفُسِهِم.',
      'li-dhālika sa-nasmaʿu r-raʾyayn, wal-mustamiʿūna yuqarrirūna bi-anfusihim.',
      "So we'll hear both views, and the listeners decide for themselves.",
    ),
    line(
      'Nabil',
      'فِكْرَةٌ جَيِّدَة. سَأَتَّصِلُ أَيْضًا بِمُحامٍ آخَرَ وَبِقاضٍ مُتَقاعِدٍ عَمِلَ مُحامِيًا مِنْ قَبْل.',
      'fikratun jayyida. sa-attaṣilu ayḍan bi-muḥāmin ākhara wa-bi-qāḍin mutaqāʿidin ʿamila muḥāmiyan min qabl.',
      "Good idea. I'll also call another lawyer, and a retired judge who used to work as a lawyer.",
    ),
  ],
  words: [
    'المرأة',
    'موضوع',
    'عدد',
    'قاضية',
    'القاضي',
    'محام',
    'المحامي',
    'الماضي',
    'القانون',
    'قوانين',
    'الأسرة',
    'تتغير',
    'آخرون',
    'دور',
    'يطبق',
    'البرلمان',
    'النسبة',
    'تختلف',
    'الدول',
    'نظام',
    'الحصص',
    'عادلة',
    'حقوق',
    'المستمعون',
    'يقررون',
    'متقاعد',
  ],
  parts: {
    written: [
      trace(fatherLawyer),
      copy(pastFewJudges),
      copy(topicRights),
      copy(someSeeFair),
      copy(judgeApplies),
      recall(becomeLawyer),
      recall(talkedLawyer),
    ],
    drag: [
      match(['قاضية', 'محام', 'البرلمان', 'القانون', 'حقوق']),
      toArabic('Others see them as unfair.', othersSeeUnfair.keys, ['الناس', 'نظام']),
      toArabic('The share differs from country to country.', shareDiffers.keys, ['الدول', 'عدد']),
      toEnglish(
        'في الماضِي كانَ عَدَدُ القاضِياتِ قَلِيلًا',
        ['In', 'the', 'past', 'there', 'were', 'few', 'women', 'judges'],
        ['many', 'lawyers', 'today'],
      ),
      toEnglish('سَأَلْنا المُسْتَمِعِينَ عَنْ رَأْيِهِم', ['We', 'asked', 'the', 'listeners', 'for', 'their', 'opinion'], ['readers', 'answered', 'her']),
      toArabic('Some countries have set up a quota system.', quotaSystem.keys, ['القانون', 'عادلة']),
      buildWord('قاضية', ['ص', 'ب']),
    ],
    listen: [
      dictate(judgesRole),
      dictate(listenersDecide),
      dictate(moreWomenStudents),
      dictate(calledRetiredJudge),
      respond({ voc: 'ما عَمَلُ أَبِيك؟', en: "What is your father's job? (to a man)" }, 'Answer that your father is a lawyer.', [
        fatherLawyer,
        S('He is a lawyer.', 'هو', 'محام'),
        S('A lawyer.', 'محام'),
      ]),
      respond(
        { voc: 'هَلِ النِّسْبَةُ واحِدَةٌ في كُلِّ الدُّوَل؟', en: 'Is the share the same in every country?' },
        'Answer no, in a full sentence: the share differs from country to country.',
        [
          shareDiffers,
          S('No, the share differs from country to country.', 'لا', 'النسبة', 'تختلف', 'من', 'بلد', 'إلى', 'بلد'),
          joinArticle(S('The share differs from country to country.', 'تختلف', 'النسبة', 'من', 'بلد', 'إلى', 'بلد')),
          S('It differs from country to country.', 'تختلف', 'من', 'بلد', 'إلى', 'بلد'),
        ],
      ),
      respond(
        { voc: 'مَاذا يَقُولُ المُحامِي عَنِ القَوانِين؟', en: 'What does the lawyer say about the laws?' },
        "Answer with the lawyer's view: some laws should change.",
        [
          someLawsChange,
          S('Some laws should change.', 'يجب', 'أن', 'تتغير|sub', 'بعض', 'القوانين'),
          // The dialogue's own words (40C-07).
          S('He thinks some laws should change.', 'يرى', 'أن|that', 'بعض', 'القوانين', 'يجب', 'أن', 'تتغير'),
        ],
      ),
    ],
    together: [
      dictate(hearBothViews),
      recall(othersSeeUnfair),
      copy(askedListeners),
      respond({ voc: 'مَنْ يُقَرِّرُ في النِّهايَة؟', en: 'Who decides in the end?' }, 'Answer that the listeners decide for themselves.', [
        listenersDecide,
        S('The listeners.', 'المستمعون'),
      ]),
      toArabic('Her novel has won a big prize.', wonPrize.keys, ['فاز', 'صغيرة']),
      match(['المحامي', 'القاضي', 'الماضي', 'محام']),
      recall(deepIdeas),
      dictate(mayTakeYears),
    ],
  },
};

// Lesson 3: old tales today
const grandmaTold = S('My grandmother used to tell us a story every night.', 'كانت', 'جدتي', 'تحكي', 'لنا', 'حكاية', 'كل', 'ليلة');
const whileInBed = joinArticle(S('She told the tale while we were in bed.', 'حكت', 'الحكاية', 'ونحن', 'في', 'الفراش'));
const wentOutFullMoon = S('She went out while the moon was full.', 'خرجت', 'والقمر', 'مكتمل');
const girlBecameHero = joinArticle(S('The girl became the hero of the village.', 'صارت', 'البنت', 'بطلة|acc', 'القرية'));
const storytellerStill = S('The storyteller is still around.', 'ما زال', 'الحكواتي', 'موجودا');
const mindStronger = joinArticle(S('The mind is stronger than force.', 'العقل', 'أقوى', 'من', 'القوة'));
const tellUsTale = S('Tell us a tale, please. (to a woman)', 'احكي', 'لنا', 'حكاية', 'من فضلك');
const listenersWrite = S('Listeners, write to us with your tales!', 'أيها', 'المستمعون', 'اكتبوا', 'لنا', 'حكاياتكم|acc');
const listenThisTale = S('Listen to this tale! (to a group)', 'اسمعوا', 'هذه', 'الحكاية');
const talesBecameFilms = joinArticle(
  S('Folk tales have become films and TV series.', 'أصبحت', 'الحكايات', 'الشعبية', 'أفلاما', 'ومسلسلات'),
);
const grandmaProverbs = S('My grandmother knows a lot of proverbs.', 'جدتي', 'تعرف', 'أمثالا', 'كثيرة');
const keptWalking = S('She kept walking until morning.', 'ظلت', 'تمشي', 'حتى', 'الصباح');
const cleverGirl = S('The girl is clever and fears nothing.', 'البنت', 'ذكية', 'ولا', 'تخاف', 'شيئا');
const reachedPalace = S("She reached the ogre's palace.", 'وصلت|she', 'إلى', 'قصر', 'الغول');
const storytellerCafes = S('The storyteller used to tell stories in cafés.', 'كان', 'الحكواتي', 'يحكي', 'القصص', 'في', 'المقاهي');

const l3: CourseLesson = {
  id: 'ak3-l3',
  number: 3,
  title: 'Old tales today',
  titleAr: 'حكايات قديمة في زمن جديد',
  goal: 'Tell a short folk tale, talk about storytellers and proverbs, open a program with أيها المستمعون, give instructions with the imperative, narrate with كان, then صار and ظل, and add a scene with the و of circumstance.',
  dialogue: [
    line(
      'Rana',
      'مَساءُ الخَيْرِ أَيُّها المُسْتَمِعُونَ الكِرام، وَأَهْلًا بِكُمْ في بَرْنامَجِنا.',
      'masāʾu l-khayri ayyuhā l-mustamiʿūna l-kirām, wa-ahlan bikum fī barnāmajinā.',
      'Good evening, dear listeners, and welcome to our program.',
    ),
    line(
      'Nabil',
      'مَوْضُوعُنا اللَّيْلَةَ الحِكاياتُ الشَّعْبِيَّةُ وَمَكانُها في حَياتِنا اليَوْم.',
      'mawḍūʿunā l-laylata l-ḥikāyātu sh-shaʿbiyyatu wa-makānuhā fī ḥayātinā l-yawm.',
      'Our topic tonight is folk tales and their place in our lives today.',
    ),
    line(
      'Rana',
      'كانَتْ جَدَّتِي تَحْكِي لَنا حِكايَةً كُلَّ لَيْلَةٍ وَنَحْنُ في الفِراش. وَما زالَتْ تَعْرِفُ أَمْثالًا كَثِيرَة.',
      'kānat jaddatī taḥkī lanā ḥikāyatan kulla laylatin wa-naḥnu fī l-firāsh. wa-mā zālat taʿrifu amthālan kathīra.',
      'My grandmother used to tell us a story every night while we were in bed. She still knows a lot of proverbs.',
    ),
    line(
      'Nabil',
      'إِذَن، اِحْكِي لِلْمُسْتَمِعِينَ حِكايَةً مِنْ حِكاياتِها، مِنْ فَضْلِك.',
      'idhan, iḥkī lil-mustamiʿīna ḥikāyatan min ḥikāyātihā, min faḍlik.',
      'Then tell the listeners one of her tales, please.',
    ),
    line(
      'Rana',
      'كانَ يا ما كانْ، كانَتْ في قَرْيَةٍ بِنْتٌ ذَكِيَّةٌ لا تَخافُ شَيْئًا.',
      'kāna yā mā kān, kānat fī qaryatin bintun dhakiyyatun lā takhāfu shayʾan.',
      'Once upon a time, in a village, there was a clever girl who feared nothing.',
    ),
    line('Nabil', 'وَماذا حَدَثَ لَها؟', 'wa-mādhā ḥadatha lahā?', 'And what happened to her?'),
    line(
      'Rana',
      'خَرَجَتْ وَالقَمَرُ مُكْتَمِل، وَظَلَّتْ تَمْشِي حَتّى وَصَلَتْ إِلى قَصْرِ الغُول.',
      'kharajat wal-qamaru muktamil, wa-ẓallat tamshī ḥattā waṣalat ilā qaṣri l-ghūl.',
      "She went out under a full moon, and kept walking until she reached the ogre's palace.",
    ),
    line(
      'Nabil',
      'وَاللّهِ إِنَّها لَقِصَّةٌ مُخِيفَة! وَكَيْفَ نَجَتْ مِنْه؟',
      'wa-llāhi innahā la-qiṣṣatun mukhīfa! wa-kayfa najat minh?',
      'Honestly, what a scary story! And how did she get away from him?',
    ),
    line(
      'Rana',
      'خَدَعَتْهُ بِذَكائِها، فَصارَتْ بَطَلَةَ القَرْيَة. العَقْلُ أَقْوى مِنَ القُوَّة!',
      'khadaʿathu bi-dhakāʾihā, fa-ṣārat baṭalata l-qarya. al-ʿaqlu aqwā mina l-quwwa!',
      'She tricked him with her wits and became the hero of the village. The mind is stronger than force!',
    ),
    line(
      'Nabil',
      'كانَ الحَكَواتِيُّ يَحْكِي القِصَصَ في المَقاهِي. هَلْ ما زالَ مَوْجُودًا؟',
      'kāna l-ḥakawātiyyu yaḥkī l-qiṣaṣa fī l-maqāhī. hal mā zāla mawjūdan?',
      'The storyteller used to tell stories in cafés. Is he still around?',
    ),
    line(
      'Rana',
      'في مَقاهٍ قَلِيلَة. لٰكِنَّ الحِكاياتِ أَصْبَحَتْ أَفْلامًا وَمُسَلْسَلاتٍ وَكُتُبًا مُصَوَّرَة.',
      'fī maqāhin qalīla. lākinna l-ḥikāyāti aṣbaḥat aflāman wa-musalsalātin wa-kutuban muṣawwara.',
      'In a few cafés. But the tales have become films, TV series and illustrated books.',
    ),
    line(
      'Nabil',
      'وَأَنْتُمْ يا أَيُّها المُسْتَمِعُون، اُكْتُبُوا لَنا حِكاياتِ جَدّاتِكُم!',
      'wa-antum yā ayyuhā l-mustamiʿūn, uktubū lanā ḥikāyāti jaddātikum!',
      "And you, listeners, write to us with your grandmothers' tales!",
    ),
  ],
  words: [
    'حكاية',
    'شعبية',
    'تحكي',
    'الفراش',
    'قرية',
    'ذكية',
    'تخاف',
    'حدث',
    'مكتمل',
    'ظلت',
    'قصر',
    'الغول',
    'الحكمة',
    'العقل',
    'أقوى',
    'القوة',
    'صارت',
    'بطلة',
    'الحكواتي',
    'المقاهي',
    'موجود',
    'مسلسلات',
    'أمثال',
    'أيها',
    'احكي',
    'اكتبوا',
    'اسمعوا',
  ],
  parts: {
    written: [
      trace(mindStronger),
      copy(grandmaTold),
      copy(whileInBed),
      copy(talesBecameFilms),
      copy(girlBecameHero),
      recall(storytellerStill),
      recall(listenThisTale),
    ],
    drag: [
      match(['حكاية', 'قرية', 'قصر', 'الغول', 'بطلة']),
      toArabic('Listeners, write to us with your tales!', listenersWrite.keys, ['اسمعوا', 'المستمعين']),
      toArabic('She went out while the moon was full.', wentOutFullMoon.keys, ['القمر', 'ظلت']),
      toEnglish('صارَتِ البِنْتُ بَطَلَةَ القَرْيَة', ['The', 'girl', 'became', 'the', 'hero', 'of', 'the', 'village'], ['boy', 'city', 'king']),
      toEnglish(
        'كانَ الحَكَواتِيُّ يَحْكِي القِصَصَ في المَقاهِي',
        ['The', 'storyteller', 'used', 'to', 'tell', 'stories', 'in', 'cafés'],
        ['songs', 'schools', 'never'],
      ),
      toArabic('The mind is stronger than force.', mindStronger, ['أصغر', 'قصر']),
      buildWord('قرية', ['ف', 'ت']),
    ],
    listen: [
      dictate(cleverGirl),
      dictate(keptWalking),
      dictate(reachedPalace),
      dictate(storytellerCafes),
      respond({ voc: 'مَاذا حَدَثَ لِلْبِنْت؟', en: 'What happened to the girl?' }, 'Answer that she became the hero of the village.', [
        girlBecameHero,
        S('The girl became the hero of the village.', 'البنت', 'صارت', 'بطلة|acc', 'القرية'),
        S('She became the hero of the village.', 'صارت', 'بطلة|acc', 'القرية'),
        // أصبح and صار are taught as equal (ak2-l9): either counts (40C-04).
        joinArticle(S('The girl became the hero of the village.', 'أصبحت', 'البنت', 'بطلة|acc', 'القرية')),
        S('The girl became the hero of the village.', 'البنت', 'أصبحت', 'بطلة|acc', 'القرية'),
        S('She became the hero of the village.', 'أصبحت', 'بطلة|acc', 'القرية'),
      ]),
      respond(
        { voc: 'هَلْ ما زالَ الحَكَواتِيُّ مَوْجُودًا؟', en: 'Is the storyteller still around?' },
        'Answer yes, in a full sentence: the storyteller is still around.',
        [
          storytellerStill,
          S('Yes, the storyteller is still around.', 'نعم', 'ما زال', 'الحكواتي', 'موجودا'),
          S('The storyteller is still around.', 'الحكواتي', 'ما زال', 'موجودا'),
          S('Yes, the storyteller is still around.', 'نعم', 'الحكواتي', 'ما زال', 'موجودا'),
          S('He is still around.', 'ما زال', 'موجودا'),
          S('Yes, he is still around.', 'نعم', 'ما زال', 'موجودا'),
        ],
      ),
      respond(
        { voc: 'ما الحِكْمَةُ مِنَ الحِكايَة؟', en: "What is the tale's moral?" },
        'Answer in a full sentence: the mind is stronger than force.',
        [mindStronger],
      ),
    ],
    together: [
      dictate(grandmaProverbs),
      orAlso(recall(tellUsTale), S('Tell us a tale, please. (to a woman)', 'من فضلك', 'احكي', 'لنا', 'حكاية')),
      copy(listenersWrite),
      respond(
        { voc: 'مَتى كانَتْ جَدَّتُكِ تَحْكِي لَكُم؟', en: 'When did your grandmother tell you stories? (to a woman)' },
        'Answer as Rana, in a full sentence: she told the tale while we were in bed.',
        [
          whileInBed,
          // The question asks when she used to tell them: the dialogue's كانت تحكي counts too (40C-07).
          S('She used to tell us a tale while we were in bed.', 'كانت', 'تحكي', 'لنا', 'حكاية', 'ونحن', 'في', 'الفراش'),
          S('My grandmother used to tell us a tale while we were in bed.', 'كانت', 'جدتي', 'تحكي', 'لنا', 'حكاية', 'ونحن', 'في', 'الفراش'),
          S('She used to tell us stories while we were in bed.', 'كانت', 'تحكي', 'لنا', 'ونحن', 'في', 'الفراش'),
        ],
      ),
      toArabic("A judge's role is to apply the law.", judgesRole, ['المحامي', 'تتغير']),
      match(['احكي', 'اكتبوا', 'اسمعوا', 'أيها']),
      recall(fatherLawyer),
      dictate(twentyStories),
    ],
  },
};

// Lesson 4: endowments and public institutions
const visitedOldest = S('I visited one of the oldest universities in the world.', 'زرت', 'جامعة', 'من', 'أقدم', 'الجامعات', 'في', 'العالم');
// أَسَّسَتِ امْرَأَةٌ الجامِعَة: the joining kasra before the silent alif, and امرأة as the subject, not an idafa (40C-10).
const womanFounded = S('A woman founded the university.', 'أسست|wasl', 'امرأة|nom', 'الجامعة');
const ninthCentury = S('She founded it in the ninth century.', 'أسستها', 'في', 'القرن', 'التاسع');
// Without يقال, which lesson 7 teaches (40C-25).
const spentInheritance = S('She spent all her inheritance on it.', 'أنفقت', 'ميراثها|acc', 'كله|acc', 'عليها');
// Says يُمَوِّلُ المَدارِس once يمول is in PRESENT_VERBS (TO-44 list, TO-41C).
const fundsSchools = joinArticle(S('The endowment funds schools and hospitals.', 'الوقف', 'يمول', 'المدارس', 'والمستشفيات'));
const patientsFree = S('Patients used to be treated for free.', 'كان', 'المرضى', 'يعالجون', 'مجانا');
const studentsBenefit = joinArticle(S('The students benefit from the library.', 'يستفيد', 'الطلاب', 'من', 'المكتبة'));
const becameMuseum = joinArticle(S('The old school became a museum.', 'صارت', 'المدرسة', 'القديمة', 'متحفا'));
// Says يَزُورُ السُّيّاح once يزور is in PRESENT_VERBS (TO-44 list, TO-41C).
const touristsVisit = joinArticle(S('Tourists visit the museum every day.', 'يزور', 'السياح', 'المتحف', 'كل', 'يوم'));
const didntKnow = S("I didn't know all this.", 'لم', 'أكن', 'أعرف', 'كل', 'هذا');
const stillRole = S('These institutions still play their role.', 'ما زالت', 'هذه', 'المؤسسات', 'تقوم', 'بدورها');
const cairoFountains = S('Cairo has many old public fountains.', 'في', 'القاهرة', 'أسبلة', 'قديمة', 'كثيرة');
const wantEpisode = joinArticle(S('I want us to do an episode on the endowment.', 'أريد', 'أن', 'نقدم|sub', 'حلقة', 'عن', 'الوقف'));
const servePeople = S('The endowment is there to serve people.', 'الوقف', 'لخدمة', 'الناس');
const saidMuseumOld = S('I said that the museum is old.', 'قلت', 'إن', 'المتحف', 'قديم');

const l4: CourseLesson = {
  id: 'ak3-l4',
  number: 4,
  title: 'Endowments and public institutions',
  titleAr: 'الوقف ومؤسسات المجتمع',
  goal: 'Describe historic institutions such as the waqf, hospitals, schools and public fountains, say who founded what and when, and use hollow verbs such as زار (visit), قال (say), قام (carry out) and استفاد (benefit) in the past and the present.',
  dialogue: [
    line(
      'Rana',
      'أَهْلًا يا نَبِيل! قُلْتَ إِنَّكَ زُرْتَ فاسَ الأُسْبُوعَ الماضِي. كَيْفَ كانَتْ؟',
      'ahlan yā Nabīl! qulta innaka zurta Fāsa l-usbūʿa l-māḍī. kayfa kānat?',
      'Hi, Nabil! You said you visited Fez last week. How was it?',
    ),
    line(
      'Nabil',
      'كانَتْ رائِعَة. زُرْتُ المَدِينَةَ القَدِيمَةَ وَجامِعَةَ القَرَوِيِّين، وَهِيَ مِنْ أَقْدَمِ الجامِعاتِ في العالَم.',
      'kānat rāʾiʿa. zurtu l-madīnata l-qadīmata wa-jāmiʿata l-qarawiyyīn, wa-hiya min aqdami l-jāmiʿāti fī l-ʿālam.',
      'It was wonderful. I visited the old city and al-Qarawiyyin, one of the oldest universities in the world.',
    ),
    line(
      'Rana',
      'صَحِيح. أَسَّسَتْها امْرَأَةٌ اسْمُها فاطِمَةُ الفِهْرِيَّةُ في القَرْنِ التّاسِعِ المِيلادِيّ.',
      'ṣaḥīḥ. assasathā mraʾatuni smuhā Fāṭimatu l-Fihriyyatu fī l-qarni t-tāsiʿi l-mīlādī.',
      'Right. A woman named Fatima al-Fihri founded it in the ninth century.',
    ),
    line(
      'Nabil',
      'يُقالُ إِنَّها أَنْفَقَتْ مِيراثَها كُلَّهُ عَلى بِنائِها.',
      'yuqālu innahā anfaqat mīrāthahā kullahu ʿalā bināʾihā.',
      'It is said that she spent her whole inheritance on building it.',
    ),
    line(
      'Rana',
      'وَهٰذِهِ فِكْرَةُ الوَقْف: يَقِفُ الشَّخْصُ مالًا أَوْ بَيْتًا لِخِدْمَةِ النّاس.',
      'wa-hādhihi fikratu l-waqf: yaqifu sh-shakhṣu mālan aw baytan li-khidmati n-nās.',
      'And that is the idea of the waqf: a person sets aside money or a house to serve people.',
    ),
    line(
      'Nabil',
      'وَماذا كانَ الوَقْفُ يُمَوِّلُ في الماضِي؟',
      'wa-mādhā kāna l-waqfu yumawwilu fī l-māḍī?',
      'And what did the waqf use to fund in the past?',
    ),
    line(
      'Rana',
      'المَدارِسَ وَالمُسْتَشْفَياتِ وَالمَكْتَبات، وَحَتّى الأَسْبِلَةَ الَّتِي تُقَدِّمُ الماءَ لِلْمارَّة.',
      'al-madārisa wal-mustashfayāti wal-maktabāt, wa-ḥattā l-asbilata llatī tuqaddimu l-māʾa lil-mārra.',
      'Schools, hospitals and libraries, and even public fountains that gave water to passers-by.',
    ),
    line(
      'Nabil',
      'وَكانَ المَرْضى يُعالَجُونَ في المُسْتَشْفَياتِ مَجّانًا، أَلَيْسَ كَذٰلِك؟',
      'wa-kāna l-marḍā yuʿālajūna fī l-mustashfayāti majjānan, a-laysa ka-dhālik?',
      "And patients were treated in the hospitals for free, weren't they?",
    ),
    line(
      'Rana',
      'نَعَم، وَكانَ الطُّلّابُ يَسْكُنُونَ في المَدارِسِ وَيَسْتَفِيدُونَ مِنْ مَكْتَباتِها.',
      'naʿam, wa-kāna ṭ-ṭullābu yaskunūna fī l-madārisi wa-yastafīdūna min maktabātihā.',
      'Yes, and students lived in the schools and used their libraries.',
    ),
    line(
      'Nabil',
      'وَاليَوْم؟ هَلْ ما زالَتْ هٰذِهِ المُؤَسَّساتُ تَقُومُ بِدَوْرِها؟',
      'wal-yawm? hal mā zālat hādhihi l-muʾassasātu taqūmu bi-dawrihā?',
      'And today? Do these institutions still play their role?',
    ),
    line(
      'Rana',
      'بَعْضُها يَقُومُ بِهِ حَتّى اليَوْم، وَبَعْضُها صارَ مَتْحَفًا يَزُورُهُ السُّيّاح.',
      'baʿḍuhā yaqūmu bihi ḥattā l-yawm, wa-baʿḍuhā ṣāra matḥafan yazūruhu s-suyyāḥ.',
      'Some still do to this day, and some have become museums that tourists visit.',
    ),
    line(
      'Nabil',
      'أُرِيدُ أَنْ نُقَدِّمَ حَلْقَةً عَنِ الوَقْف. لَمْ أَكُنْ أَعْرِفُ كُلَّ هٰذا!',
      'urīdu an nuqaddima ḥalqatan ʿani l-waqf. lam akun aʿrifu kulla hādhā!',
      "I want us to do an episode on the waqf. I didn't know all this!",
    ),
  ],
  words: [
    'زرت',
    'قلت',
    'أكن',
    'يقوم',
    'يزور',
    'يستفيد',
    'أقدم',
    'أسست',
    'امرأة',
    'القرن',
    'ميراث',
    'أنفقت',
    'الوقف',
    'خدمة',
    'يمول',
    'المدارس',
    'المستشفيات',
    'المكتبات',
    'أسبلة',
    'المرضى',
    'مجانا',
    'المؤسسات',
    'متحف',
    'السياح',
  ],
  parts: {
    written: [
      trace(servePeople),
      copy(visitedOldest),
      copy(fundsSchools),
      copy(didntKnow),
      copy(cairoFountains),
      recall(patientsFree),
      orAlso(
        recall(becameMuseum),
        // أصبح and صار are taught as equal (ak2-l9): either counts, in either order (40C-04).
        joinArticle(S('The old school became a museum.', 'أصبحت', 'المدرسة', 'القديمة', 'متحفا')),
        S('The old school became a museum.', 'المدرسة', 'القديمة', 'صارت', 'متحفا'),
        S('The old school became a museum.', 'المدرسة', 'القديمة', 'أصبحت', 'متحفا'),
      ),
    ],
    drag: [
      match(['الوقف', 'المستشفيات', 'المكتبات', 'متحف', 'أسبلة']),
      toArabic('Tourists visit the museum every day.', touristsVisit, ['زرت', 'المرضى']),
      toArabic('A woman founded the university.', womanFounded.keys, ['أنفقت', 'المدرسة']),
      toEnglish(
        'زُرْتُ جامِعَةً مِنْ أَقْدَمِ الجامِعاتِ في العالَم',
        ['I', 'visited', 'one', 'of', 'the', 'oldest', 'universities', 'in', 'the', 'world'],
        ['newest', 'city', 'she'],
      ),
      toEnglish('لَمْ أَكُنْ أَعْرِفُ كُلَّ هٰذا', ['I', "didn't", 'know', 'all', 'this'], ['that', 'we', 'see']),
      toArabic('These institutions still play their role.', stillRole.keys, ['صارت', 'يقوم']),
      buildWord('متحف', ['خ', 'ق']),
    ],
    listen: [
      dictate(spentInheritance),
      dictate(ninthCentury),
      dictate(stillRole),
      dictate(touristsVisit),
      respond({ voc: 'مَاذا يُمَوِّلُ الوَقْف؟', en: 'What does the endowment fund?' }, 'Answer that the endowment funds schools and hospitals.', [
        fundsSchools,
        joinArticle(S('The endowment funds schools and hospitals.', 'يمول', 'الوقف', 'المدارس', 'والمستشفيات')),
        joinArticle(S('It funds schools and hospitals.', 'يمول', 'المدارس', 'والمستشفيات')),
        S('Schools and hospitals.', 'المدارس', 'والمستشفيات'),
      ]),
      respond({ voc: 'مَنْ أَسَّسَ الجامِعَة؟', en: 'Who founded the university?' }, 'Answer that a woman founded it.', [
        womanFounded,
        S('A woman founded it.', 'أسستها', 'امرأة'),
        S('A woman.', 'امرأة'),
      ]),
      respond(
        { voc: 'هَلْ يَسْتَفِيدُ الطُّلّابُ مِنَ المَكْتَبَة؟', en: 'Do the students benefit from the library?' },
        'Answer yes, in a full sentence: the students benefit from the library.',
        [
          studentsBenefit,
          joinArticle(S('Yes, the students benefit from the library.', 'نعم', 'يستفيد', 'الطلاب', 'من', 'المكتبة')),
          joinArticle(S('The students benefit from the library.', 'الطلاب', 'يستفيدون', 'من', 'المكتبة')),
          joinArticle(S('Yes, the students benefit from the library.', 'نعم', 'الطلاب', 'يستفيدون', 'من', 'المكتبة')),
          joinArticle(S('They benefit from the library.', 'يستفيدون', 'من', 'المكتبة')),
          joinArticle(S('Yes, they benefit from the library.', 'نعم', 'يستفيدون', 'من', 'المكتبة')),
        ],
      ),
    ],
    together: [
      dictate(wantEpisode),
      recall(studentsBenefit),
      copy(saidMuseumOld),
      respond(
        { voc: 'هَلْ كُنْتَ تَعْرِفُ هٰذا؟', en: 'Did you know this? (to a man)' },
        "Answer no, in a full sentence: you didn't know all this.",
        [
          didntKnow,
          S("No, I didn't know all this.", 'لا', 'لم', 'أكن', 'أعرف', 'كل', 'هذا'),
          S("I didn't know all this.", 'أنا', 'لم', 'أكن', 'أعرف', 'كل', 'هذا'),
          S("No, I didn't know all this.", 'لا', 'أنا', 'لم', 'أكن', 'أعرف', 'كل', 'هذا'),
        ],
      ),
      toArabic('The girl became the hero of the village.', girlBecameHero, ['أصبحت', 'قرية']),
      match(['زرت', 'يزور', 'قلت', 'أكن']),
      recall(storytellerStill),
      dictate(hearBothViews),
    ],
  },
};

// Lesson 5: a new generation
const manyLookForWork = joinArticle(S('Many young people are looking for work.', 'كثير', 'من', 'الشباب', 'يبحثون', 'عن', 'عمل'));
const notFoundYet = S("I haven't found a job yet.", 'لم', 'أجد', 'عملا', 'حتى الآن');
// After لن the verb takes the subjunctive fatha (40C-10).
const wontLeave = S("I won't leave my country.", 'لن', 'أترك|sub', 'بلدي');
const someEmigrate = S('Some young people want to emigrate.', 'بعض', 'الشباب', 'يريدون', 'أن', 'يهاجروا');
const othersStay = S('Others prefer to stay near their families.', 'آخرون', 'يفضلون', 'أن', 'يبقوا', 'قرب', 'أهلهم|gen');
// The object of يستخدم is accusative, وَسائِلَ (40C-11); يَسْتَخْدِمُ الشَّباب once يستخدم is in PRESENT_VERBS (TO-41C).
const useSocial = joinArticle(S('Young people use social media a lot.', 'يستخدم', 'الشباب', 'وسائل التواصل|acc', 'كثيرا'));
const volunteer = S('I volunteer with my friends at a charity.', 'أتطوع', 'مع', 'أصدقائي', 'في', 'جمعية خيرية');
const keepInTouch = S('I keep in touch with my family every day.', 'أتواصل', 'مع', 'عائلتي', 'كل', 'يوم');
const busyStudyWork = S('Young people are busy with study and work.', 'الشباب', 'ينشغلون', 'بالدراسة', 'والعمل');
const betterFuture = S("We're waiting for a better future.", 'ننتظر', 'مستقبلا', 'أحسن');
// Says تُقْلِقُ البَطالَة once تقلق is in PRESENT_VERBS (TO-44 list, TO-41C).
const unemploymentWorries = joinArticle(S('Unemployment worries young people.', 'تقلق', 'البطالة', 'الشباب'));
const everyGeneration = S('Every generation has its dreams.', 'لكل', 'جيل', 'أحلامه');
const thinkFuture = joinArticle(S('Young people think about the future.', 'يفكر', 'الشباب', 'في', 'المستقبل'));
const playedFootball = S('I used to play soccer every day.', 'كنت', 'ألعب', 'كرة القدم|acc', 'كل', 'يوم');
const takePart = S('They want to take part in building society.', 'يريدون', 'أن', 'يشاركوا', 'في', 'بناء', 'المجتمع');
const manyWorries = S('Young people have many worries.', 'للشباب', 'هموم', 'كثيرة');
const housingProblem = S('The high cost of housing is a big problem.', 'غلاء', 'السكن', 'مشكلة', 'كبيرة');

const l5: CourseLesson = {
  id: 'ak3-l5',
  number: 5,
  title: 'A new generation',
  titleAr: 'جيل جديد',
  goal: 'Talk about what young people worry about, do in their free time and hope for, recognize verb forms I to X, and use the present tense after أن, after لن and after لم.',
  dialogue: [
    line(
      'Nabil',
      'وَصَلَتْنا رَسائِلُ كَثِيرَةٌ مِنَ الشَّبابِ بَعْدَ الحَلْقَةِ الماضِيَة، وَنَحْنُ نَنْتَظِرُ رَسائِلَ أُخْرى.',
      'waṣalatnā rasāʾilu kathīratun mina sh-shabābi baʿda l-ḥalqati l-māḍiya, wa-naḥnu nantaẓiru rasāʾila ukhrā.',
      'We got a lot of messages from young people after the last episode, and we are waiting for more.',
    ),
    line(
      'Rana',
      'وَأَنا قَرَأْتُها كُلَّها. أَكْثَرُ ما يُقْلِقُهُمُ البَطالَةُ وَغَلاءُ السَّكَن.',
      'wa-anā qaraʾtuhā kullahā. aktharu mā yuqliquhumu l-baṭālatu wa-ghalāʾu s-sakan.',
      'And I read them all. What worries them most is unemployment and the high cost of housing.',
    ),
    line(
      'Nabil',
      'هٰذا طَبِيعِيّ. كَثِيرٌ مِنْهُمْ يَبْحَثُونَ عَنْ عَمَلٍ وَلا يَجِدُونَه.',
      'hādhā ṭabīʿī. kathīrun minhum yabḥathūna ʿan ʿamalin wa-lā yajidūnah.',
      "That's natural. Many of them look for work and don't find it.",
    ),
    line(
      'Rana',
      'كَتَبَتْ لِي شابَّةٌ: تَخَرَّجْتُ قَبْلَ سَنَتَيْنِ وَلَمْ أَجِدْ عَمَلًا حَتّى الآنْ.',
      'katabat lī shābbatun: takharrajtu qabla sanatayni wa-lam ajid ʿamalan ḥattā l-ān.',
      'A young woman wrote to me: "I graduated two years ago and haven\'t found a job yet."',
    ),
    line('Nabil', 'وَهَلْ يُفَكِّرُ الشَّبابُ في الهِجْرَة؟', 'wa-hal yufakkiru sh-shabābu fī l-hijra?', 'And are young people thinking of emigrating?'),
    line(
      'Rana',
      'بَعْضُهُمْ يُرِيدُ أَنْ يُهاجِر، وَبَعْضُهُمْ يُفَضِّلُ أَنْ يَبْقى قُرْبَ أَهْلِه.',
      'baʿḍuhum yurīdu an yuhājir, wa-baʿḍuhum yufaḍḍilu an yabqā qurba ahlih.',
      'Some want to emigrate, and some prefer to stay near their families.',
    ),
    line('Nabil', 'وَماذا يَفْعَلُونَ في وَقْتِ الفَراغ؟', 'wa-mādhā yafʿalūna fī waqti l-farāgh?', 'And what do they do in their free time?'),
    line(
      'Rana',
      'يَسْتَخْدِمُونَ وَسائِلَ التَّواصُلِ كَثِيرًا، وَيَتَطَوَّعُ عَدَدٌ مِنْهُمْ في جَمْعِيّاتٍ خَيْرِيَّة.',
      'yastakhdimūna wasāʾila t-tawāṣuli kathīran, wa-yataṭawwaʿu ʿadadun minhum fī jamʿiyyātin khayriyya.',
      'They use social media a lot, and a number of them volunteer with charities.',
    ),
    line(
      'Nabil',
      'وَالرِّياضَة؟ أَنا في شَبابِي كُنْتُ أَلْعَبُ كُرَةَ القَدَمِ كُلَّ يَوْم.',
      'war-riyāḍa? anā fī shabābī kuntu alʿabu kurata l-qadami kulla yawm.',
      'And sports? When I was young, I played soccer every day.',
    ),
    line(
      'Rana',
      'ما زالُوا يُحِبُّونَ الرِّياضَة، لٰكِنَّهُمْ يَنْشَغِلُونَ بِالدِّراسَةِ وَالعَمَلِ أَكْثَرَ مِنْ جِيلِك.',
      'mā zālū yuḥibbūna r-riyāḍa, lākinnahum yanshaghilūna bid-dirāsati wal-ʿamali akthara min jīlik.',
      'They still love sports, but study and work keep them busier than your generation was.',
    ),
    line('Nabil', 'وَما أَحْلامُهُم؟', 'wa-mā aḥlāmuhum?', 'And what are their dreams?'),
    line(
      'Rana',
      'يَنْتَظِرُونَ مُسْتَقْبَلًا أَفْضَل، وَيُرِيدُونَ أَنْ يُشارِكُوا في بِناءِ مُجْتَمَعاتِهِم.',
      'yantaẓirūna mustaqbalan afḍal, wa-yurīdūna an yushārikū fī bināʾi mujtamaʿātihim.',
      'They are waiting for a better future, and they want to take part in building their societies.',
    ),
  ],
  words: [
    'الشباب',
    'يقلق',
    'غلاء',
    'السكن',
    'يبحثون',
    'هموم',
    'يفضل',
    'أهل',
    'قرب',
    'يستخدم',
    'وسائل التواصل',
    'يتطوع',
    'جمعية خيرية',
    'أتواصل',
    'ينشغلون',
    'جيل',
    'أحلام',
    'ينتظرون',
    'مستقبل',
    'بناء',
    'مجتمع',
    'كنت',
  ],
  parts: {
    written: [
      trace(everyGeneration),
      copy(manyLookForWork),
      copy(notFoundYet),
      copy(someEmigrate),
      copy(volunteer),
      // أفضل, the dialogue's word for better, counts as well as أحسن (40C-04).
      orAlso(
        recall(betterFuture),
        S("We're waiting for a better future.", 'ننتظر', 'مستقبلا', 'أفضل|better'),
        S("We're waiting for a better future.", 'نحن', 'ننتظر', 'مستقبلا', 'أفضل|better'),
      ),
      recall(wontLeave),
    ],
    drag: [
      match(['البطالة', 'غلاء', 'السكن', 'مستقبل', 'أحلام']),
      toArabic('Others prefer to stay near their families.', othersStay.keys, ['يهاجروا', 'بعض']),
      toArabic('Young people use social media a lot.', useSocial, ['أتواصل', 'قليلا']),
      toEnglish('بَعْضُ الشَّبابِ يُرِيدُونَ أَنْ يُهاجِرُوا', ['Some', 'young', 'people', 'want', 'to', 'emigrate'], ['stay', 'all', 'travel']),
      toEnglish('لَمْ أَجِدْ عَمَلًا حَتّى الآنْ', ['I', "haven't", 'found', 'a', 'job', 'yet'], ['house', 'we', 'lost']),
      match(
        [
          ['يفكر', 'form II'],
          ['يهاجر', 'form III'],
          ['يتطوع', 'form V'],
          ['ينشغلون', 'form VII'],
          ['يستخدم', 'form X'],
        ],
        'Match each verb to its form.',
      ),
      buildWord('جيل', ['ح', 'خ']),
    ],
    listen: [
      dictate(useSocial),
      dictate(keepInTouch),
      dictate(playedFootball),
      dictate(othersStay),
      respond({ voc: 'مَاذا يُقْلِقُ الشَّباب؟', en: 'What worries young people?' }, 'Answer that unemployment worries young people.', [
        unemploymentWorries,
        joinArticle(S('Unemployment worries young people.', 'البطالة', 'تقلق', 'الشباب')),
        S('Unemployment.', 'البطالة'),
      ]),
      respond(
        { voc: 'هَلْ لِلشَّبابِ اليَوْمَ هُمُوم؟', en: 'Do young people have worries today?' },
        'Answer yes, in a full sentence: young people have many worries.',
        [manyWorries, S('Yes, young people have many worries.', 'نعم', 'للشباب', 'هموم', 'كثيرة')],
      ),
      respond(
        { voc: 'هَلْ وَجَدْتَ عَمَلًا؟', en: 'Have you found a job? (to a man)' },
        "Answer no, in a full sentence: you haven't found a job yet.",
        [
          notFoundYet,
          S("No, I haven't found a job yet.", 'لا', 'لم', 'أجد', 'عملا', 'حتى الآن'),
          S("I haven't found a job yet.", 'أنا', 'لم', 'أجد', 'عملا', 'حتى الآن'),
          S("No, I haven't found a job yet.", 'لا', 'أنا', 'لم', 'أجد', 'عملا', 'حتى الآن'),
        ],
      ),
      respond(
        { voc: 'مَاذا تَفْعَلُ في وَقْتِ الفَراغ؟', en: 'What do you do in your free time? (to a man)' },
        'Answer in a full sentence: you volunteer with your friends at a charity.',
        [volunteer, S('I volunteer with my friends at a charity.', 'أنا', 'أتطوع', 'مع', 'أصدقائي', 'في', 'جمعية خيرية')],
      ),
    ],
    together: [
      dictate(takePart),
      recall(busyStudyWork),
      copy(thinkFuture),
      respond(
        { voc: 'مَاذا يَنْتَظِرُ الشَّباب؟', en: 'What are young people waiting for?' },
        'Answer as one of the young people: we are waiting for a better future.',
        [
          betterFuture,
          S("We're waiting for a better future.", 'نحن', 'ننتظر', 'مستقبلا', 'أحسن'),
          S('A better future.', 'مستقبلا', 'أحسن'),
          S("We're waiting for a better future.", 'ننتظر', 'مستقبلا', 'أفضل|better'),
          S("We're waiting for a better future.", 'نحن', 'ننتظر', 'مستقبلا', 'أفضل|better'),
          S('A better future.', 'مستقبلا', 'أفضل|better'),
        ],
      ),
      toArabic('The students benefit from the library.', studentsBenefit, ['يستفيدون', 'المكتبات']),
      match(['لم', 'لن', 'أن', 'لا'], 'Match each word to its meaning.'),
      recall(housingProblem),
      dictate(cleverGirl),
    ],
  },
};

export const LESSONS_AK3A: CourseLesson[] = [l1, l2, l3, l4, l5];
