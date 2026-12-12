import { AR_FONT } from '../core/fontFamily';
import type { BadgeLook, Glyph } from '../course/badges';

/**
 * The badge seal (gamify spec 4.4): a scalloped teacher's stamp drawn in code, no images. Names are
 * always in text beside it, so the SVG is hidden from screen readers.
 */

/** A scalloped teacher's stamp: 16 lobes, 5.5 percent deep, sampled at 160 points. */
export function sealPath(cx: number, cy: number, R: number, lobes = 16, depth = 0.055, steps = 160): string {
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const r = R * (1 + depth * Math.cos(lobes * t));
    d += `${i ? 'L' : 'M'}${(cx + r * Math.sin(t)).toFixed(2)} ${(cy - r * Math.cos(t)).toFixed(2)}`;
  }
  return d + 'Z';
}

export type SealLook = BadgeLook | 'locked';

interface LookColors {
  face: string;
  lip: string;
  ring: string;
  glyph: string;
  /** The streak drop on this face (TO-20 F5): a fill and an outline that both show */
  drop: { fill: string; stroke: string };
}

export const LOOKS: Record<SealLook, LookColors> = {
  locked: { face: '#e1e9e4', lip: '#7a8f86', ring: '#cbd8d1', glyph: '#7c86a2', drop: { fill: 'none', stroke: '#7c86a2' } },
  green: {
    face: '#2e7d4f',
    lip: '#1c5737',
    ring: 'rgba(255,255,255,0.45)',
    glyph: '#ffffff',
    drop: { fill: '#e0a526', stroke: '#ffffff' },
  },
  slate: {
    face: '#4a5578',
    lip: '#333b57',
    ring: 'rgba(255,255,255,0.45)',
    glyph: '#ffffff',
    drop: { fill: '#e0a526', stroke: '#ffffff' },
  },
  ink: { face: '#1c2541', lip: '#0c1228', ring: '#e0a526', glyph: '#ffffff', drop: { fill: '#e0a526', stroke: '#ffffff' } },
  saffron: { face: '#e0a526', lip: '#9a6b12', ring: 'rgba(28,37,65,0.55)', glyph: '#1c2541', drop: { fill: '#ffffff', stroke: '#1c2541' } },
  illuminated: { face: '#e0a526', lip: '#9a6b12', ring: '#1c2541', glyph: '#1c2541', drop: { fill: '#ffffff', stroke: '#1c2541' } },
};

const LIP = sealPath(60, 64, 50);
const FACE = sealPath(60, 58, 50);
const RHOMBI = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 + Math.PI / 16;
  const x = 60 + 44 * Math.sin(a),
    y = 58 - 44 * Math.cos(a);
  return `M${x.toFixed(2)} ${(y - 2.6).toFixed(2)}L${(x + 2.6).toFixed(2)} ${y.toFixed(2)}L${x.toFixed(2)} ${(y + 2.6).toFixed(2)}L${(x - 2.6).toFixed(2)} ${y.toFixed(2)}Z`;
}).join('');

/** The streak drop (spec 3.7), 24 units. */
export const DROP_PATH = 'M12 2.5c3.6 4.6 6.5 8.3 6.5 12a6.5 6.5 0 0 1-13 0c0-3.7 2.9-7.4 6.5-12z';
export const DROP_SHINE = 'M9.2 15.2a3 3 0 0 0 2.4 2.6';

/** The book (the path's New words icon) and the goal (the stats bar ring drawn full, with a check), 24 units. */
const ICONS = {
  book: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" />
      <path d="M6.5 17a2.5 2.5 0 0 0 0 5H20v-5" />
    </>
  ),
  goal: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.4l2.8 2.8L16.2 9.6" />
    </>
  ),
};

export interface SealProps {
  look: SealLook;
  /** What goes on the face; none for the small seal in the badges pill */
  glyph?: Glyph;
  /** For number glyphs: the number shown */
  num?: number;
  /** Width in px */
  size: number;
  className?: string;
}

export function Seal({ look, glyph, num, size, className }: SealProps) {
  const c = LOOKS[look];
  const illuminated = look === 'illuminated';
  return (
    <svg
      className={`seal ${className ?? ''}`}
      viewBox="0 0 120 128"
      width={size}
      height={(size * 128) / 120}
      aria-hidden="true"
      focusable="false"
    >
      <path d={LIP} fill={c.lip} />
      <path d={FACE} fill={c.face} />
      {illuminated ? (
        <>
          <circle cx="60" cy="58" r="44" fill="none" stroke="#1c2541" strokeWidth="7" />
          <path d={RHOMBI} fill="#e0a526" />
        </>
      ) : (
        <circle cx="60" cy="58" r="39" fill="none" stroke={c.ring} strokeWidth="2.5" />
      )}
      {look !== 'locked' && (
        <path d="M28 40a36 36 0 0 1 20-17" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="4" strokeLinecap="round" />
      )}
      {glyph && <SealGlyph glyph={glyph} num={num} c={c} />}
    </svg>
  );
}

function SealGlyph({ glyph, num, c }: { glyph: Glyph; num?: number; c: LookColors }) {
  if ('ar' in glyph) {
    const text = { x: 60, textAnchor: 'middle', dominantBaseline: 'middle', direction: 'rtl', fill: c.glyph } as const;
    const font = { fontFamily: AR_FONT, fontWeight: 700, fontSize: glyph.size };
    if (Array.isArray(glyph.ar))
      return (
        <g style={font}>
          <text {...text} y={44 + 0.12 * glyph.size}>
            {glyph.ar[0]}
          </text>
          <text {...text} y={72 + 0.12 * glyph.size}>
            {glyph.ar[1]}
          </text>
        </g>
      );
    return (
      <text {...text} y={58 + 0.12 * glyph.size} style={font}>
        {glyph.ar}
      </text>
    );
  }
  if ('num' in glyph) {
    const n = num ?? 0;
    const drop = !!glyph.drop;
    return (
      <>
        {drop && (
          <g transform="translate(60 37) scale(.8) translate(-12 -12)">
            <path d={DROP_PATH} fill={c.drop.fill} stroke={c.drop.stroke} strokeWidth="2" strokeLinejoin="round" />
          </g>
        )}
        <text
          x="60"
          y="71"
          textAnchor="middle"
          fill={c.glyph}
          style={{ fontFamily: 'var(--round)', fontWeight: 900, fontSize: String(n).length >= 3 ? 22 : 28 }}
        >
          {n}
        </text>
      </>
    );
  }
  if (glyph.icon === 'drop')
    return (
      <g transform="translate(42 40) scale(1.5)">
        <path d={DROP_PATH} fill={c.drop.fill} stroke={c.drop.stroke} strokeWidth="2" strokeLinejoin="round" />
      </g>
    );
  return (
    <g transform="translate(42 40) scale(1.5)" fill="none" stroke={c.glyph} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {ICONS[glyph.icon]}
    </g>
  );
}
