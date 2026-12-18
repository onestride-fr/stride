'use strict';
// Disposable browser only. No application code, credentials or production keys.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const old='https://old.invalid',fresh='https://separate.invalid';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const context=await browser.newContext({serviceWorkers:'block'});
 const denied=[];
 await context.route('**/*',route=>{
  const req=route.request();
  const url=req.url();
  if(req.method()!=='GET'||![old+'/',fresh+'/'].includes(url)){
   denied.push(url);return route.abort();
  }
  return route.fulfill({contentType:'text/html',body:url===old+'/'?
    '<p>Ancien</p>':'<p>Fictif</p>'});
 });
 const page=await context.newPage();
 await page.goto(old);
 const popup=page.waitForEvent('popup');
 await page.evaluate(url=>{window.peer=window.open(url)},fresh);
 const peerPage=await popup;
 await peerPage.waitForLoadState();
 assert.equal(peerPage.url(),fresh+'/');
 assert(peerPage);
 // Seed identical test keys in two top-level origins.
 await peerPage.evaluate(()=>localStorage.setItem('qa-only','new-1'));
 const cdp=await context.newCDPSession(page);
 await peerPage.bringToFront();
 await page.evaluate(()=>{window.transitions=[];for(const t of ['freeze','resume'])document.addEventListener(t,()=>window.transitions.push(t))});
 for(const phase of ['loaded','offline','after-lifecycle-request']){
  if(phase==='offline')await context.setOffline(true);
  if(phase==='after-lifecycle-request'){
   for(const state of ['frozen','active'])await cdp.send('Page.setWebLifecycleState',{state});
  }
  const result=await page.evaluate(value=>{
   localStorage.setItem('qa-only',value);
   let access='allowed';
   try{void window.peer.localStorage}catch(e){access=e.name}
   return {own:localStorage.getItem('qa-only'),access};
  },phase);
  assert.deepEqual(result,{own:phase,access:'SecurityError'});
  const isolated=await peerPage.evaluate(()=>localStorage.getItem('qa-only'));
  assert.equal(isolated,'new-1');
  assert.deepEqual(denied,[]);
  console.log(JSON.stringify({chromium:browser.version(),phase,events:await page.evaluate(()=>window.transitions),...result,isolated,scope:'popup storage only'}));
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
