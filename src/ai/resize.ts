/**
 * The size Claude resizes an image to before reading it, from the Claude vision docs
 * (platform.claude.com/docs/en/build-with-claude/vision-coordinates). Sending an image at
 * exactly this size means the bounding boxes Claude returns map one-to-one onto it.
 * Current models are on the high-resolution tier: 2,576 px long edge, 4,784 visual tokens.
 */

export const countImageTokens = (w: number, h: number) => Math.ceil(w / 28) * Math.ceil(h / 28);

function roundTiesToEven(v: number): number {
  const f = Math.floor(v);
  if (v - f !== 0.5) return Math.round(v);
  return f % 2 === 0 ? f : f + 1;
}

export function resizedSize(width: number, height: number, maxEdge = 2576, maxTokens = 4784): [number, number] {
  const fits = (w: number, h: number) =>
    Math.ceil(w / 28) * 28 <= maxEdge && Math.ceil(h / 28) * 28 <= maxEdge && countImageTokens(w, h) <= maxTokens;
  if (fits(width, height)) return [width, height];
  if (height > width) {
    const [h, w] = resizedSize(height, width, maxEdge, maxTokens);
    return [w, h];
  }
  const aspect = width / height;
  let lo = 1,
    hi = width;
  while (lo + 1 < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (fits(mid, Math.max(roundTiesToEven(mid / aspect), 1))) lo = mid;
    else hi = mid;
  }
  return [lo, Math.max(roundTiesToEven(lo / aspect), 1)];
}
