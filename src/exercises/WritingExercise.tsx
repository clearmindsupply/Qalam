import { useCallback, useEffect, useRef, useState } from 'react';
import { sfx } from '../audio/sfx';
import { sayChoice } from '../audio/speech';
import { updateSettings, useSettings } from '../core/settings';
import { InkPad, type InkPadHandle } from '../ink/InkPad';
import { arabic, ARABIC_LETTER_NAMES } from '../script/arabic';
import { playDemo } from '../writing/demo';
import { drawFeedback, drawGhost, drawGuides } from '../writing/guides';
import { layoutLine, type LineLayout } from '../writing/layout';
import { scoreWriting, verdictFor, type ScoreResult } from '../writing/scorer';
import type { WriteExercise } from './types';
import { CheckBar, Icon, ScoreRing, SpeakButton } from './ui';

const TITLES = { trace: 'Trace', copy: 'Copy', recall: 'Write from memory' } as const;

/** Render runs of Arabic inside an English hint in the Naskh face. */
function withArabic(text: string) {
  return text.split(/([\u0600-\u06FF]+)/).map((part, i) =>
    /[\u0600-\u06FF]/.test(part) ? (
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

export function WritingExercise({ ex, onDone }: { ex: WriteExercise; onDone: (ok: boolean) => void }) {
  const settings = useSettings();
  const script = arabic;
  const pad = useRef<InkPadHandle>(null);
  const layout = useRef<LineLayout | null>(null);
  const demoStop = useRef<(() => void) | null>(null);
  const [hasInk, setHasInk] = useState(false);
  const [tool, setTool] = useState<'ink' | 'erase'>('ink');
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [demoing, setDemoing] = useState(false);

  const drawBackground = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      const L = layoutLine(w, h, ex.text, script);
      layout.current = L;
      drawGuides(ctx, L);
      if (ex.mode === 'trace') drawGhost(ctx, ex.text, L, script);
    },
    [ex.text, ex.mode, script],
  );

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

  const check = () => {
    const L = layout.current,
      p = pad.current;
    if (!L || !p) return;
    const r = scoreWriting({
      strokes: p.strokes(),
      text: ex.text,
      layout: L,
      script,
      mode: ex.mode,
      names: ARABIC_LETTER_NAMES,
      passScore: settings.passScore,
    });
    if (!r) return;
    stopDemo();
    p.clearOverlay();
    drawFeedback(p.overlay()!, r, ex.text, L, script);
    setResult(r);
    sfx(r.score >= settings.passScore ? 'good' : 'bad');
    setTimeout(() => sayChoice(ex.text, ex.say), 400);
  };

  const retry = () => {
    pad.current?.reset();
    pad.current?.clearOverlay();
    setResult(null);
    setTool('ink');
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

  const passed = result ? result.score >= settings.passScore : false;

  return (
    <div className="ex ex-write">
      <div className="ex-body write-body">
        <div className="write-head">
          <div>
            <h2 className="ex-title">{TITLES[ex.mode]}</h2>
            <p className="ex-sub">{ex.prompt}</p>
          </div>
          <div className="write-head-side">
            <SpeakButton text={ex.text} vocalized={ex.say} label="Hear it" />
            {ex.mode === 'copy' && (
              <div className="model-card" lang="ar" dir="rtl" aria-label="Model to copy">
                {ex.text}
              </div>
            )}
          </div>
        </div>

        <InkPad
          ref={pad}
          className="pad"
          drawBackground={drawBackground}
          onChange={(s) => setHasInk(s.length > 0)}
          onStrokeStart={() => {
            if (!demoStop.current) return;
            stopDemo();
            pad.current?.clearOverlay();
          }}
          tool={tool}
          locked={!!result}
          label={`Writing pad. ${TITLES[ex.mode]} ${ex.text}`}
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
          <button type="button" className="tool" onClick={() => pad.current?.clear()} disabled={!!result || !hasInk}>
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
        </div>
      </div>

      <CheckBar
        state={result ? (passed ? 'correct' : 'wrong') : 'idle'}
        canCheck={hasInk}
        onCheck={check}
        onSkip={() => onDone(false)}
        onRetry={retry}
        wrongPrimary="retry"
        onContinue={() => onDone(passed)}
        badge={result ? <ScoreRing score={result.score} pass={settings.passScore} /> : undefined}
        title={result ? titleFor(result, settings.passScore) : undefined}
        detail={
          result ? (
            result.hints.length ? (
              <ul className="hints">
                {result.hints.map((h) => (
                  <li key={h}>{withArabic(h)}</li>
                ))}
              </ul>
            ) : result.missed.length > 3 ? (
              'Green shows the model. Red marks parts you missed.'
            ) : passed ? (
              'Green shows the model under your writing.'
            ) : (
              'Compare with the green model and try again.'
            )
          ) : undefined
        }
      />
    </div>
  );
}
