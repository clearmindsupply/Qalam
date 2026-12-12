import { VOCAB } from './src/course/vocab';
for (const k of ['السلام عليكم', 'الحمد لله', 'شكرا', 'كيف حالك|f', 'بيت', 'مطبخ', 'كتاب', 'كلب']) console.log(k, k in VOCAB ? JSON.stringify(VOCAB[k]) : 'MISSING');
