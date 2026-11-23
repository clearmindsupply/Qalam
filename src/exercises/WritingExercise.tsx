import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../audio/sfx';
import { sayChoice, sayNow } from '../audio/speech';
import { stopSpeaking } from '../audio/tts';
import { updateSettings, useSettings } from '../core/settings';
import { InkPad, type InkPadHandle } from '../ink/InkPad';
import type { Stroke } from '../ink/types';
import { arabic, ARABIC_LETTER_NAMES } from '../script/arabic';
import { playDemo } from '../writing/demo';
import { drawFeedback, drawGhost, drawGuides } from '../writing/guides';
import { layoutLine, type LineLayout } from '../writing/layout';
import { verdictFor, type ScoreResult } from '../writing/scorer';
import { scoreSentence, scoreWord, splitWords, type SentenceScore, type WordScore } from '../writing/sentence';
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

type Checked = WordScore & { say?: string };

const wordHint = (w: WordScore) => w.result?.hints[0] ?? (w.result ? 'Compare with the green model.' : 'This word is missing.');

export function WritingExercise({ ex, onDone }: { ex: WriteExercise; onDone: (ok: boolean) => void }) {
  const settings = useSettings();
  const script = arabic;
  const pad = useRef<InkPadHandle>(null);
  const layout = useRef<LineLayout | null>(null);
  const demoStop = useRef<(() => void) | null>(null);
  const [inkIds, setInkIds] = useState<number[]>([]);
  const [tool, setTool] = useState<'ink' | 'erase'>('ink');
  const [result, setResult] = useState<SentenceScore | null>(null);
  const [matched, setMatched] = useState<Candidate | null>(null);
  const [checks, setChecks] = useState<Checked[]>([]);
  const [demoing, setDemoing] = useState(false);

  const listening = !!ex.audio;
  const title = ex.title ?? TITLES[ex.mode];
  const candidates = useMemo(() => [candidate(ex.text, ex.say), ...(ex.answers ?? []).map((a) => candidate(a.text, a.say))], [ex]);
  const multi = candidates.some((c) => c.words.length > 1);
  // Answers still possible given the words already checked.
  const live = candidates.filter((c) => checks.every((ch, i) => c.words[i] === ch.word));
  const shown = matched ?? live[0] ?? candidates[0];
  const checkedIds = new Set(checks.flatMap((c) => c.strokeIds));
  const fresh = inkIds.filter((id) => !checkedIds.has(id));
  const maxWords = Math.max(0, ...live.map((c) => c.words.length));
  const opts = { script, mode: ex.mode, names: ARABIC_LETTER_NAMES, passScore: settings.passScore };
  const revealWords = ex.mode !== 'recall';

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

  const drawBackground = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      const L = layoutLine(w, h, ex.text, script);
      layout.current = L;
      drawGuides(ctx, L);
      if (ex.mode === 'trace') drawGhost(ctx, ex.text, L, script);
    },
    [ex.text, ex.mode, script],
  );

  // The green model goes over each word that has been checked.
  const paintChecks = useCallback(() => {
    const p = pad.current,
      ctx = p?.overlay();
    if (!p || !ctx) return;
    p.clearOverlay();
    const words = result ? result.words : checks;
    for (const w of words) if (w.result) drawFeedback(ctx, w.result, w.word, w.layout, script);
  }, [result, checks, script]);
  useEffect(() => {
    if (!demoStop.current) paintChecks();
  }, [paintChecks]);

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
    demoStop.current = playDemo(ctx, ex.text, L, script, {
      color: 'rgba(28, 37, 65, 0.55)',
      tip: '#E0A526',
      reduced: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
      onDone: () => setDemoing(false),
    });
  };

  /** Check the word just written: the strokes since the last checked word. */
  const checkWord = () => {
    const L = layout.current,
      p = pad.current;
    if (!L || !p || result) return;
    const strokes = p.strokes().filter((s) => !checkedIds.has(s.id));
    if (!strokes.length) return;
    const k = checks.length;
    let best: Checked | null = null;
    const seen = new Set<string>();
    for (const c of live) {
      const word = c.words[k];
      if (!word || seen.has(word)) continue;
      seen.add(word);
      const w = scoreWord(strokes, c.words, k, c.text === ex.text ? L : layoutLine(L.w, L.h, c.text, script), c.text, opts);
      if (!best || (w.result?.score ?? 0) > (best.result?.score ?? 0)) best = { ...w, say: c.says[k] };
    }
    if (!best) return;
    stopDemo();
    setChecks([...checks, best]);
    sfx(best.ok ? 'good' : 'bad');
    sayNow(best.word, best.say);
  };

  const rewriteLast = () => {
    const last = checks[checks.length - 1];
    if (last) pad.current?.removeStrokes(last.strokeIds);
  };

  const check = () => {
    const L = layout.current,
      p = pad.current;
    if (!L || !p) return;
    const strokes = p.strokes();
    let best: { s: SentenceScore; c: Candidate } | null = null;
    for (const c of checks.length ? live : candidates) {
      const s = scoreSentence({
        ...opts,
        strokes,
        text: c.text,
        layout: c.text === ex.text ? L : layoutLine(L.w, L.h, c.text, script),
        checked: checks.map((ch) => ch.strokeIds),
      });
      if (s && (!best || Number(s.passed) - Number(best.s.passed) > 0 || (s.passed === best.s.passed && s.score > best.s.score)))
        best = { s, c };
    }
    if (!best) return;
    stopDemo();
    setResult(best.s);
    setMatched(best.c);
    sfx(best.s.passed ? 'good' : 'bad');
    const { text, say } = best.c;
    setTimeout(() => sayChoice(text, say), 400);
  };

  const retry = () => {
    pad.current?.reset();
    pad.current?.clearOverlay();
    setResult(null);
    setMatched(null);
    setChecks([]);
    setTool('ink');
  };

  const onInk = (strokes: Stroke[]) => {
    const ids = new Set(strokes.map((s) => s.id));
    setInkIds([...ids]);
    // A checked word whose ink was erased or undone is no longer checked, nor anything after it.
    setChecks((prev) => {
      const i = prev.findIndex((c) => c.strokeIds.some((id) => !ids.has(id)));
      return i < 0 ? prev : prev.slice(0, i);
    });
  };

  // Ctrl+Z / Ctrl+Y on the pad
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || result) return;
      const key = e.key.toLowerCase();
      if (key !== 'z' && key !== 'y') return;
      e.preventDefault();
      if (key === 'y' || e.shiftKey) pad.current?.redo();
      else pad.current?.undo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [result]);

  const passed = result?.passed ?? false;
  const single = result && result.words.length === 1 ? result.words[0].result : null;
  const last = !result ? checks[checks.length - 1] : undefined;
  const badWords = result ? result.words.filter((w) => !w.ok) : [];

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
            {ex.mode === 'copy' && (
              <div className="model-card" lang="ar" dir="rtl" aria-label="Model to copy">
                {ex.text}
              </div>
            )}
          </div>
        </div>

        {multi && (
          <div className="word-row">
            <ol className="word-strip" dir="rtl" aria-label="Words in this sentence">
              {shown.words.map((w, i) => {
                const done = result ? result.words[i] : checks[i];
                const state = done ? (done.ok ? 'ok' : 'bad') : i === checks.length && !result ? 'current' : 'todo';
                const visible = !!done || revealWords;
                const say = shown.says[i];
                const label = `Word ${i + 1}${state === 'ok' ? ', right' : state === 'bad' ? ', needs another try' : state === 'current' ? ', next' : ''}`;
                return (
                  <li key={i} className={`wslot is-${state}`}>
                    {visible ? (
                      <button type="button" className="wslot-btn" onClick={() => sayNow(w, say)} aria-label={`${label}: hear it`}>
                        <bdi lang="ar">{w}</bdi>
                        {state === 'ok' && <span className="wslot-mark">{Icon.check()}</span>}
                        {state === 'bad' && <span className="wslot-mark">{Icon.cross()}</span>}
                      </button>
                    ) : (
                      <span className="wslot-blank" aria-label={label} />
                    )}
                  </li>
                );
              })}
            </ol>
            {last && (
              <p className={`word-note ${last.ok ? 'is-ok' : 'is-bad'}`} role="status">
                {last.ok ? (
                  <>
                    Right: <bdi lang="ar">{last.word}</bdi>
                  </>
                ) : (
                  <>
                    <bdi lang="ar">{last.word}</bdi>: {withArabic(wordHint(last))}{' '}
                    <button type="button" className="btn btn-quiet word-rewrite" onClick={rewriteLast}>
                      Rewrite it
                    </button>
                  </>
                )}
              </p>
            )}
          </div>
        )}

        <InkPad
          ref={pad}
          className="pad"
          drawBackground={drawBackground}
          onChange={onInk}
          onStrokeStart={() => {
            if (!demoStop.current) return;
            stopDemo();
            paintChecks();
          }}
          tool={tool}
          locked={!!result}
          label={listening ? `Writing pad. ${title}` : `Writing pad. ${title} ${ex.text}`}
        />

        <div className="pad-tools" role="toolbar" aria-label="Pen tools">
          <button type="button" className="tool" onClick={() => pad.current?.undo()} disabled={!!result}>
            {Icon.undo()} Undo
          </button>
          <button
            type="button"
            className={`tool ${tool === 'erase' ? 'is-on' : ''}`}
            aria-pressed={tool === 'erase'}
            onClick={() => setTool((t) => (t === 'erase' ? 'ink' : 'erase'))}
            disabled={!!result}
          >
            {Icon.eraser()} Eraser
          </button>
          <button type="button" className="tool" onClick={() => pad.current?.clear()} disabled={!!result || !inkIds.length}>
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
          <button type="button" className="tool" onClick={showMe} disabled={!!result || demoing}>
            {Icon.play()} Show me
          </button>
          {multi && (
            <button
              type="button"
              className="tool tool-word"
              onClick={checkWord}
              disabled={!!result || !fresh.length || checks.length >= maxWords}
              title="Check the word you just wrote and hear it"
            >
              {Icon.check()} Check word
            </button>
          )}
        </div>
      </div>

      <CheckBar
        state={result ? (passed ? 'correct' : 'wrong') : 'idle'}
        canCheck={inkIds.length > 0}
        onCheck={check}
        onSkip={() => onDone(false)}
        onRetry={retry}
        wrongPrimary="retry"
        onContinue={() => onDone(passed)}
        badge={result ? <ScoreRing score={result.score} pass={settings.passScore} /> : undefined}
        title={
          result
            ? single
              ? titleFor(single, settings.passScore)
              : passed
                ? verdictFor(result.score, settings.passScore)
                : badWords.length === 1
                  ? 'One word needs another look'
                  : `${badWords.length} words need another look`
            : undefined
        }
        detail={
          result ? (
            <>
              {ex.reveal && (
                <p className="reveal">
                  <bdi lang="ar" className="reveal-ar">
                    {ex.reveal.ar}
                  </bdi>{' '}
                  <span className="reveal-en">{ex.reveal.en}</span>
                  {ex.answers?.length && matched ? (
                    <>
                      {' '}
                      <span className="reveal-answer">
                        Answer: <bdi lang="ar">{matched.text}</bdi>
                      </span>
                    </>
                  ) : null}
                </p>
              )}
              {single ? (
                feedbackFor(single, passed)
              ) : result.words.length === 1 ? (
                'Nothing written for this word.'
              ) : badWords.length ? (
                <ul className="hints">
                  {badWords.map((w) => (
                    <li key={w.index}>
                      <bdi className="ar-inline" lang="ar">
                        {w.word}
                      </bdi>
                      : {withArabic(wordHint(w))}
                    </li>
                  ))}
                </ul>
              ) : (
                'Green shows the model under your writing.'
              )}
            </>
          ) : undefined
        }
      />
    </div>
  );
}
