// Re-export original procedural cake geometry with its vertex transforms baked.
// Three.js parameterized geometry JSON does not retain rotate/translate mutations.
import { chromium } from 'file:///C:/Users/bassb/AppData/Roaming/npm/node_modules/rea-agents/node_modules/playwright-core/index.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
const source=process.argv[2]??'C:/Users/bassb/Downloads/posyforyou-assets';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const page=await browser.newPage();await page.goto('about:blank');await page.evaluate(()=>{self.webpackChunk_N_E=[];});
 for(const file of ['bd904a5c-a734defc89795162.js','1375-f09980c103c8e9da.js','1593-a9e1a52b9ea949c6.js','4628-856b7215d229e8db.js','7371-2f6f8fab539ef917.js','6627.ca2213fcd7e16a60.js'])await page.addScriptTag({content:await readFile(path.join(source,'evidence',file),'utf8')});
 await page.evaluate(()=>{
  const modules=Object.assign({},...self.webpackChunk_N_E.map(x=>x[1])),cache={};
  function require(id){
   // Shared form/schema helpers are never needed by these trusted, image-free presets.
   // Throw on any access instead of loading unrelated application/React dependencies.
   if(id===67371)return new Proxy({}, {get(_object,key){throw Error('Unexpected form helper '+String(key));}});
   if(cache[id])return cache[id].exports;if(!modules[id])throw Error('Missing captured module '+id);const m={exports:{}};cache[id]=m;modules[id](m,m.exports,require);return m.exports;
  }
  require.d=(exports,defs)=>{for(const key in defs)if(!Object.hasOwn(exports,key))Object.defineProperty(exports,key,{enumerable:true,get:defs[key]});};
  require.r=exports=>{Object.defineProperty(exports,'__esModule',{value:true});};require.o=(obj,key)=>Object.hasOwn(obj,key);require.n=module=>{const getter=()=>module?.__esModule?module.default:module;require.d(getter,{a:getter});return getter;};
  globalThis.cakeExportRequire=require;
 });
 const presets=JSON.parse(await readFile(path.join(source,'cake/presets.json'),'utf8'));
 for(const preset of presets){
  const json=await page.evaluate(({preset})=>{const r=globalThis.cakeExportRequire,three=r(85339),builder=r(36627),Geometry=Object.values(three).find(x=>typeof x==='function'&&x.prototype&&Object.hasOwn(x.prototype,'setAttribute'));if(!Geometry)throw Error('BufferGeometry export not found');const piece=builder.buildCake(preset.cake,undefined);piece.group.name=preset.id;piece.group.traverse(o=>{if(o.geometry&&o.geometry.type!=='BufferGeometry')o.geometry=new Geometry().copy(o.geometry);});piece.group.updateMatrixWorld(true);return piece.group.toJSON();},{preset});
  await writeFile(path.resolve('public/gift-assets/cake/models',preset.id+'.three.json'),JSON.stringify(json));console.log('BAKED '+preset.id+' geometries='+json.geometries.length);
 }
}finally{await browser.close();}
