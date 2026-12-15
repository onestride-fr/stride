'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9920','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9920/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const livePilot=await ev("typeof forcePilot?.decideFromHistory==='function'&&typeof forcePilot?.forceRoleAdvice==='function'&&globalThis.__strideForcePilot===true");
 assert.equal(livePilot,true,'real Force module and default flag must be loaded');
 const proof=await ev(`(async()=>{
  const t0=Date.UTC(2026,7,3,14), day=86400000, venue='Salle fictive', old=Date.now;
  let date=t0; Date.now=()=>date;
  try{
   globalThis.__strideForcePilot=true;
   const defaults={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:'strength',secondary:[],level:'advanced',strideResistanceExperience:'familiar',
    stridePreferredWeekdays:[1,2,4,6],preferredFrequency:4,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:60,readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true};
   d={...defaults};profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};
   const p=strideProgramDraft(8,4,null,t0-day,'fixture');p.strideWeekdays=[1,2,4,6];d.program=p;
   gyms[venue]={present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')&&!k.startsWith('strideWarm')),absent:[]};
   const futureAt=i=>t0+(Math.floor(i/4)*7+[0,1,3,5][i%4])*day;
   const record=(spec,i)=>{
    const logs=spec.plan.filter(k=>!isTimed(k)).flatMap(k=>{const dose=spec.details[k],parts=String(dose.reps||'').match(/[0-9]+/g)?.map(Number)||[8,12];
     return Array.from({length:dose.sets},(_,j)=>({k,reps:parts.at(-1),kg:30,feel:'normal',setNumber:j+1,gym:venue,date,status:'complete'}));});
    const h={gym:venue,programId:p.id,sessionNumber:i+1,sessionKind:spec.kind,start:date-40*60000,end:date,originalPlan:[...spec.plan],originalPrescription:structuredClone(spec.details),logs,feedback:{fatigue:'normal',difficulty:'normal'}};
    d.history.push(h);p.sessions.push(h);p.completed++;
   };
   for(let i=0;i<16;i++){date=futureAt(i);const spec=coachPrescription(60,p,date);if(!spec.valid)throw Error('fixture unlaunchable '+i);record(spec,i);}
   const out=[];
   for(const i of [16,18]){
    date=futureAt(i);
    const wanted=i===16?'force':'technique',oldHistory=JSON.stringify(d.history),preview=strideRouteProgramAt(p,p.completed,60);
    const k=preview.plan.find(k=>preview.details[k].strideForceRole===wanted);
    if(!k)throw Error('No current '+wanted+' '+JSON.stringify(preview.details));
    persistProfiles();show('journey');
    document.querySelector('button[onclick="strideUpcomingSession()"]').click();
    const modal=document.getElementById('strideUpcomingSession');
    if(!modal?.open)throw Error('No journey preview');
    modal.querySelector('button[aria-label="Retour au parcours"]').click();
    show('home');document.querySelector('#duration').value='60';
    document.querySelector('button[onclick="start()"]').click();
    for(let n=0;n<80&&!d.active;n++)await new Promise(r=>setTimeout(r,25));
    if(!d.active||JSON.stringify(preview.plan)!==JSON.stringify(d.active.plan)||JSON.stringify(preview.details)!==JSON.stringify(d.active.prescription))
     throw Error('Aperçu et lancement natif divergent au rôle '+wanted);
    const frozen=JSON.stringify(d.active);
    strideRouteProgramAt(p,p.completed,60);
    if(frozen!==JSON.stringify(d.active)||oldHistory!==JSON.stringify(d.history))throw Error('Aperçu a modifié la séance ou le journal');
    const basis={...d.active,gym:venue,s:0,logs:[]},prefill=stridePrefillWorkSet(basis,k);
    if(prefill?.kg)throw Error('Copie de charge non comparable dans un rôle neuf : '+wanted);
    if(i===16){
     // Warm-up stays in the classic player. Advance a virtual clock only.
     if(d.active.plan[d.active.i]==='bike'){
      document.getElementById('strideCardioAction').click();
      if(!d.active.cardioTimer?.end)throw Error('Échauffement sans chrono natif');
      date=d.active.cardioTimer.end+1000;updateCardio();
      document.getElementById('strideCardioAction').click();
      if(d.active.rest>date){date=d.active.rest+1000;render();}
     }
     const prevLogs=d.active.logs.length;
     const confirmSet=document.getElementById('strideWorkSetAction'),kg=document.getElementById('kg'),reps=document.getElementById('reps');
     if(!confirmSet||!kg||!reps||d.active.plan[d.active.i||0]!==k)throw Error('Écran classique de série absent '+JSON.stringify([d.active.plan,d.active.idx,d.active.i,d.active.tab,document.getElementById('clock')?.outerHTML,document.querySelector('[data-route].on')?.dataset]));
     kg.value='30';reps.value='6';confirmSet.click();
     if(!document.getElementById('clock')||d.active.logs.length!==prevLogs+1||JSON.stringify(d.history)!==oldHistory)
      throw Error('Série native : le repos ou le journal ne correspond pas');
    }
    out.push({role:wanted,k,reps:d.active.prescription[k].reps,sets:d.active.prescription[k].sets,minutes:preview.plan.reduce((n,k)=>n+preview.details[k].minutes,0)});
    // The following visits are simulated; no physical user performed them.
    d.active=null;record(preview,i);
    if(i===16){date=futureAt(17);const lower=coachPrescription(60,p,date);if(!lower.valid||!lower.kind.startsWith('lower'))throw Error('missing lower slot');record(lower,17);}
   }
   return {out,nativeSeriesAndRestClock:true,rolePrefillFromDifferentDose:false,historyWriteOnPreview:false};
  }finally{Date.now=old}
 })()`);
 assert.equal(proof.out.length,2);assert.equal(proof.out[0].k,proof.out[1].k);assert.deepEqual(failures,[]);
 console.log(JSON.stringify(proof,null,2));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
