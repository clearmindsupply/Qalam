import { describe, expect, it } from 'vitest';
import { arabic } from './arabic';

describe('arabic.finalPiece: the last piece of a word and the piece before it (TO-42A fix round 2)', () => {
  it('gives the last piece and the piece before it', () => {
    expect(arabic.finalPiece('هذا')).toEqual({ piece: 'ا', before: 'هذ' });
    expect(arabic.finalPiece('جدا')).toEqual({ piece: 'ا', before: 'جد' });
    expect(arabic.finalPiece('بعيدا')).toEqual({ piece: 'ا', before: 'بعيد' });
    expect(arabic.finalPiece('جريدة')).toEqual({ piece: 'ة', before: 'يد' });
    expect(arabic.finalPiece('يستخدم')).toEqual({ piece: 'م', before: 'يستخد' });
    expect(arabic.finalPiece('والمستشفيات')).toEqual({ piece: 'ت', before: 'لمستشفيا' });
    expect(arabic.finalPiece('آدم')).toEqual({ piece: 'م', before: 'د' });
    expect(arabic.finalPiece('أولاد')).toEqual({ piece: 'د', before: 'لا' });
  });

  it('gives a last piece of several letters too', () => {
    expect(arabic.finalPiece('أنا')).toEqual({ piece: 'نا', before: 'أ' });
    expect(arabic.finalPiece('الحديقة')).toEqual({ piece: 'يقة', before: 'لحد' });
    expect(arabic.finalPiece('أنت')).toEqual({ piece: 'نت', before: 'أ' });
    expect(arabic.finalPiece('أخذ')).toEqual({ piece: 'خذ', before: 'أ' });
  });

  it('gives null for a word of one piece, and keeps harakat with their letter', () => {
    expect(['لا', 'من', 'و', 'في'].map(arabic.finalPiece)).toEqual([null, null, null, null]);
    expect(arabic.finalPiece('هَذَا')).toEqual({ piece: 'ا', before: 'هَذَ' });
    expect(arabic.finalPiece('دَرْسٌ')).toEqual({ piece: 'سٌ', before: 'رْ' });
  });
});
