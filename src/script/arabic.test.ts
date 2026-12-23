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

describe('arabic.bareSeats: the hamza and madda off their seats, for Show me (TO-53 item A)', () => {
  it('writes each seat as its bare letter, one letter for one', () => {
    expect(arabic.bareSeats('أنا')).toBe('انا');
    expect(arabic.bareSeats('إلى')).toBe('الى');
    expect(arabic.bareSeats('آلاف')).toBe('الاف');
    expect(arabic.bareSeats('سؤال')).toBe('سوال');
    expect(arabic.bareSeats('رئيس')).toBe('رىيس');
    expect(arabic.bareSeats('وأسكن في واشنطن')).toBe('واسكن في واشنطن');
    for (const w of ['أمريكية', 'المسؤول', 'هيئة']) expect(arabic.bareSeats(w)).toHaveLength(w.length);
  });

  it('leaves a word with no seat, and the hamza on the line, as they are', () => {
    for (const w of ['من', 'كتاب', 'سماء', 'جزء', 'شيء']) expect(arabic.bareSeats(w)).toBe(w);
  });
});
