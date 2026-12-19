import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: '.',
  testMatch: /.*\.ivv\.ts$/,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  outputDir: '/tmp/ivv-r2/test-results',
  reporter: [['list']],
  timeout: 400_000,
  use: {
    trace: 'off',
    screenshot: 'off',
    ...devices['Desktop Chrome'],
    viewport: { width: 1368, height: 912 },
    launchOptions: { executablePath: process.env.CHROME_PATH },
  },
});
