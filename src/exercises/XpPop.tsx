import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { reducedMotion } from '../core/motion';
import type { Reward } from './tries';

/**
 * Scoring feedback at the right answer (gamify addendum 4.2, 4.3): a "+N XP" pill where the answer
 * is, with the run of right answers beside it from 3, and a burst on the chip at every 5. Shown only
 * for a right first answer; never for a retry or a re-queued item. Decorative: the CheckBar's live
 * text carries the numbers.
 */

/** The run chip: white at 3 and 4, saffron from 5; a burst of nuqta off its ends at every 5, twice at every 10. */
export function ComboChip({ n, className = '' }: { n: number; className?: string }) {
  const burst = n > 0 && n % 5 === 0;
  return (
    <span className={`combo ${n >= 5 ? 'is-hot' : ''} ${className}`}>
      {n} in a row
      {burst && (
        <span className="combo-burst" aria-hidden="true">
          <i className="chip-ring" />
          {n % 10 === 0 && <i className="chip-ring is-second" />}
          {[160, 180, 200].map((a) => (
            <i key={`l${a}`} className="chip-dot l" style={{ ['--a' as string]: `${a}deg` }} />
          ))}
          {[-20, 0, 20].map((a) => (
            <i key={`r${a}`} className="chip-dot r" style={{ ['--a' as string]: `${a}deg` }} />
          ))}
        </span>
      )}
    </span>
  );
}

export type PopAt = { kind: 'corner'; el: HTMLElement | null } | { kind: 'above'; el: HTMLElement | null; x?: number; gap: number };

/**
 * The pop, absolutely placed in `.ex-body` from its anchor: on the corner of a right option (bottom
 * at the option's top + 10 px, centre 70 px in from its right), or above the pad or the last word
 * set (centre on the ink or the word). Clamped to the body's content box.
 */
export function XpPop({ reward, at, onGone }: { reward: Reward; at: PopAt; onGone: () => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const pop = ref.current,
      el = at.el,
      body = pop?.offsetParent as HTMLElement | null;
    if (!pop || !el || !body) return;
    const b = body.getBoundingClientRect(),
      r = el.getBoundingClientRect();
    const cs = getComputedStyle(body);
    const w = pop.offsetWidth,
      h = pop.offsetHeight;
    const ox = (x: number) => x - b.left + body.scrollLeft;
    const oy = (y: number) => y - b.top + body.scrollTop;
    let cx: number, bottom: number;
    if (at.kind === 'corner') {
      cx = ox(r.right - 70);
      bottom = oy(r.top + 10);
    } else {
      cx = at.x !== undefined ? ox(at.x) : ox(r.left + r.width / 2);
      bottom = oy(r.top - at.gap);
    }
    const minX = parseFloat(cs.paddingLeft) || 0;
    const maxX = body.clientWidth - (parseFloat(cs.paddingRight) || 0) - w;
    const left = Math.max(minX, Math.min(maxX, cx - w / 2));
    const top = Math.max(0, bottom - h);
    setPos((p) => (p && p.left === left && p.top === top ? p : { left, top }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at.kind, at.el]);

  useEffect(() => {
    const t = setTimeout(onGone, reducedMotion() ? 900 : 1300);
    return () => clearTimeout(t);
  }, [onGone]);

  return (
    <span
      ref={ref}
      className="xp-pop"
      aria-hidden="true"
      style={pos ? { left: pos.left, top: pos.top } : { visibility: 'hidden', left: 0, top: 0 }}
    >
      {reward.combo >= 3 && <ComboChip n={reward.combo} />}
      <span className="xp-float">+{reward.xp} XP</span>
    </span>
  );
}

/** The live words for a right first answer (addendum 4.6): "+4 XP. 3 in a row. Daily goal met." */
export function rewardWords(reward: Reward | null | undefined): string {
  if (!reward || reward.xp <= 0) return '';
  return [`+${reward.xp} XP.`, reward.combo >= 3 ? `${reward.combo} in a row.` : '', reward.goalMet ? 'Daily goal met.' : '']
    .filter(Boolean)
    .join(' ');
}

/** The banner on an immediate retry (addendum 3.7). Announced once, when it mounts. */
export function RetryBanner({ focus = false }: { focus?: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (focus) ref.current?.focus({ preventScroll: true });
  }, [focus]);
  return (
    <p ref={ref} className="retry-note retry-now" role="status" tabIndex={-1}>
      Try again. No XP for this one.
    </p>
  );
}

/**
 * What a right first answer earned, in the result line: Keep writing's own " +4 XP" note (shown,
 * MER-02 6.3), or the pop's words for the screen reader only (the pop itself is aria-hidden).
 */
export function RewardLine({ reward }: { reward: Reward | null | undefined }) {
  if (!reward) return null;
  if (reward.note) return <>{reward.note}</>;
  const words = rewardWords(reward);
  return words ? <span className="sr-only"> {words}</span> : null;
}
