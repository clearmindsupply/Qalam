import { expect, it, vi } from 'vitest';
it('times the eager course build', async () => {
  await import('./course'); // warm the transform cache
  const times: number[] = [];
  for (let i = 0; i < 3; i++) {
    vi.resetModules();
    const t0 = performance.now();
    const m = await import('./course');
    times.push(performance.now() - t0);
    expect(m.MODULES.length).toBeGreaterThan(0);
  }
  console.log('course module evaluation ms (re-import, transforms cached):', times.map((t) => t.toFixed(0)).join(', '));
});
