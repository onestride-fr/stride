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
 const results=[];
 for(const id of ['restricted','launch']){
  await switchTo(id);
  const x=await ev('(()=>{const el=document.querySelector(\'button[onclick="start()"]\');if(!el)throw Error("Bouton d’accueil absent");el.click();return true})()');
  assert.equal(x,true);
  await wait("!!d.active || !!document.querySelector('#launchadvice[open]')");
  const v=await ev('({active:!!d.active, marker:d.program.strideWeekStrategy||"", planned:d.active?.originalPlan||[], dialog:document.querySelector("#launchadvice[open]")?.innerText||"", history:d.history})');
  assert.equal(v.marker,id==='launch'?'full-paired-foundation':'');
  if(id==='launch')assert(v.active&&v.planned.length);
  assert.deepEqual(v.history,[]);
  results.push({id,...v});
 }
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({scenarios:results, synthetic:true, route:'Home C’est parti', baseline:meta(baseline),candidate:meta(candidate)}));

 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1});
