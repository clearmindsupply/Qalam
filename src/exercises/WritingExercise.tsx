import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../audio/sfx';
import { sayChoice, sayNow } from '../audio/speech';
import { stopSpeaking } from '../audio/tts';
import { reducedMotion } from '../core/motion';
import { updateSettings, useSettings } from '../core/settings';
import { InkPad, type InkPadHandle } from '../ink/InkPad';
import { strokeBox, type Stroke } from '../ink/types';
import { arabic, ARABIC_LETTER_NAMES } from '../script/arabic';
import { playDemo } from '../writing/demo';
import { drawFeedback, drawGhost, drawGuides } from '../writing/guides';
import { layoutLine, type LineLayout } from '../writing/layout';
import { scoreWriting, verdictFor, type ScoreResult } from '../writing/scorer';
import { splitWords } from '../writing/sentence';
import { explain, explainText } from './explain';
import { ExplainSlip } from './ExplainSlip';
import { useLater } from './later';
import {
  answer,
  answerWord,
  canRetry,
  currentWord,
  reported,
  retry,
  retryWord,
  sentenceFirst,
  setWord as setWordTry,
  showAnswer,
  showsAnswerRow,
  showWord,
  startSentence,
  startTries,
  type Reward,
  type SentenceTries,
  type Tries,
} from './tries';
import type { WriteExercise } from './types';
import { CheckBar, Icon, ScoreRing, SpeakButton, type BarAction } from './ui';
import { RetryBanner, RewardLine, XpPop, type PopAt } from './XpPop';

const TITLES = { trace: 'Trace', copy: 'Copy', recall: 'Write from memory' } as const;

/** Render runs of Arabic inside an English hint in the Naskh face. */
function withArabic(text: string) {
  return text.split(/([؀-ۿ]+)/).map((part, i) =>
    /[؀-ۿ]/.test(part) ? (
      <bdi key={i} className="ar-inline" lang="ar">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

function titleFor(r: ScoreResult, pass: number) {
  if (r.confusedWith) return 'Different letter';
  if (r.dots && !r.dots.ok) return 'Check the dots';
  return verdictFor(r.score, pass);
}

function feedbackFor(result: ScoreResult, passed: boolean) {
  if (result.hints.length)
    return (
      <ul className="hints">
        {result.hints.map((h) => (
          <li key={h}>{withArabic(h)}</li>
        ))}
      </ul>
    );
  if (result.missed.length > 3) return 'Green shows the model. Red marks parts you missed.';
  return passed ? 'Green shows the model under your writing.' : 'Compare with the green model and try again.';
}

/** One accepted answer, split into words with the vowelled form and VOCAB key of each. */
interface Candidate {
  text: string;
  say?: string;
  keys?: string[];
  words: string[];
  says: (string | undefined)[];
  wordKeys: (string | undefined)[];
}

function candidate(text: string, say?: string, keys?: string[]): Candidate {
  const words = splitWords(text);
  const sw = say ? splitWords(say) : [];
  return {
    text,
    say,
    keys,
    words,
    says: words.map((_, i) => (sw.length === words.length ? sw[i] : undefined)),
    wordKeys: words.map((_, i) => (keys?.length === words.length ? keys[i] : undefined)),
  };
}

/** Something the pad's ink can be scored against: a whole answer, or the next word of one. */
interface Target {
  text: string;
  say?: string;
  keys?: string[];
}

/** A word of a sentence that has been written and set into the answer line. */
interface SetWord {
  word: string;
  say?: string;
  score: number;
  /** Right on its first check */
  firstTry: boolean;
  /** Filled in for the learner (Skip word, or Continue after a missed retry) */
  skipped: boolean;
}

interface Attempt {
  target: Target;
  result: ScoreResult;
  layout: LineLayout;
  ok: boolean;
}

/**
 * A writing exercise. A letter or a single word is written whole and checked. A sentence is
 * written one word at a time: each word is checked and spoken on its own, then set in print in
 * the answer line above the pad, and the pad clears for the next word. A miss explains itself and
 * offers one retry that earns nothing (gamify addendum 3); a sentence has one retry per word and is
 * decided once, when its last word is set (R-55).
 */
export function WritingExercise({
  ex,
  onDone,
  onAnswer,
}: {
  ex: WriteExercise;
  onDone: (ok: boolean) => void;
  /** Called once, at the first answer (for a sentence, when its last word is set): returns what it earned */
  onAnswer?: (ok: boolean) => Reward | null;
}) {
  const settings = useSettings();
  const script = arabic;
  const pad = useRef<InkPadHandle>(null);
  const root = useRef<HTMLDivElement>(null);
  const layout = useRef<LineLayout | null>(null);
  const demoStop = useRef<(() => void) | null>(null);
  /** Show answer's model is waiting for the bar to settle before it plays */
  const demoPending = useRef(false);
  const [inkIds, setInkIds] = useState<number[]>([]);
  const [tool, setTool] = useState<'ink' | 'erase'>('ink');
  const [demoing, setDemoing] = useState(false);
  /** The last check of what is on the pad, kept while it is shown */
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  /** A single item's tries */
  const [tries, setTries] = useState<Tries>(startTries);
  /** A sentence's tries, one per word */
  const [sent, setSent] = useState<SentenceTries>(startSentence);
  const [setWords, setSetWords] = useState<SetWord[]>([]);
  const [fresh, setFresh] = useState(-1);
  const [status, setStatus] = useState('');
  const [retried, setRetried] = useState(false);
  const [reward, setReward] = useState<Reward | null>(null);
  const [pop, setPop] = useState<PopAt | null>(null);
  const later = useLater();

  const listening = !!ex.audio;
  const title = ex.title ?? TITLES[ex.mode];
  const candidates = useMemo(
    () => [candidate(ex.text, ex.say, ex.keys), ...(ex.answers ?? []).map((a) => candidate(a.text, a.say, a.keys))],
    [ex],
  );
  const multi = candidates.some((c) => c.words.length > 1);
  const pass = settings.passScore;
  const opts = { script, mode: ex.mode, names: ARABIC_LETTER_NAMES, passScore: pass };

  // Sentence state: the answers still possible given the words set so far.
  const k = setWords.length;
  const live = candidates.filter((c) => setWords.every((w, i) => c.words[i] === w.word));
  const matched = multi ? live.find((c) => c.words.length === k) : undefined;
  const finished = multi && !!matched;
  const shown = matched ?? live[0] ?? candidates[0];
  const targets: Target[] = [];
  if (!multi) targets.push(...candidates.map((c) => ({ text: c.text, say: c.say, keys: c.keys })));
  else
    for (const c of live)
      if (c.words[k] && !targets.some((t) => t.text === c.words[k]))
        targets.push({ text: c.words[k], say: c.says[k], keys: c.wordKeys[k] ? [c.wordKeys[k]!] : undefined });
  // Once the last word is set, the pad keeps its layout rather than jumping to the whole line.
  const current = targets[0]?.text ?? setWords.at(-1)?.word ?? ex.text;

  // The tries of what is on the pad now: the item, or the sentence's current word.
  const t = multi ? currentWord(sent) : tries;
  const phase = finished ? 'done' : t.phase;
  const w1 = !!attempt && phase === 'wrong' && canRetry(t);
  const sState = !!attempt && phase === 'wrong' && t.shown;
  const w2 = !!attempt && phase === 'wrong' && !w1 && !sState;
  const locked = finished || !!attempt;
  const result = finished || !!attempt;

  const play = useCallback((slow = false) => ex.audio && sayNow(ex.audio, ex.audio, slow ? { rate: 0.6 } : {}), [ex.audio]);

  // Listen-and-write items play their audio as they open.
  useEffect(() => {
    if (!ex.audio) return;
    const t = setTimeout(() => play(), 350);
    return () => {
      clearTimeout(t);
      stopSpeaking();
    };
  }, [ex.audio, play]);

  // The pad is laid out for what is being written now: the whole item, or the next word.
  const drawBackground = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      const L = layoutLine(w, h, current, script);
      layout.current = L;
      drawGuides(ctx, L);
      if (ex.mode === 'trace' && !finished) drawGhost(ctx, current, L, script);
    },
    [current, ex.mode, finished, script],
  );

  const stopDemo = () => {
    demoStop.current?.();
    demoStop.current = null;
    setDemoing(false);
  };
  useEffect(() => () => demoStop.current?.(), []);

  /** Play the model of `text` on the pad, stroke by stroke (Show me, and Show answer). */
  const runDemo = useCallback(
    (text: string, reduced: boolean) => {
      const L = layout.current,
        ctx = pad.current?.overlay();
      if (!L || !ctx) return;
      demoStop.current?.();
      pad.current!.clearOverlay();
      setDemoing(true);
      demoStop.current = playDemo(ctx, text, L, script, {
        color: 'rgba(28, 37, 65, 0.55)',
        tip: '#E0A526',
        reduced,
        onDone: () => setDemoing(false),
      });
    },
    [script],
  );

  // The green model goes over checked ink. The bar below grows when it shows a result, which
  // resizes the pad and clears its overlay, so this runs again after every resize too. After Show
  // answer the model drawn in is what the overlay keeps.
  const shownText = sState ? attempt!.target.text : null;
  const paintFeedback = useCallback(() => {
    const p = pad.current,
      ctx = p?.overlay();
    if (!p || !ctx) return;
    if (shownText) {
      if (!demoPending.current) runDemo(shownText, true);
      return;
    }
    if (demoStop.current) return;
    p.clearOverlay();
    if (attempt) drawFeedback(ctx, attempt.result, attempt.target.text, attempt.layout, script);
  }, [attempt, script, shownText, runDemo]);
  useEffect(paintFeedback, [paintFeedback]);

  const showMe = () => runDemo(current, reducedMotion());

  const clearPad = () => {
    pad.current?.reset();
    pad.current?.clearOverlay();
    setInkIds([]);
    setTool('ink');
  };

  /** Where the pop goes: above the pad at the centre of the ink (a single item). */
  const popOverInk = (strokes: Stroke[]): PopAt => {
    const el = root.current?.querySelector<HTMLElement>('.pad') ?? null;
    if (!el || !strokes.length) return { kind: 'above', el, gap: 6 };
    let x0 = Infinity,
      x1 = -Infinity;
    for (const s of strokes) {
      const b = strokeBox(s);
      x0 = Math.min(x0, b.x0);
      x1 = Math.max(x1, b.x1);
    }
    return { kind: 'above', el, x: el.getBoundingClientRect().left + (x0 + x1) / 2, gap: 6 };
  };

  /** The item is decided: ask what it earned, and show the pop for a right first answer. */
  const decide = (ok: boolean, at: () => PopAt) => {
    const r = onAnswer?.(ok) ?? null;
    setReward(r);
    if (ok && r && r.xp > 0 && r.pop !== false) setPop(at());
  };

  /** Put a word into the answer line and get the pad ready for the next one; the last word decides the item. */
  const commitWord = (s: SentenceTries, target: Target, score: number, skipped: boolean, last: boolean) => {
    const word = currentWord(s);
    const next = setWordTry(s, last);
    setSent(next);
    setSetWords((ws) => [...ws, { word: target.text, say: target.say, score, firstTry: word.first === true && !skipped, skipped }]);
    setFresh(k);
    setAttempt(null);
    stopDemo();
    clearPad();
    if (next.done)
      decide(sentenceFirst(next), () => ({
        kind: 'above',
        el: root.current?.querySelectorAll<HTMLElement>('.aword')[k] ?? null,
        gap: 4,
      }));
  };

  /** Whether setting this word completes an accepted answer. */
  const completes = (text: string) => live.some((c) => c.words.length === k + 1 && c.words[k] === text);

  const check = () => {
    const L = layout.current,
      p = pad.current;
    if (!L || !p || locked) return;
    const strokes = p.strokes();
    if (!strokes.length) return;
    let best: Attempt | null = null;
    for (const t of targets) {
      const tl = t.text === current ? L : layoutLine(L.w, L.h, t.text, script);
      const result = scoreWriting({ ...opts, strokes, text: t.text, layout: tl });
      if (!result) continue;
      const ok = result.score >= pass;
      if (!best || Number(ok) > Number(best.ok) || (ok === best.ok && result.score > best.result.score))
        best = { target: t, result, layout: tl, ok };
    }
    if (!best) return;
    stopDemo();
    sfx(best.ok ? 'good' : 'bad');

    if (!multi) {
      setAttempt(best);
      setTries(answer(tries, best.ok));
      if (tries.n === 0) decide(best.ok, () => popOverInk(strokes));
      later(() => sayChoice(best.target.text, best.target.say), 400);
      return;
    }
    // The word is spoken either way, so the learner hears what it should be.
    sayNow(best.target.text, best.target.say);
    const s1 = answerWord(sent, best.ok);
    if (best.ok) {
      const last = completes(best.target.text);
      setStatus(`Right: ${best.target.text}.${last ? '' : ' Write the next word.'}`);
      commitWord(s1, best.target, best.result.score, false, last);
      if (last) {
        const c = live.find((x) => x.words.length === k + 1 && x.words[k] === best.target.text)!;
        later(() => sayChoice(c.text, c.say), 1100);
      }
    } else {
      setStatus('');
      setSent(s1);
      setAttempt(best);
    }
  };

  /** The retry: the pad clears for another go at the same word, or the whole item. */
  const tryAgain = () => {
    stopDemo();
    setAttempt(null);
    if (multi) setSent((s) => retryWord(s));
    else setTries((x) => retry(x));
    setRetried(true);
    clearPad();
  };

  /** Show answer: the model is drawn in on the pad, stroke by stroke, and spoken. */
  const show = () => {
    if (!attempt) return;
    if (multi) setSent((s) => showWord(s));
    else setTries((x) => showAnswer(x));
    sayNow(attempt.target.text, attempt.target.say);
    stopDemo();
    demoPending.current = true;
    // The bar grows with the Answer row, which resizes the pad: play once it has settled.
    later(() => {
      demoPending.current = false;
      runDemo(attempt.target.text, reducedMotion());
    }, 80);
  };

  /** Give up on this word: it is set for the learner, marked, and spoken. */
  const skipWord = () => {
    const target = attempt?.target ?? targets[0];
    if (!target) return;
    if (!sState) sayNow(target.text, target.say);
    setStatus(`Filled in: ${target.text}.`);
    commitWord(sent, target, 0, true, completes(target.text));
  };

  const finish = () => onDone(multi ? sentenceFirst(sent) : reported(tries));

  const onInk = (strokes: Stroke[]) => setInkIds(strokes.map((s) => s.id));

  // Ctrl+Z / Ctrl+Y on the pad
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || locked) return;
      const key = e.key.toLowerCase();
      if (key !== 'z' && key !== 'y') return;
      e.preventDefault();
      if (key === 'y' || e.shiftKey) pad.current?.redo();
      else pad.current?.undo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [locked]);

  // At each miss and after Show answer, the pad (with its marks or the answer on it) stays in view.
  // W2 too (F-7, TO-27): a longer slip in a wider body font must not leave the pad under the bar.
  useEffect(() => {
    if (w1 || w2 || sState)
      root.current?.querySelector('.pad')?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'instant' : 'auto' });
  }, [w1, w2, sState]);

  // The explanation of the miss on the pad.
  const rows = useMemo(() => {
    if (!attempt || attempt.ok) return [];
    return explain(
      ex,
      {
        kind: 'write',
        result: attempt.result,
        target: attempt.target,
        word: multi ? k : undefined,
        retried: !canRetry(t),
        passScore: pass,
      },
      script,
    );
  }, [attempt, ex, multi, k, t, pass, script]);
  const shownRows = rows.filter((r) => r.mark !== 'answer' || showsAnswerRow(t));

  // What the bottom bar shows.
  const firstTry = setWords.filter((w) => w.firstTry).length;
  const skipped = setWords.filter((w) => w.skipped).length;
  const sentenceScore = setWords.length ? Math.round(setWords.reduce((a, w) => a + w.score, 0) / setWords.length) : 0;
  const reveal = ex.reveal && (
    <p className="reveal">
      <bdi lang="ar" className="reveal-ar">
        {ex.reveal.ar}
      </bdi>{' '}
      <span className="reveal-en">{ex.reveal.en}</span>
      {ex.answers?.length ? (
        <>
          {' '}
          <span className="reveal-answer">
            Answer: <bdi lang="ar">{multi ? matched?.text : attempt?.target.text}</bdi>
          </span>
        </>
      ) : null}
    </p>
  );

  let bar: Parameters<typeof CheckBar>[0];
  if (finished) {
    const all = sentenceFirst(sent);
    bar = {
      state: skipped ? 'wrong' : 'correct',
      onContinue: finish,
      actions: [{ label: 'Continue', run: finish, kind: 'primary' }],
      badge: skipped ? undefined : <ScoreRing score={sentenceScore} pass={pass} />,
      title: skipped
        ? skipped === 1
          ? 'One word was filled in for you'
          : `${skipped} words were filled in for you`
        : all
          ? verdictFor(sentenceScore, pass)
          : 'Sentence done',
      detail: (
        <>
          {reveal}
          {all ? 'Every word right on the first try.' : `${firstTry} of ${setWords.length} words right on the first try.`}
          {all && <RewardLine reward={reward} />}
        </>
      ),
    };
  } else if (attempt && attempt.ok) {
    // A single item, right: on its first answer or on the retry.
    const first = tries.n === 1;
    bar = {
      state: 'correct',
      onContinue: finish,
      actions: [{ label: 'Continue', run: finish, kind: 'primary' }],
      badge: <ScoreRing score={attempt.result.score} pass={pass} />,
      title: first ? titleFor(attempt.result, pass) : 'Right on the retry',
      detail: (
        <>
          {reveal}
          {feedbackFor(attempt.result, true)}
          {first ? <RewardLine reward={reward} /> : ' Retries earn no XP.'}
        </>
      ),
    };
  } else if (attempt) {
    const head = titleFor(attempt.result, pass);
    const actions: BarAction[] = w1
      ? [
          multi ? { label: 'Skip word', run: skipWord, kind: 'quiet' } : { label: 'Continue', run: finish, kind: 'secondary' },
          { label: 'Try again', run: tryAgain, kind: 'primary' },
        ]
      : w2
        ? [
            { label: 'Show answer', run: show, kind: 'secondary' },
            { label: 'Continue', run: multi ? skipWord : finish, kind: 'primary' },
          ]
        : [{ label: 'Continue', run: multi ? skipWord : finish, kind: 'primary' }];
    bar = {
      state: 'wrong',
      onContinue: multi ? skipWord : finish,
      actions,
      badge: <ScoreRing score={attempt.result.score} pass={pass} />,
      title: head,
      detail: shownRows.length ? undefined : (
        <>
          {!multi && reveal}
          {feedbackFor(attempt.result, false)}
        </>
      ),
      explain: <ExplainSlip rows={shownRows} note={w1} />,
      actionsNote: w1 ? 'Retries earn no XP.' : undefined,
      liveText: `${head}. ${explainText(shownRows)}${w1 ? ' Retries earn no XP. Try again, or continue.' : w2 ? ' Show answer, or continue.' : ''}`,
    };
  } else {
    bar = {
      state: 'idle',
      canCheck: inkIds.length > 0,
      checkLabel: multi ? 'Check word' : 'Check',
      onCheck: check,
      onSkip: () => onDone(false),
      onContinue: () => onDone(false),
    };
  }

  // Copy and trace show the sentence in the answer line as the model; recall hides what is left.
  const revealWords = ex.mode !== 'recall';

  return (
    <div className="ex ex-write" ref={root}>
      <div className={`ex-body write-body ${multi ? 'has-words' : ''} ${result ? 'is-result' : ''}`}>
        <div className="write-head">
          <div>
            {retried && <RetryBanner focus />}
            <h2 className="ex-title">{title}</h2>
            <p className="ex-sub">{ex.prompt}</p>
          </div>
          <div className="write-head-side">
            {listening ? (
              <div className="listen-btns">
                <button type="button" className="btn btn-secondary listen-play" onClick={() => play()}>
                  {Icon.speaker()} Play
                </button>
                <button type="button" className="btn btn-quiet listen-slow" onClick={() => play(true)}>
                  Slow
                </button>
              </div>
            ) : (
              <SpeakButton text={ex.text} vocalized={ex.say} label="Hear it" />
            )}
            {ex.mode === 'copy' && !multi && (
              <div className="model-card" lang="ar" dir="rtl" aria-label="Model to copy">
                {ex.text}
              </div>
            )}
          </div>
        </div>

        {multi && (
          <div className="answer">
            <ol className="answer-line" dir="rtl" aria-label="Your answer">
              {shown.words.map((w, i) => {
                const done = setWords[i];
                const state = done ? (done.skipped ? 'skipped' : done.firstTry ? 'set' : 'fixed') : i === k ? 'current' : 'todo';
                const say = done ? done.say : shown.says[i];
                const word = done ? done.word : w;
                const visible = !!done || revealWords;
                const label = `Word ${i + 1}${
                  state === 'set' || state === 'fixed'
                    ? ''
                    : state === 'skipped'
                      ? ', filled in'
                      : state === 'current'
                        ? ', write this one next'
                        : ''
                }`;
                return (
                  <li key={i} className={`aword is-${state} ${i === fresh && done ? 'is-new' : ''}`}>
                    {visible ? (
                      <button type="button" className="aword-btn" onClick={() => sayNow(word, say)} aria-label={`${label}: hear it`}>
                        <bdi lang="ar">{word}</bdi>
                      </button>
                    ) : (
                      <span className="aword-blank" aria-label={label} />
                    )}
                  </li>
                );
              })}
            </ol>
            <p className="sr-only" role="status">
              {status}
            </p>
          </div>
        )}

        <InkPad
          ref={pad}
          className="pad"
          drawBackground={drawBackground}
          onChange={onInk}
          onResize={paintFeedback}
          onStrokeStart={() => {
            // At the first miss a pen-down on the pad is Try again: the stroke starts the retry.
            if (w1) tryAgain();
            // Writing clears whatever Show me drew.
            if (demoStop.current) stopDemo();
            pad.current?.clearOverlay();
          }}
          tool={tool}
          locked={locked}
          unlockPen={w1}
          label={
            listening || (multi && !revealWords)
              ? `Writing pad. ${title}${multi ? `, word ${k + 1}` : ''}`
              : `Writing pad. ${title} ${current}`
          }
        />

        <div className="pad-tools" role="toolbar" aria-label="Pen tools">
          <button type="button" className="tool" onClick={() => pad.current?.undo()} disabled={locked}>
            {Icon.undo()} Undo
          </button>
          <button
            type="button"
            className={`tool ${tool === 'erase' ? 'is-on' : ''}`}
            aria-pressed={tool === 'erase'}
            onClick={() => setTool((t) => (t === 'erase' ? 'ink' : 'erase'))}
            disabled={locked}
          >
            {Icon.eraser()} Eraser
          </button>
          <button type="button" className="tool" onClick={() => pad.current?.clear()} disabled={locked || !inkIds.length}>
            {Icon.clear()} Clear
          </button>
          <span className="tool-sep" />
          <div className="seg" role="radiogroup" aria-label="Pen style">
            {(['pen', 'qalam'] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={settings.penStyle === s}
                className={settings.penStyle === s ? 'is-on' : ''}
                onClick={() => updateSettings({ penStyle: s })}
              >
                {s === 'pen' ? 'Pen' : 'Qalam nib'}
              </button>
            ))}
          </div>
          <span className="tool-grow" />
          <button type="button" className="tool" onClick={showMe} disabled={locked || demoing}>
            {Icon.play()} {multi ? 'Show me this word' : 'Show me'}
          </button>
        </div>
        {pop && reward && <XpPop reward={reward} at={pop} onGone={() => setPop(null)} />}
      </div>

      <CheckBar {...bar} />
    </div>
  );
}
