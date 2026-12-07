import { useEffect, type ReactNode } from 'react';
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

export function ScoreRing({ score, pass }: { score: number; pass: number }) {
  const r = 22,
    c = 2 * Math.PI * r;
  const good = score >= pass;
  return (
    <div className={`score-ring ${good ? 'is-good' : 'is-bad'}`} role="img" aria-label={`Score ${score} out of 100`}>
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
}

/** Bottom bar: Check, then a green or red result panel with Continue. Enter triggers the main button. */
export function CheckBar(p: CheckBarProps) {
  const primary =
    p.state === 'idle'
      ? p.canCheck
        ? p.onCheck
        : undefined
      : p.state === 'correct'
        ? p.onContinue
        : p.wrongPrimary === 'retry' && p.onRetry
          ? p.onRetry
          : p.onContinue;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat) return;
      const a = document.activeElement as HTMLElement | null;
      if (a?.closest('.tile, input, select, textarea, .icon-btn, .tool, .choose-opt')) return;
      if (primary) {
        e.preventDefault();
        primary();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [primary]);

  return (
    <footer className="checkbar" data-state={p.state}>
      <div className="checkbar-inner">
        {p.state === 'idle' ? (
          <>
            <div className="checkbar-text">
              {p.onSkip && (
                <button type="button" className="btn btn-quiet" onClick={p.onSkip}>
                  Skip
                </button>
              )}
            </div>
            <button type="button" className="btn btn-primary" disabled={!p.canCheck} onClick={p.onCheck}>
              {p.checkLabel ?? 'Check'}
            </button>
          </>
        ) : (
          <>
            <div className="checkbar-result" role="status" aria-live="polite">
              {p.badge ?? <span className="result-icon">{p.state === 'correct' ? Icon.check() : Icon.cross()}</span>}
              <div className="checkbar-text">
                <strong className="result-title">{p.title ?? (p.state === 'correct' ? 'Correct' : 'Not quite')}</strong>
                {p.detail && <div className="result-detail">{p.detail}</div>}
              </div>
            </div>
            <div className="checkbar-actions">
              {p.state === 'wrong' && p.onRetry && p.wrongPrimary === 'retry' ? (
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
          </>
        )}
      </div>
    </footer>
  );
}
