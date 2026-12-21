import type { VocabEntry } from './vocab';

/**
 * Vocabulary added for Al-Kitaab Part One chapters 6 to 13 (program PATH, TO-08). Keys follow
 * vocab.ts: the word as written, no vowel marks; a "|" suffix marks a second word written the
 * same way. Words already in vocab.ts are reused, not redefined here.
 */
export const VOCAB_AK1B: Record<string, VocabEntry> = {
  // Chapter 6: free time, the dual, verbal nouns, why
  معيد: { voc: 'مُعِيد', tr: 'muʿīd', en: 'teaching assistant (man)' },
  الرسم: { voc: 'الرَّسْم', tr: 'ar-rasm', en: 'drawing' },
  الطبخ: { voc: 'الطَّبْخ', tr: 'aṭ-ṭabkh', en: 'cooking' },
  // Said on its own with its first term's case vowel (R-111 F-3); as an object, said() or كرة القدم|acc gives كُرَةَ.
  'كرة القدم': { voc: 'كُرَةُ القَدَم', tr: 'kuratu l-qadam', en: 'soccer' },
  ألعب: { voc: 'أَلْعَب', tr: 'alʿab', en: 'I play' },
  أشاهد: { voc: 'أُشاهِد', tr: 'ushāhid', en: 'I watch' },
  الأفلام: { voc: 'الأَفْلام', tr: 'al-aflām', en: 'films, movies' },
  ساعتين: { voc: 'ساعَتَيْن', tr: 'sāʿatayn', en: 'two hours, for two hours' },
  أقرأ: { voc: 'أَقْرَأ', tr: 'aqraʾ', en: 'I read' },

  // Chapter 7: the superlative, family, and school exams
  أهم: { voc: 'أَهَمّ', tr: 'ahamm', en: 'most important' },
  أعلى: { voc: 'أَعْلى', tr: 'aʿlā', en: 'highest' },
  أذكى: { voc: 'أَذْكى', tr: 'adhkā', en: 'smartest' },
  أصعب: { voc: 'أَصْعَب', tr: 'aṣʿab', en: 'hardest' },
  'الثانوية العامة': { voc: 'الثّانَوِيَّة العامَّة', tr: 'ath-thānawiyya l-ʿāmma', en: 'the general secondary certificate (Egypt)' },
  المدرسة: { voc: 'المَدْرَسَة', tr: 'al-madrasa', en: 'school' },
  الأخيرة: { voc: 'الأَخِيرَة', tr: 'al-akhīra', en: 'final (with a feminine word)' },
  الامتحان: { voc: 'الامْتِحان', tr: 'al-imtiḥān', en: 'the exam' },
  درجات: { voc: 'دَرَجات', tr: 'darajāt', en: 'grades, marks' },
  مهم: { voc: 'مُهِمّ', tr: 'muhimm', en: 'important (masculine)' },
  جدتي: { voc: 'جَدَّتِي', tr: 'jaddatī', en: 'my grandmother' },
  أذاكر: { voc: 'أُذاكِر', tr: 'udhākir', en: 'I study (for exams)' },

  // Chapter 8: studies, majors, and the future
  الدراسة: { voc: 'الدِّراسَة', tr: 'ad-dirāsa', en: 'studying, studies' },
  المستقبل: { voc: 'المُسْتَقْبَل', tr: 'al-mustaqbal', en: 'the future' },
  الاقتصاد: { voc: 'الاقْتِصاد', tr: 'al-iqtiṣād', en: 'economics' },
  الهندسة: { voc: 'الهَنْدَسَة', tr: 'al-handasa', en: 'engineering' },
  الطب: { voc: 'الطِّبّ', tr: 'aṭ-ṭibb', en: 'medicine' },
  القاموس: { voc: 'القامُوس', tr: 'al-qāmūs', en: 'the dictionary' },
  وظيفة: { voc: 'وَظِيفَة', tr: 'waẓīfa', en: 'job' },
  تخصصي: { voc: 'تَخَصُّصِي', tr: 'takhaṣṣuṣī', en: 'my major' },
  قرأت: { voc: 'قَرَأْتُ', tr: 'qaraʾtu', en: 'I read (in the past)' },
  جيدة: { voc: 'جَيِّدَة', tr: 'jayyida', en: 'good (feminine)' },
  'تدرس|she': { voc: 'تَدْرُس', tr: 'tadrus', en: 'she studies' },
  أستعمل: { voc: 'أَسْتَعْمِل', tr: 'astaʿmil', en: 'I use' },

  // Chapter 9: the daily routine
  أنام: { voc: 'أَنام', tr: 'anām', en: 'I sleep' },
  أعود: { voc: 'أَعُود', tr: 'aʿūd', en: 'I come back' },
  العشاء: { voc: 'العَشاء', tr: 'al-ʿashāʾ', en: 'dinner' },
  النصف: { voc: 'النِّصْف', tr: 'an-niṣf', en: 'half' },
  والنصف: { voc: 'وَالنِّصْف', tr: 'wa-n-niṣf', en: 'and a half (half past)' },
  التاسعة: { voc: 'التّاسِعَة', tr: 'at-tāsiʿa', en: "nine (o'clock)" },
  عادة: { voc: 'عادَةً', tr: 'ʿādatan', en: 'usually' },
  دائما: { voc: 'دائِمًا', tr: 'dāʾiman', en: 'always' },

  // Chapter 10: the family home
  أوسع: { voc: 'أَوْسَع', tr: 'awsaʿ', en: 'roomier, wider' },
  أقرب: { voc: 'أَقْرَب', tr: 'aqrab', en: 'closer, nearer' },
  غرفة: { voc: 'غُرْفَة', tr: 'ghurfa', en: 'room' },
  الغرفة: { voc: 'الغُرْفَة', tr: 'al-ghurfa', en: 'the room' },
  غرف: { voc: 'غُرَف', tr: 'ghuraf', en: 'rooms' },
  المطبخ: { voc: 'المَطْبَخ', tr: 'al-maṭbakh', en: 'the kitchen' },
  الحديقة: { voc: 'الحَدِيقَة', tr: 'al-ḥadīqa', en: 'the garden' },
  الحمام: { voc: 'الحَمّام', tr: 'al-ḥammām', en: 'the bathroom' },
  لو: { voc: 'لَوْ', tr: 'law', en: 'if (for something not real)' },
  أفضل: { voc: 'أُفَضِّل', tr: 'ufaḍḍil', en: 'I prefer' },
  نسكن: { voc: 'نَسْكُن', tr: 'naskun', en: 'we live' },

  // Chapter 11: friends and feeling shy
  خجول: { voc: 'خَجُول', tr: 'khajūl', en: 'shy' },
  الخجل: { voc: 'الخَجَل', tr: 'al-khajal', en: 'shyness' },
  بالخجل: { voc: 'بِالخَجَل', tr: 'bi-l-khajal', en: 'with shyness (in "I feel shy")' },
  الناس: { voc: 'النّاس', tr: 'an-nās', en: 'people' },
  يتكلم: { voc: 'يَتَكَلَّم', tr: 'yatakallam', en: 'he talks, he speaks' },
  كثيرا: { voc: 'كَثِيرًا', tr: 'kathīran', en: 'a lot' },
  زميل: { voc: 'زَمِيل', tr: 'zamīl', en: 'classmate, colleague' },
  أصدقاء: { voc: 'أَصْدِقاء', tr: 'aṣdiqāʾ', en: 'friends' },
  الصداقة: { voc: 'الصَّداقَة', tr: 'aṣ-ṣadāqa', en: 'friendship' },
  مهمة: { voc: 'مُهِمَّة', tr: 'muhimma', en: 'important (feminine)' },

  // Chapter 12: a hard decision and the future
  فرصة: { voc: 'فُرْصَة', tr: 'furṣa', en: 'chance, opportunity' },
  أترك: { voc: 'أَتْرُك', tr: 'atruk', en: 'I leave' },
  سأترك: { voc: 'سَأَتْرُك', tr: 'sa-atruk', en: 'I will leave' },
  سنتين: { voc: 'سَنَتَيْن', tr: 'sanatayn', en: 'two years, for two years' },
  خائفة: { voc: 'خائِفَة', tr: 'khāʾifa', en: 'afraid, worried (woman)' },
  ستبقى: { voc: 'سَتَبْقى', tr: 'sa-tabqā', en: 'she will stay' },
  مبروك: { voc: 'مَبْرُوك', tr: 'mabrūk', en: 'congratulations' },
  عملي: { voc: 'عَمَلِي', tr: 'ʿamalī', en: 'my job, my work' },
  رأي: { voc: 'رَأْي', tr: 'raʾy', en: 'opinion' },
  أفكر: { voc: 'أُفَكِّر', tr: 'ufakkir', en: 'I think (about)' },

  // Chapter 13: why I stayed
  بقيت: { voc: 'بَقِيتُ', tr: 'baqītu', en: 'I stayed' },
  وجدت: { voc: 'وَجَدْتُ', tr: 'wajadtu', en: 'I found' },
  أجد: { voc: 'أَجِد', tr: 'ajid', en: 'I find' },
  أشتاق: { voc: 'أَشْتاق', tr: 'ashtāq', en: 'I miss (with إلى)' },
  أعتقد: { voc: 'أَعْتَقِد', tr: 'aʿtaqid', en: 'I believe' },
  سهلة: { voc: 'سَهْلَة', tr: 'sahla', en: 'easy (feminine)' },
  الغربة: { voc: 'الغُرْبَة', tr: 'al-ghurba', en: 'living far from home' },
  بلدي: { voc: 'بَلَدِي', tr: 'baladī', en: 'my country' },
  أرجع: { voc: 'أَرْجِع', tr: 'arjiʿ', en: 'I go back' },
  تعلمت: { voc: 'تَعَلَّمْتُ', tr: 'taʿallamtu', en: 'I learned' },
  أصدقائي: { voc: 'أَصْدِقائِي', tr: 'aṣdiqāʾī', en: 'my friends' },
  عملا: { voc: 'عَمَلًا', tr: 'ʿamalan', en: 'work, a job (after a verb)' },
  بعد: { voc: 'بَعْدَ', tr: 'baʿda', en: 'after' },
};
