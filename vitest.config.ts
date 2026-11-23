import { defineConfig } from 'vitest/config';

// Unit tests cover pure logic in a simulated browser (jsdom). Anything that draws on a canvas
// or needs real pen input (scorer, ink pad, drag and drop) is tested with Playwright in tests/e2e.
export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
    restoreMocks: true,
  },
});
