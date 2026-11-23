import { AR_FONT } from '../core/fonts';
import type { ScriptConfig } from './types';

export const arabic: ScriptConfig = {
  id: 'arabic',
  lang: 'ar',
  dir: 'rtl',
  font: AR_FONT,
  metrics: {
    // أ is here so the hamza above a tall alif never runs off the top of the pad.
    ascender: 'الكطأ',
    descender: 'يجعنموقس',
    body: 'سش',
  },
  confusables: [
    ['ب', 'ت', 'ث'],
    ['ج', 'ح', 'خ'],
    ['د', 'ذ'],
    ['ر', 'ز'],
    ['س', 'ش'],
    ['ص', 'ض'],
    ['ط', 'ظ'],
    ['ع', 'غ'],
    ['ف', 'ق'],
  ],
  flow: 'rtl',
  marginSide: 'right',
  checkDots: true,
};

/** Display names used in feedback, e.g. "This looks more like ث (thāʾ)". */
export const ARABIC_LETTER_NAMES: Record<string, string> = {
  ا: 'alif',
  ب: 'bāʾ',
  ت: 'tāʾ',
  ث: 'thāʾ',
  ج: 'jīm',
  ح: 'ḥāʾ',
  خ: 'khāʾ',
  د: 'dāl',
  ذ: 'dhāl',
  ر: 'rāʾ',
  ز: 'zāy',
  س: 'sīn',
  ش: 'shīn',
  ص: 'ṣād',
  ض: 'ḍād',
  ط: 'ṭāʾ',
  ظ: 'ẓāʾ',
  ع: 'ʿayn',
  غ: 'ghayn',
  ف: 'fāʾ',
  ق: 'qāf',
  ك: 'kāf',
  ل: 'lām',
  م: 'mīm',
  ن: 'nūn',
  ه: 'hāʾ',
  و: 'wāw',
  ي: 'yāʾ',
};
