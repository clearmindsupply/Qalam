export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export const bw = (b: Box) => b.x1 - b.x0;
export const bh = (b: Box) => b.y1 - b.y0;
export const bcx = (b: Box) => (b.x0 + b.x1) / 2;
export const bcy = (b: Box) => (b.y0 + b.y1) / 2;
export const bdiag = (b: Box) => Math.hypot(bw(b), bh(b));

export const union = (a: Box, b: Box): Box => ({
  x0: Math.min(a.x0, b.x0),
  y0: Math.min(a.y0, b.y0),
  x1: Math.max(a.x1, b.x1),
  y1: Math.max(a.y1, b.y1),
});

export function unionAll(boxes: Box[]): Box | null {
  return boxes.length ? boxes.reduce(union) : null;
}

/** Similarity transform without rotation: p' = p * s + t */
export interface Sim {
  s: number;
  tx: number;
  ty: number;
}

export const IDENT: Sim = { s: 1, tx: 0, ty: 0 };

export const apply = (m: Sim, x: number, y: number): [number, number] => [x * m.s + m.tx, y * m.s + m.ty];

/** a after b: x -> a(b(x)) */
export const compose = (a: Sim, b: Sim): Sim => ({
  s: a.s * b.s,
  tx: b.tx * a.s + a.tx,
  ty: b.ty * a.s + a.ty,
});

export const invert = (m: Sim): Sim => ({ s: 1 / m.s, tx: -m.tx / m.s, ty: -m.ty / m.s });

export function shuffle<T>(arr: T[], rand: () => number = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
