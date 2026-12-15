'use strict';
// Run with Node 22+ and CHROME_BIN pointing to a local Chrome/Chromium executable.
// Only loopback and an empty disposable Chromium profile are used.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const crypto=require('node:crypto');
const root=path.resolve(process.argv[2]),oldRoot=path.resolve(process.argv[3]);
if(!process.env.CHROME_BIN)throw Error('Set CHROME_BIN to a locally installed Chromium executable.');
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
let simulatedOriginOffline=false,servingRoot=oldRoot;
const originLog=[];
const server=http.createServer((req,res)=>{
 const rel=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
 let file=path.resolve(servingRoot,rel);
 if(!fs.existsSync(file))file=path.resolve(oldRoot,rel);
 if(rel==='index.html'||rel==='sw.js')originLog.push({url:req.url,phase:servingRoot===root?'r83':'r82',offline:simulatedOriginOffline,sha:fs.existsSync(file)?crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'):null});
 if(simulatedOriginOffline){req.socket.destroy();return;}
 res.setHeader('Cache-Control','no-store');
 if(![root,oldRoot].some(d=>file.startsWith(d+path.sep))||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
const sleep=n=>new Promise(r=>setTimeout(r,n));
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let chrome,ws;
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'onestride-rest-fixture-'));
 try{
  chrome=spawn(process.env.CHROME_BIN,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--no-default-browser-check','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:['ignore','ignore','pipe']});
  let port, spawnFailure, browserError='';
  chrome.on('error',error=>{spawnFailure=error.message;});
  chrome.stderr.on('data',data=>{browserError=(browserError+String(data)).slice(-3000);});
  for(let i=0;i<300&&!port&&!spawnFailure&&chrome.exitCode===null;i++){try{port=Number(fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]);}catch{}if(!port)await sleep(100);}
  assert(port,'Chrome did not start or expose its isolated debugger; exit '+chrome.exitCode+' '+(spawnFailure||'')+'\n'+browserError);
  const tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,no)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',no,{once:true});});
  let id=0;
  const pending=new Map(),failures=[],versions=[];
  ws.addEventListener('message',e=>{
   const m=JSON.parse(e.data);
   if(m.id&&pending.has(m.id)){const [ok,no]=pending.get(m.id);pending.delete(m.id);m.error?no(Error(JSON.stringify(m.error))):ok(m.result);}
   if(m.method==='ServiceWorker.workerVersionUpdated'){versions.push(...m.params.versions.map(v=>[v.versionId,v.status,v.runningStatus,v.controlledClients?.length||0]));}
   if(m.method==='Runtime.exceptionThrown')failures.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  });
  const ask=(method,params={})=>new Promise((ok,no)=>{const ticket=++id;pending.set(ticket,[ok,no]);ws.send(JSON.stringify({id:ticket,method,params}));});
  const ev=async expression=>{const out=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(out.exceptionDetails)throw Error(out.exceptionDetails.exception?.description||out.exceptionDetails.text);return out.result.value;};
  await ask('Page.enable');await ask('Runtime.enable');await ask('Network.enable');await ask('ServiceWorker.enable');
  await ask('Network.setBlockedURLs',{urls:['https://*','http://github*','http://localhost*']});
  if(process.env.QA_MANUAL_REGISTER==='1')await ask('Page.addScriptToEvaluateOnNewDocument',{source:"navigator.serviceWorker?.register&&(window.qaNativeRegister=navigator.serviceWorker.register.bind(navigator.serviceWorker),navigator.serviceWorker.register=()=>Promise.resolve());window.alert=(message)=>{throw Error('Unexpected alert: '+message)};"});
  await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await ask('Page.navigate',{url:'http://127.0.0.1:'+server.address().port});
  let ready=false;
  for(let i=0;i<80;i++){if(await ev("typeof strideOnceDialog==='function' && document.querySelector('meta[name=application-version]')?.content==='1.2.22'")){ready=true;break;}await sleep(100);}
  assert(ready,'candidate did not initialize');

  const older='stride-officiel-shell-v1.2.22-r82-art-cooldown',newer='stride-officiel-shell-v1.2.23-r83-goals';
  const until=async(expr,label)=>{
   for(let i=0;i<200;i++){try{if(await ev(expr))return;}catch{}await sleep(100);}
   throw Error('Timed out: '+label+' '+JSON.stringify(originLog)+' '+JSON.stringify(versions.slice(-20)));
  };
  if(process.env.QA_MANUAL_REGISTER==='1')await ev('qaNativeRegister("./sw.js")');
  await until("navigator.serviceWorker.controller?.state==='activated'","initial control");
  const witness=await ev(`(()=>{
   const a={start:1712345678901,i:0,s:1,rest:Date.now()+65000,plan:['press','row'],prescription:{press:{sets:2,reps:'8–12',rest:90}},logs:[{k:'press',reps:8,kg:15,status:'complete'}],gym:strideHome,programId:'warm'};
   const row={history:[{name:'Témoin QA synthétique',logs:[{k:'leg',reps:10,kg:25}]}],program:{id:'warm',completed:1,frequency:3,weeks:5,total:15},health:[],active:a,settings:{},birthDate:'1990-01-01',gym:strideHome,strideGymConfirmed:true};
   d=row;profiles={current:'warm',items:{warm:{name:'Témoin synthétique',data:row}}};save();window.oldWorker=navigator.serviceWorker.controller;
   return localStorage.getItem(profileKey);
  })()`);
  const evidence=async(label)=>{
   const data=await ev(`(async(oldKey,newKey)=>{
    const names=await caches.keys(),bodies={};
    for(const k of [oldKey,newKey])if(names.includes(k)){
     const c=await caches.open(k);bodies[k]={};for(const url of ['./','./index.html']){
      const r=await c.match(url);if(!r)continue;
      bodies[k][url]=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()))).map(x=>x.toString(16).padStart(2,'0')).join('');
     }
    }
    const registration=await navigator.serviceWorker.getRegistration(),controller=navigator.serviceWorker.controller;
    return {version:document.querySelector('meta[name=application-version]')?.content,url:location.href,cache:bodies,
      controller:controller&&[controller.state,controller.scriptURL,controller===registration?.active],sessionUnchanged:localStorage.getItem(profileKey)===${JSON.stringify(witness)}};
   })(${JSON.stringify(older)},${JSON.stringify(newer)})`);
   console.log(label,JSON.stringify({data,requests:originLog.slice(-16),workers:versions.slice(-32)}));
   return data;
  };
  await evidence('stock');
  servingRoot=root;
  await ev('navigator.serviceWorker.getRegistration().then(r=>r.update())');
  await until(`(async()=>{const ns=await caches.keys();return ns.includes("${newer}")&&!ns.includes("${older}")&&navigator.serviceWorker.controller!==window.oldWorker&&navigator.serviceWorker.controller?.state==='activated';})()`,"real new controller");
  await evidence('activated');
  await ask('Page.reload',{ignoreCache:false});
  await until("document.querySelector('meta[name=application-version]')?.content==='1.2.23'","new online document");
  const online=await evidence('online');
  assert.equal(online.sessionUnchanged,true);
  if(process.env.QA_OFFLINE==='cdp'){
   await ask('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  }else simulatedOriginOffline=true;
  await ask('Page.reload',{ignoreCache:false});
  await sleep(900);
  const offline=await evidence('offline');
  assert.equal(offline.version,'1.2.23');
  assert.equal(offline.sessionUnchanged,true);
  assert.ok(offline.controller);
  assert.equal(await ev("typeof strideOfficialGoalPreview==='function'&&typeof strideOnceDialog==='function'"),true);
  console.log('PASS warm CDP offline: exact r83 reload, persisted active and journal intact.');
 }catch(e){console.error(e);process.exitCode=1;}finally{
  if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify({id:-1,method:'Browser.close'}));
  ws?.close();chrome?.kill();await sleep(150);server.close();
  fs.rmSync(dir,{recursive:true,force:true});
 }
})();
