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

 const setup=await ev(`(()=>{
  const venue='Salle QA fictive';
  const sets={sets:2,reps:'8–12',rest:75,minutes:6};const plan=['press','row'];
  const at=Date.now()-60000;
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},lastDuration:45,goal:95,level:'regular',birthDate:'1990-01-01',gym:venue,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',active:{plan,originalPlan:[...plan],i:0,s:0,mins:45,targetMinutes:45,plannedMinutes:12,start:at,rest:0,logs:[],skips:[],deferred:[],gym:venue,sessionNumber:1,prescription:{press:sets,row:sets},originalPrescription:{press:sets,row:sets}}};
  profiles={current:'test',items:{test:{name:d.name,data:d},peer:{name:'Témoin',data:{history:[],marker:'unchanged'}}}};
  gyms={[venue]:{present:[],absent:[]}};gymQueue=[];
  localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));localStorage.setItem(queueKey,'[]');
  show('train');
  return {button:!!document.querySelector('#strideWorkSetAction'),safe:safeAvailable('press')};
 })()`);
 assert.deepEqual(setup,{button:true,safe:true});
 const state=()=>ev(`(()=>{
  const stored=JSON.parse(localStorage.getItem(profileKey)),a=stored.items.test.data.active;
  return {memory:d.active?.logs.length,stored:a.logs.length,set:d.active?.s,storedSet:a.s,rest:d.active?.rest>0,
   work:!!document.querySelector('#strideWorkSetAction'),ex:d.active?.plan[d.active?.i],
   kg:document.getElementById('kg')?.value??null,reps:document.getElementById('reps')?.value??null,
   queue:JSON.parse(localStorage.getItem(queueKey)||'[]').length,gym:JSON.parse(localStorage.getItem(gymKey))['Salle QA fictive'].present.length,
   peer:stored.items.peer.data.marker,alerts:window.__alerts||[]};
 })()`);
 await ev(`(()=>{
  window.__alerts=[];window.alert=s=>window.__alerts.push(s);
  document.getElementById('kg').value='27.5';
  document.getElementById('reps').value='9';
  const orig=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){if(window.__storageFault&&k===profileKey)throw new DOMException('Injected storage failure','QuotaExceededError');return orig.call(this,k,v)};
  window.__storageFault=true;
  const btn=document.querySelector('#strideWorkSetAction');window.__setButton=btn;btn.click();
 })()`);
 const failed=await state();
 assert.equal(failed.peer,'unchanged');assert.equal(failed.alerts.length,1);
 if(mode==='base'){
  assert.deepEqual([failed.memory,failed.stored,failed.rest,failed.work,failed.queue,failed.gym],[1,0,true,false,1,0]);
  await nav();await wait("d.active?.logs.length===0");
  const afterReload=await state();
  assert.deepEqual([afterReload.memory,afterReload.stored,afterReload.rest],[0,0,false]);
  assert.deepEqual(failures,[]);
  const switched=await ev(`(async()=>{
   const before=JSON.parse(localStorage.getItem(profileKey)), peer=JSON.stringify(before.items.peer);
   profilePicker();
   const tiles=()=>[...document.querySelectorAll('#profilepicker button.profiletile')];
   tiles().find(x=>x.innerText.includes('Témoin')).click();
   await Promise.resolve();
   const onPeer=profiles.current==='peer'&&d.marker==='unchanged'&&!d.active;
   const sourceSaved=JSON.stringify(JSON.parse(localStorage.getItem(profileKey)).items.test)===JSON.stringify(before.items.test);
   profilePicker();tiles().find(x=>x.innerText.includes('Profil fictif')).click();
   await Promise.resolve();
   const after=JSON.parse(localStorage.getItem(profileKey));
   return {onPeer,sourceSaved,back:profiles.current==='test',sets:d.active?.logs.length,peerPreserved:after.items.peer.data.marker===JSON.parse(peer).data.marker&&JSON.stringify(after.items.peer.data.history)===JSON.stringify(JSON.parse(peer).data.history)&&!after.items.peer.data.active,newPeerKeys:Object.keys(after.items.peer.data).filter(k=>!(k in JSON.parse(peer).data))};
  })()`);
  assert.deepEqual({...switched,newPeerKeys:[]},{onPeer:true,sourceSaved:true,back:true,sets:0,peerPreserved:true,newPeerKeys:[]});

  console.log(JSON.stringify({version:mode,hash,failed,afterReload,switched}));
 }else{
  assert.deepEqual([failed.memory,failed.stored,failed.rest,failed.work,failed.queue,failed.gym,failed.kg,failed.reps],[0,0,false,true,0,0,'27.5','9']);
  await ev(`(()=>{window.__storageFault=false;const btn=document.querySelector('#strideWorkSetAction');btn.click();btn.click()})()`);
  const retry=await state();
  assert.deepEqual([retry.memory,retry.stored,retry.rest,retry.work,retry.queue,retry.gym],[1,1,true,false,1,1]);
  await nav();await wait("d.active?.logs.length===1");
  const afterReload=await state();
  assert.deepEqual([afterReload.memory,afterReload.stored,afterReload.rest],[1,1,true]);
  await ev(`(()=>{d.active.rest=0;show('train');document.getElementById('kg').value='27.5';document.getElementById('reps').value='9';document.querySelector('#strideWorkSetAction').click()})()`);
  const next=await state();assert.deepEqual([next.memory,next.stored,next.ex],[2,2,'row']);assert.equal(next.peer,'unchanged');
  assert.deepEqual(failures,[]);
  const switched=await ev(`(async()=>{
   const before=JSON.parse(localStorage.getItem(profileKey)), peer=JSON.stringify(before.items.peer);
   profilePicker();
   const tiles=()=>[...document.querySelectorAll('#profilepicker button.profiletile')];
   tiles().find(x=>x.innerText.includes('Témoin')).click();
   await Promise.resolve();
   const onPeer=profiles.current==='peer'&&d.marker==='unchanged'&&!d.active;
   const sourceSaved=JSON.stringify(JSON.parse(localStorage.getItem(profileKey)).items.test)===JSON.stringify(before.items.test);
   profilePicker();tiles().find(x=>x.innerText.includes('Profil fictif')).click();
   await Promise.resolve();
   const after=JSON.parse(localStorage.getItem(profileKey));
   return {onPeer,sourceSaved,back:profiles.current==='test',sets:d.active?.logs.length,peerPreserved:after.items.peer.data.marker===JSON.parse(peer).data.marker&&JSON.stringify(after.items.peer.data.history)===JSON.stringify(JSON.parse(peer).data.history)&&!after.items.peer.data.active,newPeerKeys:Object.keys(after.items.peer.data).filter(k=>!(k in JSON.parse(peer).data))};
  })()`);
  assert.deepEqual({...switched,newPeerKeys:[]},{onPeer:true,sourceSaved:true,back:true,sets:2,peerPreserved:true,newPeerKeys:[]});
  console.log(JSON.stringify({version:mode,hash,failed,retry,afterReload,next,switched}));
 }
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1});


