'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]), cdp=Number(process.env.STRIDE_CDP_PORT||9918);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port='+cdp,'--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:'+cdp+'/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const run=(pilot)=>ev(`(()=>{
  globalThis.__strideForcePilot=${pilot};
  const t0=Date.UTC(2026,7,3,14), day=86400000, rows=[];
  const all=Object.keys(E).filter(k=>!k.startsWith('strideVid_')&&!k.startsWith('strideWarm'));
  const target=['press','row','lat'];
  for(const weeks of [8]) for(const duration of [60]) for(const history of ['short','other-venue','changed-days','out-a-week','same-venue']) for(const focus of ['strength']){
   const id=[weeks,duration,history,focus].join(':'),venue='Salle test A';
   const p={id,focus,secondary:[],frequency:4,weeks,completed:0,total:weeks*4,started:t0-day,sessions:[],changes:[],strideWeekdays:history==='no-calendar'?[]:history==='off-calendar'?[0,2,3,5]:[1,2,4,6],coachSplit:''};
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary:[],level:'advanced',preferredFrequency:4,birthDate:'1990-01-01',gym:venue,coachScreen:'none',lastDuration:duration,strideResistanceExperience:'experienced',readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
   profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
   gyms[venue]={present:all,absent:[]};gyms['Salle test B']={present:all,absent:[]};
   const row={id,weeks,duration,history,focus,layout:weekKinds(p),steps:[],issues:[]};
   for(let i=0;i<weeks*4;i++){
    const w=Math.floor(i/4),pivot=Math.ceil(weeks*.45),disrupt=w===pivot;
    const now=t0+(w*7+[0,1,3,5][i%4])*day;
    const interruptedSlot=w===pivot&&i%4===2,delay=history==='out-a-week'&&(w>pivot||w===pivot&&i%4>=2);
    d.gym=interruptedSlot&&history==='other-venue'?'Salle test B':venue;
    if(interruptedSlot&&history==='changed-days')p.strideWeekdays=[0,1,3,6];
    const mins=interruptedSlot&&history==='short'?15:duration;
    const at=delay?now+14*day:now;
    const absent=disrupt&&history==='equipment'?target:[];
    gyms[venue]={present:all.filter(k=>!absent.includes(k)),absent};
    if(disrupt&&history==='health'&&i%4===0)d.coachScreen='medical';else d.coachScreen='none';
    const before=JSON.stringify(d),spec=coachPrescription(mins,p,at);
    if(before!==JSON.stringify(d))row.issues.push([i,'mutation']);
    const keys=spec.plan.filter(k=>!isTimed(k)), seconds=spec.plan.reduce((n,k)=>n+spec.details[k].minutes,0);
    if(spec.valid&&(seconds>mins+.001||spec.plan.some(k=>!safeAvailable(k))||!spec.plan.length))row.issues.push([i,'contrainte']);
    if(!spec.valid&&!spec.warnings?.length)row.issues.push([i,'sans explication']);
    const roles=keys.filter(k=>spec.details[k].strideForceRole).map(k=>[k,spec.details[k].strideForceRole,spec.details[k].reps]);
    if(interruptedSlot&&['short','other-venue','out-a-week'].includes(history)&&roles.some(z=>z[1]==='technique'))row.issues.push([i,'B persisted unexpectedly',history,roles]);
    if(roles.length>1||roles.some(([k,role,reps])=>!target.includes(k)||focus!=='strength'||spec.details[k].sets!==3||!['upperA','upperB'].includes(spec.kind)||reps!==(role==='force'?'5–7':'8–10')||disrupt&&['venue','equipment'].includes(history)||spec.supplemental||!spec.valid))row.issues.push([i,'role',roles]);
    const step={i,w,dayAllowed:p.strideWeekdays.includes(new Date(now).getDay()),kind:spec.kind,ok:spec.valid,dose:keys.map(k=>[k,spec.details[k].sets,spec.details[k].rest,spec.details[k].reps]),minutes:seconds,roles};
    if(spec.valid&&!spec.supplemental){
     const partial=disrupt&&history==='partial'&&i%4===0, hard=disrupt&&history==='fatigue'&&i%4===0;
     const logs=keys.flatMap(k=>{const dose=spec.details[k],parts=String(dose.reps||'').match(/[0-9]+/g)?.map(Number)||[8,12],hi=parts.at(-1),lo=parts[0],feel=hard?'hard':'normal';
      const doseRep=history==='stalled'?lo:history==='slow'?Math.min(hi,lo+w):hi;
      return Array.from({length:Math.max(1,dose.sets-(partial?1:0))},(_,j)=>({k,reps:doseRep,kg:30,feel,setNumber:j+1,gym:d.gym,date:at,status:partial?'partial':'complete'}));});
     const h={gym:d.gym,programId:p.id,sessionNumber:p.completed+1,sessionKind:spec.kind,start:at-40*60000,end:at,originalPlan:[...spec.plan],originalPrescription:structuredClone(spec.details),logs,partial,feedback:{fatigue:hard?'high':'normal',difficulty:hard?'hard':'normal'}};
     if(disrupt&&i%4===0&&history==='resumed'){h.originalGym='Salle test B';h.resumeEvents=[{fromGym:'Salle test B',toGym:venue}];}
     if(disrupt&&i%4===0&&history==='missing-ledger'){h.logs=[];h.partial=true;}
     d.history.push(h);if(!partial&&!h.partial){p.completed++;p.sessions.push(h);}
     if(disrupt&&history==='foreign'&&i%4===0)d.history.push({...h,oneOff:true,once:true,programId:'autre',start:now+3600000,end:now+7200000});
    }
    row.steps.push(step);
   }
   rows.push(row);
  }
  return rows;
 })()`);
 const a=await run(false), b=await run(true);
 assert.equal(a.length,5); assert.deepEqual(failures,[]);
 assert(a.every(r=>r.steps.every(s=>!s.roles.length)));
 assert(b.every(r=>!r.issues.length),JSON.stringify(b.filter(r=>r.issues.length).slice(0,5)));
 const counters={cycles:a.length,slots:0,roleSessions:0,force:0,technique:0,byCase:{},controlDrift:0,changedDoseWithoutRole:0,changedMovementsOrSets:0,maxMinutes:0};
 for(let i=0;i<a.length;i++)for(let j=0;j<a[i].steps.length;j++){
  const x=a[i].steps[j], y=b[i].steps[j];counters.slots++;
  if(b[i].focus!=='strength'&&JSON.stringify(x)!==JSON.stringify(y))counters.controlDrift++;
  if(process.env.STRIDE_DATE_PROJECTION==='1'&&b[i].history==='no-calendar')assert.equal(y.roles.length,0,b[i].id);
  if(process.env.STRIDE_DATE_PROJECTION==='1'&&!y.dayAllowed)assert(!y.roles.some(z=>z[1]==='force'),b[i].id+' '+y.i);
  if(y.roles.length){counters.roleSessions++;counters[y.roles[0][1]]++;counters.byCase[b[i].id]=(counters.byCase[b[i].id]||0)+1;}
  if(!y.roles.length&&JSON.stringify(x.dose)!==JSON.stringify(y.dose))counters.changedDoseWithoutRole++;
  if(JSON.stringify(x.dose.map(z=>z.slice(0,3)))!==JSON.stringify(y.dose.map(z=>z.slice(0,3))))counters.changedMovementsOrSets++;
  counters.maxMinutes=Math.max(counters.maxMinutes,y.minutes);
 }
 assert.equal(counters.controlDrift,0); assert.equal(counters.changedMovementsOrSets,0); assert(counters.roleSessions>0);
 const weekly=b.flatMap(r=>Array.from({length:r.weeks},(_,w)=>{
   const roles=r.steps.filter(s=>s.w===w).flatMap(s=>s.roles);
   return {id:r.id,week:w+1,matched:roles.length===2&&roles[0][0]===roles[1][0]&&roles[0][1]==='force'&&roles[1][1]==='technique',roles};
 })).filter(z=>z.roles.length);
 console.log(JSON.stringify({counters,weekly,pairedWeeks:weekly.filter(z=>z.matched).length,unpairedWeeks:weekly.filter(z=>!z.matched).length,first:b.find(r=>r.steps.some(s=>s.roles.length))?.steps.filter(s=>s.roles.length).slice(0,4)},null,2));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
