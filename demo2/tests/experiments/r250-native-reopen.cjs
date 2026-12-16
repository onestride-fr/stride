'use strict';
// Run with Node 22+ and CHROME_BIN pointing to a local Chrome/Chromium executable.
// Only loopback and an empty disposable Chromium profile are used.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
if(!process.env.CHROME_BIN)throw Error('Set CHROME_BIN to a locally installed Chromium executable.');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
let artHits=0,artOriginDisabled=false,cutRequests=0,simulatedOriginOffline=false,servingRoot=root;
const server=http.createServer((req,res)=>{
 if(simulatedOriginOffline){cutRequests++;req.socket.destroy();return;}
 let file=path.resolve(servingRoot,'.'+new URL(req.url,'http://127.0.0.1').pathname);
 if(file===servingRoot)file=path.join(servingRoot,'index.html');
 if(file.endsWith('.webp')||file.endsWith('/index.html'))res.setHeader('Cache-Control','no-store');
 if(file.endsWith('/viren-v1/emerald-leg-r2.webp')){artHits++;if(artOriginDisabled){res.writeHead(503).end('offline-fixture');return;}}
 if(!file.startsWith(servingRoot+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
const sleep=n=>new Promise(r=>setTimeout(r,n));
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let chrome,ws;
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'onestride-rest-fixture-'));
 try{
  chrome=spawn(process.env.CHROME_BIN,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:['ignore','ignore','pipe']});
  let port, spawnFailure, browserError='';
  chrome.on('error',error=>{spawnFailure=error.message;});
  chrome.stderr.on('data',data=>{browserError=(browserError+String(data)).slice(-3000);});
  for(let i=0;i<300&&!port&&!spawnFailure&&chrome.exitCode===null;i++){try{port=Number(fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]);}catch{}if(!port)await sleep(100);}
  assert(port,'Chrome did not start or expose its isolated debugger; exit '+chrome.exitCode+' '+(spawnFailure||'')+'\n'+browserError);
  const tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,no)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',no,{once:true});});
  let id=0;
  const pending=new Map(),failures=[],documents=[],finished=new Set();
  ws.addEventListener('message',e=>{
   const m=JSON.parse(e.data);
   if(m.id&&pending.has(m.id)){const [ok,no]=pending.get(m.id);pending.delete(m.id);m.error?no(Error(JSON.stringify(m.error))):ok(m.result);}
   if(m.method==='Network.responseReceived'&&m.params.type==='Document')documents.push({...m.params.response,requestId:m.params.requestId});if(m.method==='Network.loadingFinished')finished.add(m.params.requestId);if(m.method==='Runtime.exceptionThrown')failures.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  });
  const ask=(method,params={})=>new Promise((ok,no)=>{const ticket=++id;pending.set(ticket,[ok,no]);ws.send(JSON.stringify({id:ticket,method,params}));});
  const ev=async expression=>{const out=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(out.exceptionDetails)throw Error(out.exceptionDetails.exception?.description||out.exceptionDetails.text);return out.result.value;};
  await ask('Page.enable');await ask('Runtime.enable');await ask('Network.enable');
  await ask('Network.setBlockedURLs',{urls:['https://*','http://github*','http://localhost*']});
  await ask('Page.addScriptToEvaluateOnNewDocument',{source:"navigator.serviceWorker?.register&&(window.qaNativeRegister=navigator.serviceWorker.register.bind(navigator.serviceWorker),navigator.serviceWorker.register=()=>Promise.resolve());window.alert=(message)=>{throw Error('Unexpected alert: '+message)};"});
  await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await ask('Page.navigate',{url:'http://127.0.0.1:'+server.address().port});
  const origin='http://127.0.0.1:'+server.address().port+'/';
  const stock=path.resolve(process.argv[3]);
  const wait=async exp=>{for(let i=0;i<100;i++){try{if(await ev(exp))return;}catch{}await sleep(100)}throw Error(exp)};
  const meta="document.querySelector('meta[name=application-version]')?.content";
  async function loaded(version){await wait(meta+'==='+JSON.stringify(version)+"&&typeof show==='function'&&typeof profiles==='object'");}
  async function openOnline(version,rev,dir){
   servingRoot=dir;simulatedOriginOffline=false;
   await ask('Page.navigate',{url:origin+'?online='+rev});await loaded(version);
   const before=await ev("(window.qaOldController=navigator.serviceWorker.controller,qaOldController?.scriptURL||null)");
   await ev("(async()=>{const r=await qaNativeRegister('./sw.js');await r.update()})()");
   await wait("(async()=>!!navigator.serviceWorker.controller&&navigator.serviceWorker.controller!==qaOldController&&navigator.serviceWorker.controller.state==='activated'&&(await caches.keys()).some(x=>x.includes("+JSON.stringify(rev+"-catalogue-5")+")))()");
   await ask('Page.reload',{ignoreCache:false});await loaded(version);
   return before;
  }
  await openOnline('1.0.196','r249',stock);
  const before=await ev('('+function(){
   const gym='Salle fictive',a={programId:'fixture',sessionNumber:2,start:Date.now()-60000,plan:['hip','leg'],i:0,s:1,rest:Date.now()+120000,logs:[{k:'hip',reps:9,kg:15,status:'complete'}]};
   d={name:'Fictif',strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',program:{id:'fixture',completed:1,total:4,frequency:2},active:a,gym,history:[],photos:[],health:[],settings:{}};
   profiles={current:'fixture',items:{fixture:{name:'Fictif',data:d},other:{name:'Autre fictif',data:{history:[]}}}};persistProfiles();
   return JSON.stringify({profile:profiles.current,active:d.active,program:d.program,history:d.history,other:profiles.items.other});
  }.toString()+')()');
  const snapshot="JSON.stringify({profile:profiles.current,active:d.active,program:d.program,history:d.history,other:profiles.items.other})";
  async function offline(version,rev,dir){
   const prior=documents.length,attempts=cutRequests;simulatedOriginOffline=true;
   const url=origin+'?offline='+rev;
   // CDP navigate may wait for the network: don't let that block observation and repair.
   const navigate=ask('Page.navigate',{url}).catch(e=>({errorText:e.message}));
   let actual,received;
   try{
    const expected=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(dir,'index.html'))).digest('hex');
    for(let i=0;i<100&&!actual;i++){
     actual=documents.slice(prior).find(o=>o.url===url&&o.fromServiceWorker===true&&finished.has(o.requestId));
     if(!actual)await sleep(100);
    }
    assert(actual,'offline navigation source is not a completed real worker response');
    const body=await ask('Network.getResponseBody',{requestId:actual.requestId});
    received=require('node:crypto').createHash('sha256').update(Buffer.from(body.body,body.base64Encoded?'base64':'utf8')).digest('hex');
    assert.equal(received,expected,'offline document bytes (not an indirect cache match)');
    await loaded(version);
    await wait("location.href==="+JSON.stringify(url));
    assert.equal(await ev(snapshot),before,'offline session/profiles changed');
    return {reopened:true,worker:true,cutRequests:cutRequests-attempts,sha:received};
   }catch(error){let state;try{state=await ev("({meta:document.querySelector('meta[name=application-version]')?.content,show:typeof show,profiles:typeof profiles,version:location.href})");}catch{}return {reopened:false,error:String(error),received,state,exceptions:failures.slice(-4),cutRequests:cutRequests-attempts,document:documents.slice(prior).map(o=>({url:o.url,status:o.status,worker:o.fromServiceWorker}))};}

   finally{simulatedOriginOffline=false;await ask('Page.stopLoading');await navigate;}
  }
  const old=await offline('1.0.196','r249',stock);
  await openOnline('1.0.197','r250',root);assert.equal(await ev(snapshot),before,'online upgrade must preserve actual session, deadline and other profile');
  const next=await offline('1.0.197','r250',root);
  await openOnline('1.0.196','r249',stock);assert.equal(await ev(snapshot),before,'online rollback persisted fields');
  assert.equal(await ev("typeof strideCancelUnstartedSession"),'undefined');
  console.log(JSON.stringify({setup:true,onlineUpgradeAndRollback:true,stock:old,candidate:next}));
  if(!next.reopened)throw Error(old.reopened?'Offline regression against exact stock':'Offline availability not established for stock or candidate');
 }finally{
  if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify({id:-1,method:'Browser.close'}));
  if(chrome&&chrome.exitCode===null&&chrome.signalCode===null){
   const exited=new Promise(resolve=>chrome.once('exit',resolve));
   await Promise.race([exited,sleep(750)]);
   if(chrome.exitCode===null&&chrome.signalCode===null){chrome.kill();await Promise.race([exited,sleep(2000)]);}
   if(chrome.exitCode===null&&chrome.signalCode===null){chrome.kill('SIGKILL');await Promise.race([exited,sleep(1000)]);}
  }
  ws?.close();server.close();server.closeAllConnections?.();
  try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
  catch(error){if(!['EBUSY','ENOTEMPTY'].includes(error?.code))throw error;console.warn('Disposable Chrome profile cleanup deferred to the isolated runner:',error.code);}
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
