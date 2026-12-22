import { VOCAB_AK1A } from './vocab-ak1a';
import { VOCAB_AK2A } from './vocab-ak2a';
import { VOCAB_AK2B } from './vocab-ak2b';
import { VOCAB_AK3A } from './vocab-ak3a';
import { VOCAB_AK3B } from './vocab-ak3b';

/**
 * Course vocabulary. Keys are the word or phrase as it is written (no vowel marks, no
 * punctuation). A key ending in "|f" is the form used when speaking to a woman; it is
 * written the same way but pronounced differently.
 *
 * voc: fully vowelled, used for speech and shown to learners
 * tr:  transliteration
 * en:  meaning
 */
import { VOCAB_AK1B } from './vocab-ak1b';

export interface VocabEntry {
  voc: string;
  tr: string;
  en: string;
  /**
   * The citation form, where `voc` carries the vowel every sentence of the course gives a phrase that
   * is not an iḍāfa (السَّنَةَ القادِمَة, "next year" as a time). Only the New words card shows and speaks
   * it; sentences, checks and recall keep `voc` (TO-41 fix round 1, F-1). A two-word iḍāfa has none: said
   * on its own it reads its first term with its case vowel, on the card and in items alike (كُرَةُ القَدَم,
   * دَرَجَةُ الحَرارَة; R-111 F-3). Written tr first: vocab.test.ts reads `key: { voc:` as a key.
   */
  cite?: { tr: string; voc: string };
}

/**
 * Every word the course uses. Content seats add words in their own file, src/course/vocab-<seat>.ts,
 * exporting `VOCAB_<SEAT>: Record<string, VocabEntry>` (import only the type from here), and spread
 * it in at the end of this object with one import line and one `...VOCAB_<SEAT>,` line. A key is
 * defined once across vocab.ts and every vocab-*.ts file: reuse an existing key, never redefine
 * it (vocab.test.ts scans the files and fails on a repeat).
 */
export const VOCAB: Record<string, VocabEntry> = {
  // Lesson 1: greetings
  'السلام عليكم': { voc: 'السَّلامُ عَلَيْكُم', tr: 'as-salāmu ʿalaykum', en: 'hello (peace be upon you)' },
  'وعليكم السلام': { voc: 'وَعَلَيْكُمُ السَّلام', tr: 'wa-ʿalaykumu s-salām', en: 'hello (the reply)' },
  السلام: { voc: 'السَّلام', tr: 'as-salām', en: 'peace' },
  سلام: { voc: 'سَلام', tr: 'salām', en: 'peace' },
  عليكم: { voc: 'عَلَيْكُم', tr: 'ʿalaykum', en: 'upon you' },
  وعليكم: { voc: 'وَعَلَيْكُم', tr: 'wa-ʿalaykum', en: 'and upon you' },
  'كيف حالك': { voc: 'كَيْفَ حالُك', tr: 'kayfa ḥāluk', en: 'how are you? (to a man)' },
  'كيف حالك|f': { voc: 'كَيْفَ حالُكِ', tr: 'kayfa ḥāluki', en: 'how are you? (to a woman)' },
  كيف: { voc: 'كَيْف', tr: 'kayf', en: 'how' },
  حالك: { voc: 'حالُك', tr: 'ḥāluk', en: 'your state (to a man)' },
  بخير: { voc: 'بِخَيْر', tr: 'bi-khayr', en: 'fine, well' },
  'الحمد لله': { voc: 'الحَمْدُ لِلّه', tr: 'al-ḥamdu lillāh', en: 'thank God' },
  الحمد: { voc: 'الحَمْد', tr: 'al-ḥamd', en: 'praise' },
  لله: { voc: 'لِلّه', tr: 'lillāh', en: 'to God' },
  وأنت: { voc: 'وَأَنْتَ', tr: 'wa-anta', en: 'and you? (to a man)' },
  'وأنت|f': { voc: 'وَأَنْتِ', tr: 'wa-anti', en: 'and you? (to a woman)' },
  شكرا: { voc: 'شُكْرًا', tr: 'shukran', en: 'thanks' },

  // Lesson 2: names
  مرحبا: { voc: 'مَرْحَبًا', tr: 'marḥaban', en: 'hi' },
  أنا: { voc: 'أَنا', tr: 'anā', en: 'I' },
  اسمي: { voc: 'اِسْمي', tr: 'ismī', en: 'my name' },
  'ما اسمك': { voc: 'ما اسْمُك', tr: 'mā smuk', en: "what's your name? (to a man)" },
  'ما اسمك|f': { voc: 'ما اسْمُكِ', tr: 'mā smuki', en: "what's your name? (to a woman)" },
  ما: { voc: 'ما', tr: 'mā', en: 'what' },
  اسمك: { voc: 'اِسْمُك', tr: 'ismuk', en: 'your name (to a man)' },
  'أهلا وسهلا': { voc: 'أَهْلًا وَسَهْلًا', tr: 'ahlan wa-sahlan', en: 'welcome' },
  أهلا: { voc: 'أَهْلًا', tr: 'ahlan', en: 'hello, welcome' },
  طالب: { voc: 'طالِب', tr: 'ṭālib', en: 'student (man)' },
  طالبة: { voc: 'طالِبَة', tr: 'ṭāliba', en: 'student (woman)' },
  نعم: { voc: 'نَعَم', tr: 'naʿam', en: 'yes' },
  هل: { voc: 'هَلْ', tr: 'hal', en: 'starts a yes-or-no question' },
  أنت: { voc: 'أَنْتَ', tr: 'anta', en: 'you (to a man)' },
  'أنت|f': { voc: 'أَنْتِ', tr: 'anti', en: 'you (to a woman)' },
  أيضا: { voc: 'أَيْضًا', tr: 'ayḍan', en: 'also, too' },
  سامي: { voc: 'سَامِي', tr: 'Sāmī', en: 'Sami (a name)' },
  ليلى: { voc: 'لَيْلى', tr: 'Laylā', en: 'Layla (a name)' },
  آدم: { voc: 'آدَم', tr: 'Ādam', en: 'Adam (a name)' },
  'اسمي ليلى': { voc: 'اِسْمي لَيْلى', tr: 'ismī Laylā', en: 'my name is Layla' },
  'اسمي سامي': { voc: 'اِسْمي سَامِي', tr: 'ismī Sāmī', en: 'my name is Sami' },

  // Lesson 3: understanding
  عفوا: { voc: 'عَفْوًا', tr: 'ʿafwan', en: "excuse me; you're welcome" },
  'هل تفهم العربية': { voc: 'هَلْ تَفْهَمُ العَرَبِيَّة', tr: 'hal tafhamu l-ʿarabiyya', en: 'do you understand Arabic? (to a man)' },
  تفهم: { voc: 'تَفْهَم', tr: 'tafham', en: 'you understand (to a man)' },
  العربية: { voc: 'العَرَبِيَّة', tr: 'al-ʿarabiyya', en: 'Arabic' },
  أفهم: { voc: 'أَفْهَم', tr: 'afham', en: 'I understand' },
  قليلا: { voc: 'قَلِيلًا', tr: 'qalīlan', en: 'a little' },
  'أفهم قليلا': { voc: 'أَفْهَمُ قَلِيلًا', tr: 'afhamu qalīlan', en: 'I understand a little' },
  لا: { voc: 'لا', tr: 'lā', en: 'no; not' },
  'لا أفهم': { voc: 'لا أَفْهَم', tr: 'lā afham', en: "I don't understand" },
  تتكلم: { voc: 'تَتَكَلَّم', tr: 'tatakallam', en: 'you speak (to a man)' },
  أتكلم: { voc: 'أَتَكَلَّم', tr: 'atakallam', en: 'I speak' },
  الإنجليزية: { voc: 'الإِنْجِلِيزِيَّة', tr: 'al-injilīziyya', en: 'English' },
  الفرنسية: { voc: 'الفَرَنْسِيَّة', tr: 'al-faransiyya', en: 'French' },
  مشكلة: { voc: 'مُشْكِلَة', tr: 'mushkila', en: 'problem' },
  'لا مشكلة': { voc: 'لا مُشْكِلَة', tr: 'lā mushkila', en: 'no problem' },

  // Lesson 4: where from
  من: { voc: 'مِنْ', tr: 'min', en: 'from' },
  أين: { voc: 'أَيْن', tr: 'ayn', en: 'where' },
  // أين never changes its ending: inside a sentence it is أَيْنَ, as in مِنْ أَيْنَ أَنْتَ (TO-41, 40A-09).
  'أين|q': { voc: 'أَيْنَ', tr: 'ayna', en: 'where' },
  'من أين أنت': { voc: 'مِنْ أَيْنَ أَنْتَ', tr: 'min ayna anta', en: 'where are you from? (to a man)' },
  'من أين أنت|f': { voc: 'مِنْ أَيْنَ أَنْتِ', tr: 'min ayna anti', en: 'where are you from? (to a woman)' },
  أمريكا: { voc: 'أَمْرِيكا', tr: 'amrīkā', en: 'America' },
  'أنا من أمريكا': { voc: 'أَنا مِنْ أَمْرِيكا', tr: 'anā min amrīkā', en: "I'm from America" },
  'من أمريكا': { voc: 'مِنْ أَمْرِيكا', tr: 'min amrīkā', en: 'from America' },
  مصر: { voc: 'مِصْر', tr: 'miṣr', en: 'Egypt' },
  'من مصر': { voc: 'مِنْ مِصْر', tr: 'min miṣr', en: 'from Egypt' },
  'أنا من مصر': { voc: 'أَنا مِنْ مِصْر', tr: 'anā min miṣr', en: "I'm from Egypt" },
  القاهرة: { voc: 'القاهِرَة', tr: 'al-qāhira', en: 'Cairo' },
  الإسكندرية: { voc: 'الإِسْكَنْدَرِيَّة', tr: 'al-iskandariyya', en: 'Alexandria' },

  // Lesson 5: things
  'ما هذا': { voc: 'ما هٰذَا', tr: 'mā hādhā', en: 'what is this?' },
  هذا: { voc: 'هٰذَا', tr: 'hādhā', en: 'this (for a masculine word)' },
  كتاب: { voc: 'كِتَاب', tr: 'kitāb', en: 'book' },
  قلم: { voc: 'قَلَم', tr: 'qalam', en: 'pen' },
  بيت: { voc: 'بَيْت', tr: 'bayt', en: 'house' },
  باب: { voc: 'بَاب', tr: 'bāb', en: 'door' },
  'هذا باب': { voc: 'هٰذَا بَاب', tr: 'hādhā bāb', en: 'this is a door' },

  // Alif Baa unit 2: long vowels, ب ت ث
  بابا: { voc: 'بَابَا', tr: 'bābā', en: 'dad' },
  توت: { voc: 'تُوت', tr: 'tūt', en: 'berries' },
  ثوب: { voc: 'ثَوْب', tr: 'thawb', en: 'robe' },
  بيوت: { voc: 'بُيُوت', tr: 'buyūt', en: 'houses' },
  تشرفنا: { voc: 'تَشَرَّفْنا', tr: 'tasharrafnā', en: 'nice to meet you' },

  // Alif Baa unit 3: ج ح خ
  حوت: { voc: 'حُوت', tr: 'ḥūt', en: 'whale' },
  تاج: { voc: 'تَاج', tr: 'tāj', en: 'crown' },
  جيب: { voc: 'جَيْب', tr: 'jayb', en: 'pocket' },
  خوخ: { voc: 'خَوْخ', tr: 'khawkh', en: 'peaches' },
  حب: { voc: 'حُبّ', tr: 'ḥubb', en: 'love' },
  بحث: { voc: 'بَحْث', tr: 'baḥth', en: 'research' },
  حبيب: { voc: 'حَبِيب', tr: 'ḥabīb', en: 'dear, beloved' },
  'صباح الخير': { voc: 'صَباحُ الخَيْر', tr: 'ṣabāḥu l-khayr', en: 'good morning' },
  'صباح النور': { voc: 'صَباحُ النّور', tr: 'ṣabāḥu n-nūr', en: 'good morning (the reply)' },

  // Alif Baa unit 4: hamza, د ذ ر ز, numbers
  أب: { voc: 'أَب', tr: 'ab', en: 'father' },
  أخ: { voc: 'أَخ', tr: 'akh', en: 'brother' },
  أخت: { voc: 'أُخْت', tr: 'ukht', en: 'sister' },
  خبز: { voc: 'خُبْز', tr: 'khubz', en: 'bread' },
  زيت: { voc: 'زَيْت', tr: 'zayt', en: 'oil' },
  ورد: { voc: 'وَرْد', tr: 'ward', en: 'roses' },
  جديد: { voc: 'جَدِيد', tr: 'jadīd', en: 'new' },
  دار: { voc: 'دَار', tr: 'dār', en: 'home' },
  بريد: { voc: 'بَرِيد', tr: 'barīd', en: 'mail' },
  إذا: { voc: 'إِذا', tr: 'idhā', en: 'if' },
  'مساء الخير': { voc: 'مَساءُ الخَيْر', tr: 'masāʾu l-khayr', en: 'good evening' },
  'مساء النور': { voc: 'مَساءُ النّور', tr: 'masāʾu n-nūr', en: 'good evening (the reply)' },
  أستاذ: { voc: 'أُسْتاذ', tr: 'ustādh', en: 'professor (man)' },
  أستاذة: { voc: 'أُسْتاذَة', tr: 'ustādha', en: 'professor (woman)' },

  // Alif Baa unit 5: shadda, س ش ص ض
  شاي: { voc: 'شَاي', tr: 'shāy', en: 'tea' },
  صباح: { voc: 'صَبَاح', tr: 'ṣabāḥ', en: 'morning' },
  درس: { voc: 'دَرْس', tr: 'dars', en: 'lesson' },
  سرير: { voc: 'سَرِير', tr: 'sarīr', en: 'bed' },
  أبيض: { voc: 'أَبْيَض', tr: 'abyaḍ', en: 'white' },
  أخضر: { voc: 'أَخْضَر', tr: 'akhḍar', en: 'green' },
  أريد: { voc: 'أُرِيد', tr: 'urīd', en: 'I want' },
  صحيح: { voc: 'صَحِيح', tr: 'ṣaḥīḥ', en: 'correct' },
  سبت: { voc: 'سَبْت', tr: 'sabt', en: 'Saturday' },
  جد: { voc: 'جَدّ', tr: 'jadd', en: 'grandfather' },
  'من فضلك': { voc: 'مِنْ فَضْلِك', tr: 'min faḍlik', en: 'please' },
  'مع السلامة': { voc: 'مَعَ السَّلامة', tr: 'maʿa s-salāma', en: 'goodbye' },
  تفضل: { voc: 'تَفَضَّل', tr: 'tafaḍḍal', en: 'here you go (to a man)' },
  تفضلي: { voc: 'تَفَضَّلِي', tr: 'tafaḍḍalī', en: 'here you go (to a woman)' },

  // Alif Baa unit 6: ة ط ظ ع غ
  عربي: { voc: 'عَرَبِيّ', tr: 'ʿarabī', en: 'Arab, Arabic (man)' },
  عربية: { voc: 'عَرَبِيَّة', tr: 'ʿarabiyya', en: 'Arab, Arabic (woman)' },
  سعيد: { voc: 'سَعِيد', tr: 'saʿīd', en: 'happy (man)' },
  سعيدة: { voc: 'سَعِيدَة', tr: 'saʿīda', en: 'happy (woman)' },
  صغير: { voc: 'صَغِير', tr: 'ṣaghīr', en: 'small (masculine)' },
  صغيرة: { voc: 'صَغِيرَة', tr: 'ṣaghīra', en: 'small (feminine)' },
  بعيد: { voc: 'بَعِيد', tr: 'baʿīd', en: 'far' },
  بغداد: { voc: 'بَغْداد', tr: 'baghdād', en: 'Baghdad' },
  بطة: { voc: 'بَطَّة', tr: 'baṭṭa', en: 'duck' },
  حظ: { voc: 'حَظّ', tr: 'ḥaẓẓ', en: 'luck' },
  قهوة: { voc: 'قَهْوَة', tr: 'qahwa', en: 'coffee' },

  // Alif Baa unit 7: ف ق ك ل
  كلب: { voc: 'كَلْب', tr: 'kalb', en: 'dog' },
  قلب: { voc: 'قَلْب', tr: 'qalb', en: 'heart' },
  فيل: { voc: 'فِيل', tr: 'fīl', en: 'elephant' },
  طويل: { voc: 'طَوِيل', tr: 'ṭawīl', en: 'tall, long (masculine)' },
  صديق: { voc: 'صَدِيق', tr: 'ṣadīq', en: 'friend' },
  فطور: { voc: 'فُطُور', tr: 'fuṭūr', en: 'breakfast' },
  كبير: { voc: 'كَبِير', tr: 'kabīr', en: 'big (masculine)' },
  'إن شاء الله': { voc: 'إِنْ شاءَ اللّٰه', tr: 'in shāʾa llāh', en: 'God willing' },
  بالتوفيق: { voc: 'بِالتَّوْفِيق', tr: 'bi-t-tawfīq', en: 'good luck' },

  // Alif Baa unit 8: م ن ه, more hamza
  مدينة: { voc: 'مَدِينَة', tr: 'madīna', en: 'city' },
  تعبان: { voc: 'تَعْبان', tr: 'taʿbān', en: 'tired (man)' },
  جوعان: { voc: 'جَوْعان', tr: 'jawʿān', en: 'hungry (man)' },
  مشغول: { voc: 'مَشْغُول', tr: 'mashghūl', en: 'busy (man)' },
  ممتاز: { voc: 'مُمْتاز', tr: 'mumtāz', en: 'excellent (masculine)' },
  سؤال: { voc: 'سُؤال', tr: 'suʾāl', en: 'question' },
  ماء: { voc: 'مَاء', tr: 'māʾ', en: 'water' },
  آسف: { voc: 'آسِف', tr: 'āsif', en: 'sorry (man)' },
  مهندس: { voc: 'مُهَنْدِس', tr: 'muhandis', en: 'engineer' },
  جدا: { voc: 'جِدًّا', tr: 'jiddan', en: 'very' },

  // Alif Baa unit 9: the definite article
  البيت: { voc: 'البَيْت', tr: 'al-bayt', en: 'the house' },
  الكتاب: { voc: 'الكِتاب', tr: 'al-kitāb', en: 'the book' },
  الشمس: { voc: 'الشَّمْس', tr: 'ash-shams', en: 'the sun' },
  القمر: { voc: 'القَمَر', tr: 'al-qamar', en: 'the moon' },
  الطالب: { voc: 'الطّالِب', tr: 'aṭ-ṭālib', en: 'the student (man)' },
  الولد: { voc: 'الوَلَد', tr: 'al-walad', en: 'the boy' },
  البنت: { voc: 'البِنْت', tr: 'al-bint', en: 'the girl' },
  قصير: { voc: 'قَصِير', tr: 'qaṣīr', en: 'short (masculine)' },
  قصيرة: { voc: 'قَصِيرَة', tr: 'qaṣīra', en: 'short (feminine)' },
  جميل: { voc: 'جَمِيل', tr: 'jamīl', en: 'beautiful (masculine)' },
  جميلة: { voc: 'جَمِيلَة', tr: 'jamīla', en: 'beautiful (feminine)' },
  هو: { voc: 'هُوَ', tr: 'huwa', en: 'he' },
  هي: { voc: 'هِيَ', tr: 'hiya', en: 'she' },
  أخي: { voc: 'أَخِي', tr: 'akhī', en: 'my brother' },
  لطيف: { voc: 'لَطِيف', tr: 'laṭīf', en: 'nice, kind' },

  // Alif Baa unit 10: alif maqsura, dagger alif
  على: { voc: 'عَلى', tr: 'ʿalā', en: 'on' },
  إلى: { voc: 'إِلى', tr: 'ilā', en: 'to' },
  مستشفى: { voc: 'مُسْتَشْفى', tr: 'mustashfā', en: 'hospital' },
  لكن: { voc: 'لٰكِنْ', tr: 'lākin', en: 'but' },
  هذه: { voc: 'هٰذِهِ', tr: 'hādhihi', en: 'this (for a feminine word)' },
  الطاولة: { voc: 'الطّاوِلَة', tr: 'aṭ-ṭāwila', en: 'the table' },
  // شكرا جزيلا is the standard way to say thanks very much (TO-41, 40A-06).
  جزيلا: { voc: 'جَزِيلًا', tr: 'jazīlan', en: 'very much (after thanks)' },
  'شكرا جزيلا': { voc: 'شُكْرًا جَزِيلًا', tr: 'shukran jazīlan', en: 'thanks very much' },

  // Al-Kitaab Part One, chapter 1: who you are and where you live
  أسكن: { voc: 'أَسْكُن', tr: 'askun', en: 'I live' },
  تسكن: { voc: 'تَسْكُن', tr: 'taskun', en: 'you live (to a man)' },
  تسكنين: { voc: 'تَسْكُنِين', tr: 'taskunīn', en: 'you live (to a woman)' },
  في: { voc: 'في', tr: 'fī', en: 'in' },
  شيكاغو: { voc: 'شِيكاغُو', tr: 'shīkāghū', en: 'Chicago' },
  واشنطن: { voc: 'واشِنْطُن', tr: 'wāshinṭun', en: 'Washington' },
  مصري: { voc: 'مِصْرِيّ', tr: 'miṣrī', en: 'Egyptian (man)' },
  مصرية: { voc: 'مِصْرِيَّة', tr: 'miṣriyya', en: 'Egyptian (woman)' },
  أمريكي: { voc: 'أَمْرِيكِيّ', tr: 'amrīkī', en: 'American (man)' },
  أمريكية: { voc: 'أَمْرِيكِيَّة', tr: 'amrīkiyya', en: 'American (woman)' },
  جامعة: { voc: 'جامِعَة', tr: 'jāmiʿa', en: 'university' },
  الجامعة: { voc: 'الجامِعَة', tr: 'al-jāmiʿa', en: 'the university' },
  كبيرة: { voc: 'كَبِيرَة', tr: 'kabīra', en: 'big (feminine)' },
  'من|who': { voc: 'مَنْ', tr: 'man', en: 'who' },
  ماذا: { voc: 'مَاذَا', tr: 'mādhā', en: 'what (with a verb)' },

  // Al-Kitaab Part One, chapter 2: family and work
  وحدي: { voc: 'وَحْدِي', tr: 'waḥdī', en: 'alone (by myself)' },
  عائلتي: { voc: 'عائِلَتِي', tr: 'ʿāʾilatī', en: 'my family' },
  أبي: { voc: 'أَبِي', tr: 'abī', en: 'my father' },
  أمي: { voc: 'أُمِّي', tr: 'ummī', en: 'my mother' },
  أختي: { voc: 'أُخْتِي', tr: 'ukhtī', en: 'my sister' },
  أعمل: { voc: 'أَعْمَل', tr: 'aʿmal', en: 'I work' },
  يعمل: { voc: 'يَعْمَل', tr: 'yaʿmal', en: 'he works' },
  بنك: { voc: 'بَنْك', tr: 'bank', en: 'bank' },
  هم: { voc: 'هُم', tr: 'hum', en: 'they' },
  يسكنون: { voc: 'يَسْكُنُون', tr: 'yaskunūn', en: 'they live' },
  نحن: { voc: 'نَحْن', tr: 'naḥn', en: 'we' },
  طلاب: { voc: 'طُلّاب', tr: 'ṭullāb', en: 'students' },
  كاليفورنيا: { voc: 'كالِيفُورْنِيا', tr: 'kālīfūrniyā', en: 'California' },
  مع: { voc: 'مَعَ', tr: 'maʿa', en: 'with' },
  عندي: { voc: 'عِنْدِي', tr: 'ʿindī', en: 'I have' },
  واحد: { voc: 'واحِد', tr: 'wāḥid', en: 'one' },

  // Al-Kitaab Part One, chapter 3: the extended family
  عائلة: { voc: 'عائِلَة', tr: 'ʿāʾila', en: 'family' },
  عمي: { voc: 'عَمِّي', tr: 'ʿammī', en: "my uncle (father's brother)" },
  خالي: { voc: 'خالِي', tr: 'khālī', en: "my uncle (mother's brother)" },
  عمتي: { voc: 'عَمَّتِي', tr: 'ʿammatī', en: "my aunt (father's sister)" },
  خالتي: { voc: 'خالَتِي', tr: 'khālatī', en: "my aunt (mother's sister)" },
  ابن: { voc: 'اِبْن', tr: 'ibn', en: 'son' },
  بنت: { voc: 'بِنْت', tr: 'bint', en: 'daughter, girl' },
  جدي: { voc: 'جَدِّي', tr: 'jaddī', en: 'my grandfather' },
  قديم: { voc: 'قَدِيم', tr: 'qadīm', en: 'old (masculine, for things)' },
  أعمام: { voc: 'أَعْمام', tr: 'aʿmām', en: "uncles (father's brothers)" },
  سبعة: { voc: 'سَبْعَة', tr: 'sabʿa', en: 'seven' },

  // Al-Kitaab Part One, chapter 4: food and drink
  آكل: { voc: 'آكُل', tr: 'ākul', en: 'I eat' },
  تأكل: { voc: 'تَأْكُل', tr: 'taʾkul', en: 'you eat (to a man)' },
  يأكل: { voc: 'يَأْكُل', tr: 'yaʾkul', en: 'he eats' },
  أشرب: { voc: 'أَشْرَب', tr: 'ashrab', en: 'I drink' },
  تشرب: { voc: 'تَشْرَب', tr: 'tashrab', en: 'you drink (to a man)' },
  أحب: { voc: 'أُحِبّ', tr: 'uḥibb', en: 'I like, I love' },
  نحب: { voc: 'نُحِبّ', tr: 'nuḥibb', en: 'we like' },
  الشاي: { voc: 'الشّاي', tr: 'ash-shāy', en: 'tea' },
  القهوة: { voc: 'القَهْوَة', tr: 'al-qahwa', en: 'coffee' },
  الخبز: { voc: 'الخُبْز', tr: 'al-khubz', en: 'bread' },
  الأكل: { voc: 'الأَكْل', tr: 'al-akl', en: 'food' },
  المصري: { voc: 'المِصْرِيّ', tr: 'al-miṣrī', en: 'Egyptian (after a noun with al-)' },
  الفلافل: { voc: 'الفَلافِل', tr: 'al-falāfil', en: 'falafel' },
  كل: { voc: 'كُلّ', tr: 'kull', en: 'every' },
  يوم: { voc: 'يَوْم', tr: 'yawm', en: 'day' },
  مطعم: { voc: 'مَطْعَم', tr: 'maṭʿam', en: 'restaurant' },

  // Al-Kitaab Part One, chapter 5: weather and seasons
  الجو: { voc: 'الجَوّ', tr: 'al-jaww', en: 'the weather' },
  حار: { voc: 'حارّ', tr: 'ḥārr', en: 'hot' },
  بارد: { voc: 'بارِد', tr: 'bārid', en: 'cold' },
  اليوم: { voc: 'اليَوْم', tr: 'al-yawm', en: 'today' },
  الصيف: { voc: 'الصَّيْف', tr: 'aṣ-ṣayf', en: 'summer' },
  الشتاء: { voc: 'الشِّتاء', tr: 'ash-shitāʾ', en: 'winter' },
  // A two-word iḍāfa said on its own reads its first term with its case vowel, on the card too (R-111 F-3).
  'درجة الحرارة': { voc: 'دَرَجَةُ الحَرارَة', tr: 'darajatu l-ḥarāra', en: 'the temperature' },
  عشرون: { voc: 'عِشْرُون', tr: 'ʿishrūn', en: 'twenty' },
  ثلاثون: { voc: 'ثَلاثُون', tr: 'thalāthūn', en: 'thirty' },
  أربعون: { voc: 'أَرْبَعُون', tr: 'arbaʿūn', en: 'forty' },

  // Al-Kitaab Part One, chapter 6: free time, the dual, verbal nouns, why
  القراءة: { voc: 'القِراءَة', tr: 'al-qirāʾa', en: 'reading' },
  الرياضة: { voc: 'الرِّياضَة', tr: 'ar-riyāḍa', en: 'sports' },
  السباحة: { voc: 'السِّباحَة', tr: 'as-sibāḥa', en: 'swimming' },
  السفر: { voc: 'السَّفَر', tr: 'as-safar', en: 'travel' },
  الموسيقى: { voc: 'المُوسِيقى', tr: 'al-mūsīqā', en: 'music' },
  // Said on its own with the case vowel of a phrase alone (R-111 F-3); after في a sentence uses its |gen twin.
  'وقت الفراغ': { voc: 'وَقْتُ الفَراغ', tr: 'waqtu l-farāgh', en: 'free time' },
  'وقت الفراغ|gen': { voc: 'وَقْتِ الفَراغ', tr: 'waqti l-farāgh', en: 'free time' },
  هوايتي: { voc: 'هِوايَتِي', tr: 'hiwāyatī', en: 'my hobby' },
  لماذا: { voc: 'لِماذا', tr: 'limādhā', en: 'why' },
  لأني: { voc: 'لِأَنِّي', tr: 'li-annī', en: 'because I' },
  تدرس: { voc: 'تَدْرُس', tr: 'tadrus', en: 'you study (to a man)' },
  يدرس: { voc: 'يَدْرُس', tr: 'yadrus', en: 'he studies' },
  أختان: { voc: 'أُخْتان', tr: 'ukhtān', en: 'two sisters' },
  أخوان: { voc: 'أَخَوان', tr: 'akhawān', en: 'two brothers' },
  طالبان: { voc: 'طالِبان', tr: 'ṭālibān', en: 'two students' },
  هما: { voc: 'هُما', tr: 'humā', en: 'they (two)' },
  شركة: { voc: 'شَرِكَة', tr: 'sharika', en: 'company' },
  أن: { voc: 'أَنْ', tr: 'an', en: 'to (before a verb)' },

  // Al-Kitaab Part One, chapter 7: the oldest and the youngest
  أكبر: { voc: 'أَكْبَر', tr: 'akbar', en: 'oldest, biggest' },
  أصغر: { voc: 'أَصْغَر', tr: 'aṣghar', en: 'youngest, smallest' },
  أجمل: { voc: 'أَجْمَل', tr: 'ajmal', en: 'most beautiful' },
  إخوتي: { voc: 'إِخْوَتِي', tr: 'ikhwatī', en: 'my brothers and sisters' },
  العالم: { voc: 'العالَم', tr: 'al-ʿālam', en: 'the world' },
  جائع: { voc: 'جائِع', tr: 'jāʾiʿ', en: 'hungry (man)' },
  امتحان: { voc: 'امْتِحان', tr: 'imtiḥān', en: 'exam' },
  غدا: { voc: 'غَدًا', tr: 'ghadan', en: 'tomorrow' },
  'رحمها الله': { voc: 'رَحِمَها اللّٰه', tr: 'raḥimahā llāh', en: 'may God have mercy on her' },

  // Al-Kitaab Part One, chapter 8: studies and the past tense
  درست: { voc: 'دَرَسْتُ', tr: 'darastu', en: 'I studied' },
  'درس|past': { voc: 'دَرَسَ', tr: 'darasa', en: 'he studied' },
  عملت: { voc: 'عَمِلْتُ', tr: 'ʿamiltu', en: 'I worked' },
  سافرت: { voc: 'سافَرْتُ', tr: 'sāfartu', en: 'I traveled' },
  تخرجت: { voc: 'تَخَرَّجْتُ', tr: 'takharrajtu', en: 'I graduated' },
  'ما|not': { voc: 'ما', tr: 'mā', en: 'not (before a past verb)' },
  التجارة: { voc: 'التِّجارَة', tr: 'at-tijāra', en: 'business' },
  الأدب: { voc: 'الأَدَب', tr: 'al-adab', en: 'literature' },
  كلية: { voc: 'كُلِّيَّة', tr: 'kulliyya', en: 'college, faculty' },
  فرنسا: { voc: 'فَرَنْسا', tr: 'faransā', en: 'France' },
  السنة: { voc: 'السَّنَة', tr: 'as-sana', en: 'the year' },
  الماضية: { voc: 'الماضِيَة', tr: 'al-māḍiya', en: 'last, the one just gone (with a feminine word)' },

  // Al-Kitaab Part One, chapter 9: the daily routine and ordinals
  أستيقظ: { voc: 'أَسْتَيْقِظ', tr: 'astayqiẓ', en: 'I wake up' },
  أذهب: { voc: 'أَذْهَب', tr: 'adhhab', en: 'I go' },
  أتناول: { voc: 'أَتَناوَل', tr: 'atanāwal', en: 'I have (a meal)' },
  الفطور: { voc: 'الفُطُور', tr: 'al-fuṭūr', en: 'breakfast' },
  العمل: { voc: 'العَمَل', tr: 'al-ʿamal', en: 'work' },
  الساعة: { voc: 'السّاعَة', tr: 'as-sāʿa', en: "the hour; at ... o'clock with an ordinal" },
  السادسة: { voc: 'السّادِسَة', tr: 'as-sādisa', en: "six (o'clock)" },
  السابعة: { voc: 'السّابِعَة', tr: 'as-sābiʿa', en: "seven (o'clock)" },
  الثامنة: { voc: 'الثّامِنَة', tr: 'ath-thāmina', en: "eight (o'clock)" },
  صباحا: { voc: 'صَباحًا', tr: 'ṣabāḥan', en: 'in the morning' },
  مساء: { voc: 'مَساءً', tr: 'masāʾan', en: 'in the evening' },
  الدرس: { voc: 'الدَّرْس', tr: 'ad-dars', en: 'the lesson' },
  الأول: { voc: 'الأَوَّل', tr: 'al-awwal', en: 'the first' },
  الثاني: { voc: 'الثّانِي', tr: 'ath-thānī', en: 'the second' },
  متى: { voc: 'مَتى', tr: 'matā', en: 'when' },

  // Al-Kitaab Part One, chapter 10: comparing, wanting, and if
  أحسن: { voc: 'أَحْسَن', tr: 'aḥsan', en: 'better' },
  أسهل: { voc: 'أَسْهَل', tr: 'ashal', en: 'easier' },
  الشقة: { voc: 'الشَّقَّة', tr: 'ash-shaqqa', en: 'the apartment' },
  أزور: { voc: 'أَزُور', tr: 'azūr', en: 'I visit' },
  كان: { voc: 'كانَ', tr: 'kāna', en: 'was, is (after if)' },
  جميلا: { voc: 'جَمِيلًا', tr: 'jamīlan', en: 'nice (after كان or a word in -an)' },
  نذهب: { voc: 'نَذْهَب', tr: 'nadhhab', en: 'we go' },
  البحر: { voc: 'البَحْر', tr: 'al-baḥr', en: 'the sea' },

  // Al-Kitaab Part One, chapter 11: friends and relative clauses
  صديقي: { voc: 'صَدِيقِي', tr: 'ṣadīqī', en: 'my friend (a man)' },
  صديقتي: { voc: 'صَدِيقَتِي', tr: 'ṣadīqatī', en: 'my friend (a woman)' },
  الذي: { voc: 'الَّذِي', tr: 'alladhī', en: 'who, that (masculine)' },
  التي: { voc: 'الَّتِي', tr: 'allatī', en: 'who, that (feminine)' },
  قال: { voc: 'قالَ', tr: 'qāla', en: 'he said' },
  قالت: { voc: 'قالَتْ', tr: 'qālat', en: 'she said' },
  يقول: { voc: 'يَقُول', tr: 'yaqūl', en: 'he says' },
  أشعر: { voc: 'أَشْعُر', tr: 'ashʿur', en: 'I feel' },
  بالسعادة: { voc: 'بِالسَّعادَة', tr: 'bi-s-saʿāda', en: 'with happiness (in "I feel happy")' },
  أحيانا: { voc: 'أَحْيانًا', tr: 'aḥyānan', en: 'sometimes' },
  يسكن: { voc: 'يَسْكُن', tr: 'yaskun', en: 'he lives' },
  'تسكن|she': { voc: 'تَسْكُن', tr: 'taskun', en: 'she lives' },
  أعرف: { voc: 'أَعْرِف', tr: 'aʿrif', en: 'I know' },
  الطالبة: { voc: 'الطّالِبَة', tr: 'aṭ-ṭāliba', en: 'the student (woman)' },
  معي: { voc: 'مَعِي', tr: 'maʿī', en: 'with me' },

  // Al-Kitaab Part One, chapter 12: the future and لن
  سأسافر: { voc: 'سَأُسافِر', tr: 'sa-usāfir', en: 'I will travel' },
  سأدرس: { voc: 'سَأَدْرُس', tr: 'sa-adrus', en: 'I will study' },
  سوف: { voc: 'سَوْفَ', tr: 'sawfa', en: 'will' },
  لن: { voc: 'لَنْ', tr: 'lan', en: 'will not' },
  أسافر: { voc: 'أُسافِر', tr: 'usāfir', en: 'I travel' },
  القرار: { voc: 'القَرار', tr: 'al-qarār', en: 'the decision' },
  صعب: { voc: 'صَعْب', tr: 'ṣaʿb', en: 'hard, difficult (masculine)' },
  منحة: { voc: 'مِنْحَة', tr: 'minḥa', en: 'scholarship' },
  'السنة القادمة': {
    voc: 'السَّنَةَ القادِمَة',
    tr: 'as-sanata l-qādima',
    en: 'next year',
    cite: { tr: 'as-sana al-qādima', voc: 'السَّنَة القادِمَة' },
  },

  // Al-Kitaab Part One, chapter 13: لم and saying that
  لم: { voc: 'لَمْ', tr: 'lam', en: 'did not' },
  أدرس: { voc: 'أَدْرُس', tr: 'adrus', en: 'I study' },
  'أن|that': { voc: 'أَنَّ', tr: 'anna', en: 'that' },
  إن: { voc: 'إِنَّ', tr: 'inna', en: 'that (after قال)' },
  قررت: { voc: 'قَرَّرْتُ', tr: 'qarrartu', en: 'I decided' },
  أبقى: { voc: 'أَبْقى', tr: 'abqā', en: 'I stay' },
  هنا: { voc: 'هُنا', tr: 'hunā', en: 'here' },
  أظن: { voc: 'أَظُنّ', tr: 'aẓunn', en: 'I think' },
  الحياة: { voc: 'الحَياة', tr: 'al-ḥayāh', en: 'life' },

  // Joined forms used in the full sentences
  وأسكن: { voc: 'وَأَسْكُن', tr: 'wa-askun', en: 'and I live' },
  وعائلة: { voc: 'وَعائِلَة', tr: 'wa-ʿāʾila', en: 'and the family of' },
  لأن: { voc: 'لِأَنَّ', tr: 'li-anna', en: 'because' },
  والسباحة: { voc: 'وَالسِّباحَة', tr: 'wa-s-sibāḥa', en: 'and swimming' },
  وأذهب: { voc: 'وَأَذْهَب', tr: 'wa-adhhab', en: 'and I go' },

  // Vocabulary files (vocab-*.ts) are spread in here, one line each.
  ...VOCAB_AK1B,
  ...VOCAB_AK1A,
  ...VOCAB_AK2A,
  ...VOCAB_AK2B,
  ...VOCAB_AK3A,
  ...VOCAB_AK3B,
};

/** The written form of a key (drops the "|f" marker). */
export const written = (key: string) => key.split('|')[0];

export function entry(key: string): VocabEntry {
  const e = VOCAB[key];
  if (!e) throw new Error(`Unknown vocabulary key: ${key}`);
  return e;
}
