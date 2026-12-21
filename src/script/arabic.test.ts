import { describe, expect, it } from 'vitest';
import { arabic } from './arabic';

describe('arabic.finalPiece: a one-letter last piece after a letter that does not join, and the piece before it (TO-42A fix round 2)', () => {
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

  it('gives null when the last piece has two letters or more, or the word is one piece', () => {
    expect(['أنا', 'الحديقة', 'أنت', 'أخذ', 'لا', 'من', 'و', 'زيد'].map(arabic.finalPiece)).toEqual(Array(8).fill(null));
  });

  it('keeps harakat with their letter', () => {
    expect(arabic.finalPiece('هَذَا')).toEqual({ piece: 'ا', before: 'هَذَ' });
    expect(arabic.finalPiece('دَرْسٌ')).toEqual({ piece: 'سٌ', before: 'رْ' });
  });
});
