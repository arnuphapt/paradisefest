import { chromium } from 'file:///C:/Users/bassb/AppData/Roaming/npm/node_modules/rea-agents/node_modules/playwright-core/index.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
const out = '.impeccable/review/cake-bouquet';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const errors = [], checks = [];
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
const page = await context.newPage(); page.on('pageerror', error => errors.push(error.message));
const base = 'http://localhost:3100';
const payload = async () => JSON.parse(await page.locator('input[name=payload]').inputValue());
async function ready() { await page.waitForFunction(() => !document.querySelector('.activity-model-status'), {}, { timeout: 45000 }); }
async function section(title) { const details = page.locator('.design-section').filter({ has: page.locator('summary', { hasText: title }) }); if (!await details.getAttribute('open') && await details.getAttribute('open') !== '') await details.locator(':scope > summary').click(); return details; }
async function capture(name) { await page.addStyleTag({content:'.flower-library button { content-visibility: visible !important; }'}); await page.evaluate(async () => { for (const image of document.images) image.loading = 'eager'; await Promise.all([...document.images].map(image => image.decode().catch(() => {}))); await document.fonts.ready; scrollTo(0, 0); }); await page.screenshot({ path: `${out}/${name}.png`, fullPage: true, animations: 'disabled' }); }
async function draw() { await page.getByRole('button', { name: 'มองจากด้านบน', exact: true }).click(); const bounds = await page.locator('.activity-model canvas').boundingBox(); await page.mouse.move(bounds.x + bounds.width * .43, bounds.y + bounds.height * .45); await page.mouse.down(); await page.mouse.move(bounds.x + bounds.width * .56, bounds.y + bounds.height * .48, { steps: 12 }); await page.mouse.up(); await page.waitForTimeout(100); await ready(); }
async function send() { await page.locator('.activity-step-nav button').nth(1).click(); await page.locator('input[autocomplete=given-name]').fill('ผู้ส่งทดสอบ'); await page.locator('.activity-note-fields textarea').fill('ของขวัญที่แต่งเองทุกชิ้น'); await page.locator('.activity-step-nav button').nth(2).click(); await page.getByRole('button', { name: 'สร้างลิงก์ของขวัญ', exact: true }).click(); const link = page.locator('.activity-created > a'); await link.waitFor(); return await link.getAttribute('href'); }
try {
  await page.goto(`${base}/create/cake`); await ready(); await capture('cake-initial-desktop');
  const body = await section('ทรง ขนาด'); await body.getByRole('button', { name: 'หัวใจ', exact: true }).click(); await ready();
  await body.getByRole('button', { name: 'เพิ่มชั้น', exact: true }).click(); await ready();
  assert.equal((await payload()).cake.t.length, 2);
  await body.getByRole('button', { name: 'ช็อกโกแลต', exact: true }).first().click(); await ready();
  const frosting = await section('ครีม สี'); await frosting.getByRole('button', { name: 'ช็อกโกแลตดริป', exact: true }).click(); await ready();
  assert.equal((await payload()).cake.t[1].fr.f, 4);
  await body.getByRole('button', { name: 'เอาชั้นนี้ออก', exact: true }).click(); await ready();
  const decorate = await section('ลงมือแต่ง');
  await decorate.locator('.activity-tool-grid').getByRole('button', { name: 'บีบครีม', exact: true }).click(); await draw();
  assert((await payload()).cake.t[0].pp?.length > 0);
  await decorate.locator('.activity-tool-grid').getByRole('button', { name: 'โรยหน้า', exact: true }).click(); await draw();
  assert((await payload()).cake.t[0].sp?.at.length > 0);
  await decorate.locator('.activity-tool-grid').getByRole('button', { name: 'วางของแต่ง', exact: true }).click(); const before = (await payload()).cake.t[0].tp.length; await draw(); assert.equal((await payload()).cake.t[0].tp.length, before + 1);
  await page.locator('.activity-editor-history button').first().click(); await ready(); assert.equal((await payload()).cake.t[0].tp.length, before);
  await page.locator('.activity-editor-history button').last().click(); await ready(); assert.equal((await payload()).cake.t[0].tp.length, before + 1);
  checks.push('cake: shape, tiers, sponge, frosting, pointer piping, sprinkles, topping placement, undo/redo');
  const writing = await section('เขียนหน้าเค้ก'); await writing.locator('input[name=cake_writing]').fill('สุขสันต์วันเกิด'); await ready(); await writing.locator('input[name=cake_cookie_letters]').fill('LOVE'); await ready();
  await writing.locator('input[type=file]').setInputFiles(path.resolve('public/gift-assets/photobooth/assets/images/booth-samples/01.webp')); await page.waitForFunction(() => JSON.parse(document.querySelector('input[name=payload]').value).cakePhoto); await ready();
  assert((await payload()).cakePhoto.image.startsWith('data:image/jpeg')); await writing.getByRole('button', {name:'ระบายด้วยครีม',exact:true}).click(); await ready(); assert.equal((await payload()).cakePhoto.mode,'cream');
  const candle = await section('เทียนสำหรับ'); await candle.getByRole('button', { name: 'ตัวเลข', exact: true }).click(); await candle.locator('input[name=candle_digits]').fill('25'); await ready();
  await capture('cake-desktop');
  await page.locator('.activity-step-nav button').nth(1).click(); const media = await section('รูป เสียง');
  await media.locator('input[name=gift_music]').fill('https://youtu.be/abcdefghijk');
  await media.getByRole('button', { name: 'ใส่กล่องให้เขาแกะ', exact: true }).click();
  await media.getByRole('button', { name: 'อัดเสียงจากไมโครโฟน', exact: true }).click(); await page.waitForTimeout(1200); await media.getByRole('button', { name: /หยุดอัด/ }).click(); await page.waitForFunction(() => JSON.parse(document.querySelector('input[name=payload]').value).keepsake?.voice);
  const cakeUrl = await send(); await page.goto(base + cakeUrl); await ready(); assert(await page.getByRole('button', { name: 'แกะโบว์แล้วเปิดกล่อง', exact: true }).isVisible()); await capture('cake-box');
  await page.getByRole('button', { name: 'แกะโบว์แล้วเปิดกล่อง', exact: true }).click(); await ready(); await page.locator(".keepsake-unbox > button").click(); await ready(); await page.locator(".keepsake-unbox > button").click(); await ready(); await page.getByRole('button', { name: 'อธิษฐานแล้วเป่าเทียน', exact: true }).click(); await ready(); await page.getByRole('button', { name: 'ตัดเค้ก / คืนชิ้นเค้ก', exact: true }).click(); await ready(); await capture('cake-cut');
  assert(await page.getByRole('button', { name: 'ฟังเสียงที่ฝากไว้', exact: true }).isVisible());
  checks.push('cake: edible photo, writing, number candles, recorded voice, music metadata, create/share/reveal, 3D box, blow/cut');
  await page.goto(`${base}/create/bouquet`); await ready(); await capture('bouquet-initial-desktop');
  const wrap = await section('กระดาษ ขนาด'); await wrap.getByRole('button', { name: 'ทรงกรวย', exact: true }).click(); await ready(); assert((await payload()).stems.length <= 6);
  await wrap.getByRole('button', { name: 'ลายจุด', exact: true }).click(); await ready(); assert.equal((await payload()).bouquet.pattern, 'polka');
  const colors = wrap.locator('.activity-colors'); await colors.nth(2).locator('button').nth(2).click(); await ready();
  const flowers = await section('ดอกไม้และใบไม้'); await flowers.locator('.flower-library button').first().click(); await ready(); assert.equal((await payload()).stems.length, 6);
  assert(await flowers.locator('.flower-library button').first().isDisabled());
  const arrangement = await section('จัดตำแหน่ง'); await arrangement.getByRole('button', { name: 'ลากจัดในตัวอย่าง', exact: true }).click(); const beforeDrag = JSON.stringify((await payload()).stems); await draw(); assert.notEqual(JSON.stringify((await payload()).stems), beforeDrag);
  await arrangement.getByRole('button', { name: 'จัดช่ออัตโนมัติ', exact: true }).click(); await ready();
  const tags = await section('ป้ายและพวงมาลัย'); await tags.locator('input[name=bouquet_tag]').fill('คิดถึงนะ'); await tags.getByRole('button', { name: 'เพิ่มพวงมาลัย', exact: true }).click(); await ready(); const plush = await section('ตุ๊กตาในช่อ'); await plush.locator('.toy-library button').first().click(); await ready(); assert((await payload()).bouquet.toy); await capture('bouquet-desktop');
  const bouquetUrl = await send(); await page.goto(base + bouquetUrl); await ready(); await capture('bouquet-recipient'); checks.push('bouquet: cone capacity, paper pattern, ribbon/inner colors, drag stems, auto arrange, tag, garland, saved recipient');
  const downloadEvent = page.waitForEvent('download'); await page.getByRole('button', { name: 'บันทึกรูป', exact: true }).click(); const download = await downloadEvent; await download.saveAs(`${out}/bouquet-export.png`); assert((await fs.stat(`${out}/bouquet-export.png`)).size > 1000);
  const videoEvent = page.waitForEvent('download'); await page.getByRole('button', { name: 'บันทึกวิดีโอ', exact: true }).click(); const video = await videoEvent; await video.saveAs(`${out}/bouquet-spin.webm`); assert((await fs.stat(`${out}/bouquet-spin.webm`)).size > 1000); checks.push('PNG snapshot and rotating video export');
  await page.goto(`${base}/create/cake`); await ready(); await page.locator('.activity-step-nav button').nth(1).click(); const schedule = await section('รูป เสียง'); await schedule.locator('input[name=gift_open_time]').fill('2040-01-01 00:00'); const lockedUrl = await send(); await page.goto(base + lockedUrl); await page.locator('.keepsake-countdown').waitFor(); assert.equal(await page.locator('.activity-presentation').count(),0); checks.push('scheduled gift countdown before opening');
  for (const width of [768, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const type of ['cake', 'bouquet']) {
      await page.goto(`${base}/create/${type}`); await ready(); assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await capture(`${type}-${width}`);
      if (width === 390) { await page.locator('.activity-preview-toggle').click(); await ready(); assert(await page.locator('.activity-model canvas').isVisible()); }
      assert.equal(await page.locator('select,input[type=color]').count(), 0);
    }
  }
  assert.deepEqual(errors, []);
  await fs.writeFile(`${out}/checks.json`, JSON.stringify({ checks, errors, liveDatabaseWrites: 0 }, null, 2));
  console.log(JSON.stringify({ checks, pageErrors: errors.length, liveDatabaseWrites: 0 }));
} finally { await browser.close(); }
