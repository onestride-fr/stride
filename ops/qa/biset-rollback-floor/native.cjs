'use strict';
// Run with Node 22+ and CHROME_BIN pointing to a local Chrome/Chromium executable.
// Only loopback and an empty disposable Chromium profile are used.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]),forward=path.resolve(process.argv[4]);
if(!process.env.CHROME_BIN)throw Error('Set CHROME_BIN to a locally installed Chromium executable.');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
let artHits=0,artOriginDisabled=false,simulatedOriginOffline=false,servingRoot=root;
const server=http.createServer((req,res)=>{
 if(simulatedOriginOffline){req.socket.destroy();return;}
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
  const pending=new Map(),failures=[];
  ws.addEventListener('message',e=>{
   const m=JSON.parse(e.data);
   if(m.id&&pending.has(m.id)){const [ok,no]=pending.get(m.id);pending.delete(m.id);m.error?no(Error(JSON.stringify(m.error))):ok(m.result);}
   if(m.method==='Runtime.exceptionThrown')failures.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  });
  const ask=(method,params={})=>new Promise((ok,no)=>{const ticket=++id;pending.set(ticket,[ok,no]);ws.send(JSON.stringify({id:ticket,method,params}));});
  const ev=async expression=>{const out=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(out.exceptionDetails)throw Error(out.exceptionDetails.exception?.description||out.exceptionDetails.text);return out.result.value;};
  const documentResponses=[], activated=new Set();
  ws.addEventListener('message',e=>{const msg=JSON.parse(e.data);if(msg.method==='Network.responseReceived'&&msg.params.type==='Document')documentResponses.push(msg.params.response);if(msg.method==='ServiceWorker.workerVersionUpdated')for(const v of msg.params.versions)if(v.status==='activated')activated.add(v.versionId);});
  await ask('Page.enable');await ask('Runtime.enable');await ask('Network.enable');await ask('ServiceWorker.enable');
  await ask('Network.setBlockedURLs',{urls:['https://*','http://github*','http://localhost*']});
  await ask('Page.addScriptToEvaluateOnNewDocument',{source:"navigator.serviceWorker?.register&&(window.qaNativeRegister=navigator.serviceWorker.register.bind(navigator.serviceWorker),navigator.serviceWorker.register=()=>Promise.resolve());window.alert=(message)=>{window.qaAlert=String(message)};window.confirm=()=>true;"});
  await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await ask('Page.navigate',{url:'http://127.0.0.1:'+server.address().port});
  let ready=false;
  for(let i=0;i<80;i++){if(await ev("typeof strideOpenRestInsert==='function' && typeof strideWorkoutProgress==='function'")){ready=true;break;}await sleep(100);}
  assert(ready,'candidate did not initialize');
  const origin='http://127.0.0.1:'+server.address().port+'/';
  const wait=async exp=>{for(let i=0;i<100;i++){if(await ev(exp))return;await sleep(100)}throw Error(exp)};
  const runStock=path.resolve(process.argv[3]);
  servingRoot=runStock;
  await ask('Page.navigate',{url:origin+'?stock'});
  await wait("typeof strideCanResume==='function'");
  const seed=async ({tag,ago=0,kind='exact'}={})=>await ev('('+function(tag,ago,kind){
   const gym='Salle fictive',now=Date.now(),end=now-ago*86400000-60000,start=end-900000,plan=['dbpress','dbrow'],dose={sets:3,reps:'8–12',rest:75,minutes:6},prescription={dbpress:dose,dbrow:{...dose}};
   const h={programId:'test-cycle',sessionNumber:1,sessionKind:'upperA',gym,start,end,partial:true,stoppedAt:end,closureKind:'interrupted',plan,originalPlan:[...plan],prescription,originalPrescription:structuredClone(prescription),i:0,s:1,mins:45,coachRevision:strideCoachRevision,skips:[],logs:[{k:'dbpress',gym,kg:15,reps:10,setNumber:1,status:'complete',feel:'normal',date:start+30000}],skipEvents:[{reason:tag==='pain'?'pain':'restriction',healthReview:tag,date:end}]};
   if(kind==='classic')h.skipEvents=[];
   if(kind==='extra')h.skipEvents[0].note='not a permitted field';
   if(kind==='string-date')h.skipEvents[0].date=String(end);
   if(kind==='wrong-time')h.skipEvents[0].date=end-1;
   if(kind==='wrong-shape')h.skipEvents[0]=[h.skipEvents[0]];
   if(kind==='mixed-pain')h.skipEvents=[{...h.skipEvents[0],date:'bad'},{reason:'pain',date:end}];
   d={...d,name:'QA fictif',history:[h],active:null,gym,coachScreen:'none',birthDate:'1990-01-01',level:'regular',strideGymConfirmed:true,strideGoalsConfirmed:true,health:[],readiness:[],settings:{},program:{id:h.programId,completed:0,weeks:4,total:8,frequency:2,focus:'upper',started:start,sessions:[],changes:[]}};
   profiles={current:'qa',items:{qa:{name:d.name,data:d}}};gyms={[gym]:{present:plan,absent:[]}};gymQueue=[];
   save();show('history');return JSON.stringify(h);
  }.toString()+')('+JSON.stringify(tag||'')+','+ago+','+JSON.stringify(kind)+')');
  async function journal(){
   await ev("show('history')");
   await ev("document.querySelector('[onclick=\"sessionDetail(0)\"]').click()");
   return await ev("({button:!!document.querySelector('[onclick=\"reopenSession(0)\"]'),shown:document.querySelector('.sessiondetail').textContent.includes('15'),credit:d.program.completed,logs:d.history[0]?.logs.length,active:!!d.active})");
  }
  const frozen=await seed({tag:'health_review_required_v1',ago:2});const before=await journal();
  assert(before.button&&before.shown&&before.credit===0&&before.logs===1&&!before.active,before);
  await ev('qaNativeRegister("./sw.js")');
  await wait("(async()=>!!navigator.serviceWorker.controller&&(await caches.keys()).some(x=>x.includes('r252-catalogue-5')))()");
  const transitions=[];
  async function swap(dir,key,offline=false){
   const before=await ev("localStorage.getItem(profileKey)");
   await ev("window.qaChanges=0;navigator.serviceWorker.addEventListener('controllerchange',()=>window.qaChanges++)");
   servingRoot=dir;await ev("(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()})()");
   await wait("(async()=>!!navigator.serviceWorker.controller&&(await caches.keys()).some(x=>x.includes("+JSON.stringify(key)+")))()");
   await wait("window.qaChanges===1");
   const hash=await ev("(async()=>{const name=(await caches.keys()).find(x=>x.includes("+JSON.stringify(key)+"));const cache=await caches.open(name);const r=await cache.match("+JSON.stringify(origin+"index.html")+");const h=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('');})()");
   assert.equal(hash,require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(dir,'index.html'))).digest('hex'));
   const at=documentResponses.length;
   if(offline)await ask('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
   try{
    await ask('Page.reload',{ignoreCache:false});await wait("typeof strideCanResume==='function'&&d?.history?.length===1");
    if(offline)assert(documentResponses.slice(at).some(x=>x.url.startsWith(origin)&&x.fromServiceWorker),'offline navigation not served by SW');
    assert.equal(await ev("localStorage.getItem(profileKey)"),before);
    transitions.push({key,hash,offline,exactStorage:true});
   }finally{if(offline)await ask('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});}
  }
  await swap(root,'r253-catalogue-5');
  const after=await journal();
  assert(!after.button&&after.shown&&after.credit===0&&after.logs===1&&!after.active,after);
  assert.equal(await ev('JSON.stringify(d.history[0])'),frozen);
  for(const [tag,ago,eligible] of [['health_review_required_v1',0,false],['',2,true],['invalid',2,true],['pain',2,false]]){
   await seed({tag,ago});assert.equal((await journal()).button,eligible,tag+' / '+ago);
  }
  for(const kind of ['classic','extra','string-date','wrong-time','wrong-shape','mixed-pain']){
   await seed({tag:'health_review_required_v1',ago:2,kind});
   assert.equal((await journal()).button,kind!=='mixed-pain',kind);
  }
  // An exact marker added while confirmation is pending must be rechecked
  // against the same archive object, before the current transactional writer.
  await seed({kind:'classic',ago:2});
  assert((await journal()).button);
  const late=await ev(`(()=>{
   const h=d.history[0],before=localStorage.getItem(profileKey),original=window.confirm;
   window.confirm=()=>{h.skipEvents.push({reason:'restriction',healthReview:'health_review_required_v1',date:h.stoppedAt});return true};
   try{document.querySelector('[onclick="reopenSession(0)"]').click();
    return {same:before===localStorage.getItem(profileKey),archived:d.history.length===1,active:!!d.active,notice:window.qaAlert};}
   finally{window.confirm=original}
  })()`);
  assert(late.same&&late.archived&&!late.active&&/sécurité/.test(late.notice),JSON.stringify(late));
  await seed({tag:'',ago:2,kind:'classic'});
  assert((await journal()).button);
  const refused=await ev(`(()=>{
   const before=localStorage.getItem(profileKey),original=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){if(k===profileKey)throw new DOMException('QA refusal','QuotaExceededError');return original.call(this,k,v)};
   try{document.querySelector('[onclick="reopenSession(0)"]').click();
    return {same:before===localStorage.getItem(profileKey),archived:d.history.length===1,active:!!d.active,notice:window.qaAlert};}
   finally{Storage.prototype.setItem=original}
  })()`);
  assert(refused.same&&refused.archived&&!refused.active&&/non reprise/.test(refused.notice),JSON.stringify(refused));

  await ev("document.querySelector('[onclick=\"reopenSession(0)\"]').click()");
  const legacy=await ev("({active:!!d.active,a:d.active?.logs?.map(z=>[z.k,z.setNumber,z.kg]),credit:d.program.completed})");
  assert.deepEqual(legacy,{active:true,a:[['dbpress',1,15]],credit:0});

  // Replaying a detached Journal action must not create another active record.
  const beforeGuide=await ev("localStorage.getItem(profileKey)");
  await ev("document.querySelector('[onclick=\"strideOpenMovementGuide()\"]')?.click()");
  const guide=await ev("({name:document.querySelector('#techdialog[open] h2')?.textContent,work:d.active?.plan[d.active.i],same:localStorage.getItem(profileKey)==="+JSON.stringify(beforeGuide)+"})");
  assert(guide.same&&typeof guide.name==='string'&&guide.name.includes('Technique')&&guide.work==='dbpress',JSON.stringify(guide));
  await ev("document.getElementById('techdialog').close()");
  const resumed=await ev("localStorage.getItem(profileKey)");
  await ev('reopenSession(0)');
  assert.equal(await ev('localStorage.getItem(profileKey)'),resumed);
  assert.equal(await ev('d.history.length'),0);

  // Exercise real menu backup handlers while intercepting only the browser Blob delivery.
  const old=await seed({kind:'classic',ago:2});
  const snapshots=await ev(`(async()=>{
   function shot(){return {data:d,history:d.history,active:d.active}}
   let blob,click=HTMLAnchorElement.prototype.click,make=URL.createObjectURL;
   try{
    URL.createObjectURL=(b)=>{blob=b;return make.call(URL,b)};
    HTMLAnchorElement.prototype.click=function(){};
    backup();return JSON.parse(await blob.text());
   }finally{HTMLAnchorElement.prototype.click=click;URL.createObjectURL=make;}
  })()`);
  snapshots.kind=await ev('legacyStorageKey');
  await seed({tag:'health_review_required_v1',ago:2});
  const safeBackup=await ev(`(async()=>{
   const make=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
   try{let blob;URL.createObjectURL=b=>{blob=b;return make.call(URL,b)};
    HTMLAnchorElement.prototype.click=function(){};backup();return JSON.parse(await blob.text());
   }finally{URL.createObjectURL=make;HTMLAnchorElement.prototype.click=click;}
  })()`);
  async function restoreFile(snapshot){
   await ev("window.qaAlert='';document.getElementById('qaImport')?.remove();document.body.insertAdjacentHTML('beforeend',strideRestoreMarkup('qaImport'));");
   await ev(`(()=>{const input=document.getElementById('qaImport'),drop=new DataTransfer();
    drop.items.add(new File([${JSON.stringify(JSON.stringify(snapshot))}],"export-test.json",{type:"application/json"}));
    input.files=drop.files;input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
   await wait("!document.getElementById('qaImport')?.value");
  }
  await restoreFile(snapshots);
  assert((await journal()).button);
  assert.equal(await ev('JSON.stringify(d.history[0])'),old);
  await restoreFile(safeBackup);
  assert(!(await journal()).button);
  assert.equal(await ev('JSON.stringify(d.history[0])'),JSON.stringify(safeBackup.data.history[0]));
  assert.equal(await ev('strideHistoryHealthSignal(d.history[0])'),false,'do not infer clinical pain from compatibility only');
  const invalid=structuredClone(safeBackup);
  invalid.data.history[0].skipEvents[0].date='malformé';
  const saved=await ev('localStorage.getItem(profileKey)');
  await restoreFile(invalid);
  assert.match(await ev('window.qaAlert'),/incompatible/);
  assert.equal(await ev('localStorage.getItem(profileKey)'),saved);

  await seed({tag:'health_review_required_v1',ago:2});
  const stale=await ev("(()=>{const before=JSON.stringify(profiles);reopenSession(0);return {same:before===JSON.stringify(profiles),notice:window.qaAlert,active:!!d.active}})()");
  assert(stale.same&&!stale.active&&/sécurité/.test(stale.notice),JSON.stringify(stale));
  // Start from the genuinely resumed classic path, signal pain through Passer,
  // and archive it with the real Bilan action.
  await seed({kind:'classic',ago:2});
  assert((await journal()).button);
  await ev("document.querySelector('[onclick=\"reopenSession(0)\"]').click()");
  await ev("document.querySelector('[onclick=\"strideOpenExerciseOptions()\"]').click()");
  await ev("[...document.querySelectorAll('dialog[open] button')].find(b=>b.textContent.includes('Douleur ou inconfort')).click()");
  assert(await ev("d.active.partial&&d.active.skipEvents.some(z=>z.reason==='pain'&&z.k)"));
  await ev("document.querySelector('[onclick=\"finish()\"]').click();document.querySelector('#feedbackdialog [onclick=\"commitFeedback()\"]').click()");
  assert(!(await journal()).button);
  assert(await ev("d.program.completed===0&&d.history.length===1&&!d.active&&d.history[0].logs.some(z=>z.k==='dbpress'&&z.kg===15&&z.setNumber===1)"));

  // Stopped-but-not-archived marker: the app must still allow filing one Bilan,
  // never opening another exercise or pretending the step was completed.
  await seed({tag:'health_review_required_v1',ago:2});
  await ev("d.active=d.history.pop();delete d.active.end;save();show('train')");
  assert.equal(await ev("!!document.querySelector('[onclick=\"resumeStopped()\"]')"),false);
  const activeGuard=await ev("(()=>{window.qaAlert='';const saved=localStorage.getItem(profileKey);resumeStopped();return {frozen:saved===localStorage.getItem(profileKey),message:window.qaAlert}})()");
  assert(activeGuard.frozen&&/sécurité/.test(activeGuard.message));
  await ev("document.querySelector('[onclick=\"finish()\"]').click()");
  assert(await ev("!document.querySelector('#feedbackdialog [onclick=\"resumeStopped()\"]')&&!document.querySelector('#feedbackdialog [onclick=\"commitFeedback(true)\"]')"));
  await ev("document.querySelector('#feedbackdialog [onclick=\"commitFeedback()\"]').click()");
  assert(!(await journal()).button);
  assert(await ev("d.program.completed===0&&d.history.length===1&&!d.active&&strideHasDurableReview(d.history[0])"));
  await seed({tag:'health_review_required_v1',ago:2});
  await swap(runStock,'r252-catalogue-5');
  assert((await journal()).button,'unsafe exact-stock rollback must be explicitly identified');
  await swap(root,'r253-catalogue-5');assert(!(await journal()).button);
  // Authorized staged range in this REHEARSAL only: exact reader floor plus a
  // future shell built with the very same reader. Exercise hot/offline fallback.
  const guarded=await ev("localStorage.getItem(profileKey)");
  await swap(forward,'r254-catalogue-5',true);
  assert(!(await journal()).button);
  await swap(root,'r253-catalogue-5',true);
  assert(!(await journal()).button);
  assert.equal(await ev("localStorage.getItem(profileKey)"),guarded);
  // A distinct browser navigation without control to the reader floor also
  // verifies the cold path; r252 below it is exercised solely as a negative control.
  // Cold fallback: first navigation has no controlling worker or cached shell.
  await ev("(async()=>{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const k of await caches.keys())await caches.delete(k);})()");
  await ask('Page.navigate',{url:'about:blank'});
  servingRoot=runStock;
  await ask('Page.navigate',{url:origin+'?cold-stock'});
  await wait("typeof strideCanResume==='function'&&d?.history?.length===1");
  assert.equal(await ev('!!navigator.serviceWorker.controller'),false);
  assert((await journal()).button,'cold stock fallback also ignores the exact tag');
  await ask('Page.navigate',{url:'about:blank'});
  servingRoot=root;
  await ask('Page.navigate',{url:origin+'?cold-reader'});
  await wait("typeof strideHasDurableReview==='function'&&d?.history?.length===1");
  assert.equal(await ev('!!navigator.serviceWorker.controller'),false);
  assert(!(await journal()).button);
  assert.deepEqual(failures,[]);
  console.log(JSON.stringify({before,after,lateMarkerTransactionGuard:late,plainPartialTransactionRefusal:refused,rollback:'exact untreated stock offers recovery again; compatible reader blocks',archiveUnchanged:true,realServiceWorker:true,loopback:true,transitions,activationCount:activated.size,guide}));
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
