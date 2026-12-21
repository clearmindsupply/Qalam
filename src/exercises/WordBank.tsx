import { useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../audio/sfx';
import { sayChoice, sayClosing } from '../audio/speech';
import { shuffle } from '../core/geom';
import { reducedMotion } from '../core/motion';
import { answerTr } from '../course/build';
import { useDragEngine } from '../dnd/useDragEngine';
import { useFlip } from '../dnd/useFlip';
import { arabic as script } from '../script/arabic';
import { explain, explainText, type ExplainRow } from './explain';
import { ExplainSlip } from './ExplainSlip';
import { useLater } from './later';
import { answer as answerTry, canRetry, reported, retry, showAnswer, showsAnswerRow, startTries, type Reward, type Tries } from './tries';
import type { WordBankExercise } from './types';
import { CheckBar, SpeakButton, type BarAction } from './ui';
import { RetryBanner, rewardWords, XpPop } from './XpPop';

/**
 * The Answer row's transliteration follows the sentence as it is spoken after Check (yaktubu l-kātib),
 * built from that spoken sentence, not word by word (R-111). Only the transliteration changes.
 */
function spokenTr(rows: ExplainRow[], ex: WordBankExercise): ExplainRow[] {
  const tr = answerTr(ex);
  if (!tr) return rows;
  return rows.map((r) =>
    r.mark === 'answer' ? { ...r, bits: r.bits.map((b) => (typeof b === 'object' && 'tr' in b && b.tr ? { ...b, tr } : b)) } : r,
  );
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[.,!?؟،]/g, '')
    .trim();

/**
 * Sentence builder. Tap a tile to move it between the bank and the answer line, or drag it
 * with the pen to place it at an exact position. The answer line runs right to left for Arabic.
 * A wrong first answer explains itself and offers one retry that earns nothing (gamify addendum 3);
 * the retry empties the line and reshuffles the bank.
 */
export function WordBank({
  ex,
  onDone,
  onAnswer,
}: {
  ex: WordBankExercise;
  onDone: (ok: boolean) => void;
  /** Called once, at the first answer: returns what it earned */
  onAnswer?: (ok: boolean) => Reward | null;
}) {
  const all = useMemo(() => ex.tiles.map((t, i) => ({ id: `w${i}`, ...(typeof t === 'string' ? { text: t, say: undefined } : t) })), [ex]);
  const [tiles, setTiles] = useState(() => shuffle(all));
  const byId = useMemo(() => new Map(all.map((t) => [t.id, t])), [all]);
  const [answer, setAnswer] = useState<string[]>([]);
  const [preview, setPreview] = useState<number | null>(null);
  const [tries, setTries] = useState<Tries>(startTries);
  /** The tiles checked, as texts, for the explanation */
  const [given, setGiven] = useState<string[]>([]);
  const [reward, setReward] = useState<Reward | null>(null);
  const [pop, setPop] = useState(false);
  const [retried, setRetried] = useState(false);
  const later = useLater();
  const phase = tries.phase;
  const idle = phase === 'answering';
  const w1 = phase === 'wrong' && canRetry(tries);
  const shownAnswer = phase === 'wrong' && tries.shown;
  const w2 = phase === 'wrong' && !w1 && !shownAnswer;
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const flip = useFlip(root);
  const rtl = ex.answerLang === 'ar';

  /**
   * Where a tile dropped at (x, y) would land in the answer line, ignoring the dragged tile.
   * Uses layout offsets rather than on-screen rects so tiles still gliding (FLIP) do not
   * shift the answer.
   */
  const insertionIndex = (x: number, y: number, dragId: string) => {
    const el = line.current;
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    const px = x - r.left - el.clientLeft,
      py = y - r.top - el.clientTop;
    const nodes = Array.from(el.querySelectorAll<HTMLElement>('[data-answer-tile]')).filter((n) => n.dataset.answerTile !== dragId);
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (py < n.offsetTop - 6) return i;
      const sameRow = py <= n.offsetTop + n.offsetHeight + 6;
      const mid = n.offsetLeft + n.offsetWidth / 2;
      if (sameRow && (rtl ? px > mid : px < mid)) return i;
    }
    return nodes.length;
  };
  /** Last gap position shown while dragging: dropping puts the tile exactly where the gap was. */
  const shownGap = useRef<number | null>(null);

  const say = (id: string) => sayChoice(byId.get(id)!.text, byId.get(id)!.say);

  const dnd = useDragEngine({
    disabled: !idle,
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
      shownGap.current = next;
      setPreview((p) => (p === next ? p : next));
    },
    onDrop: (e) => {
      flip.setOrigin(e.id, e.rect);
      setPreview(null);
      const gap = shownGap.current;
      shownGap.current = null;
      if (e.zone === 'answer') {
        const idx = gap ?? insertionIndex(e.x, e.y, e.id);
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
    onCancel: () => {
      shownGap.current = null;
      setPreview(null);
    },
  });

  // The Arabic sentence of this exercise, spoken after a check and on Show answer.
  const [sentence, vowelled] = ex.answerLang === 'ar' ? [ex.answers[0].join(' '), ex.answerSay] : [ex.prompt, ex.promptSay];

  const check = () => {
    if (!idle) return;
    const texts = answer.map((id) => byId.get(id)!.text);
    const got = texts.map(norm).join(' ');
    const ok = ex.answers.some((a) => a.map(norm).join(' ') === got);
    setGiven(texts);
    setTries(answerTry(tries, ok));
    sfx(ok ? 'good' : 'bad');
    if (tries.n === 0) {
      const r = onAnswer?.(ok) ?? null;
      setReward(r);
      if (ok && r && r.xp > 0 && r.pop !== false) setPop(true);
    }
    // Then say the Arabic sentence of this exercise, so the learner hears the right answer.
    closeLater(450);
  };

  /**
   * The sentence is the item's closing line: Continue pressed before it is due speaks it at once, and
   * leaving the item never cuts it off (40C-23).
   */
  const closingDue = useRef<(() => void) | null>(null);
  const closeLater = (ms: number) => {
    const fire = () => {
      if (closingDue.current !== fire) return;
      closingDue.current = null;
      sayClosing(sentence, vowelled);
    };
    closingDue.current = fire;
    later(fire, ms);
  };
  const finish = () => {
    closingDue.current?.();
    onDone(reported(tries));
  };
  const tryAgain = () => {
    setTries((t) => retry(t));
    setAnswer([]);
    setTiles((t) => shuffle(t));
    setRetried(true);
    setTimeout(() => root.current?.querySelector<HTMLElement>('.bank button.tile')?.focus(), 0);
  };
  /** Show answer: the right tiles move into the line in order, yours go back to the bank. */
  const show = () => {
    const used = new Set<string>();
    const ids: string[] = [];
    for (const w of ex.answers[0]) {
      const t = all.find((x) => !used.has(x.id) && norm(x.text) === norm(w));
      if (t) {
        used.add(t.id);
        ids.push(t.id);
      }
    }
    setAnswer(ids);
    setTries((t) => showAnswer(t));
    closeLater(300);
  };

  const actions: BarAction[] = w1
    ? [
        { label: 'Continue', run: finish, kind: 'secondary' },
        { label: 'Try again', run: tryAgain, kind: 'primary' },
      ]
    : w2
      ? [
          { label: 'Show answer', run: show, kind: 'secondary' },
          { label: 'Continue', run: finish, kind: 'primary' },
        ]
      : [{ label: 'Continue', run: finish, kind: 'primary' }];

  // At the first miss and after Show answer the line is brought into view above the bar.
  useEffect(() => {
    if (w1 || shownAnswer) line.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'instant' : 'auto' });
  }, [w1, shownAnswer]);

  const rows = useMemo(
    () => (phase === 'wrong' ? spokenTr(explain(ex, { kind: 'wordbank', tiles: given }, script), ex) : []),
    [ex, phase, given],
  );
  const shownRows = rows.filter((r) => r.mark !== 'answer' || showsAnswerRow(tries));

  const dragging = dnd.dragging;
  const shown = answer.filter((id) => id !== dragging);
  const answerNodes = shown.map((id) => (
    <button
      key={id}
      type="button"
      className={`tile ${rtl ? 'tile-ar' : ''} ${shownAnswer ? 'is-shown' : ''}`}
      lang={ex.answerLang}
      data-flip={id}
      data-answer-tile={id}
      aria-disabled={!idle || undefined}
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
      <div className={`ex-body ${idle ? '' : 'is-result'}`}>
        {retried && <RetryBanner />}
        <h2 className="ex-title">{ex.answerLang === 'ar' ? 'Write this in Arabic' : 'Write this in English'}</h2>
        <div className="prompt-bubble">
          {promptRtl && <SpeakButton text={ex.prompt} vocalized={ex.promptSay} />}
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
        {pop && reward && <XpPop reward={reward} at={{ kind: 'corner', el: line.current }} onGone={() => setPop(false)} />}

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
        state={idle ? 'idle' : phase === 'right' ? 'correct' : 'wrong'}
        canCheck={answer.length > 0}
        onCheck={check}
        onSkip={() => onDone(false)}
        onContinue={finish}
        actions={actions}
        title={phase === 'right' ? (tries.n === 1 ? 'Correct' : 'Right on the retry') : 'Not quite'}
        detail={
          phase === 'right' ? (
            tries.n === 1 ? (
              <span className="sr-only">{rewardWords(reward)}</span>
            ) : (
              'Retries earn no XP.'
            )
          ) : phase === 'wrong' && !shownRows.length ? (
            <>
              Correct answer:{' '}
              <span lang={ex.answerLang} className={rtl ? 'ar' : ''}>
                {ex.answers[0].join(' ')}
              </span>
            </>
          ) : undefined
        }
        explain={phase === 'wrong' ? <ExplainSlip rows={shownRows} note={w1} /> : undefined}
        actionsNote={w1 ? 'Retries earn no XP.' : undefined}
        liveText={
          phase === 'wrong'
            ? `Not quite. ${explainText(shownRows)}${w1 ? ' Retries earn no XP. Try again, or continue.' : w2 ? ' Show answer, or continue.' : ''}`
            : undefined
        }
      />
    </div>
  );
}
