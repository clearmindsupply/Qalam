import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../audio/sfx';
import { sayChoice, sayNow } from '../audio/speech';
import { stopSpeaking } from '../audio/tts';
import { reducedMotion } from '../core/motion';
import { updateSettings, useSettings } from '../core/settings';
import { InkPad, type InkPadHandle } from '../ink/InkPad';
import type { Stroke } from '../ink/types';
import { arabic, ARABIC_LETTER_NAMES } from '../script/arabic';
import { playDemo } from '../writing/demo';
import { drawFeedback, drawGhost, drawGuides } from '../writing/guides';
import { layoutLine, type LineLayout } from '../writing/layout';
import { scoreWriting, verdictFor, type ScoreResult } from '../writing/scorer';
import { splitWords } from '../writing/sentence';
import { useLater } from './later';
import type { WriteExercise } from './types';
import { CheckBar, Icon, ScoreRing, SpeakButton } from './ui';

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

/** One accepted answer, split into words with the vowelled form of each for speech. */
interface Candidate {
  text: string;
  say?: string;
  words: string[];
  says: (string | undefined)[];
}

function candidate(text: string, say?: string): Candidate {
  const words = splitWords(text);
  const sw = say ? splitWords(say) : [];
  return { text, say, words, says: words.map((_, i) => (sw.length === words.length ? sw[i] : undefined)) };
}

/** Something the pad's ink can be scored against: a whole answer, or the next word of one. */
interface Target {
  text: string;
  say?: string;
}

/** A word of a sentence that has been written and set into the answer line. */
interface SetWord {
  word: string;
  say?: string;
  score: number;
  /** Right on its first check */
  firstTry: boolean;
  /** Filled in after the learner chose to skip it */
  skipped: boolean;
}

interface Attempt {
  target: Target;
  result: ScoreResult;
  layout: LineLayout;
  ok: boolean;
}

/**
 * A writing exercise. A letter or a single word is written whole and checked once. A
 * sentence is written one word at a time: each word is checked and spoken on its own, then
 * set in print in the answer line above the pad, and the pad clears for the next word.
 */
export function WritingExercise({
  ex,
  onDone,
  rewardNote,
}: {
  ex: WriteExercise;
  onDone: (ok: boolean) => void;
  /** Keep writing: what a right first try earns, added to the result line so it is announced with it (" +4 XP") */
  rewardNote?: () => string | undefined;
}) {
  const settings = useSettings();
  const script = arabic;
  const pad = useRef<InkPadHandle>(null);
  const layout = useRef<LineLayout | null>(null);
  const demoStop = useRef<(() => void) | null>(null);
  const [inkIds, setInkIds] = useState<number[]>([]);
  const [tool, setTool] = useState<'ink' | 'erase'>('ink');
  const [demoing, setDemoing] = useState(false);
  /** The last check of what is on the pad, kept while it is shown */
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  /** Whether the item now on the pad has been checked wrong before */
  const [missed, setMissed] = useState(false);
  const [setWords, setSetWords] = useState<SetWord[]>([]);
  const [fresh, setFresh] = useState(-1);
  const [status, setStatus] = useState('');
  const later = useLater();

  const listening = !!ex.audio;
  const title = ex.title ?? TITLES[ex.mode];
  const candidates = useMemo(() => [candidate(ex.text, ex.say), ...(ex.answers ?? []).map((a) => candidate(a.text, a.say))], [ex]);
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
  if (!multi) targets.push(...candidates.map((c) => ({ text: c.text, say: c.say })));
  else
    for (const c of live) if (c.words[k] && !targets.some((t) => t.text === c.words[k])) targets.push({ text: c.words[k], say: c.says[k] });
  // Once the last word is set, the pad keeps its layout rather than jumping to the whole line.
  const current = targets[0]?.text ?? setWords.at(-1)?.word ?? ex.text;

  // Single items finish on a passing check; sentences when the last word is set.
  const singleDone = !multi && !!attempt?.ok;
  const locked = finished || !!attempt;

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

  // The green model goes over checked ink. The bar below grows when it shows a result, which
  // resizes the pad and clears its overlay, so this runs again after every resize too.
  const paintFeedback = useCallback(() => {
    const p = pad.current,
      ctx = p?.overlay();
    if (!p || !ctx || demoStop.current) return;
    p.clearOverlay();
    if (attempt) drawFeedback(ctx, attempt.result, attempt.target.text, attempt.layout, script);
  }, [attempt, script]);
  useEffect(paintFeedback, [paintFeedback]);

  const stopDemo = () => {
    demoStop.current?.();
    demoStop.current = null;
    setDemoing(false);
  };
  useEffect(() => () => demoStop.current?.(), []);

  const showMe = () => {
    const L = layout.current,
      ctx = pad.current?.overlay();
    if (!L || !ctx) return;
    stopDemo();
    pad.current!.clearOverlay();
    setDemoing(true);
    demoStop.current = playDemo(ctx, current, L, script, {
      color: 'rgba(28, 37, 65, 0.55)',
      tip: '#E0A526',
      reduced: reducedMotion(),
      onDone: () => setDemoing(false),
    });
  };

  const clearPad = () => {
    pad.current?.reset();
    pad.current?.clearOverlay();
    setInkIds([]);
    setTool('ink');
  };

  /** Put a word into the answer line and get the pad ready for the next one. */
  const setWord = (t: Target, score: number, skipped: boolean) => {
    setSetWords((ws) => [...ws, { word: t.text, say: t.say, score, firstTry: !missed && !skipped, skipped }]);
    setFresh(k);
    setMissed(false);
    setAttempt(null);
    clearPad();
  };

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
      if (!best.ok) setMissed(true);
      later(() => sayChoice(best.target.text, best.target.say), 400);
      return;
    }
    // The word is spoken either way, so the learner hears what it should be.
    sayNow(best.target.text, best.target.say);
    if (best.ok) {
      const last = live.some((c) => c.words.length === k + 1 && c.words[k] === best.target.text);
      setStatus(`Right: ${best.target.text}.${last ? '' : ' Write the next word.'}`);
      setWord(best.target, best.result.score, false);
      if (last) {
        const c = live.find((x) => x.words.length === k + 1 && x.words[k] === best.target.text)!;
        later(() => sayChoice(c.text, c.say), 1100);
      }
    } else {
      setStatus('');
      setAttempt(best);
      setMissed(true);
    }
  };

  /** Clear the pad for another go at the same word, or the whole item. */
  const tryAgain = () => {
    stopDemo();
    setAttempt(null);
    clearPad();
  };

  /** Start the whole sentence over. */
  const restart = () => {
    stopDemo();
    setSetWords([]);
    setFresh(-1);
    setMissed(false);
    setAttempt(null);
    setStatus('');
    clearPad();
  };

  /** Give up on this word: it is set for the learner, marked, and spoken. */
  const skipWord = () => {
    const t = attempt?.target ?? targets[0];
    if (!t) return;
    sayNow(t.text, t.say);
    setStatus(`Filled in: ${t.text}.`);
    setWord(t, 0, true);
  };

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
    const all = firstTry === setWords.length;
    bar = {
      state: skipped ? 'wrong' : 'correct',
      wrongPrimary: 'continue',
      onRetry: restart,
      onContinue: () => onDone(all),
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
          {all && !skipped && rewardNote?.()}
        </>
      ),
    };
  } else if (attempt) {
    bar = {
      state: attempt.ok ? 'correct' : 'wrong',
      wrongPrimary: 'retry',
      onRetry: tryAgain,
      skipLabel: multi ? 'Skip word' : 'Skip',
      onContinue: multi ? skipWord : () => onDone(attempt.ok && !missed),
      badge: <ScoreRing score={attempt.result.score} pass={pass} />,
      title: titleFor(attempt.result, pass),
      detail: (
        <>
          {!multi && reveal}
          {multi && (
            <p className="word-target">
              The word was <bdi lang="ar">{attempt.target.text}</bdi>.
            </p>
          )}
          {feedbackFor(attempt.result, attempt.ok)}
          {!multi && attempt.ok && !missed && rewardNote?.()}
        </>
      ),
    };
    if (singleDone) bar.onContinue = () => onDone(!missed);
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
    <div className="ex ex-write">
      <div className={`ex-body write-body ${multi ? 'has-words' : ''}`}>
        <div className="write-head">
          <div>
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
            // Writing clears whatever Show me drew.
            if (demoStop.current) stopDemo();
            pad.current?.clearOverlay();
          }}
          tool={tool}
          locked={locked}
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
      </div>

      <CheckBar {...bar} />
    </div>
  );
}
