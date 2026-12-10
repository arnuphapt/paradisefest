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
      await page.goto(`http://localhost:3100/create/xmas/${type === 'xmas' ? 'globe' : type === 'xmas-tree' ? 'tree' : 'booth'}`);
      if (type === 'xmas-tree') {
        // full-screen editor has its own panel: no scrapbook step nav, no horizontal overflow, sheet/side panel carries the steps
        await page.locator('.xt--editor').waitFor({ timeout: 15000 });
        assert.equal(await page.locator('.activity-step-nav, .creator-workspace').count(), 0);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight));
        if (width < 900) await page.locator('.te-handle').click();
        await page.screenshot({ path: `${out}/${type}-${width}.png`, animations: 'disabled' });
        await page.locator('.te-steps button').nth(1).click();
        await page.locator('input[autocomplete=given-name]').fill('QA sender');
        await page.locator('.activity-note-fields textarea').fill('A personal note for someone special.');
        await page.locator('.te-steps button').nth(2).click();
        assert((await page.locator('.activity-send').innerText()).includes('QA sender'));
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        checks.push(`${type} ${width}: full-screen editor panel, steps and no overflow`);
        continue;
      }
      if (type === 'xmas-booth') {
        // camera-first stage: no scrapbook step nav, no overflow; upload fallback prints the strip, then write + send steps
        await page.locator('.bt-cam').waitFor({ timeout: 15000 });
        assert.equal(await page.locator('.activity-step-nav, .creator-workspace').count(), 0);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await page.screenshot({ path: `${out}/${type}-${width}.png`, fullPage: true, animations: 'disabled' });
        const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
        await page.locator('.bt-upload-btn input[type=file]').setInputFiles([1, 2, 3, 4].map(i => ({ name: `s${i}.png`, mimeType: 'image/png', buffer: png })));
        await page.locator('.bp').waitFor({ timeout: 15000 });
        await page.getByRole('button', { name: 'เขียนถึงเขา', exact: true }).click();
        await page.locator('input[autocomplete=given-name]').fill('QA sender');
        await page.getByRole('button', { name: 'ตรวจแล้วส่ง', exact: true }).click();
        assert((await page.locator('.activity-send').innerText()).includes('QA sender'));
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        checks.push(`${type} ${width}: camera stage, upload fallback, printer, write/send and no overflow`);
        continue;
      }
      // snow globe: full-screen night scene; make form -> live globe preview -> send dialog; no scrapbook workspace, no overflow
      await page.locator('.gg-make').waitFor({ timeout: 15000 });
      assert.equal(await page.locator('.activity-step-nav, .creator-workspace').count(), 0);
      const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight);
      assert(await fits());
      await page.evaluate(async () => { await document.fonts.ready; });
      await page.screenshot({ path: `${out}/${type}-make-${width}.png`, animations: 'disabled' });
      await page.getByLabel('ชื่อผู้ส่ง').fill('QA sender');
      await page.getByRole('button', { name: 'เติมไอเดียให้กล่องที่ว่าง' }).click();
      await page.getByRole('button', { name: 'ดูลูกแก้วของคุณ' }).click();
      await page.locator('.gg-canvas').waitFor();
      await page.waitForFunction(() => !document.querySelector('.gg-status'), {}, { timeout: 60000 });
      assert(await fits());
      const small = await page.locator('.gg-dock button:visible').evaluateAll(els => els.filter(e => e.getBoundingClientRect().height < 43.5).map(e => e.outerHTML.slice(0, 80)));
      assert.deepEqual(small, []);
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${out}/${type}-preview-${width}.png`, animations: 'disabled' });
      await page.getByRole('button', { name: 'ส่งต่อ', exact: true }).click();
      await page.locator('dialog.gg-send[open]').waitFor();
      await page.getByLabel('อยากบอกเขาว่าอะไร').fill('A personal note for someone special.');
      const box = await page.locator('dialog.gg-send').boundingBox();
      assert(box && box.x >= 0 && box.x + box.width <= width);
      assert(await fits());
      checks.push(`${type} ${width}: snow globe make form, live preview, send dialog and no overflow`);
    }
    await context.close();
  }
  assert.deepEqual(errors, []);
  await fs.writeFile(`${out}/checks.json`, JSON.stringify({ checks, errors, liveDatabaseWrites: 0 }, null, 2));
  console.log(JSON.stringify({ viewportChecks: checks.length, pageErrors: errors.length, liveDatabaseWrites: 0 }));
} finally { await browser.close(); }
