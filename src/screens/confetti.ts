import { reducedMotion } from '../core/motion';

/**
 * Ink-dot confetti (gamify spec 5.6): qalam marks thrown from one or more points on a canvas over
 * the page. Nuqta rhombi, short haraka strokes and round dots in Qalam's inks. Silent, finite
 * (2.4 seconds), never in the way of a tap, and nothing at all when motion is reduced.
 */

export interface Origin {
  x: number;
  y: number;
  /** Angle range in degrees: 0 is right, negative is up */
  from: number;
  to: number;
}

const PIECES = 110;
const LIFE = 2400;
const FADE_AT = 1800;
const COLORS: [string, number][] = [
  ['#e0a526', 0.4],
  ['#2e7d4f', 0.25],
  ['#1c2541', 0.25],
  ['#c0392b', 0.1],
];

type Shape = 'nuqta' | 'haraka' | 'dot';

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  spin: number;
  flip: number;
  phase: number;
  shape: Shape;
  color: string;
}

const between = (a: number, b: number) => a + Math.random() * (b - a);

function pickColor(): string {
  let r = Math.random();
  for (const [c, p] of COLORS) {
    if (r < p) return c;
    r -= p;
  }
  return COLORS[0][0];
}

function pickShape(): Shape {
  const r = Math.random();
  return r < 0.5 ? 'nuqta' : r < 0.8 ? 'haraka' : 'dot';
}

function draw(ctx: CanvasRenderingContext2D, p: Piece, age: number) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.scale(1, Math.cos((age * p.flip) / 16.67 + p.phase));
  ctx.fillStyle = p.color;
  ctx.beginPath();
  if (p.shape === 'nuqta') {
    ctx.moveTo(0, -5);
    ctx.lineTo(5, 0);
    ctx.lineTo(0, 5);
    ctx.lineTo(-5, 0);
    ctx.closePath();
  } else if (p.shape === 'haraka') {
    if (ctx.roundRect) ctx.roundRect(-7, -1.75, 14, 3.5, 1.75);
    else ctx.rect(-7, -1.75, 14, 3.5);
  } else ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Throw confetti from these points, in viewport px. Returns a stop function. Does nothing when motion is reduced. */
export function confetti(origins: Origin[]): () => void {
  if (reducedMotion() || !origins.length || typeof document === 'undefined') return () => {};
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti';
  canvas.setAttribute('aria-hidden', 'true');
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth,
    h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  document.body.appendChild(canvas);
  ctx.scale(dpr, dpr);

  const pieces: Piece[] = [];
  for (let i = 0; i < PIECES; i++) {
    const o = origins[i % origins.length];
    const a = (between(o.from, o.to) * Math.PI) / 180;
    const speed = between(10, 17);
    pieces.push({
      x: o.x,
      y: o.y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      rot: between(0, Math.PI * 2),
      spin: between(-0.2, 0.2),
      flip: between(0.05, 0.15),
      phase: between(0, Math.PI * 2),
      shape: pickShape(),
      color: pickColor(),
    });
  }

  const start = performance.now();
  let last = start;
  let frame = 0;
  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    canvas.remove();
  };
  const tick = (t: number) => {
    if (stopped) return;
    const age = t - start;
    if (age >= LIFE) return stop();
    const dt = Math.min(2.5, (t - last) / 16.67);
    last = t;
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = age < FADE_AT ? 1 : Math.max(0, 1 - (age - FADE_AT) / (LIFE - FADE_AT));
    for (const p of pieces) {
      p.vy += 0.32 * dt;
      p.vx *= Math.pow(0.985, dt);
      p.vy *= Math.pow(0.985, dt);
      p.x += p.vx * dt + Math.sin(age / 180 + p.phase) * 0.6;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      draw(ctx, p, age);
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return stop;
}

/** Confetti after a delay; the returned function cancels it or stops it. */
export function confettiLater(ms: number, origins: () => Origin[]): () => void {
  let stop = () => {};
  const t = setTimeout(() => {
    stop = confetti(origins());
  }, ms);
  return () => {
    clearTimeout(t);
    stop();
  };
}
