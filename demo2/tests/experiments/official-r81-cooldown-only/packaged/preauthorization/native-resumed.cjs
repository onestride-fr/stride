'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process'),crypto=require('node:crypto'),net=require('node:net');

const root=path.resolve(process.argv[2]),mode=process.argv[3];
const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex');
assert.equal(hash,process.argv[4]);
const prior='64ece3a462dbc27b19d5561b80fe63d16c7920780745e65ff4bd871aeed85023';
if(mode==='r80')assert.equal(hash,'1a86bf628970b59559ff7dbb46b8b7c708273b2fd7851ec287cddbf1a8703eaa');
if(mode==='r81')assert.equal(hash,'458c5a2f202912ccef1b2cb22893cf4d4d9685d3c3d886f848a5e8d976e5abe9');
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


 const setup=async mode=>ev(`((mode)=>{
  const gym=mode.startsWith('onlyCooldown')?strideHome:'Salle fictive', t=Date.now()-12*86400000, id='coach-study', dose={sets:2,reps:'8–12',rest:60,minutes:6}, prescription={press:dose,row:dose};
  const item=(n,partial,variant={})=>{
   const start=t+n*86400000;
   const logs=[{k:'press',kg:19,reps:9,feel:'normal',setNumber:1,gym,status:'complete',date:start+1000},
    {k:'press',kg:20,reps:10,feel:'normal',setNumber:2,gym,status:'complete',date:start+2000},
    {k:'row',kg:23,reps:9,feel:'normal',setNumber:1,gym,status:'complete',date:start+3000}];
   if(!partial)logs.push({k:'row',kg:23,reps:9,feel:'normal',setNumber:2,gym,status:'complete',date:start+4000});
   return {sessionNumber:n,programId:id,programName:'Cycle fictif',programTotal:16,
    sessionKind:'fullA',start,end:start+900000,mins:45,targetMinutes:45,gym,plan:['press','row'],originalPlan:['press','row'],
    prescription,originalPrescription:prescription,i:2,s:0,rest:0,logs,skips:[],skipEvents:[],
    ...(partial?{partial:true,progressionAdvanced:true}:{}),...variant};
  };
  const partial=item(2,true), history=[item(1,false),partial,item(3,false)];
  if(mode==='onlyCooldownNext'){history.pop();delete partial.progressionAdvanced;}
  if(mode.startsWith('onlyCooldown')){
   partial.plan=['strideSquat','glutebridge','strideCool'];partial.originalPlan=[...partial.plan];
   partial.prescription={strideSquat:dose,glutebridge:dose,strideCool:{sets:1,minutes:3}};
   partial.originalPrescription=structuredClone(partial.prescription);
   partial.logs.push({...partial.logs.at(-1),setNumber:2});partial.logs=partial.logs.map(z=>({...z,k:z.k==='press'?'strideSquat':'glutebridge'}));
   partial.feedback={stopReason:mode==='onlyCooldownPain'?'pain':'time'};
   if(mode==='onlyCooldownUnknown'){partial.logs.pop();delete partial.prescription.glutebridge;delete partial.originalPrescription.glutebridge;}
  }
  if(mode==='pastWithoutAdvance')delete partial.progressionAdvanced;
  if(mode==='pain')partial.feedback={stopReason:'pain'};
  const p={id,name:'Cycle fictif',focus:'balanced',secondary:['muscle'],frequency:2,weeks:8,
    completed:mode==='onlyCooldownNext'?1:3,total:16,started:t,created:t,sessions:history.filter(x=>!x.partial).map(x=>({start:x.start,end:x.end,feedback:{difficulty:'normal',fatigue:'medium'}})),
    changes:[],partialSessions:[{start:partial.start,end:partial.end,validated:3}],gym};
  d={name:'Profil fictif',history,programHistory:[],health:[],photos:[],settings:{press:{seat:4}},lastDuration:45,goal:95,level:'regular',birthDate:'1990-01-01',gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',program:p,active:null};
  profiles={current:'test',items:{test:{name:d.name,data:d},peer:{name:'Témoin indépendant',data:{history:[],marker:'unchanged'}}}};
  gyms={[gym]:{present:['press','row','leg','bike','lat','ham'],absent:[]}};gymQueue=[];
  localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));localStorage.setItem(queueKey,'[]');
  window.__alerts=[];window.alert=s=>window.__alerts.push(s);window.__confirms=[];window.__approve=false;window.confirm=m=>{window.__confirms.push(m);return window.__approve};
  const find=(text)=>[...document.querySelectorAll('button')].find(e=>e.getAttribute('onclick')===text);
  find("show('history')").click();find('sessionDetail(1)').click();
  return {resumable:!!find('reopenSession(1)'),state:JSON.stringify([d.program,d.history,d.active]),original:structuredClone(history)};
 })(${JSON.stringify(mode)})`);
 const state=()=>ev(`(()=>({serialized:JSON.stringify([d.program,d.history,d.active]),d:d,stored:JSON.parse(localStorage.getItem(profileKey)),alerts:window.__alerts||[],confirms:window.__confirms||[],page}))()`);
 const results={};
 for(const scenario of ['pastWithoutAdvance','pain']){
  const initial=await setup(scenario),after=await state();
  assert.equal(initial.resumable,false,scenario);
  assert.equal(after.serialized,initial.state,scenario);
  results[scenario]={buttonHidden:true,preserved:true};
 }
 const initial=await setup('late');
 assert.equal(initial.resumable,true);
 await ev("[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')==='reopenSession(1)').click()");
 const declined=await state();assert.equal(declined.serialized,initial.state);assert.equal(declined.confirms.length,1);assert.equal(declined.alerts.length,0);
 await ev("window.__approve=true;[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')==='reopenSession(1)').click()");
 const resumed=await state();
 assert.equal(resumed.d.active.sessionNumber,2);assert.equal(resumed.d.active.progressionAdvanced,true);
 assert.deepEqual(resumed.d.active.logs,initial.original[1].logs);
 assert.deepEqual(resumed.d.history,[initial.original[0],initial.original[2]]);
 assert.equal(resumed.d.program.completed,3);assert.equal(resumed.d.active.plan[resumed.d.active.i],'row');assert.equal(resumed.d.active.s,1);
 assert.equal(resumed.stored.items.test.data.active.logs.length,3);assert.equal(resumed.stored.items.peer.data.marker,'unchanged');
 await nav();await wait('d.active?.sessionNumber===2 && d.active.logs.length===3');
 await ev(`(()=>{show('train');document.getElementById('kg').value='23';document.getElementById('reps').value='10';document.getElementById('feel').value='normal';[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')==='log()').click();})()`);
 await ev("strideFinishExerciseRest(d.active)");
 await ev("[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')==='finish()').click()");
 await ev("[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')==='commitFeedback()').click()");
 const done=await state();const fixed=done.d.history.find(x=>x.sessionNumber===2);
 assert.equal(done.d.active,null);assert.equal(done.d.program.completed,3);assert.equal(done.d.history.length,3);
 assert.deepEqual(done.d.history.filter(x=>x.sessionNumber!==2),[initial.original[0],initial.original[2]]);
 assert.deepEqual(fixed.logs.slice(0,3),initial.original[1].logs);
 assert.equal(fixed.logs.length,4);assert.deepEqual(fixed.logs.map(z=>[z.k,z.setNumber,z.kg,z.reps]),[['press',1,19,9],['press',2,20,10],['row',1,23,9],['row',2,23,10]]);
 assert.equal(fixed.closureKind,'finished');assert.equal(done.stored.items.peer.data.marker,'unchanged');
 assert.deepEqual(failures,[]);
 results.late={declinedUnchanged:true,existingSets:3,finalSets:4,beforeProgress:3,afterProgress:3,otherJournalRowsUnchanged:true,peerProfileUnchanged:true,nativeHistoryPath:true};

 if(mode==='candidate'){
  const pain=await setup('onlyCooldownPain');assert.equal(pain.resumable,false);assert.equal((await state()).serialized,pain.state);
  results.onlyCooldownPain={refused:true,unchanged:true};
  for(const name of ['onlyCooldown','onlyCooldownNext','onlyCooldownUnknown']){
   const ready=await setup(name);assert.equal(ready.resumable,true,name);
   await ev("window.__approve=true;[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')==='reopenSession(1)').click()");
   const resumed=await state(),n=name==='onlyCooldownUnknown'?3:4;
   assert.deepEqual(resumed.d.active.plan,['strideCool']);assert.deepEqual(resumed.d.active.originalPlan,['strideSquat','glutebridge','strideCool']);assert.equal(resumed.d.active.logs.length,n);
   await nav();await wait('d.active?.plan.join()===\'strideCool\' && d.active.logs.length==='+n);
   await ev("(()=>{show('train');const find=t=>[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')===t);const skip=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Passer cette phase');skip.click();skip.click();find('finish()').click();const commit=find('commitFeedback()');commit.click();commit.click();})()");
   const result=await state(),history=result.d.history.find(x=>x.sessionNumber===2);
   const p=name==='onlyCooldownNext'?2:3;
   assert.equal(result.d.program.completed,p);assert.equal(result.d.history.length,ready.original.length);assert.equal(history.logs.length,n);
   assert.equal(result.d.active,null);assert.equal(result.stored.items.test.data.history.length,ready.original.length);
   assert.equal(result.stored.items.peer.data.marker,'unchanged');assert.deepEqual(result.d.history.filter(x=>x.sessionNumber!==2),ready.original.filter(x=>x.sessionNumber!==2));
   assert.equal(history.skipEvents.filter(x=>x.reason==='optional_phase').length,1);
   const status=await ev('sessionStatus(d.history.find(x=>x.sessionNumber===2))');
   assert.equal(status,name==='onlyCooldownUnknown'?'partial':'complete');
   await nav();const loaded=await state();assert.equal(loaded.serialized,result.serialized);
   results[name]={status,resumedPlan:resumed.d.active.plan,originalPlan:resumed.d.active.originalPlan,sets:history.logs.length,progress:result.d.program.completed,optionalEvents:1,afterReload:true};
  }
 }
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({version:mode,hash,results},null,2));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1});

