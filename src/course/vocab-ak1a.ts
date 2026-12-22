import type { VocabEntry } from './vocab';

/**
 * Vocabulary for Alif Baa unit 1 (src/course/alifbaa.ts) and Al-Kitaab Part One chapters 1 to 5
 * (src/course/alkitaab1a.ts). Same rules as vocab.ts: the key is the written form, `voc` the
 * vowelled citation form. Words and glosses were chosen for Qalam's own lessons, not taken from
 * the book.
 */
export const VOCAB_AK1A: Record<string, VocabEntry> = {
  // Alif Baa unit 1: words written with the long vowels alone
  يا: { voc: 'يا', tr: 'yā', en: 'O (before a name, to call someone)' },
  واو: { voc: 'وَاو', tr: 'wāw', en: 'wāw (the letter)' },

  // Part One, chapter 1: who you are and where you live
  تدرسين: { voc: 'تَدْرُسِين', tr: 'tadrusīn', en: 'you study (to a woman)' },
  التاريخ: { voc: 'التّارِيخ', tr: 'at-tārīkh', en: 'history' },
  الأمريكي: { voc: 'الأَمْرِيكِيّ', tr: 'al-amrīkī', en: 'American (after a noun with al-)' },
  مغربي: { voc: 'مَغْرِبِيّ', tr: 'maghribī', en: 'Moroccan (man)' },
  مغربية: { voc: 'مَغْرِبِيَّة', tr: 'maghribiyya', en: 'Moroccan (woman)' },
  اسمها: { voc: 'اِسْمُها', tr: 'ismuhā', en: 'her name' },
  زميلتي: { voc: 'زَمِيلَتِي', tr: 'zamīlatī', en: 'my classmate (a woman)' },
  شارع: { voc: 'شارِع', tr: 'shāriʿ', en: 'street' },

  // Part One, chapter 2: living alone, housework, plurals
  إخوة: { voc: 'إِخْوَة', tr: 'ikhwa', en: 'brothers and sisters' },
  يعملون: { voc: 'يَعْمَلُون', tr: 'yaʿmalūn', en: 'they work' },
  أنتم: { voc: 'أَنْتُم', tr: 'antum', en: 'you (plural)' },
  أنظف: { voc: 'أُنَظِّف', tr: 'unaẓẓif', en: 'I clean' },
  أغسل: { voc: 'أَغْسِل', tr: 'aghsil', en: 'I wash' },
  الملابس: { voc: 'المَلابِس', tr: 'al-malābis', en: 'the clothes' },
  مهندسون: { voc: 'مُهَنْدِسُون', tr: 'muhandisūn', en: 'engineers' },

  // Part One, chapter 3: the extended family, plurals and possessives
  متزوج: { voc: 'مُتَزَوِّج', tr: 'mutazawwij', en: 'married (man)' },
  زوجته: { voc: 'زَوْجَتُه', tr: 'zawjatuh', en: 'his wife' },
  عنده: { voc: 'عِنْدَه', tr: 'ʿindah', en: 'he has' },
  خمسة: { voc: 'خَمْسَة', tr: 'khamsa', en: 'five' },
  أولاد: { voc: 'أَوْلاد', tr: 'awlād', en: 'children, boys' },
  بنات: { voc: 'بَنات', tr: 'banāt', en: 'daughters, girls' },
  طالبات: { voc: 'طالِبات', tr: 'ṭālibāt', en: 'students (women)' },
  عمات: { voc: 'عَمّات', tr: 'ʿammāt', en: "aunts (father's sisters)" },

  // Part One, chapter 4: Arab food, the present tense, names
  الغداء: { voc: 'الغَداء', tr: 'al-ghadāʾ', en: 'lunch' },
  الأرز: { voc: 'الأَرُزّ', tr: 'al-aruzz', en: 'rice' },
  الدجاج: { voc: 'الدَّجاج', tr: 'ad-dajāj', en: 'chicken' },
  الحمص: { voc: 'الحِمِّص', tr: 'al-ḥimmiṣ', en: 'hummus' },
  تأكلين: { voc: 'تَأْكُلِين', tr: 'taʾkulīn', en: 'you eat (to a woman)' },
  أطبخ: { voc: 'أَطْبُخ', tr: 'aṭbukh', en: 'I cook' },
  اسمه: { voc: 'اِسْمُه', tr: 'ismuh', en: 'his name' },
  أعرفه: { voc: 'أَعْرِفُه', tr: 'aʿrifuh', en: 'I know him' },
  أتذكر: { voc: 'أَتَذَكَّر', tr: 'atadhakkar', en: 'I remember' },

  // Part One, chapter 5: seasons, this and that, tens, adverbs with -an
  الربيع: { voc: 'الرَّبِيع', tr: 'ar-rabīʿ', en: 'spring' },
  الخريف: { voc: 'الخَرِيف', tr: 'al-kharīf', en: 'autumn, fall' },
  فصل: { voc: 'فَصْل', tr: 'faṣl', en: 'season, chapter' },
  معتدل: { voc: 'مُعْتَدِل', tr: 'muʿtadil', en: 'mild' },
  ذلك: { voc: 'ذٰلِكَ', tr: 'dhālika', en: 'that (for a masculine word)' },
  تلك: { voc: 'تِلْكَ', tr: 'tilka', en: 'that (for a feminine word)' },
  خمسون: { voc: 'خَمْسُون', tr: 'khamsūn', en: 'fifty' },
  'إحدى عشرة': { voc: 'إِحْدى عَشْرَة', tr: 'iḥdā ʿashra', en: 'eleven (with a feminine word)' },
  'خمس عشرة': { voc: 'خَمْسَ عَشْرَة', tr: 'khamsa ʿashra', en: 'fifteen (with a feminine word)' },
  'خمس وعشرون': { voc: 'خَمْسٌ وَعِشْرُون', tr: 'khamsun wa-ʿishrūn', en: 'twenty-five (with a feminine word)' },
  الصحراء: { voc: 'الصَّحْراء', tr: 'aṣ-ṣaḥrāʾ', en: 'the desert' },
  صيفا: { voc: 'صَيْفًا', tr: 'ṣayfan', en: 'in summer' },
  شتاء: { voc: 'شِتاءً', tr: 'shitāʾan', en: 'in winter' },
  الثلج: { voc: 'الثَّلْج', tr: 'ath-thalj', en: 'snow' },
  المطر: { voc: 'المَطَر', tr: 'al-maṭar', en: 'rain' },
  شيئا: { voc: 'شَيْئًا', tr: 'shayʾan', en: 'something (as an object)' },
  باردا: { voc: 'بارِدًا', tr: 'bāridan', en: 'cold (after شيئا)' },
  المدينة: { voc: 'المَدِينَة', tr: 'al-madīna', en: 'the city' },
};
