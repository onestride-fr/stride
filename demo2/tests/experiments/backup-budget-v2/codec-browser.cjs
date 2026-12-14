'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const spec=require('./codec.cjs'),{fixture,NOW}=require('./fixture-data.cjs');
const source=fs.readFileSync(path.join(__dirname,'codec.cjs'),'utf8');
const srv=http.createServer((q,s)=>s.end('<!doctype html><meta charset="utf-8"><title>OneStride fixture</title>'));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const port=9952;
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port='+port,'--user-data-dir='+fs.mkdtempSync('/tmp/onestride-backup-codec-'), 'about:blank'],{stdio:'ignore'});
 try{
  let page;
  for(let i=0;i<60&&!page;i++){
   try{page=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');}catch{}
   if(!page)await new Promise(r=>setTimeout(r,80));
  }
  assert(page);
  const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;
  const ask=(method,params={})=>new Promise((resolve,reject)=>{
   const i=++id,f=e=>{const m=JSON.parse(e.data);if(m.id!==i)return;ws.removeEventListener('message',f);m.error?reject(m.error):resolve(m.result);};
   ws.addEventListener('message',f);ws.send(JSON.stringify({id:i,method,params}));
  });
  await ask('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
  let blocked=0;
  ws.addEventListener('message',async e=>{
   const m=JSON.parse(e.data);if(m.method!=='Fetch.requestPaused')return;
   const {requestId,request}=m.params,allow=new URL(request.url).hostname==='127.0.0.1';
   if(!allow)blocked++;
   await ask(allow?'Fetch.continueRequest':'Fetch.failRequest',allow?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(()=>{});
  });
  await ask('Page.navigate',{url:'http://127.0.0.1:'+srv.address().port});
  const data=fixture(420).data,node=await spec.encode(data,{now:NOW});
  const v=await ask('Runtime.evaluate',{awaitPromise:true,returnByValue:true,expression:`(async()=>{
   const code=(()=>{const module={exports:{}};${source};return module.exports})();
   const selected=${JSON.stringify(data)};
   const live=await code.encode(selected,{now:${NOW}});
   const restored=await code.decode(${JSON.stringify(node.envelope)});
   let tooBig=false;
   try{await code.encode(selected,{now:${NOW},limit:256})}catch(e){tooBig=e.message.includes('limite');}
   return {envelope:live.envelope,fromNode:restored.profile.history.length,parked:restored.parked.cardioTimer.series,tooBig};
  })()`});
  if(v.exceptionDetails)throw Error(JSON.stringify(v.exceptionDetails));
  const result=v.result.value;
  const fromBrowser=await spec.decode(result.envelope);
  assert.equal(result.fromNode,420);assert.equal(result.parked,1);assert(result.tooBig);
  assert.deepEqual(fromBrowser.profile.health,data.health);assert.equal(fromBrowser.profile.history.length,420);
  assert.equal(fromBrowser.parked.cardioTimer.start,data.active.cardioTimer.start);
  assert(!JSON.stringify(fromBrowser).includes('data:image'));assert.equal(blocked,0);
  console.log(JSON.stringify({fixtureSessions:420,crossRead:'Node ↔ Chromium',envelopeBytes:spec.bytes(JSON.stringify(result.envelope)),sizeFailureExplicit:true,activeKeptAsDraft:true,networkRequestsOutsideLocal:blocked}));
  ws.close();
 }finally{child.kill();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
