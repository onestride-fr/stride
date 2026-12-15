'use strict';
// Run with Node 22+ and CHROME_BIN pointing to a local Chrome/Chromium executable.
// Only loopback and an empty disposable Chromium profile are used.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]),oldRoot=path.resolve(process.argv[3]);
if(!process.env.CHROME_BIN)throw Error('Set CHROME_BIN to a locally installed Chromium executable.');
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
let artHits=0,artOriginDisabled=false,simulatedOriginOffline=false,servingRoot=root;
const server=http.createServer((req,res)=>{
 if(simulatedOriginOffline){req.socket.destroy();return;}
 let file=path.resolve(servingRoot,'.'+new URL(req.url,'http://127.0.0.1').pathname);
 if(file===servingRoot)file=path.join(servingRoot,'index.html');
 if(file.endsWith('.webp')||file.endsWith('/index.html'))res.setHeader('Cache-Control','no-store');
 if(file.endsWith('/approved-r80/emerald-leg-r2.webp')){artHits++;if(artOriginDisabled){res.writeHead(503).end('offline-fixture');return;}}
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
  const pending=new Map(),failures=[];
  ws.addEventListener('message',e=>{
   const m=JSON.parse(e.data);
   if(m.id&&pending.has(m.id)){const [ok,no]=pending.get(m.id);pending.delete(m.id);m.error?no(Error(JSON.stringify(m.error))):ok(m.result);}
   if(m.method==='Runtime.exceptionThrown')failures.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  });
  const ask=(method,params={})=>new Promise((ok,no)=>{const ticket=++id;pending.set(ticket,[ok,no]);ws.send(JSON.stringify({id:ticket,method,params}));});
  const ev=async expression=>{const out=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(out.exceptionDetails)throw Error(out.exceptionDetails.exception?.description||out.exceptionDetails.text);return out.result.value;};
  await ask('Page.enable');await ask('Runtime.enable');await ask('Network.enable');
  await ask('Network.setBlockedURLs',{urls:['https://*','http://github*','http://localhost*']});
  await ask('Page.addScriptToEvaluateOnNewDocument',{source:"navigator.serviceWorker?.register&&(window.qaNativeRegister=navigator.serviceWorker.register.bind(navigator.serviceWorker),navigator.serviceWorker.register=()=>Promise.resolve());window.alert=(message)=>{throw Error('Unexpected alert: '+message)};"});
  await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await ask('Page.navigate',{url:'http://127.0.0.1:'+server.address().port});
  let ready=false;
  for(let i=0;i<80;i++){if(await ev("typeof strideAtlasRepairURL==='function' && typeof strideOpenExerciseGallery==='function'")){ready=true;break;}await sleep(100);}
  assert(ready,'candidate did not initialize');

  const mount=function(setup){
   const start=Date.now()-120000,gym=setup.home?'Maison':'Salle fictive',keys=setup.keys||['row',setup.k||'leg'];
   const p={id:'fixture-r82',name:'Programme fictif r82',focus:'balanced',secondary:[],total:24,weeks:8,frequency:3,completed:0,sessions:[],started:start-86400000,changes:[]};
   const doses=Object.fromEntries(keys.map(k=>[k,{sets:2,reps:'8–12',rest:90,minutes:6}]));
   const i=setup.i??0,completed=setup.completed??1,s=setup.s??(i===0?completed:0);
   const a={gym,programId:p.id,sessionNumber:1,sessionKind:'fullA',sessionName:'Témoin fiche média',
    plan:[...keys],originalPlan:[...keys],prescription:doses,originalPrescription:structuredClone(doses),videoMeta:{},i,s,sets:2,
    rest:setup.noRest?0:Date.now()+65000,start,plannedMinutes:45,
    logs:Array.from({length:completed},(_,n)=>({k:keys[0],setNumber:n+1,status:'complete',reps:9,kg:15,feel:'normal',date:start+n})),
    skips:[],skipEvents:[],pendingSets:{}};
   d={...d,name:'Profil fictif',active:a,history:[],programHistory:[],health:[],photos:[],settings:{},focus:'balanced',secondary:[],level:'regular',
     preferredFrequency:3,strideHomeGear:{items:[],custom:[],details:{}},birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:45,
     readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,theme:setup.theme||'green',powerCharacter:setup.sex||'male',program:p};
   profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};gyms[gym]={present:[...keys,'hip','kick','lat'],absent:[]};show('train');
  };
  const mk=(setup={})=>ev('('+mount.toString()+')('+JSON.stringify(setup)+')');
  const until=async (expr,label,timeout=5000)=>{
   for(let end=Date.now()+timeout;Date.now()<end;){
    const value=await ev(expr);if(value)return value;await sleep(50);
   }
   throw Error('Timed out: '+label);
  };
  const open=()=>ev("document.querySelector('.stride-rest-upcoming .stride-rest-photo').click()");
  const m=await ev("typeof strideOfficialCharacterArt==='function' && typeof strideAtlasRepairURL==='function' && !document.querySelector('.stride-rest-session-layout')");
  assert(m,'media-only port must not import Demo layout, Worker name or art lookup');
  const phaseCases=[
   {theme:'green',sex:'male',k:'bike',n:1,width:720,height:720},
   {theme:'green',sex:'female',k:'press',n:2,width:1536,height:768},
   {theme:'blue',sex:'female',k:'mobilityShoulder',n:3,width:2172,height:724},
   {theme:'purple',sex:'female',k:'dead',n:4,width:1536,height:768},
   {theme:'green',sex:'male',k:'plank',n:1,width:1774,height:887}
  ];
  const playback=[];
  for(const [index,sample] of phaseCases.entries()){
   const [width,height]=index%2?[844,390]:[390,844];
   await ask('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
   await mk(sample);
   await until("document.querySelector('.stride-rest-upcoming .stride-atlas-frame[data-pose-state=ready] img')?.src",'next exercise artwork');
   await open();
   const got=await until('('+function(){
    const d=document.getElementById('strideLargeViewer'),frame=d?.querySelector('.stride-atlas-frame[data-pose-state="ready"]'),i=frame?.querySelector('img');
    if(!i)return null;
    const rect=frame.getBoundingClientRect();
    return {image:[i.naturalWidth,i.naturalHeight],ratio:Math.round(100*rect.width/rect.height)/100,caption:d.querySelector('footer span').textContent};
   }.toString()+')()','native zoom');
   assert.deepEqual(got.image,[sample.width,sample.height],sample.k);
   assert(got.caption.includes('1 / '+sample.n),JSON.stringify({sample,got}));
   if(sample.k==='plank')assert.equal(got.ratio,2,'wide frame forced into square crop');
   if(sample.n>1){
    const shifted=await ev('('+function(){
     const d=document.getElementById('strideLargeViewer'),before=d.querySelector('.stride-atlas-image'),left=before.closest('.stride-atlas-pose').style.getPropertyValue('--stride-pose-left');
     d.querySelector('button[aria-label="Image suivante"]').click();
     return {same:d.querySelector('.stride-atlas-image')===before,moved:left!==before.closest('.stride-atlas-pose').style.getPropertyValue('--stride-pose-left'),label:d.querySelector('footer span').textContent};
    }.toString()+')()');
    assert(shifted.same&&shifted.moved&&shifted.label.includes('2 / '+sample.n),sample.k+' did not reuse native image');
    await until("document.querySelector('#strideLargeViewer footer span').textContent!=="+JSON.stringify(shifted.label),sample.k+' autoplay');
   }else assert(await ev("document.querySelector('#strideLargeViewer button[aria-label=\"Image suivante\"]').hidden"));
   await ev("document.querySelector('#strideLargeViewer button[aria-label=\"Fermer\"]').click()");
   playback.push({exercise:sample.k,phases:sample.n,ratio:got.ratio,orientation:width>height?'landscape':'portrait'});
  }
  await mk({k:'leg',theme:'orange'});
  await open();
  await until("document.querySelector('#strideLargeViewer .slv-stage>img:not([hidden])')?.src.includes('/leg-press/')",'legacy mannequin route');
  await until("!document.querySelector('#strideLargeViewer .slv-stage>span').hidden",'old legacy error behavior for blocked pinned external mannequin');
  assert.equal(await ev("document.querySelector('#strideLargeViewer .stride-atlas-pose')"),null);
  await ev("document.querySelector('#strideLargeViewer button[aria-label=\"Fermer\"]').click()");
  await ev("strideOpenExerciseGallery([{src:'./exercise-art/approved-r80/emerald-h-bike-fixed-r4.webp',label:'Photo test non atlas'}])");
  await until("document.querySelector('#strideLargeViewer .slv-stage>img:not([hidden])')?.naturalWidth===720",'native gallery still paints a valid plain image');
  await ev("document.querySelector('#strideLargeViewer button[aria-label=\"Fermer\"]').click()");
  await mk({k:'leg'});
  await ev("window.fixturePack=window.STRIDE_OFFICIAL_APPROVED_ART['emerald-h']; window.originalFixtureLeg=fixturePack.entries.leg;fixturePack.entries.leg=fixturePack.entries.leg.map(row=>['does-not-exist-atlas-fixture.webp',...row.slice(1)]);render()");
  await open();
  const fallback=await until('('+function(){
   const a=document.querySelector('#strideLargeViewer .stride-atlas-frame[data-pose-state="missing"]');
   if(!a)return null;
   const box=a.getBoundingClientRect(),icon=a.querySelector('.stride-atlas-fallback'),r=icon.getBoundingClientRect();
   return r.width>0&&r.left>box.left&&r.right<box.right&&r.top>box.top&&r.bottom<box.bottom&&getComputedStyle(a.querySelector('img')).opacity==='0';
  }.toString()+')()','full fallback on 404');
  assert(fallback);
  await ev("document.querySelector('#strideLargeViewer button[aria-label=\"Fermer\"]').click();fixturePack.entries.leg=originalFixtureLeg");
  // Exercise the Officielle r82's existing optional cooldown through its real button.
  await mk({keys:['strideWallPush','strideCool'],home:true,i:1,s:0,noRest:true,completed:2});
  const cool=await ev('('+function(){
   const b=[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')==="stridePassCoolDown(d.active)");
   if(!b)return {missing:true,text:document.getElementById('app').textContent};
   b.click();
   return {i:d.active.i,logs:d.active.logs.length,history:d.history.length,optional:d.active.skipEvents.at(-1)?.reason,complete:strideCoolDownMainWork(d.active)};
  }.toString()+')()');
  assert.deepEqual(cool,{i:2,logs:2,history:0,optional:'optional_phase',complete:true});
  // Start the real r82 worker and poison exactly one key. No account or real profile.
  await ev('(async()=>{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const id of await caches.keys())await caches.delete(id);localStorage.clear();})()');
  await ask('Page.navigate',{url:'about:blank'});
  servingRoot=oldRoot;const live='http://127.0.0.1:'+server.address().port+'/';
  await ask('Page.navigate',{url:live+'?r82-canonical=1'});
  await until("typeof stridePoseSvg==='function'&&typeof strideAtlasRepairURL==='undefined'",'canonical r82 source');
  await mk({keys:['row','press']});
  await ev('save()');
  const active0=await ev('JSON.stringify({p:d.program.id,a:d.active.plan,l:d.active.logs,r:d.active.rest,s:d.active.s})');
  const waitWorker=async (want,retired=null)=>until('('+async function(want,retired){
   const keys=await caches.keys(),worker=navigator.serviceWorker.controller;
   return keys.includes(want)&&(!retired||!keys.includes(retired)&&worker!==window.fixturePreviousController)&&worker?.state==='activated';
  }.toString()+')('+JSON.stringify(want)+','+JSON.stringify(retired)+')','controller '+want,16000);
  await ev('qaNativeRegister("./sw.js")');
  await waitWorker('stride-officiel-shell-v1.2.22-r82-art-cooldown');
  await ev('window.fixturePreviousController=navigator.serviceWorker.controller');
  const artPath='./exercise-art/approved-r80/emerald-leg-r2.webp',healthyPath='./exercise-art/approved-r80/emerald-h-bike-fixed-r4.webp',cacheName='stride-officiel-illustrations-v7-1';
  await ev('(async()=>{const c=await caches.open('+JSON.stringify(cacheName)+');await c.put('+JSON.stringify(artPath)+',new Response("not a WebP",{headers:{"Content-Type":"image/webp"}}));})()');
  const seqBefore=artHits;
  servingRoot=root;
  await ev('(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()})()');
  await waitWorker('stride-officiel-shell-v1.2.22-r82-art-cooldown-atlas-study2','stride-officiel-shell-v1.2.22-r82-art-cooldown');
  const shellHtml=await ev("(async()=>{const c=await caches.open('stride-officiel-shell-v1.2.22-r82-art-cooldown-atlas-study2');return (await c.match('./index.html')).text()})()");
  assert(shellHtml.includes('stride-session-ui.b7329bdb7c8c.js'),'active worker cached the canonical rather than candidate page');
  await ask('Page.reload',{ignoreCache:false});
  await until("typeof strideAtlasRepairURL==='function'&&!!navigator.serviceWorker.controller",'updated Officielle media worker');
  assert.equal(await ev('JSON.stringify({p:d.program.id,a:d.active.plan,l:d.active.logs,r:d.active.rest,s:d.active.s})'),active0,'active state changed by media-only update');
  const byteProbe='(async(path,name)=>{const c=await caches.open(name),r=await c.match(new URL(path,location.href),{ignoreVary:true});return r?.text()})';
  assert.equal(await ev(byteProbe+'('+JSON.stringify(artPath)+','+JSON.stringify(cacheName)+')'),'not a WebP');
  await mk({k:'leg'});
  await until("document.querySelector('.stride-rest-upcoming .stride-atlas-frame[data-pose-state=ready] img')?.src?.startsWith('blob:')",'repair on the real rest tile');
  assert.equal(artHits-seqBefore,1,'repair queried origin more than once');
  await ev('fetch('+JSON.stringify(healthyPath)+',{cache:"reload"}).then(x=>x.arrayBuffer()).then(x=>x.byteLength)');
  const readHashes=function(paths,mediaName){
   const hash=async r=>r?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join(''):'';
   return caches.open(mediaName).then(c=>Promise.all(paths.map(p=>c.match(new URL(p,location.href),{ignoreVary:true}).then(hash))));
  };
  const args=JSON.stringify([artPath,healthyPath])+','+JSON.stringify(cacheName);
  const hashes=await ev('('+readHashes.toString()+')('+args+')');
  const expected=[artPath,healthyPath].map(file=>require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex'));
  assert.deepEqual(hashes,expected);
  const readOffline='('+async function(paths){
   return await Promise.all(paths.map(async p=>{const r=await fetch(p,{cache:'reload'});if(!r.ok)return '';
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');}));
  }.toString()+')('+JSON.stringify([artPath,healthyPath])+')';
  const diagnostics=async()=>await ev('('+function(){
   return {href:location.href,controller:!!navigator.serviceWorker?.controller,title:document.title,
    pose:typeof stridePoseSvg,atlas:typeof strideAtlasRepairURL,script:[...document.scripts].find(s=>s.src.includes('stride-session-ui'))?.src||null};
  }.toString()+')()').catch(e=>({scriptError:String(e)}));
  let shell={candidateReload:false,baselineReload:null};
  simulatedOriginOffline=true;
  try{
   assert.deepEqual(await ev(readOffline),expected,'offline response did not come from original verified keys');
   assert.equal(artHits-seqBefore,1,'known artwork reached origin while disconnected');
   await ask('Page.reload',{ignoreCache:false});
   try{
    await until("typeof strideAtlasRepairURL==='function'&&!!navigator.serviceWorker.controller",'offline worker',10000);
    assert.deepEqual(await ev(readOffline),expected,'two canonical media keys were lost on reload');
    shell.candidateReload=true;
   }catch(error){shell.candidate={error:String(error),...(await diagnostics())};}
  }finally{simulatedOriginOffline=false;}
  if(!shell.candidateReload){
   // Distinguish a regression from an already unavailable full shell on the unmodified Officielle.
   await ask('Page.navigate',{url:live+'?reconnect-for-baseline=1'});
   await until("typeof strideAtlasRepairURL==='function'",'candidate online');
   await ev('(async()=>{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const id of await caches.keys())await caches.delete(id);})()');
   await ask('Page.navigate',{url:'about:blank'});
   servingRoot=oldRoot;
   await ask('Page.navigate',{url:live+'?official-shell-baseline=1'});
   await until("typeof stridePoseSvg==='function'&&typeof strideAtlasRepairURL==='undefined'",'baseline online');
   await ev('qaNativeRegister("./sw.js")');
   await waitWorker('stride-officiel-shell-v1.2.22-r82-art-cooldown');
   simulatedOriginOffline=true;
   try{
    await ask('Page.reload',{ignoreCache:false});
    try{
     await until("typeof stridePoseSvg==='function'&&typeof strideAtlasRepairURL==='undefined'&&!!navigator.serviceWorker.controller",'baseline offline worker',10000);
     shell.baselineReload=true;
    }catch(error){shell.baselineReload=false;shell.baseline={error:String(error),...(await diagnostics())};}
   }finally{simulatedOriginOffline=false;}
   assert.equal(shell.baselineReload,false,'media port regresses full offline shell: '+JSON.stringify(shell));
  }
  assert.deepEqual(failures,[]);
  console.log(JSON.stringify({playback,legacy:true,missingFallback:true,optionalCooldown:true,activeStatePreserved:true,targetedFetches:1,offlineMedia:true,fullShell:shell,crypto:hashes,network:'loopback only'}));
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
