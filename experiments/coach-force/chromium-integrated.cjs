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
 const core=fs.readFileSync(path.join(__dirname,'phase.cjs'),'utf8'),adapter=fs.readFileSync(path.join(__dirname,'history-adapter.cjs'),'utf8');
 await ev(`globalThis.forcePilot = (()=>{const pure=(()=>{const module={exports:{}};${core};return module.exports})();const module={exports:{}};const require=()=>pure;${adapter};return module.exports})()`);
 const rows=await ev(`(()=>{
  const t0=Date.UTC(2026,7,3,14),day=86400000,rows=[];
  // Profile names are scenario labels, not real user information.
  const cases=[
   {id:'perte-et-pectoraux',focus:'fat',secondary:['chest'],level:'beginner',f:2,target:['chest']},
   {id:'fessiers-et-rappel-haut',focus:'glutes',secondary:['upper'],level:'regular',f:3,target:['glutes']},
   {id:'handball-et-course',focus:'sport',secondary:['strength'],level:'advanced',f:3,target:[],sports:'handball et course à pied',sf:3},
   {id:'hypertrophie-avancee',focus:'muscle',secondary:[],level:'advanced',f:4,target:[]},
   {id:'force-et-muscle',focus:'strength',secondary:['muscle'],level:'advanced',f:4,target:[]},
   {id:'hypertrophie-cinq',focus:'muscle',secondary:['balanced'],level:'advanced',f:5,target:[],strategy:'balanced-five'},
   {id:'hypertrophie-six',focus:'muscle',secondary:['balanced'],level:'advanced',f:6,target:[]},
   {id:'plein-corps-court',focus:'balanced',secondary:[],level:'regular',f:2,target:[]},
   {id:'ppl-choisi',focus:'muscle',secondary:[],level:'advanced',f:3,target:[],split:'ppl'}
  ];
  const schedules={2:[0,3],3:[0,2,4],4:[0,1,3,5],5:[0,1,2,4,5],6:[0,1,2,3,4,6]};
  const allKeys=Object.keys(E).filter(k=>!k.startsWith('strideVid_')&&!k.startsWith('strideWarm'));
  for(const z of cases)for(const weeks of [4,5,6,8,12])for(const duration of [35,60,90])for(const scenario of ['suivi','fatigue','inventaire']){
   const venue='Salle fictive',p={id:z.id,focus:z.focus,secondary:z.secondary,frequency:z.f,weeks,completed:0,total:weeks*z.f,started:t0-day,sessions:[],changes:[],
    ...(z.strategy?{strideWeekStrategy:z.strategy}:{}),coachSplit:z.split||'',sports:z.sports||'',sportFrequency:z.sf||0};
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:z.focus,secondary:z.secondary,level:z.level,preferredFrequency:z.f,birthDate:'1990-01-01',gym:venue,coachScreen:'none',lastDuration:duration,
    readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
   gyms[venue]={present:allKeys,absent:[]};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
   const row={id:z.id,level:z.level,weeks,duration,scenario,method:methodFor(p),schedule:weekKinds(p),steps:[],issues:[]};
   for(let i=0;i<weeks*z.f;i++){
    const w=Math.floor(i/z.f),dayIx=schedules[z.f][i%z.f];
    const now=t0+(w*7+dayIx)*day;
    const external=i%z.f===0&&z.sf>0;
    if(external)d.externalSports.push({type:w%2?'team':'running',date:now-8*3600000,minutes:60,effort:scenario==='fatigue'?'hard':'moderate'});
    const absent=scenario==='inventaire'&&w>=Math.floor(weeks/2)?['press','dbpress','barbench','hip','hipglute','leg','hack','lat','row']:[];
    gyms[venue]={present:allKeys.filter(k=>!absent.includes(k)),absent};
    globalThis.__strideForcePilot=false;
    const before=JSON.stringify(d),standard=coachPrescription(duration,p,now);
    globalThis.__strideForcePilot=true;
    const spec=coachPrescription(duration,p,now);
    const roles=Object.entries(spec.details).filter(([,dose])=>dose.strideForceRole);
    if(roles.length>1)row.issues.push([i,'roles']);
    if(roles.length&&(hardFatigue(now)||readinessState(now).factor!==1||absent.includes(roles[0][0])))row.issues.push([i,'safety']);
    if(!roles.length&&JSON.stringify(spec)!==JSON.stringify(standard))row.issues.push([i,'dérive hors pilote']);
    if(roles.some(([k,v])=>v.sets!==standard.details[k]?.sets||v.rest!==standard.details[k]?.rest||
       v.reps!==(v.strideForceRole==='force'?'5–7':'8–10')||v.minutes<standard.details[k].minutes))row.issues.push([i,'dose']);
    if(JSON.stringify(spec.plan)!==JSON.stringify(standard.plan))row.issues.push([i,'plan']);
    if(roles.length&&spec.plan.some(k=>k!==roles[0][0]&&JSON.stringify(spec.details[k])!==JSON.stringify(standard.details[k])))row.issues.push([i,'dose hors repère']);
    if(before!==JSON.stringify(d))row.issues.push([i,'mutation']);
    const recent=d.history.slice(-4);
    const attempt=forcePilot.decideFromHistory({stationKey:'press',history:d.history,healthSignal:strideHistoryHealthSignal,dayKey:localDay,plan:{
     pilot:true,level:d.level,age:36,focus:p.focus,frequency:p.frequency,slot:spec.kind,weeks,week:w+1,
     safeContext:spec.valid&&!spec.supplemental&&!external&&absent.length===0&&recent.every(h=>!h.partial)&&scenario!=='fatigue',
     stationConfirmed:gyms[venue].present.includes('press'),sets:spec.details.press?.sets,sessionAlreadyStarted:Boolean(d.active),
     programId:p.id,venue,station:'press',start:p.started,now,techniqueAvailable:false
    }});
    const step={wouldEnter:Boolean(attempt),roles:roles.map(([k,dose])=>[k,dose.strideForceRole]),i,w,kind:spec.kind,reason:spec.reason||'',valid:spec.valid,recovery:spec.kind==='recovery',plan:spec.plan,
     elapsed:spec.plan.reduce((n,k)=>n+spec.details[k].minutes,0),strength:[],extra:external,unavailable:absent};
    const keys=spec.plan.filter(k=>!isTimed(k));
    if(spec.valid&&(step.elapsed>duration+.001||spec.plan.some(k=>!safeAvailable(k))||!spec.plan.length))row.issues.push([i,'contrainte']);
    if(!spec.valid&&!spec.warnings?.length)row.issues.push([i,'sans explication']);
    for(const k of keys){const a=spec.details[k];step.strength.push({k,muscle:muscleFor(k),pattern:movementPatterns[k],sets:a.sets,reps:a.reps,rest:a.rest,phase:a.strengthPhase||''});}
    if(spec.valid&&!spec.supplemental){
     const partial=scenario==='fatigue'&&w>0&&i%7===0;
     const logs=keys.flatMap(k=>{const dose=spec.details[k],parts=String(dose.reps||'').match(/[0-9]+/g)?.map(Number)||[8,12],hi=parts.at(-1),lo=parts[0],feel=partial?'hard':'normal';
      return Array.from({length:Math.max(1,dose.sets-(partial?1:0))},(_,j)=>({k,reps:partial?lo:Math.min(hi,lo+w),kg:30,feel,setNumber:j+1,gym:d.gym,date:now,status:partial?'partial':'complete'}));});
     const h={gym:d.gym,programId:p.id,sessionNumber:p.completed+1,sessionKind:spec.kind,start:now-40*60000,end:now,originalPlan:[...spec.plan],originalPrescription:structuredClone(spec.details),logs,partial,feedback:{fatigue:partial?'high':'normal',difficulty:partial?'hard':'normal'}};
     d.history.push(h);if(!partial){p.completed++;p.sessions.push(h);}
    }
    row.steps.push(step);
   }
   rows.push(row);
  }
  return rows.map(({id,weeks,duration,scenario,steps,issues})=>({id,weeks,duration,scenario,slots:steps.length,first:steps.find(s=>s.wouldEnter)?.i??null,opportunityCount:steps.filter(s=>s.wouldEnter).length,applied:steps.flatMap(s=>s.roles.map(r=>[s.i,...r])),issues}));
 })()`);
 assert.equal(rows.length,405);assert.deepEqual(failures,[]);
 assert(rows.every(r=>!r.issues.length&&(!r.opportunityCount||r.id==='force-et-muscle'&&r.scenario!=='fatigue')));
 assert(rows.every(r=>!r.applied.length||r.id==='force-et-muscle'));console.log(JSON.stringify(rows));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
