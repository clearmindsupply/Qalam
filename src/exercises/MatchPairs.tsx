import { useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../audio/sfx';
import { sayChoice } from '../audio/speech';
import { shuffle } from '../core/geom';
import { useDragEngine } from '../dnd/useDragEngine';
import { useFlip } from '../dnd/useFlip';
import { matchNote, type Bit } from './explain';
import { Bits } from './ExplainSlip';
import { isSoundCard } from './match';
import { matchOffersShowAnswer, matchReported, type Reward } from './tries';
import type { MatchExercise } from './types';
import { CheckBar } from './ui';
import { rewardWords, XpPop } from './XpPop';

interface Card {
  id: string;
  text: string;
  /** Vowelled form for speech, when the exercise gives one */
  say?: string;
  pair: number;
  side: 'a' | 'b';
}

/**
 * Tap one card on each side, or drag a card onto its partner. Match is the one exception to the
 * retry count (R-55): matching goes on after a mistake, each mistake says what both cards are, and
 * from the second mistake Show answer is offered. The first mistake already makes the item a miss.
 */
export function MatchPairs({
  ex,
  onDone,
  onAnswer,
}: {
  ex: MatchExercise;
  onDone: (ok: boolean) => void;
  /** Called once, when the board is complete: returns what it earned */
  onAnswer?: (ok: boolean) => Reward | null;
}) {
  const left = useMemo<Card[]>(
    () => shuffle(ex.pairs.map((p, i) => ({ id: `a${i}`, text: p.a, say: p.say, pair: i, side: 'a' as const }))),
    [ex],
  );
  const right = useMemo<Card[]>(() => shuffle(ex.pairs.map((p, i) => ({ id: `b${i}`, text: p.b, pair: i, side: 'b' as const }))), [ex]);
  const byId = useMemo(() => new Map([...left, ...right].map((c) => [c.id, c])), [left, right]);
  const [selected, setSelected] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [flash, setFlash] = useState<{ ids: string[]; kind: 'good' | 'bad' } | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  /** The note on the last mistake */
  const [note, setNote] = useState<Bit[] | null>(null);
  /** The pairs Show answer matched */
  const [shown, setShown] = useState<Set<number>>(new Set());
  const [lastPair, setLastPair] = useState<number | null>(null);
  const [reward, setReward] = useState<Reward | null>(null);
  const [pop, setPop] = useState(false);
  const answered = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const cardEls = useRef(new Map<string, HTMLElement>());
  const flip = useFlip(root);
  const done = matched.size === ex.pairs.length;

  // The board is complete (by matching or by Show answer): the item is decided, once.
  useEffect(() => {
    if (!done || answered.current) return;
    answered.current = true;
    const ok = matchReported(mistakes);
    const r = onAnswer?.(ok) ?? null;
    setReward(r);
    if (ok && r && r.xp > 0 && r.pop !== false) setPop(true);
  }, [done, mistakes, onAnswer]);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 450);
    return () => clearTimeout(t);
  }, [flash]);

  // A card that says how its pair sounds is not read out (a letter's sound, a transliteration).
  const voice = (c: Card) => (c.side === 'b' && isSoundCard(ex, c.pair) ? false : sayChoice(c.text, c.say));

  const attempt = (x: string, y: string) => {
    const a = byId.get(x)!,
      b = byId.get(y)!;
    if (a.side === b.side) return false;
    if (a.pair === b.pair) {
      setMatched((m) => new Set(m).add(a.pair));
      setFlash({ ids: [x, y], kind: 'good' });
      sfx(matched.size + 1 === ex.pairs.length ? 'good' : 'pop');
      setLastPair(a.pair);
      setNote(null);
    } else {
      setFlash({ ids: [x, y], kind: 'bad' });
      setMistakes((n) => n + 1);
      const [ca, cb] = a.side === 'a' ? [a, b] : [b, a];
      setNote(matchNote(ex, ca.pair, cb.pair));
      sfx('bad');
    }
    return true;
  };

  const dnd = useDragEngine({
    disabled: done,
    onTap: (id) => {
      const c = byId.get(id)!;
      if (matched.has(c.pair)) return;
      voice(c);
      if (!selected || selected === id) return setSelected(selected === id ? null : id);
      if (byId.get(selected)!.side === c.side) return setSelected(id);
      attempt(selected, id);
      setSelected(null);
    },
    onStart: (id) => {
      setSelected(null);
      voice(byId.get(id)!);
    },
    onHover: (e) => {
      const target = e.zone && e.zone !== e.id && byId.get(e.zone)?.side !== byId.get(e.id)!.side ? e.zone : null;
      setHover((h) => (h === target ? h : target));
    },
    onDrop: (e) => {
      flip.setOrigin(e.id, e.rect);
      setHover(null);
      if (e.zone && byId.has(e.zone) && !matched.has(byId.get(e.zone)!.pair)) attempt(e.id, e.zone);
    },
    onCancel: () => setHover(null),
  });

  /** Show answer: the pairs left are matched for you. */
  const show = () => {
    const rest = ex.pairs.map((_, i) => i).filter((i) => !matched.has(i));
    setShown(new Set(rest));
    setMatched(new Set(ex.pairs.map((_, i) => i)));
    setSelected(null);
    setNote(null);
    sfx('pop');
  };

  const card = (c: Card, lang: string) => {
    const isMatched = matched.has(c.pair);
    const cls = [
      'tile',
      'match-card',
      lang === 'ar' ? 'tile-ar' : '',
      selected === c.id ? 'is-selected' : '',
      hover === c.id ? 'is-target' : '',
      isMatched ? 'is-matched' : '',
      shown.has(c.pair) ? 'is-shown' : '',
      flash?.ids.includes(c.id) ? `flash-${flash.kind}` : '',
    ].join(' ');
    if (dnd.dragging === c.id)
      return (
        <span key={c.id} className={`${cls} tile-slot`} aria-hidden="true">
          {c.text}
        </span>
      );
    return (
      <button
        key={c.id}
        ref={(el) => {
          if (el) cardEls.current.set(c.id, el);
          else cardEls.current.delete(c.id);
        }}
        type="button"
        className={cls}
        lang={lang}
        disabled={isMatched}
        aria-pressed={selected === c.id}
        data-flip={c.id}
        {...(isMatched ? {} : dnd.zone(c.id))}
        {...(isMatched ? {} : dnd.bind(c.id))}
      >
        {c.text}
      </button>
    );
  };

  return (
    <div className="ex ex-match" ref={root}>
      <div className="ex-body">
        <h2 className="ex-title">{ex.prompt}</h2>
        <p className="ex-sub">Tap a card on each side, or drag one onto its partner.</p>
        <div className="match-grid">
          <div className="match-col" dir={ex.aLang === 'ar' ? 'rtl' : 'ltr'}>
            {left.map((c) => card(c, ex.aLang))}
          </div>
          <div className="match-col">{right.map((c) => card(c, ex.bLang))}</div>
        </div>
        {pop && reward && lastPair !== null && (
          <XpPop reward={reward} at={{ kind: 'corner', el: cardEls.current.get(`b${lastPair}`) ?? null }} onGone={() => setPop(false)} />
        )}
      </div>
      <CheckBar
        state={done ? 'correct' : 'idle'}
        canCheck={false}
        checkLabel={`${matched.size} of ${ex.pairs.length} matched`}
        onContinue={() => onDone(matchReported(mistakes))}
        onSkip={() => onDone(false)}
        title="All matched"
        detail={
          mistakes === 0 ? (
            <>
              No mistakes.<span className="sr-only"> {rewardWords(reward)}</span>
            </>
          ) : (
            `${mistakes} ${mistakes === 1 ? 'mistake' : 'mistakes'} along the way. Retries earn no XP.`
          )
        }
        aside={
          note || matchOffersShowAnswer(mistakes, done) ? (
            <>
              {note && (
                <p className="match-note" role="status">
                  <Bits bits={note} />
                </p>
              )}
              {matchOffersShowAnswer(mistakes, done) && (
                <button type="button" className="btn btn-secondary" onClick={show}>
                  Show answer
                </button>
              )}
            </>
          ) : undefined
        }
      />
    </div>
  );
}
