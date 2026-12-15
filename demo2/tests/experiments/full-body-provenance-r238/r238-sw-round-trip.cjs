'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const [dir,candidate]=process.argv.slice(2);let root=path.resolve(dir);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('cache-control','no-store');s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn((process.env.STRIDE_CHROMIUM || 'chromium'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=19457','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:19457/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
 const ws=new WebSocket(tab.webSocketDebuggerUrl);require('node:events').setMaxListeners(0,ws);await new Promise(r=>ws.onopen=r);
 let idx=0;const ask=(method,params={})=>new Promise((resolve,reject)=>{const id=++idx;const f=e=>{const m=JSON.parse(e.data);if(m.id!==id)return;ws.removeEventListener('message',f);m.error?reject(m.error):resolve(m.result)};ws.addEventListener('message',f);ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{let e=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(e.exceptionDetails)throw new Error(JSON.stringify(e.exceptionDetails));return e.result.value};
 await ask('Page.enable');await ask('Runtime.enable');
 const failures=[];ws.onmessage=(e)=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')failures.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};


 await ask('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
 ws.addEventListener('message',async evt=>{
  const m=JSON.parse(evt.data);if(m.method!=='Fetch.requestPaused')return;
  const {requestId,request}=m.params,u=new URL(request.url);
  await ask(u.hostname==='127.0.0.1'?'Fetch.continueRequest':'Fetch.failRequest',u.hostname==='127.0.0.1'?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(()=>{});
 });

 await ask('Emulation.setTimezoneOverride',{timezoneId:'Europe/Paris'});
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await ask('Page.navigate',{url:'http://127.0.0.1:'+srv.address().port});
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' && typeof strideHomePreview==='function'"))break;await sleep(100)}


 let verified;
 for(let i=0;i<120;i++){verified=await ev("navigator.serviceWorker?.controller && caches.keys()");if(verified?.length)break;await sleep(100);}
 assert(verified.some(v=>v.includes('1.0.185-r238')),'Pinned SW not controlling loopback Demo');
 const digest=await ev("(async()=>{const r=await caches.match('./index.html');const b=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')})()");
 assert.equal(digest,require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'));

 const reports=[];
 const coreKeys=await ev('caches.keys()');
 const stockName=coreKeys.find(v=>v.includes('1.0.185-r238')&&!v.includes('qa-optional-curl-local'));
 assert(stockName);
 const hashFull=folder=>require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(folder,'index.html'))).digest('hex');
 const marker='coach-r238-loopback-storage-check';
 await ev(`localStorage.setItem(${JSON.stringify(marker)},JSON.stringify({profile:'fictif',completed:7,history:[{k:'ham',setNumber:2,kg:20}]}));true`);
 const waitFor=async (check,message)=>{for(let i=0;i<120;i++){let x;try{x=await check()}catch{}if(x)return x;await sleep(100)}throw Error(message);};
 const transition=async folder=>{
  root=path.resolve(folder);
  await ev('(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();return true;})()');
  const want=folder===candidate?'qa-optional-curl-local':null;
  const keys=await waitFor(async()=>{
   let names=await ev('caches.keys()');let active=names?.filter(v=>v.includes('1.0.185-r238'))||[];
   if(active.length!==1)return null;
   if(want?!active[0].includes(want):active[0].includes('qa-optional-curl-local'))return null;
   return active;
  },'Cache did not transition and drop previous generation');
  await ask('Page.reload'); // Do not bypass the controlling service worker.
  await waitFor(async()=>await ev("typeof strideRouteProgramAt==='function' && !!navigator.serviceWorker.controller"),'Page not controlled');
  const matches=await ev("(async()=>{const u='./index.html';const pages=await Promise.all([caches.match(u),fetch(u)]);return await Promise.all(pages.map(async r=>{const b=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}))})()");
  assert.deepEqual(matches,[hashFull(folder),hashFull(folder)],'Cache/network served a stale HTML');
  const actualMarker=JSON.parse(await ev('localStorage.getItem('+JSON.stringify(marker)+')'));
  assert.deepEqual(actualMarker,{profile:'fictif',completed:7,history:[{k:'ham',setNumber:2,kg:20}]});
  const qa=await ev("typeof strideQaOriginalHamDose==='function'");
  assert.equal(qa,folder===candidate,'Wrong engine executed after reload');
  reports.push({folder,keys,matches,qa,storageUnchanged:true});
 };
 reports.push({folder:dir,keys:[stockName],matches:[digest],qa:false,storageUnchanged:true});
 await transition(candidate);
 await transition(dir);
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({reports},null,2));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1;});
