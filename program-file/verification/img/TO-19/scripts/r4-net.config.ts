import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: '.',
  testMatch: /r4-net\.spec\.ts$/,
  reporter: [['list']],
  outputDir: '/tmp/ivv19r4/net/out',
  use: { trace: 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 960 }, launchOptions: { executablePath: process.env.CHROME_PATH } } }],
});
