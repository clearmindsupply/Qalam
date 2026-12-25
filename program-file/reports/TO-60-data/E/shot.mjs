// TO-60 E: screenshot of Settings, Grading, with the pause times, at head. Usage: node shot.mjs <index.html> <out.png>
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const require = createRequire('/home/claude/wt/TO-60/package.json');
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const context = await browser.newContext({ viewport: { width: 1368, height: 912 } });
await context.route(/^https?:/, (r) => r.abort());
const page = await context.newPage();
await page.goto(`${pathToFileURL(process.argv[2]).href}#/settings`);
await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
const grading = page.locator('section', { has: page.getByRole('heading', { name: 'Grading' }) });
await grading.scrollIntoViewIfNeeded();
await grading.screenshot({ path: process.argv[3] });
console.log(JSON.stringify({ radios: await grading.getByRole('radio').allTextContents(), notes: await grading.locator('small').allTextContents() }));
await browser.close();
