'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const baseline=path.resolve(process.argv[2]),candidate=path.resolve(process.argv[3]);let root=baseline,offline=false;
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{if(offline){q.socket.destroy();return;}s.setHeader('Cache-Control','no-store');let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9943','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9943/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const boot=await ev("document.body.innerText");assert(boot.includes("Créer mon profil"),boot.slice(0,600));
 await wait("navigator.serviceWorker && !!navigator.serviceWorker.controller");
 await wait("caches.keys().then(a=>a.some(x=>x.startsWith('stride-demo-current-v1.0.163-r216')))");
 const saved=await ev(`(()=>{
  const now=Date.now(),venue='Salle de test',history=[{gym:venue,programId:'cycle',start:now-86400000,end:now-86000000,logs:[{k:'press',sets:3,setNumber:1,kg:35,reps:9,status:'complete',feel:'normal'}]}];
  const program={id:'cycle',name:'Cycle fictif',focus:'muscle',secondary:['balanced'],frequency:3,weeks:8,completed:8,total:24,started:now-30*86400000,sessions:[],changes:[]};
  const active={programId:program.id,plan:['press','row'],i:0,s:1,mins:60,targetMinutes:60,start:now-600000,rest:75,
     prescription:{press:{sets:3,rest:95,reps:'8–12'},row:{sets:3,rest:95,reps:'8–12'}}, logs:[{k:'press',setNumber:1,kg:37.5,reps:10,status:'complete'}]};
  const data={name:'Profil fictif isolé',program,history,active,health:[],photos:[],settings:{press:{seat:4}},focus:program.focus,secondary:['balanced'],level:'advanced',preferredFrequency:3,birthDate:'1988-01-01',gym:venue,strideGymConfirmed:true,strideGoalsConfirmed:true};
  localStorage.setItem(profileKey,JSON.stringify({current:'fixture',items:{fixture:{id:'fixture',name:data.name,data}}}));
  localStorage.setItem(gymKey,JSON.stringify({[venue]:{present:['press','row'],absent:[]}}));
  return JSON.stringify({history,program,active});
 })()`);
 const check=async mark=>{
  await wait("d.program?.id==='cycle' && d.active?.i===0");
  const a=await ev(`(()=>({history:d.history,program:d.program,active:d.active,settings:d.settings,keys:[...Object.keys(localStorage)]}))()`);
  const b=JSON.parse(saved);
  assert.deepEqual(a.history,b.history,mark);
  for(const key of ['id','focus','frequency','completed','total','secondary'])assert.deepEqual(a.program[key],b.program[key],mark+key);
  for(const key of ['programId','plan','i','s','rest','prescription','logs'])assert.deepEqual(a.active[key],b.active[key],mark+key);
  assert.equal(a.settings.press.seat,4);
  return mark;
 };
 root=candidate;await nav();
 const labels=[];
 labels.push(await check('après mise à jour'));
 await ev("navigator.serviceWorker.getRegistration().then(r=>r.update()).catch(()=>{})");
 await wait("caches.keys().then(a=>a.some(x=>x.startsWith('stride-demo-current-v1.0.163-force-test'))&&!a.some(x=>x.startsWith('stride-demo-current-v1.0.163-r216')))");
 offline=true;await nav();labels.push(await check('après redémarrage hors ligne'));
 assert(await ev("typeof forcePilot?.decideFromHistory==='function' && globalThis.__strideForcePilot===true"));
 offline=false;root=baseline;await nav();
 await ev("navigator.serviceWorker.getRegistration().then(r=>r.update()).catch(()=>{})");
 await wait("caches.keys().then(a=>a.some(x=>x.startsWith('stride-demo-current-v1.0.163-r216'))&&!a.some(x=>x.startsWith('stride-demo-current-v1.0.163-force-test')))");
 labels.push(await check("après retour r216"));assert(await ev("typeof globalThis.forcePilot==='undefined'"));
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({labels,authButtons:true,cacheMigrationAndRollback:true,synthetic:true}));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
