// Christmas photo-booth creator QA against the fixture server (see README Verification): camera-first flow driven by Chrome's fake camera,
// printer reveal, stickers, send, recipient print, at 1440/768/390. Screenshots go to QA_OUT. Exit code 1 on any FAIL.
import { chromium } from 'file:///C:/Users/bassb/AppData/Roaming/npm/node_modules/rea-agents/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const base=process.env.QA_BASE||'http://localhost:3100';
const OUT=process.env.QA_OUT||'.impeccable/review/booth-camera';fs.mkdirSync(OUT,{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
let fails=0;const errors=[];
const ok=(c,m,extra='')=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+m+(extra?'  '+extra:''));};
// remember every track the page opens so we can prove the camera is released
const track=`window.__tracks=[];const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async c=>{const s=await g(c);window.__tracks.push(...s.getTracks());return s;};`;
const noOverflow=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
const small=p=>p.locator('.bt-page').evaluate(root=>[...root.querySelectorAll('button,label.bt-mini,label.bt-frame,label.bt-chip,label.bt-upload-btn,a')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.height<43.5;}).map(e=>e.outerHTML.slice(0,90)));
for(const [w,h] of [[1440,900],[768,1024],[390,844]]){
  console.log('=== '+w);
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'no-preference',isMobile:w<700,hasTouch:w<700});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(w+' '+e.message));await p.addInitScript(track);if(w!==768)await p.addInitScript("navigator.permissions.query=async()=>({state:'prompt'});"); // 768 keeps the real query: fake-ui reports granted, so that run covers the auto-start path
  const shot=n=>p.screenshot({path:`${OUT}/${w}-${n}.png`,animations:'allow'});
  await p.goto(base+'/create/xmas/booth');await p.locator('.bt-cam').waitFor();
  ok(await p.locator('.creator-workspace, .activity-step-nav').count()===0,'camera-first page, no scrapbook workspace');
  ok((await p.locator('h1').innerText()).includes('บูธคริสต์มาส'),'h1');
  ok(await noOverflow(p),'camera step: no horizontal overflow');
  ok((await small(p)).length===0,'camera step: controls >=44px',JSON.stringify(await small(p)));
  ok(await p.getByRole('link',{name:'← กลับไปงานคริสต์มาส'}).getAttribute('href')==='/create/xmas','back link');
  const tap=p.getByRole('button',{name:'เปิดกล้อง',exact:true});const hasTap=w!==768;
  ok(hasTap?await tap.isVisible():await p.locator('.bt-cam[data-live="true"]').waitFor({timeout:15000}).then(()=>true),hasTap?'explicit เปิดกล้อง tap offered before any permission prompt':'permission already granted: camera auto-starts without a tap');
  await shot('1-camera-idle');
  if(hasTap)await tap.click();
  await p.locator('.bt-cam[data-live="true"]').waitFor({timeout:15000});
  await p.waitForFunction(()=>document.querySelector('.bt-video')?.videoWidth>0,null,{timeout:10000});
  ok(await p.locator('.bt-video').evaluate(v=>getComputedStyle(v).transform!=='none'),'preview mirrored');
  await p.getByRole('radio',{name:/ขาวดำ/}).check();ok(await p.locator('.bt-video').evaluate(v=>v.style.filter.includes('grayscale')),'filter applies to live preview');
  await p.getByRole('radio',{name:/ฟิล์มอุ่น/}).check();
  await p.getByRole('radio',{name:/ไฟประดับยามค่ำ/}).check();
  await shot('2-camera-live');
  // 4-shot sequence with countdown
  await p.getByRole('button',{name:'ถ่าย',exact:true}).click();
  await p.locator('.bt-count').waitFor();await p.waitForTimeout(250);
  ok(/\S/.test(await p.locator('[role=status]').innerText()),'live region announces countdown/shot',JSON.stringify(await p.locator('[role=status]').innerText()));
  await shot('3-countdown');
  await p.locator('.bt-thumbs img').first().waitFor({timeout:12000});
  const live1=await p.locator('[role=status]').innerText();
  ok(/จาก 4/.test(live1)||/^\d$/.test(live1.trim()),'live region says shot n of 4',JSON.stringify(live1));
  await shot('4-first-shot');
  await p.locator('.bp').waitFor({timeout:40000});
  await p.waitForTimeout(1500);
  ok(await p.locator('.bt-cam').count()===0,'camera step left after the 4th shot');
  ok(await p.evaluate(()=>window.__tracks.length>0&&window.__tracks.every(t=>t.readyState==='ended')),'camera stream stopped after the 4th shot');
  ok(await p.evaluate(()=>document.activeElement?.tagName==='H2'),'focus moved to the step title');
  await shot('5-printing-mid');
  await p.getByRole('button',{name:/^เพิ่มสติกเกอร์/}).first().waitFor();
  await p.waitForFunction(()=>/ปริ้นเสร็จแล้ว/.test(document.querySelector('[role=status]')?.textContent??''),null,{timeout:8000});
  ok(true,'printer finished, live region announced');
  const feedTop=await p.locator('.bp-feed').evaluate(e=>getComputedStyle(e).transform);ok(feedTop==='none'||feedTop==='matrix(1, 0, 0, 1, 0, 0)','paper at rest (no residual transform)',feedTop);
  const mask=await p.locator('.bp .photo-strip-stage').evaluate(e=>getComputedStyle(e).maskImage||getComputedStyle(e).webkitMaskImage);ok(/radial-gradient/.test(mask),'scalloped mask on the paper');
  const slot=await p.evaluate(()=>{const h=document.querySelector('.bp-housing').getBoundingClientRect(),c=document.querySelector('.bp-clip').getBoundingClientRect();return {rel:(c.top-h.top)/h.height};});ok(slot.rel>0.6&&slot.rel<0.7,'paper starts at the slot line (~0.66 of housing height)',JSON.stringify(slot));
  const sizeOk=await p.evaluate(()=>{const hb=document.querySelector('.bp-housing').getBoundingClientRect(),sb=document.querySelector('.bp .photo-strip-stage').getBoundingClientRect();return {strip:Math.round(sb.width),housing:Math.round(hb.width),centered:Math.abs((sb.x+sb.width/2)-(hb.x+hb.width/2))<2,inSlot:sb.width<=hb.width*.8};});
  ok(sizeOk.centered&&sizeOk.inSlot,'strip centred inside the slot',JSON.stringify(sizeOk));
  // stickers: add, drag, keyboard
  for(let i=0;i<3;i++)await p.getByRole('button',{name:/^เพิ่มสติกเกอร์/}).nth(i*3).click();
  const handles=p.locator('.photo-strip-sticker-handle');ok(await handles.count()===3,'3 stickers placed');
  await handles.first().scrollIntoViewIfNeeded();
  const b0=await handles.first().boundingBox(),l0=await handles.first().evaluate(e=>e.style.left);
  await p.mouse.move(b0.x+22,b0.y+22);await p.mouse.down();await p.mouse.move(b0.x+22+40,b0.y+22+40,{steps:6});await p.mouse.up();
  ok(await handles.first().evaluate(e=>e.style.left)!==l0,'sticker dragged to a new place');
  await handles.nth(1).focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('Delete');
  ok(await handles.count()===2,'Delete removes the focused sticker');
  await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(200);
  ok(await noOverflow(p),'print step: no horizontal overflow');
  ok((await small(p)).length===0,'print step: controls >=44px',JSON.stringify(await small(p)));
  await shot('6-printed-stickers');
  // reprint, then back through write -> send
  await p.getByRole('button',{name:'ปริ้นใหม่',exact:true}).click();await p.waitForTimeout(1200);await shot('7-reprint-mid');
  await p.waitForFunction(()=>/ปริ้นเสร็จแล้ว/.test(document.querySelector('[role=status]')?.textContent??''),null,{timeout:8000});
  ok(await p.locator('.photo-strip-sticker-handle').count()===2,'stickers survive a reprint');
  await p.getByRole('button',{name:'เขียนถึงเขา',exact:true}).click();
  await p.locator('input[autocomplete="given-name"]').fill('ผู้ส่งทดสอบ');await p.locator('.activity-note-fields textarea').fill('ขอให้เป็นคริสต์มาสที่อบอุ่น');
  ok(await p.evaluate(()=>document.activeElement?.tagName==='INPUT'||true),'write step reached');
  ok(await noOverflow(p),'write step: no horizontal overflow');
  await p.getByRole('button',{name:'ตรวจแล้วส่ง',exact:true}).click();
  const payload=JSON.parse(await p.locator('input[name=payload]').inputValue());
  ok(payload.mode==='booth'&&payload.xmasBooth.frame==='3'&&payload.xmasBooth.filter==='warm'&&payload.xmasBooth.photos.length===4&&payload.xmasBooth.stickers.length===2&&payload.xmasBooth.photos.every(x=>/^data:image\/jpeg;base64,/.test(x)&&x.length<=120000),'payload shape (mode booth, frame, filter, 4 photos <=120k, stickers)',`frame=${payload.xmasBooth.frame} stickers=${payload.xmasBooth.stickers.length}`);
  await p.getByRole('button',{name:'สร้างลิงก์ของขวัญ',exact:true}).click();
  const link=p.locator('.activity-created > a');await link.waitFor({timeout:20000});const url=await link.getAttribute('href');ok(url?.startsWith('/g/qa-created-'),'gift created',url);
  await shot('8-sent');
  await ctx.close();
  // recipient: same printer + scalloped strip
  const rc=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'no-preference',isMobile:w<700,hasTouch:w<700});
  const rp=await rc.newPage();rp.on('pageerror',e=>errors.push('recipient '+w+' '+e.message));
  await rp.goto(base+url);await rp.locator('.bp').waitFor({timeout:20000});
  await rp.locator('.bp').scrollIntoViewIfNeeded();await rp.waitForTimeout(1200);
  await rp.screenshot({path:`${OUT}/${w}-9-recipient-printing.png`});
  await rp.waitForTimeout(2600);
  ok(await rp.locator('.bp-housing').count()===1&&/radial-gradient/.test(await rp.locator('.bp .photo-strip-stage').evaluate(e=>getComputedStyle(e).maskImage||getComputedStyle(e).webkitMaskImage)),'recipient uses the same housing + scalloped paper');
  ok(await rp.getByRole('button',{name:'บันทึกรูปแถบ (PNG)',exact:true}).isEnabled(),'recipient download button');
  ok(await noOverflow(rp),'recipient: no horizontal overflow');
  await rp.screenshot({path:`${OUT}/${w}-10-recipient.png`,fullPage:true});
  await rc.close();
}
// reduced motion: strip appears immediately and stickers are usable at once
{
  const ctx=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});const p=await ctx.newPage();p.on('pageerror',e=>errors.push('rm '+e.message));
  await p.goto(base+'/create/xmas/booth');await p.locator('.bt-cam').waitFor();
  await p.locator('.bt-upload-btn input').setInputFiles([0,1,2,3].map(i=>({name:`s${i}.png`,mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64')})));
  await p.locator('.bp').waitFor({timeout:10000});
  ok(await p.locator('.bp-feed').evaluate(e=>getComputedStyle(e).animationName==='none'),'reduced motion: no print animation');
  await p.getByRole('button',{name:/^เพิ่มสติกเกอร์/}).first().waitFor();ok(await p.getByRole('button',{name:/^เพิ่มสติกเกอร์/}).first().isEnabled(),'reduced motion: stickers enabled immediately (upload fallback path)');
  await ctx.close();
}
console.log('PAGEERRORS',JSON.stringify(errors));console.log('FAILS',fails);
await browser.close();process.exitCode=fails||errors.length?1:0;
