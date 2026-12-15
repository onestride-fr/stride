'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process'),crypto=require('node:crypto'),net=require('node:net');

const root=path.resolve(process.argv[2]),mode=process.argv[3];
const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex');
assert.equal(hash,process.argv[4]);
const prior='7fdcd67d16a8ad262456ff495445fa35fb74fd727c368fb7377f374b7ddfefb8';
if(mode==='base')assert.equal(hash,prior);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{s.setHeader('Cache-Control','no-store');let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const testProfile=fs.mkdtempSync(path.resolve(process.env.QA_TMP_ROOT||process.cwd(),'.rollback-gate-'));
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const port=await new Promise(r=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p));});});
 const child=spawn(process.env.CHROME_BIN||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port='+port,'--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const base='http://127.0.0.1:'+srv.address().port+'/';
 const wait=async q=>{for(let i=0;i<180;i++){if(await ev(q))return;await sleep(100)}throw Error('Délai : '+q);};
 const nav=async()=>{await ask('Page.navigate',{url:base});await wait("document.readyState==='complete' && typeof strideRouteProgramAt==='function' && typeof d==='object'")};
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await nav();


 const setup=async ({plan=['press','row'],sets=2,profile='test',kind='upper',failure=null}={})=>ev(`((opts)=>{
  const venue='Salle QA fictive',dose={sets:opts.sets,reps:'8–12',rest:75,minutes:1};
  const prescription=Object.fromEntries(opts.plan.map(k=>[k,dose]));
  const at=Date.now()-60000;
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{press:{seat:4}},lastDuration:45,goal:95,level:'regular',birthDate:'1990-01-01',gym:venue,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',
   active:{plan:opts.plan,originalPlan:[...opts.plan],i:0,s:0,mins:45,targetMinutes:45,plannedMinutes:12,start:at,rest:0,logs:[],skips:[],deferred:[],gym:venue,sessionNumber:1,sessionKind:opts.kind,coachRevision:strideCoachRevision,prescription,originalPrescription:structuredClone(prescription)}};
  profiles={current:opts.profile,items:{[opts.profile]:{name:d.name,data:d},peer:{name:'Témoin',data:{history:[],marker:'unchanged'}}}};
  gyms={[venue]:{present:[],absent:[]}};gymQueue=[];
  if(!window.__ownWrite){
   window.__ownWrite=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    if(k===window.__badStorage)throw new DOMException('Injected storage failure','QuotaExceededError');
    return window.__ownWrite.call(this,k,v);
   };
  }
  window.__badStorage=null;
  localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));localStorage.setItem(queueKey,'[]');
  localStorage.setItem(key,JSON.stringify(d));
  window.__badStorage={profile:profileKey,gym:gymKey,queue:queueKey,legacy:key}[opts.failure]||null;
  window.__alerts=[];window.alert=s=>window.__alerts.push(s);window.confirm=()=>true;window.prompt=()=>'';
  show('train');
  return {button:!!document.querySelector('#strideWorkSetAction'),safe:safeAvailable(opts.plan[0])};
 })(${JSON.stringify({plan,sets,profile,kind,failure})})`);
 const state=()=>ev(`(()=>{
  const storage=JSON.parse(localStorage.getItem(profileKey)),profile=storage.items[storage.current].data,a=profile.active;
  return {records:d.active?.logs.map(r=>({k:r.k,kg:r.kg,reps:r.reps,status:r.status,reason:r.reason,durationSeconds:r.durationSeconds})),stored:a?.logs.length,i:d.active?.i,s:d.active?.s,active:!!d.active,rest:d.active?.rest>0,
   partial:!!d.active?.partial,diskPartial:!!a?.partial,ex:d.active?.plan[d.active?.i],pain:d.painExcluded||[],history:d.history.length,
   work:!!document.querySelector('#strideWorkSetAction'),timed:!!document.querySelector('#strideCardioAction'),feedback:!!document.querySelector('#feedbackdialog[open]'),
   queue:JSON.parse(localStorage.getItem(queueKey)||'[]').length,queueMemory:gymQueue.length,gym:JSON.parse(localStorage.getItem(gymKey))['Salle QA fictive'].present.length,
   settings:profile.settings,peer:storage.items.peer.data.marker,alerts:window.__alerts||[]};
 })()`);
 const tap=(feel='normal')=>ev(`(()=>{
  document.getElementById('kg').value='27.5';
  document.getElementById('reps').value='9';
  document.getElementById('feel').value=${JSON.stringify(feel)};
  document.querySelector('#strideWorkSetAction').click();
 })()`);
 const proceed=()=>ev("strideFinishExerciseRest(d.active)");
 const results={};
 for(const [kind,plan] of [['upper',['press','row']],['lower',['leg','ham']]]){
  await setup({plan,sets:1,kind});await tap();
  const first=await state();
  await proceed();await tap();const last=await state();
  assert.deepEqual([first.stored,first.i,first.rest],[1,1,true]);
  assert.deepEqual([last.stored,last.i,last.history],[2,2,0]);
  assert.deepEqual(last.records.map(x=>x.k),plan);
  results[kind]={first,last};
 }
 await setup();await tap();
 await ev("[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')==='stopSession()').click()");
 const paused=await state();assert.equal(paused.partial,true);assert.equal(paused.diskPartial,true);assert.equal(paused.stored,1);
 await nav();await wait('d.active?.partial&&d.active.logs.length===1');
 await ev("show('train');[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')==='resumeStopped()').click()");
 const resumed=await state();assert.equal(resumed.partial,false);assert.equal(resumed.stored,1);assert.equal(resumed.work,true);
 results.pauseReload={paused,resumed};
 await setup();
 await ev("[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')==='strideOpenExerciseOptions()').click()");
 const skipped=await ev(`(()=>{const e=[...document.querySelectorAll('dialog[open] button')].find(x=>x.textContent.toLowerCase().includes('abandonner'));if(!e)return Array.from(document.querySelectorAll('dialog[open] button')).map(x=>x.textContent);e.click();return true})()`);
 assert.equal(skipped,true,JSON.stringify(skipped));
 const skip=await state();assert.equal(skip.i,0);assert.equal(skip.stored,0);assert.equal(skip.ex,'row');results.skip=skip;
 await setup({plan:['bike','press'],sets:1});
 await ev(`(()=>{const b=document.querySelector('#strideCardioAction');b.click();const a=d.active;a.cardioTimer.start=Date.now()-60000;a.cardioTimer.end=Date.now()-100;b.disabled=false;b.click();})()`);
 const timed=await state();assert.equal(timed.stored,1);assert.equal(timed.records[0].k,'bike');assert.equal(timed.records[0].status,'complete');assert.equal(timed.ex,'press');results.timed=timed;
 await setup();await tap('pain');
 const pain=await state();assert.equal(pain.partial,true);assert.equal(pain.diskPartial,true);assert.equal(pain.stored,1);assert.equal(pain.records[0].reason,'pain');assert.deepEqual(pain.pain,['press']);results.pain=pain;
 await setup();await ev("d.movementRestrictions=['push']");await tap();
 const guard=await state();assert.equal(guard.partial,true);assert.equal(guard.diskPartial,true);assert.equal(guard.stored,0);results.restriction=guard;
 if(mode==='candidate'){
  results.auxiliary={};
  for(const [failure,profile] of [['queue','test'],['gym','test'],['legacy','initial']]){
   await setup({failure,profile});await tap();
   const v=await state();assert.equal(v.stored,1);assert.equal(v.rest,true);assert.deepEqual(v.alerts,[]);
   assert.equal(v.queue,failure==='legacy'?1:0);assert.equal(v.queueMemory,v.queue);
   assert.deepEqual(v.settings,{press:{seat:4}});assert.equal(v.peer,'unchanged');
   await nav();await wait('d.active?.logs.length===1');const reloaded=await state();assert.equal(reloaded.stored,1);
   results.auxiliary[failure]={beforeReload:v,reloaded};
  }
 }
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({version:mode,hash,results}));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1});


