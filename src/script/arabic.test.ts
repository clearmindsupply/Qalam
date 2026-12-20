import { describe, expect, it } from 'vitest';
import { arabic } from './arabic';

const ZWJ = '\u200D';

describe('arabic.starts: the ways a word can be left unfinished (TO-42A fix round 1, F-1)', () => {
  it('gives every start, longest first, a joining letter followed by a zero-width joiner so it keeps its form', () => {
    expect(arabic.starts('هذا')).toEqual([`هذ`, `ه${ZWJ}`]);
    expect(arabic.starts('آدم')).toEqual(['آد', 'آ']);
    expect(arabic.starts('مدرسة')).toEqual([`مدرس${ZWJ}`, 'مدر', `مد`, `م${ZWJ}`]);
    expect(arabic.starts('جدا')).toEqual(['جد', `ج${ZWJ}`]);
  });

  it('keeps harakat with their letter and gives nothing for one letter', () => {
    expect(arabic.starts('مِنْ')).toEqual([`مِ${ZWJ}`]);
    expect(arabic.starts('و')).toEqual([]);
    expect(arabic.starts('لا')).toEqual([`ل${ZWJ}`]);
  });
});
