import { useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../audio/sfx';
import { sayChoice } from '../audio/speech';
import { shuffle } from '../core/geom';
import { useDragEngine } from '../dnd/useDragEngine';
import { useFlip } from '../dnd/useFlip';
import type { MatchExercise } from './types';
import { CheckBar } from './ui';

interface Card {
  id: string;
  text: string;
  /** Vowelled form for speech, when the exercise gives one */
  say?: string;
  pair: number;
  side: 'a' | 'b';
}

/** Tap one card on each side, or drag a card onto its partner. */
export function MatchPairs({ ex, onDone }: { ex: MatchExercise; onDone: (ok: boolean) => void }) {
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
  const root = useRef<HTMLDivElement>(null);
  const flip = useFlip(root);
  const done = matched.size === ex.pairs.length;

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 450);
    return () => clearTimeout(t);
  }, [flash]);

  const voice = (c: Card) => sayChoice(c.text, c.say);

  const attempt = (x: string, y: string) => {
    const a = byId.get(x)!,
      b = byId.get(y)!;
    if (a.side === b.side) return false;
    if (a.pair === b.pair) {
      setMatched((m) => new Set(m).add(a.pair));
      setFlash({ ids: [x, y], kind: 'good' });
      sfx(matched.size + 1 === ex.pairs.length ? 'good' : 'pop');
    } else {
      setFlash({ ids: [x, y], kind: 'bad' });
      setMistakes((n) => n + 1);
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

  const card = (c: Card, lang: string) => {
    const isMatched = matched.has(c.pair);
    const cls = [
      'tile',
      'match-card',
      lang === 'ar' ? 'tile-ar' : '',
      selected === c.id ? 'is-selected' : '',
      hover === c.id ? 'is-target' : '',
      isMatched ? 'is-matched' : '',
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
      </div>
      <CheckBar
        state={done ? 'correct' : 'idle'}
        canCheck={false}
        checkLabel={`${matched.size} of ${ex.pairs.length} matched`}
        onContinue={() => onDone(mistakes === 0)}
        onSkip={() => onDone(false)}
        title="All matched"
        detail={mistakes === 0 ? 'No mistakes.' : `${mistakes} ${mistakes === 1 ? 'mistake' : 'mistakes'} along the way.`}
      />
    </div>
  );
}
