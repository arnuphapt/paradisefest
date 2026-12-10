import { chromium } from 'file:///C:/Users/bassb/AppData/Roaming/npm/node_modules/rea-agents/node_modules/playwright-core/index.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
const base = 'http://localhost:3100';
const out = path.resolve('.impeccable/review/activities');
await fs.mkdir(out,{recursive:true});
const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[], checks=[];
const context=await browser.newContext({viewport:{width:1440,height:1080},reducedMotion:'reduce'});
const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
async function screen(p,name){
 await p.evaluate(async()=>{for(const image of document.images)image.loading='eager';await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));await document.fonts.ready;});
 const height=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<height;y+=700){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(30);}
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(120);await p.screenshot({path:path.join(out,name+'.png'),fullPage:true,animations:'disabled'});
}
try{
 await page.goto(base);await page.locator('.jcard').first().waitFor();await screen(page,'home-desktop');checks.push('home: catalogue renders');
 {
  await page.goto(base+'/create/xmas/globe');await page.locator('.gg-make').waitFor();
  assert.equal(await page.locator('.activity-step-nav,.creator-workspace').count(),0);
  const preview=page.getByRole('button',{name:'ดูลูกแก้วของคุณ'});
  // make screen validates the sender and at least one present before the preview
  await preview.click();assert(await page.getByRole('alert').filter({hasText:'ใส่ชื่อผู้ส่ง'}).isVisible());
  await page.getByLabel('ชื่อผู้ส่ง').fill('ผู้ส่งทดสอบ');
  await preview.click();assert(await page.getByRole('alert').filter({hasText:'อย่างน้อยหนึ่งกล่อง'}).isVisible());
  await page.getByRole('button',{name:'เติมไอเดียให้กล่องที่ว่าง'}).click();
  assert.equal(await page.getByLabel(/^ข้อความในกล่องที่ \d$/).evaluateAll(els=>els.filter(e=>e.value.trim()).length),8);
  await page.getByLabel('ข้อความในกล่องที่ 2').fill('');await page.getByLabel('ข้อความในกล่องที่ 1').fill('ขอให้มีความสุขในทุกวัน');
  await page.getByLabel('ข้อความบนหิมะ').fill('สุขสันต์วันคริสต์มาส');
  await page.getByRole('radio',{name:'กลิตเตอร์'}).check();await page.getByRole('radio',{name:'สีฐานมินต์'}).check();
  await screen(page,'globe-make-desktop');
  await preview.click();await page.locator('.gg-canvas').waitFor();await page.waitForFunction(()=>!document.querySelector('.gg-status'),{},{timeout:60000});
  assert.equal(await page.locator('.gg-presents button').count(),7);
  const small=await page.locator('.gg-dock button:visible').evaluateAll(els=>els.filter(e=>e.getBoundingClientRect().height<43.5).map(e=>e.outerHTML.slice(0,80)));assert.deepEqual(small,[],'globe controls >=44px');
  // keyboard-reachable presents: open one, read it in a focus-managed card, close it, focus returns to the button
  const one=page.getByRole('button',{name:/^เปิดของขวัญกล่องที่ 1/});await one.focus();await page.keyboard.press('Enter');
  const card=page.locator('dialog.gg-card[open]');await card.waitFor({timeout:5000});assert((await card.innerText()).includes('ขอให้มีความสุขในทุกวัน')&&(await card.innerText()).includes('จาก ผู้ส่งทดสอบ'));
  assert(await card.getByRole('button',{name:'ปิด'}).evaluate(e=>e===document.activeElement),'card close button is focused');
  await page.keyboard.press('Escape');await page.locator('dialog.gg-card[open]').waitFor({state:'detached',timeout:5000}).catch(()=>{});assert.equal(await page.locator('dialog.gg-card[open]').count(),0);
  const flip=page.getByRole('button',{name:'พลิกลูกแก้วดูใต้ฐาน'});await flip.click();assert.equal(await flip.getAttribute('aria-pressed'),'true');await flip.click();assert.equal(await flip.getAttribute('aria-pressed'),'false');
  await page.getByRole('button',{name:'เขย่า',exact:true}).click();
  await screen(page,'globe-preview-desktop');
  await page.getByRole('button',{name:'ส่งต่อ',exact:true}).click();await page.locator('dialog.gg-send[open]').waitFor();
  await page.getByLabel('ถึงใคร').fill('คนที่คิดถึง');await page.getByLabel('ชื่อของขวัญ').fill('สุขสันต์วันเกิด');await page.getByLabel('อยากบอกเขาว่าอะไร').fill('ขอให้มีความสุขในทุกวัน');
  await page.getByRole('button',{name:'สร้างลิงก์ของขวัญ',exact:true}).click();
  const link=page.locator('.activity-created > a');await link.waitFor({timeout:20000});const url=await link.getAttribute('href');assert(url.startsWith('/g/qa-created-'));
  assert.equal(await page.locator('.activity-error[role="alert"]').count(),0);
  await page.goto(base+url);await page.locator('.gg-canvas').waitFor();await page.waitForFunction(()=>!document.querySelector('.gg-status'),{},{timeout:60000});
  // recipient: only presents with a message are listed; the created gift carries recipient, sender, letter
  assert.equal(await page.locator('.gg-presents button').count(),7);
  await page.getByRole('button',{name:'เปิดของขวัญกล่องที่ 2'}).click();await page.locator('dialog.gg-card[open]').waitFor({timeout:5000});
  assert((await page.locator('dialog.gg-card').innerText()).includes('จาก ผู้ส่งทดสอบ'));await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'อ่านจดหมาย'}).click();assert((await page.locator('dialog.gg-card[open]').innerText()).includes('ขอให้มีความสุขในทุกวัน'));await page.keyboard.press('Escape');
  assert.equal(await page.getByText('ข้อความของคุณจะอยู่ตรงนี้',{exact:true}).count(),0);
  checks.push('xmas globe: make validation, preview, keyboard present card, flip, create action, share link, recipient viewer');console.log('CHECK '+checks.at(-1));
 }
 {const r=await page.goto(base+'/create/krathong');assert(r.ok());await page.waitForTimeout(500);const g=await page.goto(base+'/g/qa-krathong');assert(g.ok());await page.getByRole('heading',{name:'กระทงลอยมาหาคุณ'}).waitFor({timeout:20000});checks.push('krathong: create page and recipient reveal load');console.log('CHECK '+checks.at(-1));}
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const mp=await mobile.newPage();mp.on('pageerror',e=>errors.push(e.message));
 await mp.goto(base);await mp.locator('.jcard').first().waitFor();await screen(mp,'home-mobile');
 for(const url of ['/create/xmas/globe','/g/qa-xmas']){
  await mp.goto(base+url);await mp.locator(url.startsWith('/g/')?'.gg-canvas':'.gg-make').waitFor();
  assert(await mp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight),'globe overflow 390 '+url);
  if(url.startsWith('/g/')){await mp.waitForFunction(()=>!document.querySelector('.gg-status'),{},{timeout:60000});const small=await mp.locator('.gg-dock button:visible').evaluateAll(els=>els.filter(e=>e.getBoundingClientRect().height<43.5).map(e=>e.outerHTML.slice(0,80)));assert.deepEqual(small,[],'globe viewer controls >=44px');}
  await screen(mp,'globe-'+(url.startsWith('/g/')?'viewer':'make')+'-mobile');
  checks.push('xmas globe '+url+': mobile no overflow');
 }
 {
  await page.goto(base+'/create/xmas/tree');await page.locator('.xt--editor').waitFor({timeout:15000});
  // full-screen editor: labelled panel region beside the scene, no page scroll, controls >=44px, live bauble add
  const panel=page.getByRole('region',{name:'ทำต้นคริสต์มาสของคุณ'});assert(await panel.isVisible());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight),'tree editor scrolls at 1440');
  const baubles=page.locator('.xt--editor .xt-layer button[data-xt^="b:"]');const before=await baubles.count();
  await page.getByRole('button',{name:'เพิ่มลูกบอล'}).click();assert.equal(await baubles.count(),before+1,'new bauble appears on the tree immediately');
  const small=await panel.locator('button:visible,textarea:visible,input:visible:not([type=radio]):not([type=file])').evaluateAll(els=>els.filter(e=>e.getBoundingClientRect().height<43.5).map(e=>e.outerHTML.slice(0,80)));assert.deepEqual(small,[],'panel controls >=44px');
  const pb=await panel.boundingBox();assert(pb.x+pb.width<=1440&&pb.width>=380&&pb.width<=420,'desktop panel is a ~400px side panel');
  await page.screenshot({path:path.join(out,'tree-editor-1440.png')});
  await page.locator('.activity-step-actions button').last().click();
  await page.locator('input[autocomplete="given-name"]').fill('ผู้ส่งทดสอบ');
  await page.locator('.activity-note-fields textarea').fill('ขอให้เป็นคริสต์มาสที่อบอุ่น');
  await page.locator('.activity-step-actions button').last().click();
  await page.getByRole('button',{name:'สร้างลิงก์ของขวัญ',exact:true}).click();
  const treeLink=page.locator('.activity-created > a');await treeLink.waitFor({timeout:20000});
  const treeUrl=await treeLink.getAttribute('href');assert(treeUrl&&treeUrl.startsWith('/g/qa-created-'));
  for(const [w,h] of [[1440,900],[1024,768],[390,844]]){
   const tc=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'});
   const tp=await tc.newPage();tp.on('pageerror',e=>errors.push(e.message));
   await tp.goto(base+treeUrl);await tp.locator('.xt--full').waitFor({timeout:15000});
   await tp.locator('.xt-star').waitFor();
   assert(await tp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight),`tree overflow/scroll ${w}x${h}`);
   await tp.locator('.xt-facing-btn').click();
   await tp.locator('.xt-dialog[open]').waitFor();
   await tp.locator('.xt-close').click();
   await tc.close();
  }
  {
   const mc=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const m=await mc.newPage();m.on('pageerror',e=>errors.push(e.message));
   await m.goto(base+'/create/xmas/tree');await m.locator('.xt--editor').waitFor({timeout:15000});
   const handle=m.locator('.te-handle');assert.equal(await handle.getAttribute('aria-expanded'),'false');assert(!(await m.locator('.te-body').isVisible()),'sheet collapsed by default');
   const sheet=await m.locator('.te-panel').boundingBox();assert(sheet.height<=110,'collapsed sheet leaves the tree visible');
   await handle.click();assert.equal(await handle.getAttribute('aria-expanded'),'true');assert(await m.locator('.te-body').isVisible());
   await m.getByRole('button',{name:'เพิ่มลูกบอล'}).click();
   assert(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight),'mobile tree editor overflows');
   await m.screenshot({path:path.join(out,'tree-editor-390-open.png')});await handle.click();assert(!(await m.locator('.te-body').isVisible()));await mc.close();
   checks.push('xmas-tree editor: labelled panel, live bauble add, >=44px controls, mobile sheet collapse/expand, no overflow');
  }
  checks.push('xmas-tree: create, share, full-screen reveal, star, bauble dialog, no scroll/overflow at 1440/1024/390');
  console.log('CHECK '+checks.at(-1));
 }
 {
  const png1x1=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
  await page.goto(base+'/create/xmas/booth');await page.locator('.bt-cam').waitFor();
  assert.equal(await page.locator('.activity-step-nav,.creator-workspace').count(),0);
  // upload fallback (no camera in this browser): 4 files fill the slots, the strip then prints; the camera flow itself is covered by qa-booth.mjs
  await page.getByRole('radio',{name:/ฟิล์มอุ่น/}).check();
  await page.locator('.bt-upload-btn input[type="file"]').setInputFiles([1,2,3,4].map(i=>({name:`shot-${i}.png`,mimeType:'image/png',buffer:png1x1})));
  await page.locator('.bp').waitFor({timeout:15000});
  await page.getByRole('button',{name:/^เพิ่มสติกเกอร์/}).first().click();
  await page.getByRole('button',{name:'เขียนถึงเขา',exact:true}).click();
  await page.locator('input[autocomplete="given-name"]').fill('ผู้ส่งทดสอบ');
  await page.getByRole('button',{name:'ตรวจแล้วส่ง',exact:true}).click();
  await page.getByRole('button',{name:'สร้างลิงก์ของขวัญ',exact:true}).click();
  const boothLink=page.locator('.activity-created > a');await boothLink.waitFor({timeout:20000});
  const boothUrl=await boothLink.getAttribute('href');assert(boothUrl&&boothUrl.startsWith('/g/qa-created-'));
  for(const [w,h] of [[1440,900],[768,1000],[390,844]]){
   const bc=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'});
   const bp=await bc.newPage();bp.on('pageerror',e=>errors.push(e.message));
   await bp.goto(base+boothUrl);
   await bp.locator('.bp').waitFor({timeout:15000});
   const canvasBox=await bp.locator('.photo-strip-stage canvas').boundingBox();
   assert(canvasBox&&canvasBox.width>0&&canvasBox.height>0,`booth canvas empty ${w}x${h}`);
   const dlBtn=bp.getByRole('button',{name:'บันทึกรูปแถบ (PNG)',exact:true});
   assert(await dlBtn.isVisible()&&await dlBtn.isEnabled(),`booth download button unavailable ${w}x${h}`);
   assert(await bp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`booth overflow ${w}x${h}`);
   await bc.close();
  }
  checks.push('xmas-booth: upload fallback 4 photos, print, create, share, recipient strip canvas + download + no overflow at 1440/768/390');
  console.log('CHECK '+checks.at(-1));
 }
 assert.deepEqual(errors,[]);
 await fs.writeFile(path.join(out,'checks.json'),JSON.stringify({backend:'in-memory RPC fixtures; live database untouched',checks,pageErrors:errors},null,2));console.log(JSON.stringify({checks:checks.length,pageErrors:errors.length,liveDatabaseWrites:0}));
}finally{await browser.close();}
