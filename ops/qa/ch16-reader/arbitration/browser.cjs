'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(__dirname+'/consultation.html','utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const ctx=await browser.newContext({offline:true,serviceWorkers:'block'});
 const requests=[];
 ctx.on('request',r=>requests.push(r.url()));
 const page=await ctx.newPage();
 for(const width of [320,390,1280]){
  await page.setViewportSize({width,height:800});
  await page.setContent(html);
  assert.equal(await page.locator('button,a,form,input,script,iframe,[contenteditable]').count(),0);
  assert.match(await page.innerText('aside'),/exhaustivité inconnue \/ aucune autorité d’écriture/);
  assert.deepEqual(await page.locator('article').evaluateAll(cards=>cards.map(c=>c.querySelectorAll('section').length)),[1,2]);
  assert.doesNotMatch(html,/private-neighbor|undefined/);
  const before=await page.locator('section').allTextContents();
  if(process.env.CAPTURE&&width===1280)await page.screenshot({path:'consultation.png',fullPage:true});
  for(const s of await page.locator('summary').all())await s.click();
  assert.equal(await page.locator('details[open]').count(),2);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  assert.deepEqual(await page.locator('section').allTextContents(),before);
  assert.deepEqual(requests,[]);
  console.log(JSON.stringify({chromium:browser.version(),width,offline:true,requests:0,commands:0,entries:[1,2],disclosures:2}));
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
