'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(process.env.STRIDE_CHROMIUM||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9895','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9895/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 let ready=false;
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' && typeof strideHomePreview==='function'")){ready=true;break;}await sleep(100);}
 assert(ready,'OneStride shell booted');
 await ev("globalThis.__STRIDE_TRAJECTORY_NATIVE=true; globalThis.__STRIDE_TRAJECTORY_QUICK="+ (process.env.STRIDE_TRAJECTORY_QUICK==='1'));
 const report=await ev("("+( function(){
const d0=Date.UTC(2026,1,3,18), day=86400000,t0=d0;
let now=t0;
const original=Date;Date=class TestDate extends original{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};
const cases=[], invariants=[], native=[];
function run(focus, level, layout, mins, availability, restrict, carry, equipment){
 const city='Salle fictive', keys=Object.keys(E), isAll=equipment==='confirmed';
 const restricted=restrict==='lower'?['lower']:[], relevant={
   glutes:['glutes'],lower:['glutes','quads','hamstrings','adductors'],chest:['chest'],back:['back'],shoulders:['shoulders']
 }[focus];
 const expectedKinds={glutes:['glutes','lower','full','full-a','full-b','full-c'],lower:['glutes','lower','full','full-a','full-b','full-c'],chest:['upper','push','chest','full','full-a','full-b','full-c'],back:['upper','pull','back','full','full-a','full-b','full-c'],shoulders:['upper','push','shoulders','full','full-a','full-b','full-c']}[focus];
 const p={id:'synthetic',name:'Synthetic',focus,secondary:['balanced'],total:8,weeks:4,frequency:2,completed:0,sessions:[],created:t0-day,started:t0-day,changes:[],gym:city,strideWeekdays:[2,4]};
 if(layout!=='auto')p.coachSplit=layout;
 d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary:p.secondary,level,preferredFrequency:2,birthDate:'1988-01-01',gym:city,coachScreen:'none',lastDuration:mins,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
 strideResistanceExperience:level==='beginner'?'new':level==='regular'?'some':'experienced',program:p};
 profiles={current:p.id,items:{[p.id]:{name:d.name,data:d}}};
 const limited=['bike','press','row','leg','curl','lat','ham','hip','incline','shoulder','calf','pec'];
 gyms[city]=isAll?{present:[...keys,...equipmentCatalog.map(x=>'eq_'+x[0])],absent:[]}:{present:limited,absent:keys.filter(k=>equipmentDeps[k]?.length&&!limited.includes(k))};
 now=t0;
 const strategy=strideRuntimeGymStrategy(p);
 if(strategy)p.strideWeekStrategy=strategy;
 const schedule=[0,2,...availability.days];
 const trace=[];
 const stable=(s)=>JSON.stringify(s);
 for(let i=0;i<schedule.length;i++){
  now=t0+schedule[i]*day;p.completed=i;
  if(i===2){p.strideWeekdays=availability.weekdays;d.coachRestrictions=restricted;d.movementRestrictions=restrict==='knee'?['knee']:restrict==='overhead'?['overhead']:[];}
  const state0=stable([p,d.history,d.active]);
  const spec=strideRouteProgramAt(p,i,mins);
  if(stable([p,d.history,d.active])!==state0)invariants.push('preview-mutation');
  const strength=spec.plan?.filter(k=>!isTimed(k))||[], direct=strength.filter(k=>relevant.includes(muscleFor(k)));
  const prior=trace[i%2];
  const matchedKind=expectedKinds.some(a=>spec.kind===a||spec.kind?.startsWith(a+'-')||a==='full'&&/^full[A-Z]$/.test(spec.kind||''));
  if(globalThis.__STRIDE_TRAJECTORY_NATIVE && i===3 && d.coachRestrictions.length===0 && restrict==='none' && availability.name==='early-adjacent' && carry==='complete' && equipment==='confirmed' && layout==='auto' && level==='regular' && mins===60){
   show('journey'); const button=document.querySelector('button[onclick="strideUpcomingSession()"]');
   if(!button)invariants.push('native-missing-button');else{button.click();const dlg=document.querySelector('#strideUpcomingSession');const matched=!!dlg?.open&&(spec.plan||[]).every(k=>dlg.textContent.includes(strideRouteExerciseName(k)));native.push({focus,matched,route:(spec.plan||[]).slice()});if(!matched)invariants.push('native-preview-mismatch');dlg?.remove();}
  }
  const anchor=direct.find(k=>strideCompound(k))||direct[0]||null;
  const counts=weeklyCounts(now), adjusted=strideGymTargetWeeklyCounts(p,now);
  if(spec.plan?.some(k=>!safeAvailable(k)))invariants.push('unsafe');
  if(new Set(spec.plan).size!==spec.plan?.length)invariants.push('duplicate');
  if(spec.plan?.reduce((a,k)=>a+spec.details[k].minutes,0)>mins+.01)invariants.push('duration');
  const info={i,day:schedule[i],kind:spec.kind,reason:spec.reason||null,valid:!!spec.valid,strength,direct,anchor,matchingKind:matchedKind,
    lostComparableAnchor:!!(i>=2&&prior?.anchor&&prior.kind===spec.kind&&safeAvailable(prior.anchor)&&!direct.includes(prior.anchor)),
    priorAnchor:i>=2?prior?.anchor:null,counts:Object.fromEntries(relevant.map(k=>[k,counts[k]||0])),adjusted:Object.fromEntries(relevant.map(k=>[k,adjusted[k]||0]))};
  trace.push(info);
  if(!spec.valid||spec.supplemental||(carry==='miss-second'&&i===1))continue;
  const partial=carry==='partial-second'&&i===1;
  const logs=(partial?strength.slice(0,1):strength).flatMap(k=>{const dose=spec.details[k];const reps=Number(String(dose.reps).match(/^\d+/)?.[0]);return reps?Array.from({length:partial?1:dose.sets},(_,j)=>({k,reps,kg:25,feel:'normal',setNumber:j+1,status:'complete',date:now+5*60000,gym:city})):[]});
  const h={gym:city,originalGym:city,programId:p.id,sessionNumber:i+1,sessionKind:spec.kind,closureKind:partial?'partial':'finished',partial,start:now,end:now+60*60000,feedback:{fatigue:'normal',difficulty:'normal'},logs,originalPrescription:structuredClone(spec.details)};
  d.history.push(h);p.sessions.push(h);
 }
 const x={focus,level,layout,mins,availability:availability.name,restrict,carry,equipment,trace};
 cases.push(x);
}
const schedules=[{name:'steady',days:[7,9,14,16],weekdays:[2,4]},{name:'early-adjacent',days:[6,7,13,14],weekdays:[1,2]},{name:'late-adjacent',days:[10,11,17,18],weekdays:[5,6]},{name:'early-spread',days:[6,10,13,17],weekdays:[1,5]},{name:'long-break',days:[13,16,20,23],weekdays:[1,4]}];
for(const f of ['glutes','lower','chest','back','shoulders'])for(const lv of (globalThis.__STRIDE_TRAJECTORY_QUICK?['regular']:['beginner','regular','advanced']))for(const l of ['auto'])for(const m of (globalThis.__STRIDE_TRAJECTORY_QUICK?[60]:[45,60,75]))for(const a of schedules)for(const r of ['none','lower','knee','overhead'])for(const c of ['complete','partial-second','miss-second'])for(const e of ['confirmed','limited'])run(f,lv,l,m,a,r,c,e);
Date=original;
const counts={};
for(const x of cases){
 const k=[x.focus,x.availability,x.restrict,x.carry].join('|');
 const o=counts[k]??={cases:0,planned:0,invalid:0,loss:0,noDirect:0};o.cases++;
 for(const t of x.trace.slice(2)){if(t.valid)o.planned++;else o.invalid++;if(t.lostComparableAnchor)o.loss++;if(t.valid&&t.matchingKind&&t.strength.length&&!t.direct.length)o.noDirect++;}
}
const witness=cases.filter(x=>x.restrict==='none'&&x.layout==='auto'&&x.level==='regular'&&x.availability==='early-adjacent'&&x.carry==='complete'&&x.equipment==='confirmed'&&x.mins===60);
return {cycles:cases.length,slots:cases.length*6,native,violations:Object.fromEntries([...new Set(invariants)].map(k=>[k,invariants.filter(i=>i===k).length])),counts,witness,
missingWitness:cases.filter(x=>x.restrict==='none'&&x.carry==='complete'&&x.layout==='auto'&&x.trace.slice(2).some(t=>t.valid&&t.matchingKind&&t.strength.length&&!t.direct.length)).slice(0,10)};}).toString()+")()");
 assert.deepEqual(failures,[]);
 assert.equal(report.cycles,process.env.STRIDE_TRAJECTORY_QUICK==='1'?600:5400);
 assert.equal(report.slots,report.cycles*6);
 assert.deepEqual(report.violations,{});
 assert.equal(report.native.length,5,'5 current-slot Parcours button paths');
 report.sourceHash=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex');
 report.exceptions=failures;
 console.log(JSON.stringify(report));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1});
