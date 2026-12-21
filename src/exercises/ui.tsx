import { useEffect, useRef, type ReactNode } from 'react';
import { speechFor } from '../audio/speech';
import { speak, useVoices } from '../audio/tts';

const svg = (d: ReactNode, size = 20) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {d}
  </svg>
);

export const Icon = {
  undo: () =>
    svg(
      <>
        <path d="M9 14 4 9l5-5" />
        <path d="M4 9h11a5 5 0 0 1 0 10h-3" />
      </>,
    ),
  redo: () =>
    svg(
      <>
        <path d="m15 14 5-5-5-5" />
        <path d="M20 9H9a5 5 0 0 0 0 10h3" />
      </>,
    ),
  eraser: () =>
    svg(
      <>
        <path d="m7 21-4-4a2 2 0 0 1 0-3L13 4a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-9 9" />
        <path d="M22 21H7" />
        <path d="m5 11 9 9" />
      </>,
    ),
  clear: () =>
    svg(
      <>
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="M19 6l-1 14H6L5 6" />
      </>,
    ),
  play: () => svg(<path d="M7 4v16l13-8z" />),
  speaker: () =>
    svg(
      <>
        <path d="M11 5 6 9H2v6h4l5 4z" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        <path d="M19 5a10 10 0 0 1 0 14" />
      </>,
    ),
  close: () =>
    svg(
      <>
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </>,
      22,
    ),
  gear: () =>
    svg(
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
      </>,
    ),
  pen: () =>
    svg(
      <>
        <path d="M12 19l7-7 3 3-7 7-3-3z" />
        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
        <path d="M2 2l7.586 7.586" />
        <circle cx="11" cy="11" r="2" />
      </>,
    ),
  check: () => svg(<path d="M20 6 9 17l-5-5" />, 26),
  cross: () =>
    svg(
      <>
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </>,
      26,
    ),
};

/** English text with Arabic runs set in the Naskh face and isolated for direction. */
export function Mixed({ text }: { text: string }) {
  return (
    <>
      {text.split(/([\u0600-\u06FF]+(?:[\s،]+[\u0600-\u06FF]+)*)/).map((part, i) =>
        /[\u0600-\u06FF]/.test(part) ? (
          <bdi key={i} className="ar-inline" lang="ar">
            {part}
          </bdi>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** Speaker button. Letters are read by name and words from their vowelled form (see audio/speech.ts). */
export function SpeakButton({ text, vocalized, label = 'Play audio' }: { text: string; vocalized?: string; label?: string }) {
  const u = speechFor(text, vocalized);
  const voices = useVoices(u?.lang ?? 'ar');
  const ok = !!u && (u.lang === 'en' || voices.length > 0);
  return (
    <button
      type="button"
      className="icon-btn speak"
      onClick={() => u && speak(u.text, u.lang)}
      disabled={!ok}
      title={ok ? label : 'No Arabic voice found. Add one in Settings.'}
      aria-label={label}
    >
      {Icon.speaker()}
    </button>
  );
}

/**
 * The result ring: a score out of 100, or (with `label`) a share such as the words right on the first
 * try. Green when it reaches the pass score, red below it; `good` sets the colour where the result has
 * already decided it, so the ring agrees with the bar it sits in (TO-42A fix round 1, F-6: a done
 * sentence with 1 of 2 words right on the first try shows 50 in green).
 */
export function ScoreRing({ score, pass, label, good }: { score: number; pass: number; label?: string; good?: boolean }) {
  const r = 22,
    c = 2 * Math.PI * r;
  good ??= score >= pass;
  return (
    <div className={`score-ring ${good ? 'is-good' : 'is-bad'}`} role="img" aria-label={label ?? `Score ${score} out of 100`}>
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r={r} className="track" />
        <circle
          cx="28"
          cy="28"
          r={r}
          className="fill"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
          transform="rotate(-90 28 28)"
        />
      </svg>
      <span>{score}</span>
    </div>
  );
}

export type CheckState = 'idle' | 'correct' | 'wrong';

const btnClass = (a: { kind: string; className?: string }) => ['btn', `btn-${a.kind}`, a.className].filter(Boolean).join(' ');

/** A button in a result state: the primary one is lipped and runs on Enter. */
export interface BarAction {
  label: string;
  run: () => void;
  kind: 'primary' | 'secondary' | 'quiet';
  /** An extra class for the button (flow writing's Done is `flow-done`) */
  className?: string;
}

interface CheckBarProps {
  state: CheckState;
  canCheck?: boolean;
  checkLabel?: string;
  onCheck?: () => void;
  onContinue: () => void;
  onSkip?: () => void;
  onRetry?: () => void;
  /** Label for the button that gives up after a wrong answer */
  skipLabel?: string;
  /** Which button leads after a wrong answer */
  wrongPrimary?: 'retry' | 'continue';
  title?: ReactNode;
  detail?: ReactNode;
  badge?: ReactNode;
  /** Result-state buttons, left to right (addendum 3.7); they replace the default ones */
  actions?: BarAction[];
  /** The correction slip, under the title (addendum 3.9) */
  explain?: ReactNode;
  /** The live region's text in a result state; without it the result itself is announced */
  liveText?: string;
  /** A note set on the actions row at 760 px and under (the W1 note, R-58 N-2) */
  actionsNote?: string;
  /** More in the idle bar's left area, after Skip (the match note and its Show answer, flow's banner and note) */
  aside?: ReactNode;
  /**
   * Flow writing (MER-02-flow FL6): buttons in the idle bar before Check, such as Done. When given,
   * even empty, the idle primary sits in `.checkbar-actions.is-idle` so it keeps one place whether
   * Done shows or not. Enter runs Check when it can, else the first of these.
   */
  idleActions?: BarAction[];
  /** An extra class for the idle Check button (flow writing's cue, `is-cued`) */
  checkClass?: string;
  /** A polite live region in the idle bar, kept mounted while given so its changes are read (flow's cue) */
  idleLive?: string;
}

/**
 * Bottom bar: Check, then a green or red result panel with its actions. Enter triggers the main
 * button; Enter on any other focused button is that button's own (the browser clicks it).
 */
export function CheckBar(p: CheckBarProps) {
  const custom = p.state !== 'idle' ? p.actions : undefined;
  const primary =
    p.state === 'idle'
      ? p.canCheck
        ? p.onCheck
        : p.idleActions?.[0]?.run
      : custom
        ? custom.find((a) => a.kind === 'primary')?.run
        : p.state === 'correct'
          ? p.onContinue
          : p.wrongPrimary === 'retry' && p.onRetry
            ? p.onRetry
            : p.onContinue;
  const primaryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat) return;
      const a = document.activeElement as HTMLElement | null;
      if (a?.closest('button, .tile, input, select, textarea, .icon-btn, .tool, .choose-opt')) return;
      if (primary) {
        e.preventDefault();
        primary();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [primary]);

  // A result moves focus to its primary button, so the keyboard and a screen reader land on what comes next.
  const label = custom?.map((a) => a.label).join('|');
  useEffect(() => {
    if (p.state !== 'idle' && custom) primaryRef.current?.focus({ preventScroll: true });
    // Once per result: the state and the set of actions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.state, label]);

  const live = p.liveText !== undefined;
  return (
    <footer className={`checkbar ${p.explain ? 'is-explain' : ''}`} data-state={p.state}>
      <div className="checkbar-inner">
        {p.state === 'idle' ? (
          <>
            <div className={`checkbar-text ${p.aside ? 'has-aside' : ''}`}>
              {p.onSkip && (
                <button type="button" className="btn btn-quiet" onClick={p.onSkip}>
                  Skip
                </button>
              )}
              {p.aside}
            </div>
            {p.idleActions ? (
              <div className="checkbar-actions is-idle">
                {p.idleActions.map((a) => (
                  <button key={a.label} type="button" className={btnClass(a)} onClick={a.run}>
                    {a.label}
                  </button>
                ))}
                <button
                  type="button"
                  className={['btn btn-primary', p.checkClass].filter(Boolean).join(' ')}
                  disabled={!p.canCheck}
                  onClick={p.onCheck}
                >
                  {p.checkLabel ?? 'Check'}
                </button>
              </div>
            ) : (
              <button type="button" className="btn btn-primary" disabled={!p.canCheck} onClick={p.onCheck}>
                {p.checkLabel ?? 'Check'}
              </button>
            )}
            {p.idleLive !== undefined && (
              <p className="sr-only checkbar-live" role="status" aria-live="polite">
                {p.idleLive}
              </p>
            )}
          </>
        ) : (
          <>
            <div className="checkbar-result" {...(live ? {} : { role: 'status', 'aria-live': 'polite' as const })}>
              {p.badge ?? <span className="result-icon">{p.state === 'correct' ? Icon.check() : Icon.cross()}</span>}
              <div className="checkbar-text">
                <strong className="result-title">{p.title ?? (p.state === 'correct' ? 'Correct' : 'Not quite')}</strong>
                {p.detail && <div className="result-detail">{p.detail}</div>}
                {p.explain}
              </div>
            </div>
            <div className="checkbar-actions">
              {p.actionsNote && <p className="actions-note">{p.actionsNote}</p>}
              {custom ? (
                custom.map((a) => (
                  <button
                    key={a.label}
                    ref={a.kind === 'primary' ? primaryRef : undefined}
                    type="button"
                    className={btnClass(a)}
                    onClick={a.run}
                  >
                    {a.label}
                  </button>
                ))
              ) : p.state === 'wrong' && p.onRetry && p.wrongPrimary === 'retry' ? (
                <>
                  <button type="button" className="btn btn-quiet" onClick={p.onContinue}>
                    {p.skipLabel ?? 'Skip'}
                  </button>
                  <button type="button" className="btn btn-primary" onClick={p.onRetry}>
                    Try again
                  </button>
                </>
              ) : (
                <>
                  {p.onRetry && (
                    <button type="button" className="btn btn-secondary" onClick={p.onRetry}>
                      Try again
                    </button>
                  )}
                  <button type="button" className="btn btn-primary" onClick={p.onContinue}>
                    Continue
                  </button>
                </>
              )}
            </div>
            {live && (
              <p className="sr-only" role="status" aria-live="polite">
                {p.liveText}
              </p>
            )}
          </>
        )}
      </div>
    </footer>
  );
}
