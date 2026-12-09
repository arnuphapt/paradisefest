// Christmas-skin scoping + event picker QA against the fixture server (see README Verification). Exit code 1 on any FAIL.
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
const active=p=>p.evaluate(()=>{const a=document.activeElement;return {tag:a.tagName,name:a.name,value:a.value,inCompact:!!a.closest('.xmas-modes-compact'),inScene:!!a.closest('.xmas-scene-picker'),checked:a.checked};});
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
  ok(await p.locator('input[name="xmas-mode"][type="radio"]').count()===3,'3 native radios');
  ok((await p.locator('.xmas-scene-tag').allInnerTexts()).join('|')===['ต้นคริสต์มาส','บูธคริสต์มาส','กล่องของขวัญ + ลูกแก้วหิมะ'].join('|'),'3 tags labels/order');
  ok(await p.locator('.xmas-scene-check').count()===0,'no check badge before choice (nothing selected)');
  ok(await p.evaluate(()=>document.querySelector('.creator-workspace')===null),'form not shown before choice');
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
  await p.locator('.xmas-scene-option input').first().focus();await p.keyboard.press('Shift+Tab');await p.keyboard.press('Tab');
  const fr=await p.evaluate(()=>{const a=document.activeElement;const s=a.closest('.xmas-scene-option')?.querySelector('.xmas-scene-sticker');const c=s&&getComputedStyle(s);return {onRadio:a.matches('input[name="xmas-mode"]'),val:a.value,outline:c&&c.outlineStyle+' '+c.outlineWidth+' '+c.outlineColor,matches:a.matches(':focus-visible')};});
  ok(fr.onRadio&&fr.outline&&fr.outline.startsWith('solid 3px'),'keyboard focus ring visible on focused object',JSON.stringify(fr));
  if(rm==='reduce')await p.screenshot({path:`${OUT}/picker-${w}-focus.png`,animations:'disabled'});
  // keyboard: arrow key move+select
  await p.locator('.xmas-scene-option input[value="tree"]').focus();
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(rm==='reduce'?200:100);if(rm!=='reduce')await settle(p);
  let a=await active(p);ok(a.name==='xmas-mode'&&a.value==='booth'&&a.checked,'ArrowRight from tree -> booth chosen, focus stays on booth radio',JSON.stringify(a));
  ok(a.inCompact&&!a.inScene,'scene collapsed; focus is in compact switcher');
  ok(await p.locator('.xmas-scene-picker').count()===0,'scene gone');
  ok(await p.locator('.creator-workspace').isVisible(),'form workspace visible');
  // scroll into view
  const sv=await p.evaluate(()=>{const r=document.querySelector('.creator-settings').getBoundingClientRect();return {top:Math.round(r.top),scrollY:Math.round(scrollY),vh:innerHeight};});
  ok(sv.top>=-2&&sv.top<sv.vh*0.6,'form (.creator-settings) scrolled into view',JSON.stringify(sv));
  // badge on selected
  ok(await p.locator('.xmas-modes-compact .xmas-scene-check').count()===1&&await p.locator('input[value="booth"]').locator('xpath=..').locator('.xmas-scene-check').count()===1,'check badge only on selected (booth) chip');
  ok(await p.evaluate(()=>JSON.parse(document.querySelector('input[name=payload]').value).mode)==='booth','payload mode=booth');
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow (after pick)');
  if(rm==='reduce')await p.screenshot({path:`${OUT}/picker-${w}-after-pick-booth.png`,animations:'disabled'});
  // arrow again keeps focus in compact
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(300);a=await active(p);ok(a.value==='globe'&&a.inCompact&&a.checked,'ArrowRight in switcher -> globe, focus retained',JSON.stringify(a));
  ok(await p.evaluate(()=>{const j=JSON.parse(document.querySelector('input[name=payload]').value);return j.mode==='globe'&&!j.xmasBooth&&!!j.globe;}),'payload globe, no booth key');
  await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(300);a=await active(p);ok(a.value==='tree'&&a.checked,'ArrowLeft x2 -> tree',JSON.stringify(a));
  ok(await p.evaluate(()=>{const j=JSON.parse(document.querySelector('input[name=payload]').value);return j.mode==='tree'&&!!j.tree&&!j.globe&&!j.xmasBooth;}),'payload tree, no globe/booth key');
  ok(await p.locator('.xt--contained').waitFor({state:'attached',timeout:15000}).then(()=>true).catch(()=>false),'tree mode form/preview rendered');
  // click chips
  for(const [m,legend] of [['globe','ฉากในลูกแก้ว'],['booth',null],['tree',null]]){
    await p.locator(`.xmas-modes-compact label:has(input[value="${m}"])`).click();await p.waitForTimeout(250);
    ok(await p.evaluate(()=>JSON.parse(document.querySelector('input[name=payload]').value).mode)===m,'click chip -> payload mode '+m);
    ok(await p.locator(`.xmas-modes-compact input[value="${m}"]`).isChecked(),'chip '+m+' checked');
    if(legend)ok(await p.getByText(legend,{exact:true}).first().isVisible(),'globe form shows '+legend);
    if(m==='booth')ok(await p.locator('.xmas-booth-slot').first().isVisible(),'booth form shows photo slots');
  }
  const chips=await rect(p,'.xmas-mode-chip');ok(chips.every(r=>Math.abs(r.h-chips[0].h)<2||w<700)&&chips.every(r=>r.h>=44),'chips >=44px, equal row',JSON.stringify(chips.map(r=>Math.round(r.h))));
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow (switcher)');
  // home deep links: ?mode=<valid> skips the scene picker; invalid/missing keeps it
  for(const m of ['tree','booth','globe']){
    await p.goto(base+'/create/xmas?mode='+m);await p.locator('.creator-workspace').waitFor();
    ok(await p.locator('.xmas-scene-picker').count()===0,'?mode='+m+' skips scene picker');
    ok(await p.evaluate(()=>JSON.parse(document.querySelector('input[name=payload]').value).mode)===m,'?mode='+m+' payload mode');
    ok(await p.locator(`.xmas-modes-compact input[value="${m}"]`).isChecked(),'?mode='+m+' compact chip checked');
  }
  await p.goto(base+'/create/xmas?mode=zzz');await p.locator('.xmas-scene-picker').waitFor();ok(await p.locator('.creator-workspace').count()===0,'?mode=zzz keeps scene picker');
  // mouse-click pick on a fresh load
  await p.goto(base+'/create/xmas');await p.locator('.xmas-scene-picker').waitFor();await eager(p);
  await p.locator('.xmas-scene-option').nth(2).click();await p.waitForTimeout(rm==='reduce'?300:100);if(rm!=='reduce')await settle(p);
  ok(await p.evaluate(()=>JSON.parse(document.querySelector('input[name=payload]').value).mode)==='globe','mouse click on 3rd object -> globe');
  a=await active(p);ok(a.value==='globe'&&a.inCompact,'focus on chosen chip after mouse pick',JSON.stringify(a));
  const sv2=await p.evaluate(()=>({top:Math.round(document.querySelector('.creator-settings').getBoundingClientRect().top),y:Math.round(scrollY)}));ok(sv2.top>=-2&&sv2.top<h*0.6,'scrolled to form after mouse pick',JSON.stringify(sv2));
  if(rm==='reduce')await p.screenshot({path:`${OUT}/picker-${w}-after-pick-globe.png`,animations:'disabled'});
  // step nav back to step 0 after having chosen: scene does not return, mode kept
  await p.locator('.activity-step-actions button').last().click();await p.locator('.activity-step-nav button').first().click();
  ok(await p.locator('.xmas-scene-picker').count()===0&&await p.locator('.xmas-modes-compact input[value="globe"]').isChecked(),'step 1 -> step 0: switcher w/ mode kept, scene not re-shown');
  await ctx.close();
 }
}
console.log('PAGEERRORS',JSON.stringify(errors));console.log('FAILS',fails);await browser.close();process.exitCode=fails?1:0;
