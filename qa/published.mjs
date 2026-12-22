import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const names=[process.env.QA_SITE];
const base='https://mrs1nner.github.io/';
const widths=[320,360,375,390,430,760,761,768,1024,1440];
const issues=[];
await mkdir('qa-results',{recursive:true});
const check=(ok,msg)=>assert.ok(ok,msg);
const wait=(page,fn,arg)=>page.waitForFunction(fn,arg,{timeout:8000});
const open=async(page,site)=>{await page.goto(base+site+'/',{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);};
const visible=async(page,sel)=>page.locator(sel).first().waitFor({state:'visible',timeout:8000});
const click=async(page,sel)=>page.locator(sel).first().click({timeout:8000});
const imageLoaded=async(page,sel)=>wait(page,sel=>{const im=document.querySelector(sel);return im?.complete&&im.naturalWidth>0},sel);
const overflow=async(page)=>page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
async function tihaya(p){
 await p.route('**/images/night-portrait.webp',async route=>{await new Promise(r=>setTimeout(r,350));await route.continue()})
 await imageLoaded(p,'.scenes picture img');
 check((await p.locator('.scenes picture img').evaluate(el=>el.currentSrc)).includes('day-portrait'),'portrait day');
 await p.evaluate(()=>{document.querySelector('[data-night="1"]').click();document.querySelector('[data-night="0"]').click()});
 await p.waitForTimeout(500);
 check(await p.locator('[data-night="0"]').getAttribute('aria-pressed')==='true','rapid switching day wins');
 await click(p,'[data-night="1"]');await wait(p,()=>document.querySelector('#home').classList.contains('night'));await imageLoaded(p,'.night-layer img');
 check((await p.locator('.night-layer img').evaluate(el=>el.currentSrc)).includes('night-portrait'),'night portrait');
 await wait(p,()=>Number(getComputedStyle(document.querySelector('.night-layer')).opacity)>.99);await p.screenshot({path:'qa-results/'+p._browserName+'-tihaya-night.png'});
 await p.setViewportSize({width:840,height:390});await wait(p,()=>document.querySelector('.night-layer img')?.currentSrc.endsWith('/night.webp'));await imageLoaded(p,'.night-layer img');
 await p.setViewportSize({width:390,height:844});await wait(p,()=>document.querySelector('.night-layer img')?.currentSrc.endsWith('/night-portrait.webp'));await click(p,'[data-night="0"]');
 await click(p,'#menu');await visible(p,'#drawer[open]');await click(p,'#drawer .close');
 await click(p,'#search .dates');await visible(p,'#calendar[open]');await click(p,'#months .primary');
 await click(p,'#search .steps button:last-child');check((await p.locator('#filters .people strong').innerText()).includes('3'),'guest sync');
 await click(p,'#listBtn');await visible(p,'#list button');await click(p,'#list button:not(:has(.limited))');
 check(await p.locator('.pin.chosen').count()===1,'pin/list sync');await click(p,'#detail .photo');await visible(p,'#light[open]');await click(p,'#light .close');
 await click(p,'#detail .primary');await visible(p,'#booking[open]');let total=await p.locator('#total').innerText();await click(p,'#booking input[type=checkbox]');check((await p.locator('#total').innerText())!==total,'extra calculation');
 await p.locator('input[name=guest]').fill('Тест');await p.locator('input[name=phone]').fill('+79001234567');await click(p,'#order form .primary');
 await wait(p,()=>document.querySelector('#order h3')?.textContent.includes('подтверждена'));await click(p,'#order .primary');
 p.once('dialog',d=>d.accept());await click(p,'#clearDemo');await wait(p,()=>document.querySelector('#clearDemo').hidden);
}
async function depth(p){
 let ys=await p.locator('#tabs button').evaluateAll(els=>els.map(e=>e.getBoundingClientRect().y));check(new Set(ys.map(Math.round)).size===5,'mobile vertical tabs');
 await p.evaluate(()=>{let a=document.querySelectorAll('#tabs button');a[1].click();a[2].click();a[4].click()});
 await wait(p,()=>document.querySelector('#tabs button:last-child').classList.contains('selected')&&document.querySelector('#process').lastElementChild.currentSrc.includes('/s4-'));
 await click(p,'#choices button');await click(p,'#calc .book');await visible(p,'dialog[open]');
 const h=await p.locator('#panel input').evaluateAll(els=>els.map(e=>e.getBoundingClientRect().height));check(h.every(x=>Math.abs(x-h[0])<=1),'date height '+h.join(','));
 await p.waitForTimeout(500);await p.screenshot({path:'qa-results/'+p._browserName+'-depth-form.png'});
 await click(p,'#panel form button');check(await p.locator('[aria-invalid=true]').count()>0,'validation');
 let inputs=p.locator('#panel input');await inputs.nth(0).fill('Тест');await inputs.nth(1).fill('+79001234567');await inputs.nth(2).fill('Audi A4');await inputs.nth(3).fill(await inputs.nth(3).getAttribute('min'));await click(p,'#panel form button');await wait(p,()=>document.querySelector('#panel h2')?.textContent.includes('оформлена'));
 await click(p,'#panel button');await p.locator('dialog').waitFor({state:'hidden'});
 await p.locator('.comparison input').fill('75');check(await p.locator('.comparison input').inputValue()==='75','comparison interaction');
 await click(p,'#projects button');await visible(p,'#gallery');await click(p,'.controls button:last-child');await click(p,'.close');await p.locator('dialog').waitFor({state:'hidden'});
 await click(p,'#burger');await visible(p,'dialog[open]');await click(p,'.close');
}
async function belova(p){
 check(await p.locator('svg.arrow').count()>=9,'vector arrows');
 check(await p.locator('.seal text').count()===2,'seal text segments');
 await click(p,'#menu');await visible(p,'#drawer[open]');
 check(await p.locator('#closeMenu').evaluate(el=>getComputedStyle(el).outlineStyle)==='none','touch focus ring');
 await p.keyboard.press('Tab');check(await p.evaluate(()=>document.activeElement.matches(':focus-visible')),'keyboard focus');
 await click(p,'#closeMenu');await p.locator('#drawer').waitFor({state:'hidden'});
 await p.locator('#service').selectOption({index:1});await click(p,'#calendar button:not([disabled])');await click(p,'#times button:not([disabled])');
 await p.locator('#person').fill('Тест');await p.locator('#phone').fill('+79001234567');await click(p,'#book form button.cta');await visible(p,'#done:not([hidden])');await click(p,'#reset');
}
async function solnce(p){
 let id=await p.locator('[data-product="0"]').evaluate(e=>{e.dataset.qa='preserved';return e.dataset.qa});
 await click(p,'[data-product="0"] [data-plus]');
 for(let i=1;i<=3;i++){await click(p,'[data-tab="'+i+'"]');await wait(p,()=>document.querySelectorAll('#grid article[data-product]:not([hidden])').length===3);}
 await p.evaluate(()=>{let a=document.querySelectorAll('#tabs button');a[0].click();a[2].click();a[1].click();a[3].click();a[0].click()});
 await wait(p,()=>document.querySelectorAll('#grid article[data-product]:not([hidden])').length===9);
 check(await p.locator('[data-product="0"]').getAttribute('data-qa')===id,'card node preserved');
 check(await p.locator('#count').innerText()==='1','cart preserved');
 await p.emulateMedia({reducedMotion:'reduce'});await click(p,'[data-tab="2"]');check(await p.locator('#grid').evaluate(e=>e.getAnimations().length)===0,'reduced motion');
 await click(p,'#basket');await visible(p,'dialog[open]');await click(p,'#finish');await wait(p,()=>document.querySelector('#title').textContent.includes('оформлен'));check(await p.locator('#count').innerText()==='0','demo order');
}
const functional={'tihaya-glamping':tihaya,'depth-detailing':depth,'belova-dent':belova,'solnce-bakery':solnce};
for(const [browserName,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch({headless:true});
 for(const site of names){
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true});
  const page=await ctx.newPage();page._browserName=browserName;
  page.on('pageerror',e=>issues.push(browserName+' '+site+' JS '+e.message));
  page.on('response',r=>{if(r.status()>=400)issues.push(browserName+' '+site+' HTTP '+r.status()+' '+r.url())});
  try{
   const initialRequests=[];page.on('request',r=>initialRequests.push(r.url()));
   await open(page,site);await page.waitForTimeout(2000);
   check(!initialRequests.some(u=>/\/images\/s[1-4]-.*\.webp/.test(u)),'no eager secondary service images');console.log('PASS',browserName,'no eager secondary service images');
   if(site==='depth-detailing'){
    for(const w of [761,768]){
     const pattern='**/images/s5-*.webp';
     let release;
     const hold=new Promise(r=>release=r);
     await page.route(pattern,async route=>{await hold;await route.continue()});
     await page.setViewportSize({width:w,height:844});
     await page.goto(base+site+'/',{waitUntil:'domcontentloaded'});
     await page.locator('.studio').scrollIntoViewIfNeeded();
     const before=await overflow(page);release();
     await imageLoaded(page,'.studio img');
     const after=await overflow(page);
     console.log(browserName,site,w,'studio before',before,'after',after);
     check(before<=1&&after<=1,'studio pre/post image overflow '+w+' '+before+'/'+after);
     await page.unroute(pattern);
    }
   }
   const widthsForSite=site==='depth-detailing'?widths:[320,390,768,1440];
   for(const w of widthsForSite){await page.setViewportSize({width:w,height:844});await page.waitForTimeout(80);const o=await overflow(page);if(o>1)issues.push(browserName+' '+site+' width '+w+' overflow '+o);console.log(browserName,site,w,'overflow',o);}
   await open(page,site);await page.waitForTimeout(1800);await page.screenshot({path:'qa-results/'+browserName+'-'+site+'-desktop.png'});
   await page.setViewportSize({width:390,height:844});await open(page,site);await page.waitForTimeout(1800);
   await page.screenshot({path:'qa-results/'+browserName+'-'+site+'-mobile.png'});
   await page.locator('#tabs').scrollIntoViewIfNeeded();await page.waitForTimeout(1500);await page.screenshot({path:'qa-results/'+browserName+'-depth-services.png'});await functional[site](page);console.log('PASS',browserName,site,'functional flow');
   const o=await overflow(page);if(o>1)issues.push(browserName+' '+site+' after interaction overflow '+o);
  }catch(e){issues.push(browserName+' '+site+' '+e.message);console.log('FAIL',browserName,site,e.message);await page.screenshot({path:'qa-results/'+browserName+'-'+site+'-failure.png'}).catch(()=>{});}
  await ctx.close();
 }
 await browser.close();
}
console.log('ISSUES:',JSON.stringify(issues,null,2));if(issues.length)process.exitCode=1;
