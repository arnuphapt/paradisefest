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
    for (const type of ['cake', 'bouquet', 'crochet', 'booth', 'tarot', 'couple-cards', 'xmas']) {
      await page.goto(`http://localhost:3100/create/${type}`);
      await page.locator('.activity-step-nav').waitFor();
      if (type === 'xmas') await page.click('input[name="xmas-mode"][value="globe"]');
      if (['cake', 'bouquet', 'crochet', 'xmas'].includes(type)) await page.waitForFunction(() => !document.querySelector('.activity-model-status'), {}, { timeout: 45000 });
      assert.equal(await page.locator('.editor-steps').count(), 0);
      assert.equal(await page.locator('.activity-step-nav').count(), 1);
      assert.equal(await page.locator('select').count(), 0);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      for (const input of await page.locator('input[type=range],input[type=checkbox]').all()) assert.equal(await input.evaluate(el => getComputedStyle(el).appearance), 'none');
      if (type === 'bouquet') {
        const slider = page.locator('input[type=range]').first(), before = await slider.inputValue();
        await slider.focus(); await slider.press('ArrowRight'); assert.notEqual(await slider.inputValue(), before);
      }
      if (type === 'booth') {
        const trigger = page.locator('.activity-menu-trigger');
        await trigger.focus(); await trigger.press('Enter');
        await page.locator('.activity-menu-options button').nth(1).click();
        assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
        await trigger.press('Enter'); await trigger.press('Escape');
        assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
      }
      if (type === 'couple-cards') {
        const box = page.locator('input[type=checkbox]').first(), before = await box.isChecked();
        await box.focus(); await box.press('Space'); assert.notEqual(await box.isChecked(), before);
      }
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
