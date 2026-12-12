import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: { environment: 'jsdom', include: ['ivv/**/*.ivv.test.ts'], restoreMocks: true, testTimeout: 120000 },
});
