'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const root=__dirname, server=http.createServer((q,s)=>{s.setHeader('Cache-Control','no-store');if(q.url==='/bridge.js'){s.setHeader('Content-Type','application/javascript');return s.end(fs.readFileSync(path.join(root,'bridge.js')));}s.setHeader('Content-Type','text/html');s.end('<!doctype html><meta charset="utf-8"><title>OneStride QA — admission locale</title><script src="/bridge.js"></script>');});
const snap=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('qaProfileContainer')));
const start=(p,id,expected,extra={})=>p.evaluate(({id,expected,extra})=>{
 window.qaEnded=false;
 window.qaPending=window.qaWrite(id,expected,extra).then(result=>{window.qaEnded=true;return result});
}, {id,expected,extra});
const result=p=>p.evaluate(()=>window.qaPending);
async function tagged(p){await p.waitForFunction(()=>window.qaAttemptInCriticalSection===true);}
async function queued(p){await p.waitForFunction(async()=>{const q=await navigator.locks.query();return q.pending.some(l=>l.name==='qa-profile-container-write');});}
const release=p=>p.evaluate(()=>window.qaRelease());
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 let count=0;
 try{for(const scenario of ['same-owner','neighbor','timeout','write-rejection','closing-tab','unsupported','old-writer']){
  const ctx=await browser.newContext({serviceWorkers:'block'});await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const a=await ctx.newPage(),b=await ctx.newPage();await a.goto(base);await b.goto(base);
  assert(await a.evaluate(()=>isSecureContext&&!!navigator.locks?.request));assert(await b.evaluate(()=>isSecureContext&&!!navigator.locks?.request));
  await a.evaluate(()=>localStorage.setItem('qaProfileContainer',JSON.stringify({profiles:{focus:{rev:5,sets:2},neighbor:{rev:8,sets:1}}})));
  const before=await snap(a);
  if(scenario==='unsupported'){
   await start(a,'focus',5,{unsupported:true});assert.equal(await result(a),'unsupported');assert.deepEqual(await snap(a),before);
  }else if(scenario==='write-rejection'){
   await start(a,'focus',5,{failWrite:true});assert.equal(await result(a),'storage');assert.deepEqual(await snap(b),before);
   await start(b,'focus',5);assert.equal(await result(b),'ok');assert.equal((await snap(b)).profiles.focus.sets,3);
  }else{
   await start(a,'focus',5,{hold:true});await tagged(a);
   if(scenario==='old-writer'){
    await b.evaluate(()=>{const key='qaProfileContainer',x=JSON.parse(localStorage.getItem(key));x.profiles.neighbor={rev:9,sets:2};localStorage.setItem(key,JSON.stringify(x));});
    assert.equal((await snap(b)).profiles.neighbor.rev,9);
    await release(a);assert.equal(await result(a),'ok');assert.equal((await snap(b)).profiles.neighbor.rev,8);
   }else{
    await start(b,scenario==='neighbor'?'neighbor':'focus',scenario==='neighbor'?8:5,{wait:scenario==='timeout'?500:10000});
    await queued(b);assert.deepEqual(await snap(b),before);assert.equal(await b.evaluate(()=>window.qaAttemptInCriticalSection),false);
    if(scenario==='timeout'){
     assert.equal(await result(b),'timeout');assert.deepEqual(await snap(b),before);assert.equal(await b.evaluate(()=>window.qaAttemptInCriticalSection),false);
     await release(a);assert.equal(await result(a),'ok');
     assert.equal((await snap(b)).profiles.focus.rev,6);
    }else if(scenario==='closing-tab'){
     await a.close();assert.equal(await result(b),'ok');
     assert.deepEqual((await snap(b)).profiles.focus,{rev:6,sets:3});
    }else{
     await release(a);assert.equal(await result(a),'ok');
     assert.equal(await result(b),scenario==='neighbor'?'ok':'conflict');
     assert.deepEqual((await snap(b)).profiles.focus,{rev:6,sets:3});
     assert.deepEqual((await snap(b)).profiles.neighbor,scenario==='neighbor'?{rev:9,sets:2}:{rev:8,sets:1});
    }
   }
  }
  const durable=await snap(b);await b.reload();assert.deepEqual(await snap(b),durable);
  console.log(JSON.stringify({scenario,reloaded:true,final:durable}));count++;await ctx.close();
 }
 assert.equal(count,7);console.log('LOCK_EVIDENCE: chromium='+browser.version()+' cases='+count);
 }finally{await browser.close();server.close();}
})().catch(err=>{console.error(err);server.close();process.exitCode=1;});
