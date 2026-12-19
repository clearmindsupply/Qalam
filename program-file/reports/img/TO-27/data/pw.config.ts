import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: '/tmp/to27-diag',
  testMatch: /.*\.spec\.ts/,
  reporter: [['list']],
  use: { trace: 'off', screenshot: 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 960 },
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {} } }],
});
