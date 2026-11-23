/**
 * Course vocabulary. Keys are the word or phrase as it is written (no vowel marks, no
 * punctuation). A key ending in "|f" is the form used when speaking to a woman; it is
 * written the same way but pronounced differently.
 *
 * voc: fully vowelled, used for speech and shown to learners
 * tr:  transliteration
 * en:  meaning
 */
export interface VocabEntry {
  voc: string;
  tr: string;
  en: string;
}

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
  قليلا: { voc: 'قَليلًا', tr: 'qalīlan', en: 'a little' },
  'أفهم قليلا': { voc: 'أَفْهَمُ قَليلًا', tr: 'afhamu qalīlan', en: 'I understand a little' },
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
};

/** The written form of a key (drops the "|f" marker). */
export const written = (key: string) => key.split('|')[0];

export function entry(key: string): VocabEntry {
  const e = VOCAB[key];
  if (!e) throw new Error(`Unknown vocabulary key: ${key}`);
  return e;
}
