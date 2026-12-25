// TO-60 A probe: types a dummy key into Settings and reports, as booleans, whether the field's value attribute,
// document.documentElement.outerHTML, page.content() and a CDP Page.captureSnapshot MHTML hold it, with the field
// hidden (password) and shown (text). Every http(s) request is aborted. Usage: node keyprobe.mjs <path to index.html>
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const require = createRequire('/home/claude/wt/TO-60/package.json');
const { chromium } = require('playwright-core');
const KEY = 'sk-ant-dummy-TO60-0000000000000000';
const app = pathToFileURL(process.argv[2]).href;
const mhtmlText = (d) =>
  Buffer.from(d.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))), 'latin1').toString('utf8');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const context = await browser.newContext({ viewport: { width: 1440, height: 960 } });
await context.route(/^https?:/, (r) => r.abort());
const page = await context.newPage();
await page.goto(`${app}#/settings`);
await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
const field = page.getByPlaceholder('sk-ant-api…');
await field.pressSequentially(KEY);
const cdp = await context.newCDPSession(page);
const state = async (name) => {
  const { data } = await cdp.send('Page.captureSnapshot', { format: 'mhtml' });
  const text = mhtmlText(data);
  return {
    state: name,
    fieldType: await field.getAttribute('type'),
    propertyHoldsKey: (await field.inputValue()) === KEY,
    valueAttr: await field.getAttribute('value'),
    outerHTMLHasKey: (await page.evaluate(() => document.documentElement.outerHTML)).includes(KEY),
    pageContentHasKey: (await page.content()).includes(KEY),
    mhtmlBytes: data.length,
    mhtmlIsSettings: text.includes('Test connection'),
    mhtmlHasKey: data.includes(KEY) || text.includes(KEY),
    mhtmlHasSkAnt: text.includes('sk-ant-dummy'),
  };
};
const out = [await state('hidden')];
await page.getByRole('button', { name: 'Show' }).click();
out.push(await state('shown'));
await page.getByRole('button', { name: 'Hide' }).click();
out.push(await state('hidden again'));
console.log(JSON.stringify({ app: process.argv[2], results: out }, null, 1));
await browser.close();
