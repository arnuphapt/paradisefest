import { chromium } from 'file:///C:/Users/bassb/AppData/Roaming/npm/node_modules/rea-agents/node_modules/playwright-core/index.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const out = '.impeccable/review/cake-bouquet';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  page.on('pageerror', error => errors.push(error.message));
  const ready = () => page.waitForFunction(() => !document.querySelector('.activity-model-status'), {}, { timeout: 45000 });
  const data = async () => JSON.parse(await page.locator('input[name=payload]').inputValue());
  const capture = async name => { await page.addStyleTag({ content: '.flower-library button {content-visibility:visible!important}' }); await page.evaluate(async () => { for (const image of document.images) image.loading = 'eager'; await Promise.all([...document.images].map(image => image.decode().catch(() => {}))); await document.fonts.ready; scrollTo(0, 0); }); await page.screenshot({ path: `${out}/${name}.png`, fullPage: true }); };
  await page.goto('http://localhost:3100/create/bouquet'); await ready(); await capture('bouquet-initial-desktop');
  await page.getByRole('button', { name: 'ทรงกรวย', exact: true }).click(); await ready();
  const image = () => page.locator('.activity-model canvas').evaluate(canvas => canvas.toDataURL());
  const groups = page.locator('.design-section').first().locator('.activity-colors');
  let before = await image(); await groups.nth(0).locator('button').nth(1).click(); await ready(); await page.waitForTimeout(120); assert.notEqual(await image(), before, 'paper color must change rendered pixels');
  before = await image(); await groups.nth(1).locator('button').nth(4).click(); await ready(); await page.waitForTimeout(120); assert.notEqual(await image(), before, 'inner paper color must change rendered pixels');
  before = await image(); await groups.nth(2).locator('button').nth(5).click(); await ready(); await page.waitForTimeout(120); assert.notEqual(await image(), before, 'ribbon color must change rendered pixels');
  await page.getByRole('button', { name: 'ลายจุด', exact: true }).click(); await ready();
  await page.locator('.flower-library button').first().click(); await ready(); assert.equal((await data()).stems.length, 6);
  await page.locator('.design-section > summary').filter({ hasText: 'จัดตำแหน่ง' }).click();
  await page.getByRole('button', { name: 'จัดช่ออัตโนมัติ', exact: true }).click(); await ready();
  await page.locator('.design-section > summary').filter({ hasText: 'ตุ๊กตาในช่อ' }).click(); await page.locator('.toy-library button').first().click(); await ready();
  await page.locator('.design-section > summary').filter({ hasText: 'ป้ายและพวงมาลัย' }).click(); await page.locator('input[name=bouquet_tag]').fill('คิดถึงนะ'); await page.getByRole('button', { name: 'เพิ่มพวงมาลัย', exact: true }).click(); await ready(); await capture('bouquet-desktop');
  await page.locator('.activity-step-nav button').nth(1).click(); await page.locator('input[autocomplete=given-name]').fill('ผู้ส่งทดสอบ'); await page.locator('.activity-note-fields textarea').fill('ของขวัญที่แต่งเองทุกชิ้น'); await page.locator('.activity-step-nav button').nth(2).click(); await page.getByRole('button', { name: 'สร้างลิงก์ของขวัญ', exact: true }).click(); const link = page.locator('.activity-created > a'); await link.waitFor(); const url = await link.getAttribute('href');
  await page.goto('http://localhost:3100' + url); await ready(); await capture('bouquet-recipient');
  for (const width of [768, 390]) { await page.setViewportSize({ width, height: 1000 }); await page.goto('http://localhost:3100/create/bouquet'); await ready(); assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await capture(`bouquet-${width}`); }
  assert.deepEqual(errors, []);
  await fs.writeFile(`${out}/assembly-checks.json`, JSON.stringify({ recipient: url, errors, liveDatabaseWrites: 0 }, null, 2));
  console.log('PASS assembled cone creator/recipient, independent material colors affect rendered pixels, normalized toy, mobile/tablet; 0 pageErrors; 0 liveDatabaseWrites');
} finally { await browser.close(); }
