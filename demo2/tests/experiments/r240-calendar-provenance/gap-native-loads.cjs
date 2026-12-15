'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const [dir,file,pacer]=process.argv.slice(2),root=path.resolve(dir);
const mockHost='localhost';
const fixture=JSON.parse(fs.readFileSync(file,'utf8'));
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const mockOrigin='http://'+mockHost+':'+srv.address().port;
 const child=spawn((process.env.STRIDE_CHROMIUM || 'chromium'),['--no-sandbox','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1','--disable-dev-shm-usage','--remote-debugging-port=19875','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:19875/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
 const ws=new WebSocket(tab.webSocketDebuggerUrl);require('node:events').setMaxListeners(0,ws);await new Promise(r=>ws.onopen=r);
 let idx=0;const ask=(method,params={})=>new Promise((resolve,reject)=>{const id=++idx;const f=e=>{const m=JSON.parse(e.data);if(m.id!==id)return;ws.removeEventListener('message',f);m.error?reject(m.error):resolve(m.result)};ws.addEventListener('message',f);ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{let e=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(e.exceptionDetails)throw new Error(JSON.stringify(e.exceptionDetails));return e.result.value};
 await ask('Page.enable');await ask('Runtime.enable');
 const failures=[];ws.onmessage=(e)=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')failures.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};


 await ask('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
 ws.addEventListener('message',async evt=>{
  const m=JSON.parse(evt.data);if(m.method!=='Fetch.requestPaused')return;
  const {requestId,request}=m.params,u=new URL(request.url);
  await ask(u.hostname===mockHost?'Fetch.continueRequest':'Fetch.failRequest',u.hostname===mockHost?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(()=>{});
 });

 if(pacer)await ask('Emulation.setCPUThrottlingRate',{rate:Number(pacer)});
 await ask('Emulation.setTimezoneOverride',{timezoneId:'Europe/Paris'});
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await ask('Page.navigate',{url:mockOrigin});
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' && typeof strideHomePreview==='function'"))break;await sleep(100)}


 let verified;
 for(let i=0;i<120;i++){verified=await ev("navigator.serviceWorker?.controller && caches.keys()");if(verified?.length)break;await sleep(100);}
 assert(verified.some(v=>v.includes(process.env.STRIDE_CACHE_EXPECT||'1.0.187-r240')),'Pinned SW not controlling loopback Demo');
 assert.equal(await ev('location.hostname'),mockHost);
 assert.equal(await ev('isSecureContext'),true);
 const digest=await ev("(async()=>{const r=await caches.match('./index.html');const b=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')})()");
 assert.equal(digest,require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'));
 const rows=await ev('('+ (async function(fixtures){
 const RealDate=Date,day=864e5,t0=+new RealDate(2026,fixtures[0].dst?2:1,fixtures[0].dst?9:16,19);
 const moveLocal=(base,n)=>{const x=new RealDate(base);x.setDate(x.getDate()+n);return +x;};
 let now=t0;
 window.Date=class FixtureDate extends RealDate{
  constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}
 };
 const venue='Salle fictive',results=[],alerts=[];
 window.OneStrideAccount={queue(){}};window.confirm=()=>true;window.alert=s=>alerts.push(String(s));
 const upper=['press','incline','dbpress','pec','cablepress','shoulder','dbshoulder'];
 const noRow=['row','dbrow','lowrow','lat','pulley','pullup','assistpull'];
 const present=['bike','press','row','leg','hip','lat','shoulder','ham','calf','pec','legext','curl','tri','pal','rear','abduct','incline','kick','dead','eq_bench','eq_mat','kbgoblet','eq_kettlebell','dbpress','dbrow','glutebridge','lowrow','cablelatbar','cablefly'];
 const insist=(x,m)=>{if(!x)throw Error(m)};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const click=sel=>{const b=document.querySelector(sel);insist(b,'Missing '+sel+' for '+page+' '+d.active?.i);b.click();return b;};
 const rounds=(days)=>Array.from({length:8},(_,w)=>days.map(d=>w*7+(d+6)%7).sort((a,b)=>a-b).sort((a,b)=>a-b)).flat();
 const snapshot=()=>JSON.stringify([d.program,d.history,d.active]);
 const sideproof={};
 for(const f of fixtures){
  document.getElementById('launchadvice')?.remove();
  const p={id:'force-fictif-'+f.id,name:'Cycle priorité fictif',focus:f.focus,secondary:f.secondary,frequency:f.freq,strideWeekdays:[...f.days],
   weeks:8,completed:0,total:f.freq*8,created:t0-2*day,started:t0-2*day,sessions:[],changes:[]};
  d={name:'Profil fictif Force',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,
   level:f.level,preferredFrequency:f.freq,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:f.mins,readiness:[],strideGymConfirmed:true,
   strideGoalsConfirmed:true,strideResistanceExperience:f.experience||'familiar',program:p};
  profiles.items={force:{name:d.name,data:d}};profiles.current='force';
  const excluded=f.mat==='limited'?['hip','lat','lowrow','ham','pec']:[];
  const base=present;
  gyms[venue]={present:base.filter(k=>!excluded.includes(k)),absent:excluded};
  const dates=rounds(f.days);
  function stagePosition(n){
   now=moveLocal(t0,dates[n]+(n===f.freq*2&&f.drift==='compressed'?-1:0));
   now=Math.max(now,(d.history.at(-1)?.end||0)+2*3600000);
   if(n===16&&f.drift==='compressed'&&d.history.at(-1)?.end>=now)now=d.history.at(-1).end+2*3600000;
   d.painExcluded=n===f.n&&Array.isArray(f.restriction)?f.restriction:[];
   if(n===16&&f.drift==='fatigue'&&d.history.length)d.history.at(-1).feedback={difficulty:'normal',fatigue:'high'};
  }
  for(let n=0;n<f.n;n++){
   stagePosition(n);
   const spec=coachPrescription(f.mins,p,now,{forceCheck:true});
   if(!spec.valid||spec.supplemental)continue;
   const logs=[];for(const k of spec.plan){
    const dose=spec.details[k];
    if(isTimed(k)){logs.push({k,status:'complete',durationSeconds:Math.round(dose.minutes*60),date:now+60000,gym:venue,kg:0,reps:0});continue;}
    const h=String(dose.reps??'').match(/^\s*(\d+)/);
    for(let j=1;j<=dose.sets;j++)logs.push({k,gym:venue,date:now+20*60000,setNumber:j,status:'complete',feel:'normal',kg:k==='press'?30:k==='row'?25:20,reps:h?+h[1]:8});
   }
   const part=f.drift==='part'&&p.completed===15&&!d.history.some(h=>h.partial&&h.sessionNumber===p.completed+1);
   const end=now+Math.max(30,spec.plan.reduce((n,k)=>n+spec.details[k].minutes,0))*60000;
   const record={programId:p.id,sessionNumber:p.completed+1,start:now,end,gym:venue,originalGym:venue,
    plan:spec.plan.slice(),sessionKind:spec.kind,originalPrescription:structuredClone(spec.details),originalPlan:spec.plan.slice(),feedback:{difficulty:'normal',fatigue:'normal'},
    closureKind:part?'interrupted':'finished',...(part?{partial:true}:{}),logs:part?logs.slice(0,3):logs};
   const fresh=strideRuntimeGymStrategy(p);if(fresh)p.strideWeekStrategy=fresh;
   d.history.push(record);p.sessions.push(record);if(!part)p.completed++;
  }
  for(let current=0;current<(f.nativeSlots||1);current++){
  if(f.missAt===current)continue;
  stagePosition(f.n+current);
  if(f.movePriorAt===current)now=moveLocal(now,-1);
  const witness=current===f.witnessAt;
  if(witness&&f.dayMode==='moved')now=moveLocal(now,-1);
  if(witness&&f.dayMode==='tab'){
   now=moveLocal(now,-1);const t=new RealDate(now);t.setHours(23,59,0,0);now=+t;
  }
  if(witness&&f.dayMode==='uncertain')delete d.history.at(-1).start;
  if(witness&&f.dayMode==='missing-witness')delete d.history.at(-1).strideColdScheduleWitnessV1;
  if(f.nativeSlots&&current===0)insist(strideUntouchedProgram(p)&&!p.strideColdFullBodyV1&&d.history.length===0,'Native setup was not an untouched programme');
  if(Array.isArray(f.overrideSecondary)){p.secondary=f.overrideSecondary.slice();d.secondary=p.secondary;}
  if(f.overrideLayout)p.coachSplit=f.overrideLayout;
  if(f.currentFatigue&&d.history.length)d.history.at(-1).feedback={difficulty:'normal',fatigue:'high'};
  if(f.lostStation){gyms[venue].present=gyms[venue].present.filter(k=>k!==f.lostStation);gyms[venue].absent.push(f.lostStation);}
  if(Array.isArray(f.secondaryAtSet)){p.secondary=f.secondaryAtSet.slice();d.secondary=p.secondary;}
  if(!sideproof.level){
   show('home');goalEditor(false);
   const gd=document.querySelector('#goaldialog[open]');
   insist(gd,'Goals editor not open');
   sideproof.level=[...gd.querySelector('#level').options].map(x=>[x.value,x.text]);
   sideproof.priorities=[...gd.querySelector('#focus').options].filter(x=>['balanced','muscle','chest','glutes'].includes(x.value)).map(x=>[x.value,x.text]);
   sideproof.freq=[...gd.querySelector('#preferredfreq').options].find(x=>x.value==='3')?.text;
   gd.close();
  }
  const source=strideRecentAttemptDays('ham',now,2);
  if(f.poison){
   const parts=f.poison.split(':'), sourceId=+parts[1]||0, rec=source[sourceId]?.h, rows=source[sourceId]?.logs;
   insist(rec,'missing source for mutation');
   switch(parts[0]){
    case 'legacy':delete rec.originalGym;break;
    case 'unknownSeriesVenue':delete rows[1].gym;break;
    case 'foreignSeriesVenue':rows[1].gym='Salle étrangère fictive';break;
    case 'unknownSeriesNumber':delete rows[1].setNumber;break;
    case 'duplicateSeriesNumber':rows[1].setNumber=1;break;
    case 'noOriginal':rec.originalPlan=rec.originalPlan.filter(k=>k!=='ham');break;
    case 'noFinal':rec.plan=rec.plan.filter(k=>k!=='ham');break;
    case 'notFinished':delete rec.closureKind;break;
    case 'ambiguous':rec.skipEvents=[{k:'tri',reason:'replacement'}];break;
    case 'inbound':rec.skipEvents=[{k:'tri',replacement:'ham',reason:'not_found'}];break;
    case 'outbound':rec.skipEvents=[{k:'ham',replacement:'tri',reason:'absent'}];break;
    case 'resumeInbound':rec.resumeEvents=[{fromGym:venue,toGym:venue,skipEvents:[{k:'tri',reason:'replacement',replacement:'ham'}]}];break;
    case 'resumeUnknown':rec.resumeEvents=[{fromGym:venue}];break;
    default:throw Error(f.poison);
   }
  }
  const old=snapshot(),i=p.completed;let expected=strideRouteProgramAt(p,i,f.mins);
  if(f.nativeSlots)insist(i===current-(current>f.missAt?1:0),'Unexpected native programme slot');
  if(witness&&!f.stock){
   insist(typeof strideQaColdFullBodyGap==='function','Gap helper not active');
   const gap=strideQaColdFullBodyGap(p,now);
   insist(gap===(f.dayMode==='known'||f.oldMisread===true),'Gap certainty mismatch before preview '+f.dayMode);
   insist(expected.plan.includes('tri')===!gap,'Accessory allocation contradicted gap certainty');
  }
  if(f.i!==undefined)insist(i===f.i,'Fixture differs from matrix; program count '+i+' vs '+f.i);
  const recent=d.history.length;
  show('journey');const menu=document.querySelector('#duration');if(menu)menu.value=String(f.mins);
  click('button[onclick="strideUpcomingSession()"]');
  const dialog=document.querySelector('#strideUpcomingSession[open]');
  insist(dialog&&old===snapshot(),'Opening preview changed synthetic programme/history');
  if(expected.valid)insist(expected.plan.every(k=>dialog.textContent.includes(strideRouteExerciseName(k))),'Preview not showing exact programme');
  const pending=!!expected.qaPendingHam, provisional=dialog.querySelector('[data-stride-priority-provisional]');
  insist(pending===!!provisional,'Incorrect provisional preview');
  let forecasts=0,measure=null;
  if(f.measure){
   const raw=coachPrescription;coachPrescription=(...args)=>{if(args[3]?.curlShadow)forecasts++;return raw(...args)};
   const samples=[];
   for(let j=0;j<20;j++){const begin=performance.now();const reread=strideRouteProgramAt(p,i,f.mins);samples.push(performance.now()-begin);
     insist(JSON.stringify(reread.plan)===JSON.stringify(expected.plan),'Reader emitted different plan');}
   coachPrescription=raw;samples.sort((a,b)=>a-b);
   measure={n:samples.length,forecasts,p50:samples[9],p95:samples[18]};
  }
  const confirmed=expected.plan.filter(k=>exercisePresent(k)), shown=dialog.textContent, nativeRows=dialog.querySelectorAll('.stride-route-preview-row').length;
  dialog.close();
  if(witness&&f.dayMode==='tab'){
   now+=2*60000;
   insist(strideQaColdFullBodyGap(p,now),'Midnight did not reevaluate actual local date');
   expected=strideRouteProgramAt(p,i,f.mins);
   insist(!expected.plan.includes('tri'),'Fresh preview after midnight retained accessory');
  }
  let clickForecasts=0; const original=coachPrescription;
  if(f.measure)coachPrescription=(...args)=>{if(args[3]?.curlShadow)clickForecasts++;return original(...args)};
  show('home');document.querySelector('#duration').value=String(f.mins);click('button[onclick="start()"]');
  for(let j=0;j<175&&!d.active&&!document.querySelector('#launchadvice[open]');j++)await wait(15);
  const advice=document.querySelector('#launchadvice[open]')?.textContent||'';
  if(f.measure)coachPrescription=original;
  if(f.poison&&f.expectStock)insist(!pending&&!advice&&!clickForecasts,'Ambiguous prior generated or checked an offer');
  if(f.choice){
   if(pending)expected=strideRouteOrdered(coachPrescription(f.mins,p,now,{qaCheckHamBeforeLaunch:true}),strideRouteProgramKey(p,f.mins),strideRouteFull(expected));
   insist(expected.priorityAdvisory&&advice.includes('leg curl assis')&&!d.active,'Candidate not offered in native flow '+JSON.stringify({f,advice,active:d.active?.plan,plan:expected.plan}));
   insist(advice.includes(expected.priorityAdvisory.notice)&&old===snapshot(),'Gate changed existing programme/history');
   const independent=f.choice==='independent';
   if(f.changeAfter==='history'){delete strideRecentAttemptDays('ham',now,2)[0].h.originalGym;}
   if(f.changeAfter==='profile'){d.coachRestrictions=['ham'];}
   if(f.changeAfter==='venue'){gyms[venue].present=gyms[venue].present.filter(k=>k!=='ham');gyms[venue].absent.push('ham');}
   if(f.changeAfter==='date'){now=moveLocal(now,1);}
   const held=snapshot();
   click(independent?'[data-stride-priority-independent]':'[data-stride-priority-original]');
   if(f.changeAfter){
    for(let j=0;j<70&&!d.active&&!document.querySelector('#launchadvice[open]');j++)await wait(15);
    insist(!d.active&&held===snapshot()&&document.querySelector('#launchadvice[open]'),'Stale consent launched or modified training');
    results.push({f,i,pending,measure,clickForecasts,staleHeld:true});continue;
   }
   if(independent)expected=expected.priorityAdvisory.alternative;
   for(let j=0;j<175&&!d.active;j++)await wait(15);
  } else insist(!expected.priorityAdvisory,'Unexpected advisories in control');
  const active=d.active;
  if(!active){
   insist(advice||alerts.length,'Invalid empty launch');
   results.push({f,i,expected,notice:advice||alerts.at(-1),stateHeld:old===snapshot()});continue;
  }
  insist(JSON.stringify(active.plan)===JSON.stringify(expected.plan),'Current preview and launch plan differed');
  if(f.nativeSlots&&f.expectCold!=null)insist(!!p.strideColdFullBodyV1===f.expectCold,'Cold plan marker wrong before workout');
  if(f.nativeSlots&&f.expectCold!=null)insist(!!expected.qaColdVolume===f.expectCold,'Native preview selected wrong cold cohort');
  if(f.activeControl){
   const image=JSON.stringify(d.active);
   show('home');await start();
   insist(d.active===active&&image===JSON.stringify(d.active),'Opening a running workout recalculated or mutated it');
  }
  for(const k of active.plan)insist(JSON.stringify(active.prescription[k])===JSON.stringify(expected.details[k]),'Dose differs for '+k);
  // Complete via real workout buttons with fictional payloads; the clock is simulated.
  for(let b=0;b<300&&d.active.i<d.active.plan.length;b++){
   const a=d.active,k=a.plan[a.i];
   if(a.rest){click('button[onclick="strideFinishExerciseRest(d.active)"]');continue;}
   if(document.getElementById('strideCardioAction')){
    if(!a.cardioTimer)click('#strideCardioAction');
    now=Math.max(now+1500,a.cardioTimer.end+1000);strideUpdateCardioAction();click('#strideCardioAction');continue;
   }
   const rep=document.querySelector('#reps'),kg=document.querySelector('#kg'),feel=document.querySelector('#feel');
   if(rep){rep.value=(String(a.prescription[k].reps||'9').match(/\d+/)?.[0]||'9');rep.dispatchEvent(new Event('input',{bubbles:true}));}
   if(kg){kg.value=k==='press'?'30':k==='row'?'25':'20';kg.dispatchEvent(new Event('input',{bubbles:true}));}
   if(feel)feel.value='normal';click('#strideWorkSetAction');now+=45000;
  }
  insist(d.active.i===d.active.plan.length,'Timed/session progression did not terminate');
  click('button[onclick="finish()"]');
  const nativeFormat=Intl.DateTimeFormat;
  if(f.changeZoneAtFinish===current)Intl.DateTimeFormat=function(...args){const result=new nativeFormat(...args);const old=result.resolvedOptions.bind(result);result.resolvedOptions=()=>({...old(),timeZone:'America/New_York'});return result;};
  try{click('#feedbackdialog button[onclick="commitFeedback()"]');}finally{Intl.DateTimeFormat=nativeFormat;}
  if(f.changeZoneAtFinish===current)insist(!d.history.at(-1).strideColdScheduleWitnessV1,'Cross-zone closure retained unsupported calendar evidence');
  const h=d.history.at(-1);
  insist(d.history.length===recent+1&&!d.active,'Journal not advanced once');
  insist(p.completed===i+(expected.supplemental?0:1),'Workout advanced the programme incorrectly');
  let following=null;
  if(f.followup){
   stagePosition(f.n+1);
   const p2=p.completed,before=snapshot(),spec=strideRouteProgramAt(p,p2,f.mins);
   show('journey');const menu2=document.querySelector('#duration');if(menu2)menu2.value=String(f.mins);
   click('button[onclick="strideUpcomingSession()"]');const m2=document.querySelector('#strideUpcomingSession[open]');
   insist(spec.valid&&['press','row','leg','ham'].every(k=>spec.plan.includes(k))&&spec.plan.every(k=>m2.textContent.includes(strideRouteExerciseName(k)))&&snapshot()===before,'Next current-slot preview lost anchor or changed persisted data');
   m2.close(); following={kind:spec.kind,keys:spec.plan,doses:spec.details,slot:p2};
  }
  results.push({f,i,witness,gapIfWitness:witness&&(typeof strideQaColdFullBodyGap==='function')?strideQaColdFullBodyGap({...p,completed:i},active.start):null,pending,measure,clickForecasts,originalGym:h.originalGym,names:expected.plan.map(k=>[k,strideRouteExerciseName(k)]),closedWitness:h.strideColdScheduleWitnessV1||null,confirmedLoads:h.logs.filter(z=>!isTimed(z.k)).map(z=>[z.k,z.setNumber,z.kg,z.reps]),expected,confirmed,following,shown:shown.slice(0,380),nativeRows,finished:{kind:h?.sessionKind,closure:h?.closureKind,sets:h?.logs.length,slot:p.completed}});
  }
 }
 return {sideproof,results};
}).toString()+')('+JSON.stringify(fixture)+')');
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({version:digest,cache:verified,...rows},null,2));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1;});


