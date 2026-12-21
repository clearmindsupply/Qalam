import { sayNow } from '../audio/speech';
import type { Bit, ExplainRow } from './explain';
import { Icon, SpeakButton } from './ui';

/**
 * The correction slip (gamify addendum 3.9): a white corner of the exercise book with its red
 * margin, inside the CheckBar's wrong state. Up to three labelled rows (Answer; You chose, You
 * built or You wrote; Why), each with a nuqta marker, and the note "Retries earn no XP." at the
 * first miss. A row's first spoken Arabic run gets a speaker button: the Answer's word, the pick,
 * or the word the recognizer says was written (AF-9).
 */

/** Punctuation that closes the Arabic run before it (". " or ", "): it stays with the word, before the speaker button (40A-24). */
const LEAD = /^[.,;:?]+/;

function BitView({ b, first, tail }: { b: Bit; first: boolean; tail?: string }) {
  if (typeof b === 'string') return <>{b}</>;
  if ('br' in b) return <br />;
  if ('dotMap' in b)
    return (
      <span className="dot-map">
        {b.dotMap.map((x, i) => (
          <BitView key={i} b={x} first={false} />
        ))}
      </span>
    );
  if ('ar' in b)
    return (
      <>
        <bdi lang="ar">{b.ar}</bdi>
        {tail}
        {b.speak && first && <SpeakButton text={b.ar} vocalized={b.say} label={b.tr ? `Hear ${b.tr}` : 'Hear it'} />}
        {b.slow && first && (
          <button type="button" className="btn btn-quiet slip-slow" onClick={() => sayNow(b.ar, b.say ?? b.ar, { rate: 0.6 })}>
            {Icon.speaker()} Slow
          </button>
        )}
      </>
    );
  return <span className="tr">{b.tr}</span>;
}

/** A line of bits on its own (the match note). */
export function Bits({ bits }: { bits: Bit[] }) {
  return (
    <>
      {bits.map((b, i) => (
        <BitView key={i} b={b} first={false} />
      ))}
    </>
  );
}

export function ExplainSlip({ rows, note }: { rows: ExplainRow[]; note?: boolean }) {
  if (!rows.length && !note) return null;
  return (
    <div className="slip">
      {rows.map((r) => {
        // The speak button follows the first Arabic run of a row, after the punctuation that ends it.
        const firstAr = r.bits.findIndex((b) => typeof b !== 'string' && 'ar' in b && b.speak);
        const after = r.bits[firstAr + 1];
        const tail = firstAr >= 0 && typeof after === 'string' ? (after.match(LEAD)?.[0] ?? '') : '';
        return (
          <div key={r.mark} className={`slip-row is-${r.mark}`}>
            <i className="slip-mark" aria-hidden="true" />
            <span className="slip-label">{r.label}</span>
            <span className="slip-body">
              {r.bits.map((b, i) =>
                i === firstAr + 1 && tail && typeof b === 'string' ? (
                  b.slice(tail.length)
                ) : (
                  <BitView key={i} b={b} first={i === firstAr} tail={i === firstAr ? tail : undefined} />
                ),
              )}
            </span>
          </div>
        );
      })}
      {note && <p className="slip-note">Retries earn no XP.</p>}
    </div>
  );
}
