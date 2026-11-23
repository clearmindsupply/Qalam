import { useCallback, useEffect, useRef, useState } from 'react';
import { auditWriting, CATEGORY_LABEL, type AuditOutcome } from '../ai/audit';
import { ClaudeError, estimateCost, MODELS, useClaude } from '../ai/claude';
import { imageToPad, renderInkImage, type InkImage } from '../ai/inkImage';
import { makePracticeSet } from '../ai/practice';
import { recordAudit, recurringForPrompt, topPatterns, useProfile, type PatternStatus } from '../ai/profile';
import { sfx } from '../audio/sfx';
import { sayNow } from '../audio/speech';
import { updateSettings, useSettings } from '../core/settings';
import { Icon } from '../exercises/ui';
import { InkPad, type InkPadHandle } from '../ink/InkPad';
import { PAD_COLORS } from '../writing/guides';

type Phase = 'idle' | 'loading' | 'done' | 'error';

const STATUS_LABEL: Record<PatternStatus, string> = {
  improved: 'Improved',
  still_present: 'Still there',
  not_tested: 'Not on this page',
};

const SEVERITY_COLOR = { major: '#C0392B', minor: '#B67C0E' } as const;
const SEVERITY_FILL = { major: 'rgba(192, 57, 43, 0.10)', minor: 'rgba(224, 165, 38, 0.16)' } as const;

/**
 * Free writing reviewed by Claude. Write anything on a ruled page; Claude reads it, says
 * what it read, corrects it, marks each mistake on the page, and remembers what keeps
 * coming up so the next check looks for it.
 */
export function FreeWrite({ onExit, go }: { onExit: () => void; go: (route: string) => void }) {
  const claude = useClaude();
  const settings = useSettings();
  const profile = useProfile();
  const pad = useRef<InkPadHandle>(null);
  const baselines = useRef<number[]>([]);
  const abort = useRef<AbortController | null>(null);
  const [hasInk, setHasInk] = useState(false);
  const [tool, setTool] = useState<'ink' | 'erase'>('ink');
  const [intended, setIntended] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [error, setError] = useState('');
  const [out, setOut] = useState<{ audit: AuditOutcome; img: InkImage } | null>(null);
  const [stale, setStale] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const hasKey = !!claude.apiKey.trim();
  const modelLabel = MODELS.find((m) => m.id === claude.model)?.label ?? claude.model;

  const drawBackground = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const lineH = Math.max(100, Math.min(150, h / 4));
    const ys: number[] = [];
    for (let y = lineH * 0.8; y < h - lineH * 0.12; y += lineH) ys.push(y);
    baselines.current = ys;
    const hline = (y: number) => {
      ctx.beginPath();
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(w, Math.round(y) + 0.5);
      ctx.stroke();
    };
    ctx.save();
    ctx.strokeStyle = PAD_COLORS.margin;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w - 40.5, 0);
    ctx.lineTo(w - 40.5, h);
    ctx.stroke();
    for (const y of ys) {
      ctx.setLineDash([2, 6]);
      ctx.strokeStyle = PAD_COLORS.ruleFaint;
      ctx.lineWidth = 1;
      hline(y - lineH * 0.3);
      ctx.setLineDash([]);
      ctx.strokeStyle = PAD_COLORS.baseline;
      ctx.lineWidth = 1.5;
      hline(y);
    }
    ctx.restore();
  }, []);

  // Numbered boxes on the page for each issue Claude located.
  const drawIssues = useCallback(() => {
    const p = pad.current;
    const ctx = p?.overlay();
    if (!p || !ctx) return;
    p.clearOverlay();
    if (!out || stale) return;
    const { w } = p.size();
    out.audit.result.issues.forEach((iss, i) => {
      if (iss.box.length !== 4) return;
      const [x1, y1] = imageToPad(out.img, iss.box[0], iss.box[1]);
      const [x2, y2] = imageToPad(out.img, iss.box[2], iss.box[3]);
      const on = active === i;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x1 - 5, y1 - 5, x2 - x1 + 10, y2 - y1 + 10, 8);
      if (on) {
        ctx.fillStyle = SEVERITY_FILL[iss.severity];
        ctx.fill();
      }
      ctx.setLineDash(on ? [] : [6, 4]);
      ctx.lineWidth = on ? 3 : 2;
      ctx.strokeStyle = SEVERITY_COLOR[iss.severity];
      ctx.stroke();
      const bx = Math.min(w - 14, x2 + 6),
        by = Math.max(14, y1 - 6);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(bx, by, 12, 0, Math.PI * 2);
      ctx.fillStyle = SEVERITY_COLOR[iss.severity];
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), bx, by + 0.5);
      ctx.restore();
    });
  }, [out, stale, active]);

  useEffect(() => {
    drawIssues();
  }, [drawIssues]);

  useEffect(() => () => abort.current?.abort(), []);

  const check = async () => {
    const p = pad.current;
    if (!p) return;
    const { w, h } = p.size();
    const img = renderInkImage(p.strokes(), baselines.current, w, h);
    if (!img) return;
    abort.current?.abort();
    const ac = new AbortController();
    abort.current = ac;
    setPhase('loading');
    setError('');
    setActive(null);
    try {
      const audit = await auditWriting(img, { intended, recurring: recurringForPrompt() }, ac.signal);
      recordAudit(audit.result);
      setOut({ audit, img });
      setStale(false);
      setPhase('done');
      sfx('pop');
    } catch (e) {
      if (e instanceof ClaudeError && e.kind === 'aborted') {
        setPhase(out ? 'done' : 'idle');
        return;
      }
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setPhase('error');
    }
  };

  const practice = (letters: string[], words: { text: string; vocalized?: string }[]) => {
    if (!letters.length && !words.length) return;
    makePracticeSet(letters, words);
    go('run/practice');
  };

  const r = out?.audit.result;
  const patterns = topPatterns(profile, 5);
  const patternLetters = [...new Set(patterns.map((p) => p.letter).filter((l): l is string => !!l))].slice(0, 4);
  const cost = out ? estimateCost(out.audit.model as never, out.audit.usage.input, out.audit.usage.output) : null;

  const profilePanel = patterns.length > 0 && (
    <section className="fw-block">
      <h3>What keeps coming up</h3>
      <ul className="fw-patterns">
        {patterns.map((p) => (
          <li key={p.key}>
            <span>{withArabic(p.label)}</span>
            <span className="fw-count">
              {p.count}×{p.status ? `, ${STATUS_LABEL[p.status].toLowerCase()}` : ''}
            </span>
          </li>
        ))}
      </ul>
      {patternLetters.length > 0 && (
        <button type="button" className="btn btn-secondary btn-small" onClick={() => practice(patternLetters, [])}>
          Practice these letters
        </button>
      )}
      <p className="fw-muted">
        {profile.sessions} {profile.sessions === 1 ? 'page' : 'pages'} checked. Claude looks for these on every new page.
      </p>
    </section>
  );

  let panel: React.ReactNode;
  if (!hasKey) {
    panel = (
      <section className="fw-block">
        <h3>Connect Claude</h3>
        <p>
          Free writing sends a picture of your page to Claude, which reads it, corrects it, and marks each mistake. It needs your Claude API
          key.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => go('settings')}>
          Add API key
        </button>
      </section>
    );
  } else if (phase === 'loading') {
    panel = (
      <section className="fw-block fw-loading" role="status">
        <h3>Claude is reading your page</h3>
        <p className="fw-muted">This usually takes 10 to 30 seconds.</p>
        <div className="fw-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <button type="button" className="btn btn-quiet" onClick={() => abort.current?.abort()}>
          Stop
        </button>
      </section>
    );
  } else if (phase === 'error') {
    panel = (
      <section className="fw-block">
        <h3 className="fw-error-title">The check did not go through</h3>
        <p>{error}</p>
        <div className="fw-row">
          <button type="button" className="btn btn-primary" onClick={check} disabled={!hasInk}>
            Try again
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => go('settings')}>
            Settings
          </button>
        </div>
      </section>
    );
  } else if (phase === 'done' && r) {
    panel = (
      <>
        {stale && <p className="fw-stale">You changed the page. Check again for fresh feedback.</p>}
        {!r.legible ? (
          <section className="fw-block">
            <h3>Claude could not read this page</h3>
            <p>{r.summary}</p>
          </section>
        ) : (
          <>
            <section className="fw-block">
              <div className="fw-head">
                <h3>Claude read</h3>
                <button type="button" className="btn btn-quiet btn-small" onClick={() => sayNow(r.transcription.replace(/[؟?]/g, ' '))}>
                  {Icon.speaker()} Hear what you wrote
                </button>
              </div>
              <p className="fw-ar" lang="ar" dir="rtl">
                {r.transcription}
              </p>
            </section>
            <section className="fw-block">
              <div className="fw-head">
                <h3>Corrected</h3>
                <button type="button" className="btn btn-quiet btn-small" onClick={() => sayNow(r.corrected, r.vocalized)}>
                  {Icon.speaker()} Hear it correctly
                </button>
              </div>
              {r.corrected.trim() === r.transcription.trim() ? (
                <p className="fw-muted">No corrections needed.</p>
              ) : (
                <p className="fw-ar" lang="ar" dir="rtl">
                  {r.corrected}
                </p>
              )}
              <p className="fw-translation">{r.translation}</p>
            </section>
            {r.summary && <p className="fw-summary">{r.summary}</p>}
            {r.issues.length > 0 && (
              <section className="fw-block">
                <h3>
                  {r.issues.length} {r.issues.length === 1 ? 'thing' : 'things'} to fix
                </h3>
                <ol className="fw-issues">
                  {r.issues.map((iss, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        className={`fw-issue ${active === i ? 'is-on' : ''}`}
                        aria-pressed={active === i}
                        onClick={() => setActive(active === i ? null : i)}
                      >
                        <span className={`fw-num sev-${iss.severity}`}>{i + 1}</span>
                        <span className="fw-issue-body">
                          <span className="fw-cat">
                            {CATEGORY_LABEL[iss.category]}
                            {iss.severity === 'major' ? ', major' : ''}
                            {iss.box.length !== 4 ? ', not marked on the page' : ''}
                          </span>
                          {(iss.written || iss.expected) && (
                            <span className="fw-fix">
                              <bdi className="fw-was">{iss.written || '…'}</bdi>
                              <span aria-hidden="true"> → </span>
                              <span className="sr-only"> should be </span>
                              <bdi className="fw-now">{iss.expected || '…'}</bdi>
                            </span>
                          )}
                          <span className="fw-why">{withArabic(iss.explanation)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {r.strengths.length > 0 && (
              <section className="fw-block">
                <h3>Done well</h3>
                <ul className="fw-list">
                  {r.strengths.map((s) => (
                    <li key={s}>{withArabic(s)}</li>
                  ))}
                </ul>
              </section>
            )}
            {r.recurring.length > 0 && (
              <section className="fw-block">
                <h3>Since last time</h3>
                <ul className="fw-patterns">
                  {r.recurring.map((x) => (
                    <li key={x.pattern}>
                      <span>{withArabic(x.pattern)}</span>
                      <span className={`fw-status st-${x.status}`}>{STATUS_LABEL[x.status]}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {(r.practice.letters.length > 0 || r.practice.words.length > 0) && (
              <section className="fw-block">
                <h3>Practice next</h3>
                <div className="fw-chips" lang="ar">
                  {r.practice.letters.map((t) => (
                    <button key={t} type="button" className="fw-chip" onClick={() => sayNow(t)} aria-label={`Hear ${t}`}>
                      {t}
                    </button>
                  ))}
                  {r.practice.words.map((w) => (
                    <button
                      key={w.text}
                      type="button"
                      className="fw-chip"
                      onClick={() => sayNow(w.text, w.vocalized)}
                      aria-label={`Hear ${w.text}`}
                    >
                      {w.text}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn-primary btn-small" onClick={() => practice(r.practice.letters, r.practice.words)}>
                  Practice these
                </button>
              </section>
            )}
          </>
        )}
        <p className="fw-muted fw-usage">
          {modelLabel}. {out.audit.usage.input.toLocaleString()} tokens in, {out.audit.usage.output.toLocaleString()} out
          {cost !== null ? `, about $${cost.toFixed(cost < 0.01 ? 3 : 2)}` : ''}.
        </p>
      </>
    );
  } else {
    panel = (
      <>
        <section className="fw-block">
          <h3>Write anything</h3>
          <p>
            A sentence about your day, words from class, a short paragraph. Then check it. Claude tells you what it read, corrects it, and
            marks each mistake on the page.
          </p>
        </section>
        {profilePanel}
      </>
    );
  }

  return (
    <div className="free">
      <header className="runner-top">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Back">
          {Icon.close()}
        </button>
        <h1 className="lab-title">Free write</h1>
        <span className="tool-grow" />
        {hasKey && <span className="fw-model">{modelLabel}</span>}
      </header>
      <div className="free-body">
        <section className="free-main">
          <label className="free-intent">
            <span>What you meant to write, if you want to say (English or Arabic)</span>
            <input
              dir="auto"
              value={intended}
              onChange={(e) => setIntended(e.target.value)}
              placeholder="For example: I live in Virginia and I study Arabic."
            />
          </label>
          <InkPad
            ref={pad}
            className="pad free-pad"
            drawBackground={drawBackground}
            onChange={(s) => setHasInk(s.length > 0)}
            onStrokeStart={() => {
              if (out && !stale) setStale(true);
            }}
            tool={tool}
            label="Free writing page"
          />
          <div className="pad-tools" role="toolbar" aria-label="Pen tools">
            <button type="button" className="tool" onClick={() => pad.current?.undo()}>
              {Icon.undo()} Undo
            </button>
            <button
              type="button"
              className={`tool ${tool === 'erase' ? 'is-on' : ''}`}
              aria-pressed={tool === 'erase'}
              onClick={() => setTool((t) => (t === 'erase' ? 'ink' : 'erase'))}
            >
              {Icon.eraser()} Eraser
            </button>
            <button
              type="button"
              className="tool"
              disabled={!hasInk}
              onClick={() => {
                pad.current?.clear();
                if (out) setStale(true);
              }}
            >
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
            <button type="button" className="btn btn-primary" onClick={check} disabled={!hasInk || !hasKey || phase === 'loading'}>
              {phase === 'loading' ? 'Checking…' : 'Check with Claude'}
            </button>
          </div>
        </section>
        <aside className="free-side" aria-live="polite">
          {panel}
        </aside>
      </div>
    </div>
  );
}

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
