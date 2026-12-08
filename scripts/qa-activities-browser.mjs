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
const features=['xmas'];
async function settled(p,type){await p.waitForTimeout(250);if(type==='xmas')await p.waitForFunction(()=>!document.querySelector('.activity-model-status'),{},{timeout:45000});assert.equal(await p.locator('.activity-error[role="alert"]').count(),0);}
async function screen(p,name){
 await p.evaluate(async()=>{for(const image of document.images)image.loading='eager';await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));await document.fonts.ready;});
 const height=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<height;y+=700){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(30);}
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(120);await p.screenshot({path:path.join(out,name+'.png'),fullPage:true,animations:'disabled'});
}
try{
 await page.goto(base);await page.locator('.mount').first().waitFor();await screen(page,'home-desktop');checks.push('home: catalogue renders');
 for(const type of features){
  await page.goto(base+'/create/'+type);await page.locator('.activity-step-nav').waitFor();
  if(type==='xmas'){await page.click('input[name="xmas-mode"][value="globe"]');await page.locator('input[maxlength="40"]').fill('สุขสันต์วันคริสต์มาส');}
  await settled(page,type);
  await screen(page,type+'-desktop');
  await page.locator('.activity-step-actions button').last().click();await page.locator('input[autocomplete="given-name"]').fill('ผู้ส่งทดสอบ');await page.locator('.activity-step-actions button').last().click();await page.getByRole('button',{name:'สร้างลิงก์ของขวัญ',exact:true}).click();
  const link=page.locator('.activity-created > a');await link.waitFor({timeout:20000});const url=await link.getAttribute('href');assert(url.startsWith('/g/qa-created-'));
  await page.goto(base+url);
  if(type==='xmas'){
   const t0=performance.now();
   await page.locator('.keepsake-unbox').waitFor();await settled(page,'xmas');
   const boxLoadMs=Math.round(performance.now()-t0);
   await page.getByRole('button',{name:'แกะของขวัญ',exact:true}).click();
   await page.locator('.activity-presentation').waitFor({timeout:15000});await settled(page,'xmas');
   assert(await page.getByRole('button',{name:'เขย่าลูกแก้ว',exact:true}).isVisible());
   checks.push(`xmas: box first frame ${boxLoadMs}ms, unboxed to globe + message`);
  }else{
   await page.locator('.activity-presentation').waitFor();await settled(page,type);
  }
  assert.equal(await page.getByText('ข้อความของคุณจะอยู่ตรงนี้',{exact:true}).count(),0);
  checks.push(type+': editor, create action, share link, recipient reveal');console.log('CHECK '+checks.at(-1));
 }
 {const r=await page.goto(base+'/create/krathong');assert(r.ok());await page.waitForTimeout(500);const g=await page.goto(base+'/g/qa-krathong');assert(g.ok());await page.getByRole('heading',{name:'กระทงลอยมาหาคุณ'}).waitFor({timeout:20000});checks.push('krathong: create page and recipient reveal load');console.log('CHECK '+checks.at(-1));}
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const mp=await mobile.newPage();mp.on('pageerror',e=>errors.push(e.message));
 await mp.goto(base);await mp.locator('.mount').first().waitFor();await screen(mp,'home-mobile');
 for(const type of features){await mp.goto(base+'/create/'+type);await mp.locator('.activity-step-nav').waitFor();if(type==='xmas')await mp.click('input[name="xmas-mode"][value="globe"]');await settled(mp,type);assert(await mp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await mp.locator('.activity-preview-toggle').click();assert(await mp.locator('.activity-gift-note').isVisible());await screen(mp,type+'-mobile');checks.push(type+': mobile no horizontal overflow');}
 await mp.goto(base+'/create/xmas');await mp.click('input[name="xmas-mode"][value="globe"]');await settled(mp,'xmas');await mp.locator('.activity-step-actions button').last().click();await mp.locator('.activity-note-fields input').nth(0).fill('คนที่คิดถึง');await mp.locator('.activity-note-fields input').nth(1).fill('สุขสันต์วันเกิด');await mp.locator('.activity-note-fields textarea').fill('ขอให้มีความสุขในทุกวัน');await mp.locator('input[autocomplete="given-name"]').fill('ผู้ส่งทดสอบ');await mp.locator('.activity-step-actions button').last().click();assert((await mp.locator('.activity-gift-note').innerText()).includes('ขอให้มีความสุขในทุกวัน'));await screen(mp,'xmas-mobile-note-before-send');
 {
  await page.goto(base+'/create/xmas');await page.locator('.activity-step-nav').waitFor();
  await page.click('input[name="xmas-mode"][value="tree"]');
  await page.locator('.xt--contained').waitFor({timeout:15000});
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
  checks.push('xmas-tree: create, share, full-screen reveal, star, bauble dialog, no scroll/overflow at 1440/1024/390');
  console.log('CHECK '+checks.at(-1));
 }
 {
  const png1x1=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
  await page.goto(base+'/create/xmas');await page.locator('.activity-step-nav').waitFor();
  await page.click('input[name="xmas-mode"][value="booth"]');
  await page.locator('.xmas-booth-slot').first().waitFor();
  for(let i=0;i<4;i++){
   await page.locator('.xmas-booth-slot input[type="file"]').nth(i).setInputFiles({name:`shot-${i+1}.png`,mimeType:'image/png',buffer:png1x1});
   await page.locator(`.xmas-booth-slot img[alt="ภาพที่ ${i+1}"]`).waitFor({timeout:10000});
  }
  await page.click('input[name="xmas-filter"][value="warm"]');
  await page.locator('.sticker-library button').first().click();
  await page.locator('.activity-step-actions button').last().click();
  await page.locator('input[autocomplete="given-name"]').fill('ผู้ส่งทดสอบ');
  await page.locator('.activity-step-actions button').last().click();
  await page.getByRole('button',{name:'สร้างลิงก์ของขวัญ',exact:true}).click();
  const boothLink=page.locator('.activity-created > a');await boothLink.waitFor({timeout:20000});
  const boothUrl=await boothLink.getAttribute('href');assert(boothUrl&&boothUrl.startsWith('/g/qa-created-'));
  for(const [w,h] of [[1440,900],[768,1000],[390,844]]){
   const bc=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'});
   const bp=await bc.newPage();bp.on('pageerror',e=>errors.push(e.message));
   await bp.goto(base+boothUrl);
   await bp.locator('.xmas-booth-printer').waitFor({timeout:15000});
   const canvasBox=await bp.locator('.photo-strip-stage canvas').boundingBox();
   assert(canvasBox&&canvasBox.width>0&&canvasBox.height>0,`booth canvas empty ${w}x${h}`);
   const dlBtn=bp.getByRole('button',{name:'บันทึกรูปแถบ (PNG)',exact:true});
   assert(await dlBtn.isVisible()&&await dlBtn.isEnabled(),`booth download button unavailable ${w}x${h}`);
   assert(await bp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`booth overflow ${w}x${h}`);
   await bc.close();
  }
  checks.push('xmas-booth: upload 4 photos, create, share, recipient strip canvas + download + no overflow at 1440/768/390');
  console.log('CHECK '+checks.at(-1));
 }
 assert.deepEqual(errors,[]);
 await fs.writeFile(path.join(out,'checks.json'),JSON.stringify({backend:'in-memory RPC fixtures; live database untouched',checks,pageErrors:errors},null,2));console.log(JSON.stringify({checks:checks.length,pageErrors:errors.length,liveDatabaseWrites:0}));
}finally{await browser.close();}
