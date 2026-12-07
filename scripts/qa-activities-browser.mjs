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
const features=['cake','bouquet','crochet','booth','ask','tarot','couple-cards','xmas'];
async function settled(p,type){await p.waitForTimeout(250);if(['cake','bouquet','crochet','xmas'].includes(type))await p.waitForFunction(()=>!document.querySelector('.activity-model-status'),{},{timeout:45000});assert.equal(await p.locator('.activity-error[role="alert"]').count(),0);}
async function screen(p,name){
 await p.evaluate(async()=>{for(const image of document.images)image.loading='eager';await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));await document.fonts.ready;});
 const height=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<height;y+=700){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(30);}
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(120);await p.screenshot({path:path.join(out,name+'.png'),fullPage:true,animations:'disabled'});
}
try{
 await page.goto(base);await page.locator('.mount').first().waitFor();assert.equal(await page.locator('.mount').count(),10);assert.equal(await page.locator('.mount[href="/create/ask"]').count(),0);await screen(page,'home-desktop');checks.push('home: 10 catalogue links, invitation hidden');
 for(const type of features){
  await page.goto(base+'/create/'+type);await page.locator('.activity-step-nav').waitFor();
  if(type==='xmas'){await page.click('input[name="xmas-mode"][value="globe"]');await page.locator('input[maxlength="40"]').fill('สุขสันต์วันคริสต์มาส');}
  await settled(page,type);
  if(type==='cake'){await page.getByRole('button',{name:'รับปริญญา',exact:true}).click();await settled(page,type);await page.getByRole('button',{name:'อธิษฐานแล้วเป่าเทียน',exact:true}).click();assert(await page.getByRole('button',{name:'จุดเทียนอีกครั้ง'}).isVisible());await page.getByRole('button',{name:'จุดเทียนอีกครั้ง'}).click();}
  if(type==='bouquet'){await page.locator('.flower-library button').first().click();await settled(page,type);assert.equal(JSON.parse(await page.locator('input[name=payload]').inputValue()).stems.length,6);}
  if(type==='crochet'){await page.getByRole('button',{name:'กระต่าย',exact:true}).click();await settled(page,type);await page.locator('.activity-drawing summary').first().click();const b=await page.locator('.activity-drawing canvas').boundingBox();await page.mouse.move(b.x+b.width*.4,b.y+b.height*.5);await page.mouse.down();await page.mouse.move(b.x+b.width*.6,b.y+b.height*.5,{steps:8});await page.mouse.up();await settled(page,type);assert((await page.locator('input[name=payload]').inputValue()).includes('drawing'));}
  if(type==='booth'){const files=[1,2,3,4].map(n=>path.resolve('public/gift-assets/photobooth/assets/images/booth-samples/'+String(n).padStart(2,'0')+'.webp'));await page.locator('.activity-upload input').setInputFiles(files);await page.waitForFunction(()=>document.querySelectorAll('.booth-thumbnails img').length===4);await page.getByRole('button',{name:'ขาวดำ',exact:true}).click();await page.locator('.sticker-library button').first().click();const download=page.waitForEvent('download');await page.getByRole('button',{name:'บันทึกแถบรูป',exact:true}).click();const d=await download;await d.saveAs(path.join(out,'photo-strip.png'));assert((await fs.stat(path.join(out,'photo-strip.png'))).size>10000);}
  if(type==='tarot'){for(let i=0;i<3;i++)await page.locator('.tarot-deck button').nth(i).click();for(const button of await page.locator('.tarot-reading-card').all())await button.click();assert.equal(await page.locator('.tarot-meaning').count(),3);}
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
  if(type==='cake')await screen(page,'cake-recipient-empty-message');
  if(type==='ask'){await page.getByRole('button',{name:'ไปด้วยกัน',exact:true}).click();await page.locator('.ask-answer').waitFor();assert((await page.locator('.ask-answer').innerText()).includes('รับคำชวนแล้ว'));}
  if(type==='booth')assert(await page.locator('.photo-strip-preview canvas').isVisible());
  checks.push(type+': editor, create action, share link, recipient reveal');console.log('CHECK '+checks.at(-1));
 }
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const mp=await mobile.newPage();mp.on('pageerror',e=>errors.push(e.message));
 await mp.goto(base);await mp.locator('.mount').first().waitFor();await screen(mp,'home-mobile');
 for(const type of features){await mp.goto(base+'/create/'+type);await mp.locator('.activity-step-nav').waitFor();if(type==='xmas')await mp.click('input[name="xmas-mode"][value="globe"]');await settled(mp,type);assert(await mp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));if(type!=='ask')assert(await mp.locator('.activity-gift-note').isVisible());await screen(mp,type+'-mobile');checks.push(type+': mobile no horizontal overflow');}
 await mp.goto(base+'/create/cake');await settled(mp,'cake');await mp.locator('.activity-step-actions button').last().click();await mp.locator('.activity-note-fields input').nth(0).fill('คนที่คิดถึง');await mp.locator('.activity-note-fields input').nth(1).fill('สุขสันต์วันเกิด');await mp.locator('.activity-note-fields textarea').fill('ขอให้มีความสุขในทุกวัน');await mp.locator('input[autocomplete="given-name"]').fill('ผู้ส่งทดสอบ');await mp.locator('.activity-step-actions button').last().click();assert((await mp.locator('.activity-gift-note').innerText()).includes('ขอให้มีความสุขในทุกวัน'));await screen(mp,'cake-mobile-note-before-send');
 const a=await context.newPage(), second=await browser.newContext({viewport:{width:1000,height:900},reducedMotion:'reduce'}),b=await second.newPage();
 for(const p of [a,b]){p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'/g/qa-couple-cards');await p.getByRole('button',{name:'เข้าร่วมเกม',exact:true}).click();}
 for(let round=0;round<2;round++){
  await a.locator('.couple-choices').first().waitFor({timeout:12000});await b.locator('.couple-choices').first().waitFor({timeout:12000});
  for(const p of [a,b]){await p.locator('.couple-choices').nth(0).locator('button').nth(0).click();await p.locator('.couple-choices').nth(1).locator('button').nth(0).click();await p.getByRole('button',{name:'เก็บคำตอบแล้วรอเปิดพร้อมกัน',exact:true}).click();if(p===a)assert.equal(await a.locator('.couple-results').count(),0);}
  await a.locator('.couple-results').waitFor({timeout:12000});await b.locator('.couple-results').waitFor({timeout:12000});
  if(round===0)await screen(a,'couple-results');
  await a.getByRole('button',{name:round===1?'ดูเรื่องราวของเรา':'เปิดข้อถัดไป',exact:true}).click();
 }
 await a.locator('.couple-finish').waitFor();await b.locator('.couple-finish').waitFor({timeout:12000});checks.push('couple: two isolated players, sealed answers, both rounds, finished scores');
 assert.deepEqual(errors,[]);
 await fs.writeFile(path.join(out,'checks.json'),JSON.stringify({backend:'in-memory RPC fixtures; live database untouched',checks,pageErrors:errors},null,2));console.log(JSON.stringify({checks:checks.length,pageErrors:errors.length,liveDatabaseWrites:0}));
}finally{await browser.close();}
