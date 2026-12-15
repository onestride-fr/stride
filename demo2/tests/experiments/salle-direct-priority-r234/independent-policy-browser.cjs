'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn((process.env.STRIDE_CHROMIUM || 'chromium'),['--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=19281','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:19281/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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

 const rows=await ev("(" + (async function(mode){
 const RealDate=Date,day=864e5,t0=RealDate.UTC(2026,1,3,18);
 let now=t0;
 window.Date=class FixtureDate extends RealDate{
  constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}
 };
 const list=['glutes','legs','chest','back','shoulders'];
 const goals={glutes:['glutes'],legs:['glutes','quads','hamstrings','adductors','calves'],chest:['chest'],back:['back'],shoulders:['shoulders']};
 const out=[],alerts=[];
 window.OneStrideAccount={queue(){}};window.confirm=()=>true;window.alert=s=>{alerts.push(String(s));};
 const pause=ms=>new Promise(ok=>setTimeout(ok,ms));
 const state=()=>JSON.stringify([d.program,d.history,d.active]);
 const active=()=>d.active;
 const docSel=s=>document.querySelector(s);
 const click=s=>{const el=docSel(s);if(!el)throw Error('Missing selector: '+s+' page '+page+' current '+(active()?.plan?.[active()?.i]||'—'));el.click();return el;};
 const btnFind=(dlg,label)=>[...document.querySelectorAll(dlg+' button')].find(x=>x.textContent.trim().startsWith(label));
 const awaitUI=async selector=>{
  for(let i=0;i<200;i++){const element=docSel(selector);if(element)return element;await pause(10);}
  throw Error('Timed out '+selector);
 };
 const require=(v,m)=>{if(!v)throw Error(m)};
 const isDirect=(g,k)=>!isTimed(k)&&goals[g].includes(muscleFor(k));
 const prepare=(f,m,days,spot)=>{
  const id='fictif-'+f+'-'+spot,venue='Salle synthétique '+f;
  const p={id,name:'Cycle fictif',focus:f,secondary:['balanced'],frequency:2,strideWeekdays:[2,4],weeks:8,completed:0,total:16,created:t0-day,started:t0-day,sessions:[],changes:[]};
  const known=['press','row','leg','hip','bike','lat','shoulder','ham','calf','pec','legext','curl','tri','pal','rear','abduct','incline','kick','dead','eq_bench','eq_mat','kbgoblet','eq_kettlebell'];
  const present=f==='glutes'?known:[...Object.keys(E),...equipmentCatalog.map(x=>'eq_'+x[0])];
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:f,secondary:p.secondary,level:'regular',preferredFrequency:2,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:m,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
  profiles.items={[id]:{name:d.name,data:d}};profiles.current=id;gyms[venue]={present,absent:[]};return p;
 };
 function perform(){
  const a=active();if(!a||a.i>=a.plan.length)return false;
  const k=a.plan[a.i];
  if(a.rest){click('button[onclick="strideFinishExerciseRest(d.active)"]');return true;}
  if(document.getElementById('strideCardioAction')){
   if(!a.cardioTimer)click('#strideCardioAction');
   if(!a.cardioTimer)throw Error('No timed start '+k);
   now=Math.max(now+1500,a.cardioTimer.end+1000);strideUpdateCardioAction();click('#strideCardioAction');return true;
  }
  const dose=a.prescription[k],rep=docSel('#reps'),kg=docSel('#kg'),feel=docSel('#feel');
  if(rep){rep.value=(dose.reps||'9').match(/\d+/)?.[0]||'9';rep.dispatchEvent(new Event('input',{bubbles:true}));}
  if(kg){kg.value=k==='kbgoblet'?'8':'30';kg.dispatchEvent(new Event('input',{bubbles:true}));}
  if(feel)feel.value='normal';
  click('#strideWorkSetAction');now+=45000;return true;
 }
 function finish(){
  let i=0;while(i++<200&&perform()){}
  require(i<200,'Unexpected native series loop');
  click('button[onclick="finish()"]');
  click('#feedbackdialog button[onclick="commitFeedback()"]');
  return d.history.at(-1);
 }
 async function startFromHome(m,expect){
  show('home');docSel('#duration').value=String(m);
  click('button[onclick="start()"]');
  for(let i=0;i<200;i++){
   if(active()){require(expect,'Session unexpectedly launched');return 'active';}
   if(docSel('#launchadvice[open]')){require(!expect,'Session unexpectedly blocked');return 'advice';}
   await pause(10);
  }
  throw Error('No launch/advice (page '+page+' and alerts '+JSON.stringify(alerts)+')');
 }
 function preview(m,p){
  show('journey');
  const menu=docSel('#duration');if(menu)menu.value=String(m);
  const expected=strideRouteProgramAt(p,p.completed,m);
  const before=state();
  click('button[onclick="strideUpcomingSession()"]');
  const dlg=docSel('#strideUpcomingSession[open]');
  require(dlg&&before===state(),'Native preview missing or mutating state');
  const shown=expected.valid?expected.plan.every(k=>dlg.textContent.includes(strideRouteExerciseName(k))):dlg.textContent.includes(expected.warnings[0]);
  require(shown,'Native current-slot preview differs from exact prescription '+expected.kind+' '+JSON.stringify(expected.plan));
  const take={rows:dlg.querySelectorAll('.stride-route-preview-row').length,warnings:expected.warnings,content:dlg.textContent.slice(0,320),plan:expected.plan,valid:expected.valid,reason:expected.reason||null,alternative:!!expected.alternative?.supplemental};
  const close=btnFind('#strideUpcomingSession','Fermer');require(close,'No close button');close.click();return take;
 }
 try{

 if(mode==='policy-base'||mode==='policy-candidate'){
  const candidate=mode==='policy-candidate', results={};
  const getButtons=()=>[...document.querySelectorAll('#launchadvice[open] button')].map(e=>e.textContent.trim());
  const close=()=>btnFind('#launchadvice','Fermer').click();
  const normalized=q=>({valid:q.valid,reason:q.reason,plan:q.plan,kind:q.kind,advice:!!q.alternative,detail:Object.fromEntries(Object.entries(q.details).map(([k,r])=>[k,[r.sets,r.rest,r.reps]]))});
  const snapshot=()=>JSON.stringify([d.program,d.history,d.active]);
  const unchanged=(before,corner)=>require(snapshot()===before,'Unexpected programme/journal/active mutation in '+corner);
  for(const [focus,m,trajectory] of [['glutes',45,[0,2,4,6]],['chest',60,[0,2,6,7]]]){
   now=t0;
   const p=prepare(focus,m,trajectory,'independent');
   const entry=[];
   for(let i=0;i<trajectory.length;i++){
    now=t0+day*trajectory[i];if(i===2)p.strideWeekdays=focus==='glutes'?[1,6]:[1,2];
    const before=snapshot(),pv=preview(m,p),direct=pv.plan.filter(k=>isDirect(focus,k));
    if(pv.valid){
     await startFromHome(m,true);
     const originalPlan=[...active().plan];require(JSON.stringify(originalPlan)===JSON.stringify(pv.plan),'Native preview/start divergence');
     const h=finish();
     require(h?.closureKind==='finished'&&p.completed===i+1,'Expected normal native active completion');
     entry.push({i,completed:p.completed,valid:true,direct,plan:originalPlan});
     if(!candidate&&!direct.length)break;
    }else{
     require(candidate&&pv.reason==='priority_unavailable','Unexpected invalid precondition');
     const diagnostic=normalized(strideRouteProgramAt(p,p.completed,m));
     const originalBefore=JSON.stringify(JSON.parse(before)[1]);
     const attempts=[];
     for(let j=0;j<3;j++){
      await startFromHome(m,false);const buttons=getButtons();attempts.push(buttons);
      require(!buttons.some(b=>b.includes('Continuer ma séance')),'Previously hard hold now offers safe user choice; investigate');
      require(buttons.some(b=>b.startsWith('Suivre le conseil')),'Independent recovery absent');
      unchanged(before,'same-slot open');close();unchanged(before,'declined advice');
     }
     require(originalBefore===JSON.stringify(d.history),'Older journals changed');
     entry.push({i,completed:p.completed,valid:false,prior:diagnostic,attempts,continueVisible:false,unchanged:true});break;
    }
   }
   require(candidate?!entry.at(-1).valid:entry.at(-1).valid&&!entry.at(-1).direct.length,'Counterexample not reached '+focus);
   results[focus]=entry;
  }
  now=t0;let p=prepare('chest',60,[],'fatigue');
  d.readiness=[{day:localDay(now),sleep:4,sleepQuality:'poor',stress:'high',energy:'low',soreness:'high',symptoms:'no'}];
  require(readinessState().level==='low','No injected usual fatigue');
  const fp=coachPrescription(60,p),fc=strideTrainingChoice(fp,60,p);

  require(fp.reason!=='priority_unavailable','Usual fatigue converted to priority hold');
  const fatBefore=snapshot();
  await startFromHome(60,fp.valid&&!fc);
  const fatigueButtons=getButtons(),cont=btnFind('#launchadvice','Je me sens bien');
  if(fc){require(cont,'Legitimate fatigue fallback absent');cont.click();}
  else if(!fp.valid){require(fatigueButtons.length,'No legacy fatigue feedback');close();}
  if(fc||fp.valid)await awaitUI('.routeprogress');
  results.fatigue={advice:fp.reason,choice:!!fc,available:!!active(),buttons:fatigueButtons,plan:active()?[...active().plan]:[],normalHistoryUntouched:JSON.stringify(JSON.parse(fatBefore)[1])===JSON.stringify(d.history)};

  now=t0;p=prepare('chest',60,[],'event');
  p.secondary=['balanced','endurance'];d.secondary=p.secondary;p.eventDate=localDay(now);
  require(eventContext(p).stage==='event','Missing event-day fixture');
  const eventBefore=snapshot(),ep=coachPrescription(60,p),ec=strideTrainingChoice(ep,60,p);
  require(ep.reason==='event_day'&&ec?.valid,'Expected pre-existing legitimate choice on event day');
  await startFromHome(60,false);
  const eventButtons=getButtons(),eventAction=btnFind('#launchadvice','Je me sens bien');require(eventAction,'Event-day opt-in missing');eventAction.click();
  await awaitUI('.routeprogress');require(active()&&!active().supplemental,'Event-day override failed to start ordinary adapted session');
  results.eventChoice={advice:ep.reason,buttons:eventButtons,plan:[...active().plan],normalHistoryUntouched:JSON.stringify(JSON.parse(eventBefore)[1])===JSON.stringify(d.history)};
  now=t0;p=prepare('chest',60,[],'safety');
  d.readiness=[{day:localDay(now),sleep:4,sleepQuality:'poor',stress:'high',energy:'low',soreness:'high',symptoms:'yes'}];
  require(readinessState().level==='stop','No injected explicit safety stop');const safetyBefore=snapshot();
  await startFromHome(60,false);
  const safetyButtons=getButtons();require(!safetyButtons.some(b=>b.includes('Continuer ma séance')),'Unsafe override');
  unchanged(safetyBefore,'safety');close();results.safety={state:readinessState().level,buttons:safetyButtons,preserved:true};
  results.outOfScope=[];
  for(const [focus,n,secondary,level] of [['chest',3,['balanced'],'regular'],['glutes',4,['muscle'],'advanced'],['back',3,['shoulders'],'regular'],['shoulders',2,['chest'],'regular'],['legs',2,['glutes'],'regular'],['upper',2,['glutes'],'regular'],['glutes',2,['balanced'],'beginner']]){
   const f=focus==='upper'?'chest':focus;p=prepare(f,60,[],'scope');
   p.focus=focus;d.focus=focus;p.secondary=secondary;d.secondary=secondary;p.frequency=n;p.total=8*n;d.preferredFrequency=n;d.level=level;p.strideWeekdays=n===2?[2,4]:n===3?[2,4,6]:[1,2,4,6];
   const before=snapshot(),specs=Array.from({length:n},(_,i)=>normalized(strideRouteProgramAt(p,i,60)));
   require(specs.every(x=>x.reason!=='priority_unavailable'),'Scope regressed '+focus);
   unchanged(before,'scope preview');
   results.outOfScope.push({focus,n,secondary,level,specs});
  }
  results.dates='simulated, workouts completed through native controls';
  return [results];
 }
 if(mode==='controls'){
  for(const f of ['chest','back','shoulders','glutes']){
   now=t0;const p=prepare(f,60,[],'controls');
   const k=Object.keys(E).filter(x=>isDirect(f,x));
   require(k.length,'No direct exercise definitions');
   const unsafe=()=>k.every(x=>!safeAvailable(x));
   const box=d.gym;
   const initial=state();
   d.coachScreen='review';const safety=strideRouteProgramAt(p,p.completed,60);
   require(!safety.valid&&safety.reason!=='priority_unavailable','Priority fallback superseded the safety block');d.coachScreen='none';
   const saved=gyms[box].present;
   gyms[box].present=saved.filter(x=>!k.includes(x));gyms[box].absent=k;
   require(unsafe(),'Absent equipment fixture omitted a direct exercise');
   const absent=preview(60,p);
   require(!absent.valid&&absent.reason==='priority_unavailable'&&absent.warnings[0].includes('confirmé et compatible'),'Missing direct equipment was not explained');
   await startFromHome(60,false);require(docSel('#launchadvice[open]').textContent.includes(absent.warnings[0])&&state()===initial,'Equipment hold mutated programme/history');
   btnFind('#launchadvice','Fermer').click();
   gyms[box].present=saved;gyms[box].absent=[];d.painExcluded=k;
   const restricted=strideRouteProgramAt(p,p.completed,60);
   require(restricted.reason!=='priority_unavailable'&&restricted.plan.every(x=>!k.includes(x)),'Restriction did not take precedence');
   d.painExcluded=[];
   await startFromHome(60,true);const before=state();const open=active();
   show('home');await start();
   require(open===active()&&JSON.stringify([d.program,d.history,d.active])===before,'Resume modified existing session/history');
   finish();
   out.push({f,missingEquipment:absent.reason,safetyUntouched:true,restrictedDirect:false,activeResumeUnchanged:true,finished:p.completed});
  }
  return out;
 }
 for(const f of list){
  const m=f==='glutes'?45:60, days=mode==='ordinary'?[0,2,7,9]:f==='glutes'?[0,2,4,6]:f==='shoulders'?[0,2,6]:[0,2,6,7];
  const p=prepare(f,m,days,'compact');
  for(let i=0;i<days.length;i++){
   now=t0+days[i]*day;
   if(i===2&&mode!=='ordinary')p.strideWeekdays=f==='glutes'?[1,6]:[1,2];
   const before=state(),pv=preview(m,p),direct=pv.plan.filter(k=>isDirect(f,k)),priorCount=p.completed;
   if(pv.valid){
    await startFromHome(m,true);const plan=[...active().plan];require(JSON.stringify(plan)===JSON.stringify(pv.plan),'Native launch diverges from preview in same context');
    require(plan.every(k=>safeAvailable(k)),'Native launch selected restricted movement');
    const workout=finish();require(workout?.closureKind==='finished'&&p.completed===priorCount+1,'Expected finished programme session advancing one slot');
    out.push({f,i,day:days[i],status:'started',direct,pv,journal:workout.closureKind,completed:p.completed});
    continue;
   }
   require((mode==='candidate'&&f==='glutes'||mode==='broader'&&f!=='legs')&&pv.reason==='priority_unavailable','Unexpected baseline/control blocked '+JSON.stringify({f,i,pv}));
   require(pv.alternative&&before===state(),'Current slot changed or no supplemental option');
   await startFromHome(m,false);let advice=docSel('#launchadvice[open]');
   require(advice.textContent.includes(pv.warnings[0]),'Hold warning has preview/launch discrepancy');
   require(before===state(),'Held priority launch changed programme or history');
   const decline=btnFind('#launchadvice','Fermer');require(decline,'No decline action');decline.click();
   require(before===state()&&!active(),'Declining changed state or launched exercise');
   await startFromHome(m,false);
   const suppl=btnFind('#launchadvice','Suivre le conseil');require(suppl,'No optional supplemental action');suppl.click();
   await awaitUI('#strideCardioAction');require(active()?.supplemental,'Supplemental started as normal session');
   const originalBefore=JSON.stringify(d.history),h=finish();
   require(h.supplemental&&h.closureKind==='finished'&&p.completed===priorCount,'Supplement advanced programme or was not recorded');
   require(JSON.stringify(d.history.slice(0,-1))===originalBefore,'Supplement changed prior history');
   const still=preview(m,p);
   require(!still.valid&&still.reason==='priority_unavailable'||still.valid&&still.plan.some(k=>isDirect(f,k)),
     'Current-slot recheck is neither a hold nor restored work');
   // A workout takes time: an old set can legitimately leave the rolling
   // ledger during the optional activity. The program slot must not move.
   p.strideWeekdays=[2,4];
   const next=Array.from({length:15},(_,offset)=>({offset,spec:coachPrescription(m,p,now+offset*day)}))
    .find(x=>x.spec.valid&&x.spec.plan.some(k=>isDirect(f,k)));
   require(next,'Held slot never became feasible after the dates changed');
   now+=next.offset*day;const resumed=preview(m,p);
   require(resumed.valid&&resumed.plan.some(k=>isDirect(f,k))&&p.completed===priorCount,'Held programme restart is not same slot');
   await startFromHome(m,true);require(JSON.stringify(active().plan)===JSON.stringify(resumed.plan),'Reverted retry launch / preview consistency');
   const retried=finish();require(p.completed===priorCount+1&&retried.closureKind==='finished'&&!retried.supplemental,'Same held programme slot did not finish normally');
   out.push({f,i,day:days[i],status:'held-then-retried',pv,declineUnchanged:true,supplementalUnadvanced:true,retainedSlot:priorCount,after:p.completed,retryOffsetDays:next.offset,retriedDirect:resumed.plan.filter(k=>isDirect(f,k)),resumed,alerts:alerts.slice()});break;
  }
 }
 return out;
 }finally{window.Date=RealDate;}
}).toString() + ")(" + JSON.stringify(['candidate','broader','ordinary','controls','policy-base','policy-candidate'].includes(process.env.STRIDE_CASE)?process.env.STRIDE_CASE:'baseline') + ")");
 if(process.env.STRIDE_CASE.startsWith('policy-')){assert.equal(rows.length,1);assert.deepEqual(failures,[]);console.log(JSON.stringify({sourceHash:require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'),mode:process.env.STRIDE_CASE,rows},null,2));return;}
 if(process.env.STRIDE_CASE==='controls'){assert.equal(rows.length,4);assert.deepEqual(failures,[]);console.log(JSON.stringify({rows},null,2));return;}
 const tail=Object.fromEntries(['glutes','legs','chest','back','shoulders'].map(f=>[f, rows.filter(x=>x.f===f).at(-1)]));
 assert(Object.values(tail).every(Boolean),'Five distinct native trajectories expected');
 if(process.env.STRIDE_CASE==='candidate') {
  assert.equal(tail.glutes.status,'held-then-retried','Glute-only candidate must exercise actual hold branch');
  assert.equal(tail.glutes.retainedSlot,3);
  assert.equal(tail.glutes.after,4);
 }
 if(process.env.STRIDE_CASE==='baseline')for(const f of ['glutes','chest','back','shoulders']) {
  assert.equal(tail[f].status,'started','Exact control must remain observably negative');
  assert.deepEqual(tail[f].direct,[],'Exact control test must find the priority-free witness');
 }
 if(process.env.STRIDE_CASE==='broader')for(const f of Object.keys(tail)) {
  assert(tail[f].status==='held-then-retried'||tail[f].direct?.length,'Priority silently omitted: '+f);
 }
 if(process.env.STRIDE_CASE==='ordinary')assert(rows.every(r=>r.status==='started'&&r.direct.length),'False warning on conventional rhythm');
 assert(tail.legs.direct.includes('leg'),'Public legs goal must keep meaningful direct work in this fixture');
 for(const x of failures) console.error(x);
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({sourceHash:require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'),mode:process.env.STRIDE_CASE,rows},null,2));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true});}
})()
.catch(err=>{console.error(err);process.exitCode=1;});

