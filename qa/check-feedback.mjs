import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const out='qa-results';
await mkdir(out,{recursive:true});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const base='http://127.0.0.1:8765/';
const issues=[];
const click=(p,s)=>p.locator(s).first().click({timeout:8000});
const open=async(p,site)=>{await p.goto(base+site+'/',{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready)};
const check=(x,m)=>assert.ok(x,m);
const wait=(p,f,arg)=>p.waitForFunction(f,arg,{timeout:10000});
const resetScroll=p=>p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
const overflow=p=>p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
async function photoTest(p,engine,width){
 await p.addInitScript(()=>{window.qaMotion=[];const original=Element.prototype.animate;Element.prototype.animate=function(frames,opts){if(this.matches('.cards article img,#photos button'))window.qaMotion.push({selector:this.tagName,frames,opts});return original.call(this,frames,opts)}});
 await open(p,'tihaya-glamping');
 await p.waitForTimeout(1300);
 const article=p.locator('#houses .cards article').first(), img=article.locator('img');
 const top=await article.evaluate(e=>e.getBoundingClientRect().top+scrollY);
 await p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),Math.max(0,top-844-140));
 await wait(p,()=>{const im=document.querySelector('#houses .cards article img');return im.complete&&im.naturalWidth>0});
 await p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),top-120);
 await p.waitForTimeout(1600);
 const motions=await p.evaluate(()=>window.qaMotion);
 check(motions.length>0,'photo reveal executed');
 const hasGeometry=motions.some(m=>m.frames.some(f=>('clipPath' in f)||('scale' in f)||('transform' in f)));
 check(width<=760?!hasGeometry:hasGeometry,'mobile/desktop photo keyframes '+JSON.stringify(motions));
 await p.screenshot({path:out+'/'+engine+'-tihaya-'+width+'.png'});
 await resetScroll(p);await click(p,'[data-night="1"]');
 await wait(p,()=>document.querySelector('#home').classList.contains('night')&&document.querySelector('.night-layer img').naturalWidth>0);
 await click(p,'[data-night="0"]');await wait(p,()=>!document.querySelector('#home').classList.contains('night'));
}
async function depthTest(p,engine,width){
 await open(p,'depth-detailing');
 await click(p,'#choices button');
 await click(p,'#contacts .contact .btn');
 await wait(p,()=>location.hash==='#calc');
 check(await p.locator('dialog[open]').count()===0,'contact button must not open dialog');
 await wait(p,()=>{const r=document.querySelector('#calc').getBoundingClientRect();return r.top<150&&r.bottom>0});
 check(await p.locator('#calc .book').isEnabled(),'selection retained');
 await click(p,'#calc .book');await p.locator('dialog[open]').waitFor();
 const fields=p.locator('#panel input');
 const date=fields.nth(3);
 await date.fill(await date.getAttribute('min'));
 check((await date.inputValue()).length===10,'native date populated');
 if(width<800){
  const overlay=p.locator('.date-value');
  await overlay.waitFor({state:'visible'});
  const geometry=await overlay.evaluate(e=>{const r=e.getBoundingClientRect(),i=e.previousElementSibling.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(e);const t=range.getBoundingClientRect();return {center:r.y+r.height/2,field:i.y+i.height/2,text:t.y+t.height/2,value:e.textContent,aria:e.getAttribute('aria-hidden'),events:getComputedStyle(e).pointerEvents}});
  check(Math.abs(geometry.center-geometry.field)<1&&Math.abs(geometry.text-geometry.field)<3,'date value is centered '+JSON.stringify(geometry));
  check(geometry.value===(await date.inputValue()).split('-').reverse().join('.')&&geometry.aria==='true'&&geometry.events==='none','visible value synchronized and native input interactive');
  console.log('VALUE CENTER',engine,width,JSON.stringify(geometry));
 }
 const rects=await fields.evaluateAll(es=>es.map(e=>({height:e.getBoundingClientRect().height,padding:getComputedStyle(e).paddingBlock,display:getComputedStyle(e,'::-webkit-date-and-time-value').display,align:getComputedStyle(e,'::-webkit-date-and-time-value').alignItems})));
 check(rects.every(r=>Math.abs(r.height-rects[0].height)<1),'equal input height');
 console.log('DATE',engine,width,JSON.stringify(rects));
 await p.waitForTimeout(500);await p.screenshot({path:out+'/'+engine+'-depth-'+width+'-date.png'});
 await fields.nth(0).fill('Тест');await fields.nth(1).fill('+79001234567');await fields.nth(2).fill('Audi A4');await click(p,'#panel form button');
 await wait(p,()=>document.querySelector('#panel h2')?.textContent.includes('оформлена'));
 await click(p,'#panel button');
}
async function belovaTest(p,engine,width){
 await open(p,'belova-dent');
 const buttons=p.locator('#faq summary');
 check(await buttons.count()===4,'four FAQ');
 for(let i=0;i<4;i++){
  const b=buttons.nth(i);
  await b.scrollIntoViewIfNeeded();
  const before=await b.evaluate(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e,'::after');return {right:r.right,w:r.width,columns:getComputedStyle(e).gridTemplateColumns,icon:c.width,transform:c.transform}});
  await b.click();await wait(p,index=>document.querySelectorAll('#faq details')[index].open,i);await p.waitForTimeout(450);
  const opened=await b.evaluate(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e,'::after');return {right:r.right,columns:getComputedStyle(e).gridTemplateColumns,icon:c.width,transform:c.transform}});
  check(before.columns.endsWith('20px')&&opened.columns.endsWith('20px'),'fixed icon column');
  check(Math.abs(opened.right-before.right)<=1&&opened.icon==='18px'&&opened.transform!=='none','same icon position and rotation');
  await b.click();await wait(p,index=>!document.querySelectorAll('#faq details')[index].open,i);
  await p.waitForTimeout(400);
  check(await b.evaluate(e=>getComputedStyle(e,'::after').transform)==='none','closed icon resets');
 }
 await buttons.first().click();await p.waitForTimeout(500);await p.screenshot({path:out+'/'+engine+'-belova-'+width+'-faq.png'});
 if(width===390){
  await click(p,'footer a[href="#top"]');await wait(p,()=>scrollY<20);
  await click(p,'#menu');await p.locator('#drawer[open]').waitFor();
  await click(p,'#drawer a[href="#book"]');await wait(p,()=>location.hash==='#book'&&!document.querySelector('#drawer').open);
  check(await p.locator('#book').evaluate(e=>getComputedStyle(e).outlineStyle)==='none','no section outline on navigation');
  await p.locator('#book').evaluate(e=>{e.tabIndex=-1;e.focus({preventScroll:true})});
  check(await p.locator('#book').evaluate(e=>getComputedStyle(e).outlineStyle)==='none','focused section outline suppressed');
  await p.keyboard.press('Tab');
  check(await p.evaluate(()=>document.activeElement.matches(':focus-visible')&&getComputedStyle(document.activeElement).outlineStyle!=='none'),'keyboard focus retained');
  await p.locator('#service').selectOption({index:1});await click(p,'#calendar button:not([disabled])');await click(p,'#times button:not([disabled])');
  await p.locator('#person').fill('Тест');await p.locator('#phone').fill('+79001234567');await click(p,'#book form button.cta');await p.locator('#done:not([hidden])').waitFor();await click(p,'#reset');
 }
}
async function solnceTest(p,engine,width){
 await open(p,'solnce-bakery');
 async function center(state){
  await click(p,'#basket');await p.locator('dialog[open]').waitFor();await p.waitForTimeout(400);
  const d=await p.locator('.cap .close').evaluate(e=>{const a=e.getBoundingClientRect(),b=e.querySelector('svg').getBoundingClientRect();return [a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2]});
  check(d.every(x=>Math.abs(x)<.75),'cart close centered '+state+' '+d);console.log('CENTER',engine,width,state,d);
  await p.screenshot({path:out+'/'+engine+'-solnce-'+width+'-'+state+'.png'});
  await click(p,'.cap .close');await p.locator('dialog').waitFor({state:'hidden'});
 }
 await center('empty');await click(p,'[data-product="0"] [data-plus]');await center('filled');
 check(await p.locator('#count').innerText()==='1','cart preserved');
}
const tests={'depth-detailing':depthTest};
for(const [engine,browserType] of Object.entries({chromium,webkit})){
 const browser=await browserType.launch({headless:true});
 for(const [site,test] of Object.entries(tests)){
  for(const width of (site==='belova-dent'?[320,390,1440]:[390,1440])){
   const ctx=await browser.newContext({viewport:{width,height:844},hasTouch:width<800,isMobile:width<800,deviceScaleFactor:1,locale:'ru-RU'});const p=await ctx.newPage();
   p.on('pageerror',e=>issues.push(engine+' '+site+' JS '+e.message));p.on('response',r=>{if(r.status()>=400)issues.push(engine+' '+site+' HTTP '+r.status()+' '+r.url())});
   try{await test(p,engine,width);check(await overflow(p)<=1,'horizontal overflow');console.log('PASS',engine,site,width)}
   catch(e){issues.push(engine+' '+site+' '+width+' '+e.message);console.log('FAIL',engine,site,width,e.message);await p.screenshot({path:out+'/'+engine+'-'+site+'-'+width+'-failure.png'}).catch(()=>{})}
   await ctx.close();
  }
 }
 await browser.close();
}
console.log('ISSUES',JSON.stringify(issues));if(issues.length)process.exitCode=1;