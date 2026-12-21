import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import type { WordBankExercise } from '../exercises/types';
import { WordBank } from '../exercises/WordBank';
import { MODULES } from '.';
import { answerTr } from './build';

/**
 * R-111 (TO-41F C): the word bank's Answer row gives the transliteration of the sentence as it is spoken
 * after Check (qad yaktubu l-kātib), built from that spoken sentence, not each tile's own side by side
 * (qad yaktub al-kātib). The row's Arabic, meaning and speech are unchanged.
 */

vi.mock('../audio/sfx', () => ({ sfx: () => {} }));
vi.mock('../audio/speech', async (orig) => ({
  ...(await orig<typeof import('../audio/speech')>()),
  sayChoice: () => false,
  sayClosing: () => false,
}));
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
// jsdom has no layout: the bank brings its line into view on a miss.
Element.prototype.scrollIntoView ??= () => {};

const ALL = MODULES.flatMap((m) => m.lessons);
const banks = ALL.flatMap((l) =>
  Object.entries(l.parts).flatMap(([part, exs]) =>
    (exs ?? []).flatMap((ex, i) => (ex.kind === 'wordbank' && ex.answerLang === 'ar' ? [{ where: `${l.id} ${part} ${i + 1}`, ex }] : [])),
  ),
);
const bank = (where: string) => banks.find((b) => b.where === where)!.ex;

describe('R-111: the word bank Answer row’s transliteration follows what is spoken', () => {
  it('reads each word with the vowel the sentence gives it, and runs the article on after a vowel', () => {
    expect(bank('ak3-l1 drag 3').answerSay).toBe('قَدْ يَكْتُبُ الكاتِب رِوايَة في عِدَّةِ سَنَوات');
    expect(answerTr(bank('ak3-l1 drag 3'))).toBe('qad yaktubu l-kātib riwāya fī ʿiddati sanawāt');
    expect(answerTr(bank('m1-l3 drag 5'))).toBe('atakallamu l-injilīziyya');
    expect(answerTr(bank('ak1-c3 drag 2'))).toBe('ʿāʾilatu abī kabīra');
    // The subjunctive fatha on a verb in ī, and a sentence said as one phrase of the vocabulary.
    expect(answerTr(bank('ak2-l4 together 3'))).toBe('urīd an ashtariya hadiyya li-ummī');
    expect(answerTr(bank('m1-l2 drag 3'))).toBe('mā smuk');
  });

  it('every Arabic word bank has one, and it agrees with the Copy and Trace prompts that say the same sentence', () => {
    expect(banks.length).toBeGreaterThan(150);
    expect(banks.filter(({ ex }) => !answerTr(ex)).map((b) => b.where)).toEqual([]);
    const prompts = new Map<string, string>();
    for (const l of ALL)
      for (const exs of Object.values(l.parts))
        for (const ex of exs ?? []) {
          if (ex.kind !== 'write' || (ex.mode !== 'copy' && ex.mode !== 'trace') || !ex.say) continue;
          const tr = /\(([^()]*)\)\.$/.exec(ex.prompt)?.[1];
          if (tr) prompts.set(ex.say, tr);
        }
    let compared = 0;
    for (const { where, ex } of banks) {
      const tr = prompts.get(ex.answerSay!);
      if (!tr) continue;
      compared++;
      expect(answerTr(ex), where).toBe(tr);
    }
    expect(compared).toBeGreaterThan(10);
  });

  it('is what the Answer row shows after a wrong build, and what its speak button names', () => {
    const ex: WordBankExercise = bank('ak3-l1 drag 3');
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);
    act(() => root.render(createElement(WordBank, { ex, onDone: () => {} })));
    // Build the answer with its first two words swapped, then Check.
    const tile = (text: string) => [...host.querySelectorAll<HTMLButtonElement>('.bank button.tile')].find((b) => b.textContent === text)!;
    const words = [...ex.answers[0]];
    [words[0], words[1]] = [words[1], words[0]];
    for (const w of words) act(() => tile(w).click());
    act(() => [...host.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === 'Check')!.click());
    const row = host.querySelector('.slip-row.is-answer')!;
    expect(row.querySelector('.tr')?.textContent).toBe('qad yaktubu l-kātib riwāya fī ʿiddati sanawāt');
    expect(row.querySelector('button')?.getAttribute('aria-label')).toBe('Hear qad yaktubu l-kātib riwāya fī ʿiddati sanawāt');
    expect(row.textContent).toContain(ex.answers[0].join(' '));
    act(() => root.unmount());
    host.remove();
  });
});
