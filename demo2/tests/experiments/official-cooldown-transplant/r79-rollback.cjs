'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process'),crypto=require('node:crypto'),net=require('node:net');
const baseline=path.resolve(process.argv[2]),candidate=path.resolve(process.argv[3]);
const shell=dir=>fs.readFileSync(path.join(dir,'sw.js'),'utf8').match(/(?:const |^)C\s*=\s*['"]([^'"]+)/m)?.[1];
const meta=dir=>Object.fromEntries(['VERSION','BUILD_REVISION'].map(k=>[k,fs.readFileSync(path.join(dir,k),'utf8').trim()]));
const releaseShas={r79:'3e3b05878c0a56c7984a7cebb184bf01aaf3c9ea990cea7a688570387f5b51e9',r75:'a61f2411fa85f4f0e1578763ef51538dfa920119b19cb078b0b158f368a84008',r77:'956732835a847c6314f739ca53d29cd82413252e5f935f550b5ade4654e4b6dc',r78:'0bd3378b35345e8e86428cedf37133ab02cf17fbcbdb8760b4829a169e20f276'};
const siteSha=dir=>crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,'index.html'))).digest('hex');
for(const dir of [baseline,candidate])assert.equal(siteSha(dir),releaseShas[meta(dir).BUILD_REVISION],'unexpected build');
const oldShell=shell(baseline),newShell=shell(candidate),logicOnly=process.env.PHASE==='logic';
assert(oldShell&&newShell,'Both bundles must define an offline shell');
if(!logicOnly){assert.notEqual(newShell,oldShell,'Candidate needs its own offline cache name');assert.notDeepEqual(meta(baseline),meta(candidate),'Candidate version/revision must differ');}let root=baseline,offline=false;
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{if(offline){q.socket.destroy();return;}s.setHeader('Cache-Control','no-store');let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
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
 const boot=await ev("document.body.innerText");assert(boot.includes('Créer mon profil')&&(boot.includes('Récupérer mon profil')||boot.includes('Restaurer une sauvegarde')),boot.slice(0,600));
 await wait("navigator.serviceWorker && !!navigator.serviceWorker.controller");
 await wait('caches.keys().then(a=>a.includes('+JSON.stringify(oldShell)+'))');

 const fixture=await ev(`(()=>{
  const now=Date.now(),venue='Salle B2B fictive', old=now-86400000;
  const programme=(id,extra={})=>({id,name:'Cycle B2B '+id,focus:'muscle',secondary:['balanced'],frequency:3,weeks:8,completed:0,total:24,started:old-86400000,created:old-86400000,sessions:[],changes:[],...extra});
  const journal=(id,extra={})=>({gym:venue,programId:id,start:old,end:old+2700000,sessionNumber:1,complete:true,logs:[{k:'press',sets:3,setNumber:1,kg:35,reps:9,status:'complete',feel:'normal'}],...extra});
  const rows={
   fresh: {level:'regular',strideSeriesPreference:'two',program:programme('fresh'),history:[journal('other',{once:true})]},
   launch:{level:'regular',strideSeriesPreference:'three',program:programme('launch'),history:[],coachScreen:'none'},
   novice:{level:'beginner',program:programme('novice'),history:[]},
   progressed:{level:'regular',program:programme('progressed',{completed:1}),history:[journal('progressed')]},
   partial:{level:'regular',program:programme('partial'),history:[journal('partial',{complete:false,status:'partial'})]},
   active:{level:'regular',program:programme('active'),history:[],active:{programId:'active',plan:['press','row','strideCool'],i:1,s:0,mins:60,targetMinutes:60,start:now-600000,rest:75,prescription:{row:{sets:3,reps:'8–12',rest:75}},logs:[{k:'press',setNumber:1,kg:37.5,reps:10,status:'complete'}]}},
   restricted:{level:'beginner',program:programme('restricted'),history:[],coachScreen:'none',movementRestrictions:['push']}
  };
  const items=Object.fromEntries(Object.entries(rows).map(([id,row])=>[id,{id,name:'Profil QA '+id,data:{name:'Profil QA '+id,gym:venue,planGym:venue,strideGymConfirmed:true,strideGoalsConfirmed:true,focus:'muscle',secondary:['balanced'],preferredFrequency:3,mins:60,birthDate:'1988-01-01',health:[{date:old,weight:78}],photos:[],settings:{press:{seat:4,kg:37.5}},trainingDays:[1,3,5], ...row}}]));
  localStorage.setItem(profileKey,JSON.stringify({current:'fresh',items}));
  localStorage.setItem(gymKey,JSON.stringify({[venue]:{present:['press','row','leg','lat','ham','hip','bike','kick','calf','curl','tri','pec','shoulder','dead','pal'],absent:[]}}));
  return items;
 })()`);
 const phases=[];
 const switchTo=async id=>{await ev(`(()=>{const x=JSON.parse(localStorage.getItem(profileKey)); x.current=${JSON.stringify(id)};localStorage.setItem(profileKey,JSON.stringify(x));})()`);await nav();await wait('d.program?.id==='+JSON.stringify(id));};
 const read=()=>ev(`(()=>({
   data:{program:d.program,history:d.history,health:d.health,settings:d.settings,secondary:d.secondary,preferredFrequency:d.preferredFrequency,trainingDays:d.trainingDays,active:d.active??null,movementRestrictions:d.movementRestrictions,strideSeriesPreference:d.strideSeriesPreference},
   strategy:typeof strideRuntimeGymStrategy==='function'?strideRuntimeGymStrategy(d.program):'',template:[0,1,2].map(n=>sessionTemplate(d.program,n)),untouched:typeof strideUntouchedProgram==='function'?strideUntouchedProgram(d.program):null
 }))()`);
 const immutable=(state,id)=>{let want=fixture[id].data;for(const k of ['history','health','settings','secondary','preferredFrequency','trainingDays','movementRestrictions','strideSeriesPreference'])assert.deepEqual(state.data[k],want[k],id+':'+k);assert.deepEqual(state.data.active,want.active??null,id+':active');for(const k of ['id','focus','frequency','completed','total','secondary'])assert.deepEqual(state.data.program[k],want.program[k],id+':program '+k);};
 await switchTo('fresh');const before=await read();assert.equal(before.strategy,['r77','r78'].includes(meta(baseline).BUILD_REVISION)?'full-paired-foundation':'');
 root=candidate;await switchTo('fresh');
 const fresh=await read();immutable(fresh,'fresh');assert.equal(fresh.untouched,true);assert.equal(fresh.strategy,'full-paired-foundation');
 if(before.strategy==='full-paired-foundation')assert.deepEqual(fresh.template,before.template,'unrelated regular fixture expected unchanged vs r77/r78');else assert.notDeepEqual(fresh.template,before.template,'new strategy must affect the exercise template');
 await nav();assert.deepEqual(await read(),fresh,'reload must not rewrite strategy or data');
 for(const [id,strategy] of [['novice','full-paired-foundation'],['progressed',''],['partial',''],['active',''],['restricted','']]){
  await switchTo(id);const actual=await read();immutable(actual,id);assert.equal(actual.strategy,strategy,id);if(!['novice','restricted'].includes(id))assert.equal(actual.untouched,false,id);
 }
 phases.push('eligible beginner/regular, existing off-plan journal does not prevent recalculation, stable reload','started/partial/active/restricted protections');
 await switchTo('launch');
 const previewPlan=await ev(`(()=>{const p=strideRouteProgramAt(d.program,0),x=coachPrescription(60,p);return strideRouteOrdered(x,strideRouteProgramKey(p,60),strideRouteFull(x)).plan})()`);
 const launched=await ev(`(async()=>{await start(true);return {active:d.active?.plan,program:d.program,strideSeriesPreference:d.strideSeriesPreference,history:d.history}})()`);
 assert.deepEqual(launched.active,previewPlan,'launch must match the candidate preview');assert.equal(launched.program.strideWeekStrategy,'full-paired-foundation');assert.equal(launched.strideSeriesPreference,'three');assert.deepEqual(launched.history,[]);
 await nav();assert.deepEqual((await read()).data.active.plan,previewPlan);assert.equal((await read()).data.program.strideWeekStrategy,'full-paired-foundation');
 phases.push('preview/start match, strategy persists once, set preference retained');
 // Real export handler, capturing the generated blob before any file is downloaded.
 await switchTo('fresh');
 const payload=await ev(`(async()=>{const prev=URL.createObjectURL,click=HTMLAnchorElement.prototype.click,c=window.confirm;let blob;URL.createObjectURL=b=>(blob=b,prev(b));HTMLAnchorElement.prototype.click=function(){};window.confirm=()=>true;try{await strideBackupAll();return JSON.parse(await blob.text())}finally{URL.createObjectURL=prev;HTMLAnchorElement.prototype.click=click;window.confirm=c;}})()`);
 assert.equal(payload.version,1);assert.equal(payload.items.length,Object.keys(fixture).length);
 for(const row of payload.items){const original=fixture[row.id];assert(original);assert.deepEqual(row.data.history,original.data.history);assert.deepEqual(row.data.settings,original.data.settings);assert.equal(row.data.strideSeriesPreference,original.data.strideSeriesPreference);assert.deepEqual(row.data.active??null,row.id==='launch'?(await (async()=>{await switchTo('launch');const live=await read();await switchTo('fresh');return live.data.active;})()):original.data.active??null);}
 await switchTo('active');
 const blocked=await ev(`(async(payload)=>{const a=window.alert,c=window.confirm,msg=[];window.alert=s=>msg.push(s);window.confirm=()=>true;try{await restore({files:[{text:async()=>JSON.stringify(payload)}],value:'fixture.json'});return {count:Object.keys(profiles.items).length,msg}}finally{window.alert=a;window.confirm=c;}})(${JSON.stringify(payload)})`);
 assert.equal(blocked.count,payload.items.length);assert.equal(blocked.msg.length,1);
 await switchTo('fresh');
 const restoreProof=await ev(`(async(payload)=>{let previous=window.confirm;window.confirm=()=>true;try{let oldKeys=Object.keys(profiles.items);const input={files:[{text:async()=>JSON.stringify(payload)}],value:'fixture.json'};await restore(input);return {current:profiles.current,original:Object.fromEntries(oldKeys.map(k=>[k,profiles.items[k].data])),inserted:Object.entries(profiles.items).filter(([k])=>!oldKeys.includes(k)).map(([k,p])=>({id:k,data:p.data})),reset:input.value===''};}finally{window.confirm=previous;}})(${JSON.stringify(payload)})`);
 assert.equal(restoreProof.current,'fresh');assert.equal(restoreProof.reset,true);assert.equal(restoreProof.inserted.length,payload.items.length);
 for(const row of payload.items){assert.deepEqual(restoreProof.original[row.id],row.data);assert(restoreProof.inserted.some(copy=>JSON.stringify(copy.data)===JSON.stringify(row.data)),row.id);}
 phases.push('manual JSON export and restore as new copies; rejected during active workout');
 if(!logicOnly){
  await ev("navigator.serviceWorker.getRegistration().then(r=>r.update()).catch(()=>{})");
  await wait(`caches.keys().then(a=>a.includes(${JSON.stringify(newShell)})&&!a.includes(${JSON.stringify(oldShell)}))`);
  const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(candidate,'index.html'))).digest('hex');
  const served=await ev(`(async()=>{const c=await caches.open(${JSON.stringify(newShell)}),r=await c.match('./index.html');const b=new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()));return [...b].map(x=>x.toString(16).padStart(2,'0')).join('')})()`);
  assert.equal(served,hash,'offline response must be the exact assembled index');
  offline=true;await switchTo('active');immutable(await read(),'active');await switchTo('fresh');assert.equal((await read()).strategy,'full-paired-foundation');
  offline=false;root=baseline;await switchTo('fresh');await ev("navigator.serviceWorker.getRegistration().then(r=>r.update()).catch(()=>{})");
  await wait(`caches.keys().then(a=>a.includes(${JSON.stringify(oldShell)})&&!a.includes(${JSON.stringify(newShell)}))`);
  const rollback=await read();immutable(rollback,'fresh');assert.equal(rollback.strategy,before.strategy);
  await switchTo('active');immutable(await read(),'active');
  phases.push('service worker exact cached bytes, offline navigation and rollback');
 }
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({phases,baseline:meta(baseline),candidate:meta(candidate),syntheticProfiles:Object.keys(fixture).length,logicOnly}));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1});
