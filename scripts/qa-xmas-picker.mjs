// Christmas event page (3 linked objects) + per-activity sub-pages QA against the fixture server (see README Verification). Exit code 1 on any FAIL.
import { chromium } from 'file:///C:/Users/bassb/AppData/Roaming/npm/node_modules/rea-agents/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const base=process.env.QA_BASE||'http://localhost:3100';
const OUT=process.env.QA_OUT||'.impeccable/review/xmas-event';fs.mkdirSync(OUT,{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const errors=[];
const ok=(c,m,extra='')=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+m+(extra?'  '+extra:''));};
const rect=(p,sel)=>p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y+scrollY,w:r.width,h:r.height};}),sel);
const inter=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
const settle=async p=>{let last=-1,n=0;for(let i=0;i<60;i++){await p.waitForTimeout(100);const y=await p.evaluate(()=>scrollY);if(y===last){if(++n>=4)return;}else{n=0;last=y;}}};
const eager=p=>p.evaluate(async()=>{for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));await document.fonts.ready;});
const MODES=[['tree','ต้นคริสต์มาส'],['booth','บูธคริสต์มาส'],['globe','กล่องของขวัญ + ลูกแก้วหิมะ']];
const payloadMode=p=>p.evaluate(()=>document.querySelector('.bt-page')?'booth':JSON.parse(([...document.querySelectorAll('input[name=payload]')].find(i=>i.form.getClientRects().length)??document.querySelector('input[name=payload]')).value).mode);
// tree is a full-screen editor, booth a camera-first stage and globe a full-screen night scene (none uses the scrapbook workspace)
const READY=m=>m==='tree'?'.xt--editor':m==='booth'?'.bt-page':'.gg-make';
for(const [w,h] of [[1440,900],[1024,768],[390,844]]){
 for(const rm of ['reduce','no-preference']){
  const tag=`${w}/${rm==='reduce'?'rm':'motion'}`;console.log('=== '+tag);
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:rm,isMobile:w<700,hasTouch:w<700});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(tag+' '+e.message));
  await p.goto(base+'/create/xmas');await p.locator('.xmas-scene-picker').waitFor();await eager(p);await p.waitForTimeout(400);
  if(rm==='reduce')await p.screenshot({path:`${OUT}/picker-${w}-initial.png`,fullPage:true,animations:'disabled'});
  // structure
  ok(await p.locator('.xmas-scene-banner h1').innerText()==='ของขวัญคริสต์มาส','heading strip text');
  ok((await p.locator('.xmas-scene-sub').innerText()).includes('เลือกของขวัญให้คนสำคัญ'),'sub strip text');
  ok(await p.locator('a.xmas-scene-option').count()===3&&await p.locator('input').count()===0,'3 links, no inputs');
  ok(JSON.stringify(await p.locator('a.xmas-scene-option').evaluateAll(a=>a.map(e=>e.getAttribute('href'))))===JSON.stringify(MODES.map(m=>'/create/xmas/'+m[0])),'links point to the 3 sub-pages');
  for(const [id,label] of MODES)ok(await p.getByRole('link',{name:label,exact:true}).getAttribute('href')==='/create/xmas/'+id,'accessible name '+label);
  ok((await p.locator('.xmas-scene-tag').allInnerTexts()).join('|')===['ต้นคริสต์มาส','บูธคริสต์มาส','กล่องของขวัญ + ลูกแก้วหิมะ'].join('|'),'3 tags labels/order');
  ok(await p.evaluate(()=>document.querySelector('.creator-workspace')===null&&document.querySelector('form')===null&&document.querySelector('.activity-step-nav')===null),'event page has no form and no step nav');
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow (initial)',await p.evaluate(()=>`sw=${document.documentElement.scrollWidth} iw=${innerWidth}`));
  // backdrop loaded
  const bd=await p.evaluate(()=>[...document.querySelectorAll('.xmas-scene-backdrop')].map(i=>({cls:i.className.split(' ').pop(),disp:getComputedStyle(i).display,nat:i.naturalWidth,rendered:Math.round(i.getBoundingClientRect().width)})));
  ok(bd.find(b=>b.disp!=='none'&&b.nat>0)!==undefined,'visible backdrop decoded',JSON.stringify(bd));
  ok(bd.find(b=>b.cls.includes(w>=700?'desk':'mob')).disp==='block','correct backdrop variant for width');
  // equal size, no overlap
  const st=await rect(p,'.xmas-scene-sticker'),tg=await rect(p,'.xmas-scene-tag'),bn=(await rect(p,'.xmas-scene-banner'))[0],cv=(await rect(p,'.xmas-scene-canvas'))[0];
  ok(st.every(r=>Math.abs(r.w-st[0].w)<1.5&&Math.abs(r.h-st[0].h)<1.5),'3 stickers equal size',JSON.stringify(st.map(r=>[Math.round(r.w),Math.round(r.h)])));
  ok(tg.every(r=>r.h>=44-1),'tag height >= 44px (touch target)',JSON.stringify(tg.map(r=>Math.round(r.h))));
  const opts=await rect(p,'.xmas-scene-option');ok(opts.every(r=>r.h>=44),'options >=44px tall');
  let ov=[];
  for(let i=0;i<3;i++){ov.push(['banner-sticker'+i,inter(bn,st[i])],['banner-tag'+i,inter(bn,tg[i])]);for(let j=0;j<3;j++){if(i<j){ov.push([`st${i}-st${j}`,inter(st[i],st[j])],[`tg${i}-tg${j}`,inter(tg[i],tg[j])]);}if(i!==j){ov.push([`st${i}-tg${j}`,inter(st[i],tg[j])]);}}}
  const bad=ov.filter(([,a])=>a>1);ok(bad.length===0,'nothing overlaps (banner/stickers/tags)',JSON.stringify(bad));
  const inside=[...st,...tg,bn].every(r=>r.x>=cv.x-1&&r.x+r.w<=cv.x+cv.w+1&&r.y>=cv.y-1&&r.y+r.h<=cv.y+cv.h+1);ok(inside,'all objects inside the canvas');
  // layout shape
  if(w>=700){ok(st[0].x<st[1].x&&st[1].x<st[2].x&&Math.abs(st[0].y-st[1].y)<6,'desktop/tablet: 3 in a row');}else{ok(st[0].y<st[1].y&&st[1].y<st[2].y,'mobile: stacked vertically');}
  // hover lift (desktop only, pointer)
  if(w>=700){
    const before=await p.evaluate(()=>getComputedStyle(document.querySelectorAll('.xmas-scene-sticker')[0]).transform);
    await p.locator('.xmas-scene-option').nth(0).hover();await p.waitForTimeout(rm==='reduce'?150:500);
    const after=await p.evaluate(()=>getComputedStyle(document.querySelectorAll('.xmas-scene-sticker')[0]).transform);
    const other=await p.evaluate(()=>getComputedStyle(document.querySelectorAll('.xmas-scene-sticker')[1]).transform);
    if(rm==='reduce')ok(after==='none'||after===before,'reduced motion: hover lift disabled',`before=${before} after=${after}`);
    else{ok(before==='none'&&after!=='none'&&other==='none','hover lifts only the hovered object',`before=${before} after=${after} other=${other}`);await p.screenshot({path:`${OUT}/picker-${w}-hover.png`,animations:'disabled'});}
    await p.mouse.move(2,2);
  }
  // focus ring via keyboard
  await p.locator('a.xmas-scene-option').first().focus();await p.keyboard.press('Shift+Tab');await p.keyboard.press('Tab');
  const fr=await p.evaluate(()=>{const a=document.activeElement;const s=a.closest('.xmas-scene-option')?.querySelector('.xmas-scene-sticker');const c=s&&getComputedStyle(s);return {onRadio:a.matches('a.xmas-scene-option'),val:a.getAttribute('href'),outline:c&&c.outlineStyle+' '+c.outlineWidth+' '+c.outlineColor,matches:a.matches(':focus-visible')};});
  ok(fr.onRadio&&fr.outline&&fr.outline.startsWith('solid 3px'),'keyboard focus ring visible on focused object',JSON.stringify(fr));
  if(rm==='reduce')await p.screenshot({path:`${OUT}/picker-${w}-focus.png`,animations:'disabled'});
  // sub-pages: only that mode's form, no switcher, back link, payload mode from first render
  for(const [m,label] of MODES){
    await p.goto(base+'/create/xmas');await p.locator('.xmas-scene-picker').waitFor();
    await p.locator(`a.xmas-scene-option[href="/create/xmas/${m}"]`).click();await p.locator(READY(m)).waitFor();
    ok(p.url().endsWith('/create/xmas/'+m),'click object -> /create/xmas/'+m);
    ok(await payloadMode(p)===m,m+': payload mode from first render');
    ok(await p.locator('.xmas-scene-picker:visible').count()===0&&await p.locator('.xmas-modes-compact:visible,.xmas-mode-chip:visible,input[name="xmas-mode"]:visible').count()===0,m+': no scene, no switcher');
    ok((await p.locator('h1:visible').innerText()).includes(m==='globe'?'ลูกแก้วหิมะ':label),m+': heading names the activity');
    const back=p.getByRole('link',{name:'← กลับไปงานคริสต์มาส'});ok(await back.getAttribute('href')==='/create/xmas'&&(await back.boundingBox()).height>=44,m+': back link -> /create/xmas, >=44px');
    ok(await p.evaluate(()=>document.querySelector('[data-season="xmas"]')!==null),m+': christmas skin wrapper');
    if(m==='globe')ok(await p.getByRole('heading',{name:'หน้าตา'}).isVisible()&&await p.locator('.creator-workspace:visible,.activity-step-nav:visible').count()===0&&await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight),'globe: make form with look choices, full-screen (no scrapbook workspace)');
    if(m==='booth')ok(await p.locator('.bt-cam').isVisible()&&await p.locator('.creator-workspace:visible').count()===0,'booth opens straight into the camera stage (no scrapbook workspace)');
    if(m==='tree')ok(await p.locator('.xt--editor').waitFor({state:'attached',timeout:15000}).then(()=>true).catch(()=>false)&&await p.locator('.creator-workspace:visible,.site-header:visible').count()===0&&await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight),'tree: full-screen editor scene (no scrapbook workspace/site header, no page scroll)');
    ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),m+': no horizontal overflow');
    if(rm==='reduce')await p.screenshot({path:`${OUT}/picker-${w}-sub-${m}.png`,fullPage:true,animations:'disabled'});
    await back.click();await p.locator('.xmas-scene-picker').waitFor();ok(p.url().endsWith('/create/xmas'),m+': back link returns to event page');
  }
  // legacy ?mode= URLs redirect to the sub-pages; invalid mode shows the event page
  for(const [m] of MODES){
    await p.goto(base+'/create/xmas?mode='+m);await p.locator(READY(m)).waitFor();
    ok(new URL(p.url()).pathname==='/create/xmas/'+m,'?mode='+m+' redirects to sub-page',p.url());
    ok(await payloadMode(p)===m,'?mode='+m+' payload mode');
  }
  await p.goto(base+'/create/xmas?mode=zzz');await p.locator('.xmas-scene-picker').waitFor();ok(new URL(p.url()).pathname==='/create/xmas'&&await p.locator('.creator-workspace:visible').count()===0,'?mode=zzz stays on event page',p.url());
  ok((await p.goto(base+'/create/xmas/zzz')).status()===404,'/create/xmas/zzz -> 404');
  // globe: make form -> preview -> edit keeps the typed values and the mode
  await p.goto(base+'/create/xmas/globe');await p.locator('.gg-make').waitFor();
  await p.getByLabel('ชื่อผู้ส่ง').fill('QA');await p.getByRole('button',{name:'เติมไอเดียให้กล่องที่ว่าง'}).click();await p.getByRole('button',{name:'ดูลูกแก้วของคุณ'}).click();await p.locator('.gg-canvas').waitFor();
  ok(await p.locator('.gg-make:visible').count()===0,'globe preview replaces the make form');
  await p.getByRole('button',{name:'← แก้ไข'}).click();await p.locator('.gg-make').waitFor();
  ok(await payloadMode(p)==='globe'&&await p.getByLabel('ชื่อผู้ส่ง').inputValue()==='QA'&&await p.locator('.xmas-scene-picker:visible').count()===0,'preview -> edit keeps globe and the typed values, no scene');
  await ctx.close();
 }
}
console.log('PAGEERRORS',JSON.stringify(errors));console.log('FAILS',fails);await browser.close();process.exitCode=fails?1:0;
