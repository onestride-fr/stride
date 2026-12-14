'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9923','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9923/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 await ask('Page.addScriptToEvaluateOnNewDocument',{source:"if('serviceWorker' in navigator)navigator.serviceWorker.register=()=>Promise.resolve();"});
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await ask('Page.navigate',{url:'http://127.0.0.1:'+srv.address().port});
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' && typeof strideHomePreview==='function'"))break;await sleep(100)}
 const rows=await ev(`(async()=>{
  const day=86400000,t0=Date.UTC(2026,10,9,14),now=t0+45*day;
  Date.now=()=>now;
  const venue='Salle fictive',p={id:'cycle-force',focus:'strength',secondary:[],frequency:4,weeks:8,completed:26,total:32,started:t0,sessions:[],changes:[]};
  const allKeys=Object.keys(E).filter(k=>!k.startsWith('strideVid_'));
  gyms[venue]={present:allKeys,absent:[]};profiles.current='fixture';
  function reset(){
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:[],level:'advanced',preferredFrequency:4,birthDate:'1990-01-01',gym:venue,coachScreen:'none',lastDuration:90,readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:structuredClone(p)};
   profiles.items={fixture:{name:d.name,data:d}};
  }
  reset();const seedSpec=strideRouteProgramAt(d.program,p.completed,90);
  const k=seedSpec.plan.find(k=>['press','row','lat'].includes(k)&&seedSpec.details[k]?.sets===3&&seedSpec.details[k]?.reps==='6–8');
  if(!k)throw Error('Missing force repère: '+JSON.stringify(seedSpec.details));
  const history=()=>[[-13,19,'technique',8,20],[-10,21,'force',5,24],[-6,23,'technique',9,20],[-3,25,'force',6,24]].map(([delta,n,role,reps,kg])=>{
   const dose={sets:3,reps:role==='force'?'5–7':'8–10',strideForceRole:role};
   const end=now+delta*day;
   return {programId:p.id,sessionNumber:n,sessionKind:role==='force'?'upperA':'upperB',gym:venue,start:end-3600000,end,feedback:{fatigue:'normal',difficulty:'normal'},originalPrescription:{[k]:dose},originalPlan:[k],logs:[1,2,3].map(setNumber=>({k,gym:venue,kg,reps,setNumber,feel:'normal',status:'complete',date:end})),partial:false};
  });
  const result={k,scope:[],module:Boolean(globalThis.forcePilot?.forceRoleAdvice)};
  for(const name of ['progression','stagnation','fatigue','autre_salle','future','ouverte']){
   reset();d.history=history();
   if(name==='stagnation')d.history[2].logs.forEach(z=>z.reps=8);
   if(name==='fatigue')d.history[3].feedback.fatigue='high';
   if(name==='autre_salle')d.history[3].gym='Autre salle';
   if(name==='ouverte')d.active={programId:p.id,prescription:{[k]:{sets:3,reps:'5–7'}},logs:[]};
   const idx=p.completed+(name==='future'?1:0);
   const before=JSON.stringify(d),spec=name==='ouverte'?null:strideRouteProgramAt(d.program,idx,90);
   strideUpcomingSession(idx);const box=document.querySelector('#strideUpcomingSession');
   result.scope.push({name,modal:!!box,cue:box?.querySelector('[data-stride-force-rep-cue]')?.textContent||'',role:spec?.details[k]?.strideForceRole||'',plan:spec?.plan||[],dose:spec?.details[k]||null,unchanged:before===JSON.stringify(d)});
   box?.close();box?.remove();
  }
  reset();d.history=history();
  const preview=strideRouteProgramAt(d.program,p.completed,90),journalBefore=JSON.stringify(d.history);
  page='home';render();if(document.getElementById('duration'))document.getElementById('duration').value='90';
  await start();
  result.launch={ok:!!d.active,samePlan:JSON.stringify(d.active?.originalPlan)===JSON.stringify(preview.plan),sameDose:JSON.stringify(d.active?.originalPrescription?.[k])===JSON.stringify(preview.details[k]),history:JSON.stringify(d.history)===journalBefore,cue:!!document.querySelector('[data-stride-force-rep-cue]')};
  return result;
 })()`);
 assert.deepEqual(rows.launch,{ok:true,samePlan:true,sameDose:true,history:true,cue:false});
 assert(rows.scope.every(x=>x.unchanged));
 assert(rows.scope.find(x=>x.name==='progression').role==='technique',JSON.stringify(rows));
 assert(rows.scope.find(x=>x.name==='progression').cue.includes('10')===rows.module,JSON.stringify(rows));
 assert(rows.scope.filter(x=>x.cue).length===Number(rows.module),JSON.stringify(rows));
 assert(!rows.scope.find(x=>x.name==='ouverte').modal);
 console.log(JSON.stringify(rows));
 ws.close();
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
