import { useMemo, useRef, useState } from 'react';
import { sfx } from '../audio/sfx';
import { sayChoice } from '../audio/speech';
import { shuffle } from '../core/geom';
import { useDragEngine } from '../dnd/useDragEngine';
import { useFlip } from '../dnd/useFlip';
import type { WordBankExercise } from './types';
import { CheckBar, SpeakButton, type CheckState } from './ui';

const norm = (s: string) => s.toLowerCase().replace(/[.,!?؟،]/g, '').trim();

/**
 * Sentence builder. Tap a tile to move it between the bank and the answer line, or drag it
 * with the pen to place it at an exact position. The answer line runs right to left for Arabic.
 */
export function WordBank({ ex, onDone }: { ex: WordBankExercise; onDone: (ok: boolean) => void }) {
  const tiles = useMemo(() => shuffle(ex.tiles.map((text, i) => ({ id: `w${i}`, text }))), [ex]);
  const byId = useMemo(() => new Map(tiles.map((t) => [t.id, t])), [tiles]);
  const [answer, setAnswer] = useState<string[]>([]);
  const [preview, setPreview] = useState<number | null>(null);
  const [state, setState] = useState<CheckState>('idle');
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const flip = useFlip(root);
  const rtl = ex.answerLang === 'ar';

  /** Where a tile dropped at (x, y) would land in the answer line, ignoring the dragged tile. */
  const insertionIndex = (x: number, y: number, dragId: string) => {
    const nodes = Array.from(line.current?.querySelectorAll<HTMLElement>('[data-answer-tile]') ?? []).filter(
      (n) => n.dataset.answerTile !== dragId,
    );
    for (let i = 0; i < nodes.length; i++) {
      const r = nodes[i].getBoundingClientRect();
      if (y < r.top - 6) return i;
      const sameRow = y <= r.bottom + 6;
      if (sameRow && (rtl ? x > r.left + r.width / 2 : x < r.left + r.width / 2)) return i;
    }
    return nodes.length;
  };

  const say = (id: string) => sayChoice(byId.get(id)!.text);

  const dnd = useDragEngine({
    disabled: state !== 'idle',
    onTap: (id) => {
      if (answer.includes(id)) setAnswer((a) => a.filter((x) => x !== id));
      else {
        setAnswer((a) => [...a, id]);
        say(id);
      }
      sfx('pop');
    },
    onHover: (e) => {
      const next = e.zone === 'answer' ? insertionIndex(e.x, e.y, e.id) : null;
      setPreview((p) => (p === next ? p : next));
    },
    onDrop: (e) => {
      flip.setOrigin(e.id, e.rect);
      setPreview(null);
      if (e.zone === 'answer') {
        const idx = insertionIndex(e.x, e.y, e.id);
        if (!answer.includes(e.id)) say(e.id);
        setAnswer((a) => {
          const rest = a.filter((x) => x !== e.id);
          rest.splice(idx, 0, e.id);
          return rest;
        });
        sfx('pop');
      } else {
        setAnswer((a) => a.filter((x) => x !== e.id));
      }
    },
    onCancel: () => setPreview(null),
  });

  const check = () => {
    const got = answer.map((id) => norm(byId.get(id)!.text)).join(' ');
    const ok = ex.answers.some((a) => a.map(norm).join(' ') === got);
    setState(ok ? 'correct' : 'wrong');
    sfx(ok ? 'good' : 'bad');
    // Then say the Arabic sentence of this exercise, so the learner hears the right answer.
    const arabicSentence = ex.answerLang === 'ar' ? ex.answers[0].join(' ') : ex.prompt;
    setTimeout(() => sayChoice(arabicSentence), 450);
  };

  const dragging = dnd.dragging;
  const shown = answer.filter((id) => id !== dragging);
  const answerNodes = shown.map((id) => (
    <button
      key={id}
      type="button"
      className={`tile ${rtl ? 'tile-ar' : ''}`}
      lang={ex.answerLang}
      data-flip={id}
      data-answer-tile={id}
      aria-label={`${byId.get(id)!.text}, in answer. Activate to remove.`}
      {...dnd.bind(id)}
    >
      {byId.get(id)!.text}
    </button>
  ));
  if (dragging && preview !== null) {
    answerNodes.splice(
      preview,
      0,
      <span key="__gap" className="tile-gap" style={{ width: dnd.drag!.w, height: dnd.drag!.h }} aria-hidden="true" />,
    );
  }

  const promptRtl = ex.promptLang === 'ar';
  return (
    <div className="ex ex-bank" ref={root}>
      <div className="ex-body">
        <h2 className="ex-title">{ex.answerLang === 'ar' ? 'Write this in Arabic' : 'Write this in English'}</h2>
        <div className="prompt-bubble">
          {promptRtl && <SpeakButton text={ex.prompt} />}
          <p lang={ex.promptLang} dir={promptRtl ? 'rtl' : 'ltr'} className={promptRtl ? 'ar' : ''}>
            {ex.prompt}
          </p>
        </div>

        <div
          ref={line}
          className={`answer-line ${preview !== null ? 'is-target' : ''}`}
          dir={rtl ? 'rtl' : 'ltr'}
          {...dnd.zone('answer')}
          aria-label="Your answer"
        >
          {answerNodes}
        </div>

        <div className="bank" dir={rtl ? 'rtl' : 'ltr'} aria-label="Word bank">
          {tiles.map((t) =>
            answer.includes(t.id) || dragging === t.id ? (
              <span key={t.id} className={`tile tile-slot ${rtl ? 'tile-ar' : ''}`} aria-hidden="true">
                {t.text}
              </span>
            ) : (
              <button
                key={t.id}
                type="button"
                className={`tile ${rtl ? 'tile-ar' : ''}`}
                lang={ex.answerLang}
                data-flip={t.id}
                {...dnd.bind(t.id)}
              >
                {t.text}
              </button>
            ),
          )}
        </div>
      </div>

      <CheckBar
        state={state}
        canCheck={answer.length > 0}
        onCheck={check}
        onSkip={() => onDone(false)}
        onContinue={() => onDone(state === 'correct')}
        title={state === 'correct' ? 'Correct' : 'Not quite'}
        detail={
          state === 'wrong' ? (
            <>
              Correct answer:{' '}
              <span lang={ex.answerLang} className={rtl ? 'ar' : ''}>
                {ex.answers[0].join(' ')}
              </span>
            </>
          ) : undefined
        }
      />
    </div>
  );
}
