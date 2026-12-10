// Christmas-skin scoping + event picker QA against the fixture server (see README Verification). Exit code 1 on any FAIL.
import { chromium } from 'file:///C:/Users/bassb/AppData/Roaming/npm/node_modules/rea-agents/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const base=process.env.QA_BASE||'http://localhost:3100';
const OUT=process.env.QA_OUT||'.impeccable/review/xmas-event';fs.mkdirSync(OUT,{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
const snap=()=>{
  const vis=el=>{for(let n=el;n&&n!==document.documentElement;n=n.parentElement){if(n.style&&n.style.display==='none')return false;}return true;};
  const cs=getComputedStyle(document.documentElement);
  const wrappers=[...document.querySelectorAll('[data-season="xmas"]')];
  const xmasImgs=[...document.images].filter(i=>vis(i)&&decodeURIComponent(i.currentSrc||i.src).includes('/scrapbook/xmas/')&&!decodeURIComponent(i.currentSrc||i.src).includes('/scrapbook/xmas/options/')).map(i=>decodeURIComponent(i.currentSrc||i.src).replace(/^.*url=/,'').replace(/&.*$/,''));
  const hidden=[...document.querySelectorAll('[style*="display: none"]')].length;
  return {path:location.pathname,paper:cs.getPropertyValue('--paper').trim(),bodyBg:getComputedStyle(document.body).backgroundColor,htmlBgImg:cs.backgroundImage.slice(0,30),mat:cs.getPropertyValue('--mat').trim(),
    wrappersTotal:wrappers.length,wrappersVisible:wrappers.filter(vis).length,xmasImgsVisible:[...new Set(xmasImgs)].length,
    h1:[...document.querySelectorAll('h1')].filter(vis).map(h=>h.textContent.trim().slice(0,40)),
    bodyOutline:getComputedStyle(document.body).outlineStyle,hiddenRoutes:hidden,
    h1Font:(()=>{const h=[...document.querySelectorAll('h1')].find(vis);return h?getComputedStyle(h).fontFamily.slice(0,30):null})()};
};
const exp={base:r=>r.paper==='#fdfdfb'&&r.wrappersVisible===0&&(r.xmasImgsVisible===0||r.path==='/')&&r.bodyOutline==='none',xmas:r=>r.paper==='#f6efe0'&&r.wrappersVisible>=1};
const results=[];let fails=0;
function rec(label,r,kind){const ok=exp[kind](r);if(!ok)fails++;results.push({label,kind,ok,...r});console.log((ok?'OK  ':'FAIL')+' '+label+' expect='+kind+' '+JSON.stringify(r));}
const pages=[['home','/', 'base'],['create/krathong','/create/krathong','base'],['g/krathong','/g/qa-krathong','base'],['not-found','/zzz-nope','base'],['dev/ui','/dev/ui','base'],['create/xmas','/create/xmas','xmas'],['create/xmas/tree','/create/xmas/tree','xmas'],['create/xmas/booth','/create/xmas/booth','xmas'],['create/xmas/globe','/create/xmas/globe','xmas'],['g/globe','/g/qa-xmas','xmas'],['g/booth','/g/qa-xmas-booth','xmas'],['g/tree','/g/qa-xmas-tree','xmas']];
for(const w of [1440,1024,390]){
  const ctx=await browser.newContext({viewport:{width:w,height:900},reducedMotion:'reduce'});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(w+' '+e.message));p.on('console',m=>{if(m.type()==='error')errors.push(w+' console: '+m.text());});
  for(const [name,url,kind] of pages){
    await p.goto(base+url,{waitUntil:'load'});await p.waitForTimeout(900);
    if(url==='/g/qa-xmas-tree'){await p.locator('.xt--full').waitFor({timeout:15000}).catch(()=>{});}
    const r=await p.evaluate(snap);rec(`${w} ${name}`,r,kind);
    if(w===1440||w===390){await p.screenshot({path:`${OUT}/skin-${w}-${name.replace(/\//g,'_')}.png`,animations:'disabled'});}
  }
  // tree keeps full-screen night scene
  await p.goto(base+'/g/qa-xmas-tree');await p.locator('.xt--full').waitFor({timeout:15000});
  const t=await p.evaluate(()=>({full:!!document.querySelector('.xt--full'),scroll:document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight,bg:getComputedStyle(document.body).backgroundColor}));
  console.log(w+' tree full-screen',JSON.stringify(t));results.push({label:w+' tree fullscreen',...t});if(!t.full||!t.scroll)fails++;
  await ctx.close();
}
// ---- client-side navigation leakage (390 and 1440)
for(const w of [1440,390]){
  const ctx=await browser.newContext({viewport:{width:w,height:900},reducedMotion:'reduce'});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push('nav '+w+' '+e.message));
  const hop=async(label,kind)=>{await p.waitForTimeout(700);rec(`nav${w} ${label}`,await p.evaluate(snap),kind);};
  await p.goto(base+'/');await p.locator('.jcard:visible').first().waitFor();await hop('home (initial)','base');
  await p.evaluate(()=>window.__marker=1);
  // click-through to xmas
  await p.locator('a[href="/create/xmas"]:visible').first().click();await p.locator('.xmas-scene-picker:visible').waitFor();await hop('home -> /create/xmas (link click)','xmas');
  console.log('  full reload? marker kept:',await p.evaluate(()=>window.__marker===1));
  await p.locator('.site-wordmark:visible').click();await p.locator('.jcard:visible').first().waitFor();await hop('xmas -> home (wordmark click)','base');
  await p.locator('a[href="/create/xmas"]:visible').first().click();await p.locator('.xmas-scene-picker:visible').waitFor();await hop('home -> /create/xmas again','xmas');
  await p.goBack();await p.locator('.jcard:visible').first().waitFor();await hop('history back -> home','base');
  await p.goForward();await p.locator('.xmas-scene-picker:visible').waitFor();await hop('history forward -> /create/xmas','xmas');
  await p.goBack();await p.locator('.jcard:visible').first().waitFor();await hop('history back -> home (2nd)','base');
  // home -> krathong -> xmas -> krathong
  await p.locator('a[href="/create/krathong"]:visible').first().click();await p.waitForURL('**/create/krathong');await hop('home -> /create/krathong (click)','base');
  await p.goBack();await p.locator('.jcard:visible').first().waitFor();
  await p.locator('a[href="/create/xmas"]:visible').first().click();await p.locator('.xmas-scene-picker:visible').waitFor();
  const hasNext=await p.evaluate(()=>!!(window.next&&window.next.router));console.log('  window.next.router',hasNext);
  await p.evaluate(()=>window.next.router.push('/create/krathong'));await p.waitForURL('**/create/krathong');await hop('/create/xmas -> /create/krathong (router.push)','base');
  await p.goBack();await p.locator('.xmas-scene-picker:visible').waitFor();await hop('back -> /create/xmas','xmas');
  // create a globe gift then /g/<xmas> -> home
  await p.locator('a.xmas-scene-option[href="/create/xmas/globe"]').click();await p.waitForURL('**/create/xmas/globe');await p.locator('.gg-make').waitFor();await hop('/create/xmas -> /create/xmas/globe (object click)','xmas');
  await p.getByLabel('ชื่อผู้ส่ง').fill('ผู้ส่งทดสอบ');await p.getByRole('button',{name:'เติมไอเดียให้กล่องที่ว่าง'}).click();await p.getByRole('button',{name:'ดูลูกแก้วของคุณ'}).click();await p.locator('.gg-canvas').waitFor();
  await p.getByRole('button',{name:'ส่งต่อ',exact:true}).click();await p.locator('dialog.gg-send[open]').waitFor();
  await p.getByRole('button',{name:'สร้างลิงก์ของขวัญ',exact:true}).click();
  const link=p.locator('.activity-created > a');await link.waitFor({timeout:20000});
  await link.click();await p.waitForURL('**/g/qa-created-*');await p.locator('.gg-canvas').waitFor({timeout:20000});await hop('/create/xmas -> /g/<xmas> (link click)','xmas');
  await p.locator('.site-wordmark:visible, .xt-wordmark:visible').first().click();await p.locator('.jcard:visible').first().waitFor();await hop('/g/<xmas> -> home (wordmark)','base');
  await p.goBack();await p.waitForTimeout(500);await hop('history back -> /g/<xmas>','xmas');
  await p.goForward();await p.locator('.jcard:visible').first().waitFor();await hop('history forward -> home','base');
  // /g/<xmas> -> /g/<krathong> via router.push (cross-gift hop)
  await p.evaluate(()=>window.next.router.push('/g/qa-krathong'));await p.waitForURL('**/g/qa-krathong');await p.getByRole('heading',{name:'กระทงลอยมาหาคุณ'}).waitFor({timeout:20000});await hop('home -> /g/<krathong> (router.push)','base');
  await p.evaluate(()=>window.next.router.push('/g/qa-xmas'));await p.waitForURL('**/g/qa-xmas');await p.locator('.gg-canvas').waitFor({timeout:20000});await hop('/g/<krathong> -> /g/<xmas> (router.push)','xmas');
  await p.evaluate(()=>window.next.router.push('/g/qa-krathong'));await p.waitForURL('**/g/qa-krathong');await p.getByRole('heading',{name:'กระทงลอยมาหาคุณ'}).waitFor({timeout:20000});await hop('/g/<xmas> -> /g/<krathong> (router.push)','base');
  await ctx.close();
}
fs.writeFileSync(OUT+'/skin-results.json',JSON.stringify(results,null,1));
console.log('ERRORS',JSON.stringify(errors));console.log('FAILS',fails);
await browser.close();process.exitCode=fails?1:0;
