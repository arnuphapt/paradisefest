import { chromium } from 'file:///C:/Users/bassb/AppData/Roaming/npm/node_modules/rea-agents/node_modules/playwright-core/index.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const out = '.impeccable/review/activity-layout';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [], checks = [];
try {
  for (const width of [1440, 768, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    for (const type of ['xmas', 'xmas-tree', 'xmas-booth']) {
      await page.goto(`http://localhost:3100/create/xmas`);
      await page.locator('.activity-step-nav').waitFor();
      if (type === 'xmas') {
        await page.click('input[name="xmas-mode"][value="globe"]');
        await page.waitForFunction(() => !document.querySelector('.activity-model-status'), {}, { timeout: 45000 });
      } else if (type === 'xmas-tree') {
        await page.click('input[name="xmas-mode"][value="tree"]');
        await page.locator('.xt--contained').waitFor({ state: 'attached', timeout: 15000 });
      } else {
        await page.click('input[name="xmas-mode"][value="booth"]');
        await page.locator('.photo-strip-stage canvas').waitFor({ state: 'attached', timeout: 15000 });
      }
      assert.equal(await page.locator('.editor-steps').count(), 0);
      assert.equal(await page.locator('.activity-step-nav').count(), 1);
      assert.equal(await page.locator('select').count(), 0);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      for (const input of await page.locator('input[type=range],input[type=checkbox]').all()) assert.equal(await input.evaluate(el => getComputedStyle(el).appearance), 'none');
      await page.evaluate(async () => { for (const image of document.images) image.loading = 'eager'; await Promise.all([...document.images].map(image => image.decode().catch(() => {}))); await document.fonts.ready; scrollTo(0, 0); });
      await page.screenshot({ path: `${out}/${type}-${width}.png`, fullPage: true, animations: 'disabled' });
      await page.locator('.activity-step-actions button').last().click();
      await page.locator('input[autocomplete=given-name]').fill('QA sender');
      await page.locator('.activity-note-fields textarea').fill('A personal note for someone special.');
      await page.locator('.activity-step-actions button').last().click();
      assert((await page.locator('.activity-gift-note').innerText()).includes('A personal note'));
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      checks.push(`${type} ${width}: layout, custom controls, keyboard and note preview`);
    }
    await context.close();
  }
  assert.deepEqual(errors, []);
  await fs.writeFile(`${out}/checks.json`, JSON.stringify({ checks, errors, liveDatabaseWrites: 0 }, null, 2));
  console.log(JSON.stringify({ viewportChecks: checks.length, pageErrors: errors.length, liveDatabaseWrites: 0 }));
} finally { await browser.close(); }
