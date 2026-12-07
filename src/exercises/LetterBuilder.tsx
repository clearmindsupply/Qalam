import { useMemo, useRef, useState } from 'react';
import { sfx } from '../audio/sfx';
import { sayChoice } from '../audio/speech';
import { shuffle } from '../core/geom';
import { useDragEngine } from '../dnd/useDragEngine';
import { useFlip } from '../dnd/useFlip';
import { useLater } from './later';
import type { BuildExercise } from './types';
import { CheckBar, SpeakButton, type CheckState } from './ui';

const EMPTY = '◌'; // dotted circle: also breaks joining, so placed runs show their joined shapes

/**
 * Assemble a word from separate letter tiles. Slots run right to left, and the line above
 * shows the letters as they actually join, so the learner sees each letter change shape.
 */
export function LetterBuilder({ ex, onDone }: { ex: BuildExercise; onDone: (ok: boolean) => void }) {
  const letters = useMemo(() => Array.from(ex.word), [ex]);
  const tiles = useMemo(() => shuffle([...letters, ...ex.extra].map((ch, i) => ({ id: `l${i}`, ch }))), [ex, letters]);
  const byId = useMemo(() => new Map(tiles.map((t) => [t.id, t])), [tiles]);
  const [slots, setSlots] = useState<(string | null)[]>(() => letters.map(() => null));
  const [hover, setHover] = useState<number | null>(null);
  const [state, setState] = useState<CheckState>('idle');
  /** The first check's result: what the item reports, so a build fixed by Try again counts as a miss (R-52). */
  const [first, setFirst] = useState<boolean | null>(null);
  const later = useLater();
  const root = useRef<HTMLDivElement>(null);
  const flip = useFlip(root);

  const place = (id: string, k: number) => {
    sayChoice(byId.get(id)!.ch);
    setSlots((s) => {
      const next = s.slice();
      const from = next.indexOf(id);
      if (from >= 0) next[from] = next[k]; // swap when moving between slots
      next[k] = id;
      return next;
    });
  };

  const dnd = useDragEngine({
    disabled: state !== 'idle',
    onTap: (id) => {
      const k = slots.indexOf(id);
      if (k >= 0) setSlots((s) => s.map((x) => (x === id ? null : x)));
      else {
        const free = slots.indexOf(null);
        if (free < 0) return;
        place(id, free);
      }
      sfx('pop');
    },
    onHover: (e) => {
      const k = e.zone?.startsWith('slot-') ? Number(e.zone.slice(5)) : null;
      setHover((h) => (h === k ? h : k));
    },
    onDrop: (e) => {
      flip.setOrigin(e.id, e.rect);
      setHover(null);
      if (e.zone?.startsWith('slot-')) {
        place(e.id, Number(e.zone.slice(5)));
        sfx('pop');
      } else setSlots((s) => s.map((x) => (x === e.id ? null : x)));
    },
    onCancel: () => setHover(null),
  });

  const filled = slots.every(Boolean);
  const preview = slots.map((id) => (id ? byId.get(id)!.ch : EMPTY)).join('');

  const check = () => {
    const ok = filled && slots.map((id) => byId.get(id!)!.ch).join('') === ex.word;
    setState(ok ? 'correct' : 'wrong');
    setFirst((f) => f ?? ok);
    sfx(ok ? 'good' : 'bad');
    later(() => sayChoice(ex.word, ex.say), 400);
  };

  const tile = (id: string) => (
    <button key={id} type="button" className="tile tile-ar tile-letter" lang="ar" data-flip={id} {...dnd.bind(id)}>
      {byId.get(id)!.ch}
    </button>
  );

  return (
    <div className="ex ex-build" ref={root}>
      <div className="ex-body">
        <h2 className="ex-title">Build the word for “{ex.gloss}”</h2>
        <p className="ex-sub">Letters change shape when they join. The line shows the word as it is written.</p>

        <div className="build-preview">
          <SpeakButton text={ex.word} vocalized={ex.say} label="Hear the word" />
          <div className="build-line" lang="ar" dir="rtl" aria-live="polite" aria-label="Joined word">
            {preview}
          </div>
        </div>

        <div className="slots" dir="rtl">
          {slots.map((id, k) => (
            <div key={k} className={`slot ${hover === k ? 'is-target' : ''}`} {...dnd.zone(`slot-${k}`)} aria-label={`Position ${k + 1}`}>
              {id && dnd.dragging !== id ? tile(id) : null}
            </div>
          ))}
        </div>

        <div className="bank" dir="rtl" aria-label="Letters">
          {tiles.map((t) =>
            slots.includes(t.id) || dnd.dragging === t.id ? (
              <span key={t.id} className="tile tile-ar tile-letter tile-slot" aria-hidden="true">
                {t.ch}
              </span>
            ) : (
              tile(t.id)
            ),
          )}
        </div>
      </div>

      <CheckBar
        state={state}
        canCheck={filled}
        onCheck={check}
        onSkip={() => onDone(false)}
        onRetry={state === 'wrong' ? () => setState('idle') : undefined}
        wrongPrimary="retry"
        onContinue={() => onDone(state === 'correct' && first === true)}
        detail={
          state === 'wrong' ? (
            <>
              The word is{' '}
              <span className="ar" lang="ar">
                {ex.word}
              </span>
              . Start from the right.
            </>
          ) : (
            <>
              <span className="ar" lang="ar">
                {ex.word}
              </span>{' '}
              means {ex.gloss}.
            </>
          )
        }
      />
    </div>
  );
}
