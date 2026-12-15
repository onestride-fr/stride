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
 function finish(fatigue){
  let i=0;while(i++<200&&perform()){}
  require(i<200,'Unexpected native series loop');
  click('button[onclick="finish()"]');
  if(fatigue)docSel('#ff').value=fatigue;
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
  if(expected.priorityAdvisory)require(dlg.querySelector('[data-stride-priority-preview]')?.textContent===expected.priorityAdvisory.notice,'Missing identical preview notice');
  require(shown,'Native current-slot preview differs from exact prescription '+expected.kind+' '+JSON.stringify(expected.plan));
  const take={rows:dlg.querySelectorAll('.stride-route-preview-row').length,warnings:expected.warnings,content:dlg.textContent.slice(0,320),plan:expected.plan,valid:expected.valid,reason:expected.reason||null,alternative:!!expected.priorityAdvisory?.alternative?.supplemental,advice:expected.priorityAdvisory?.notice||null};
  const close=btnFind('#strideUpcomingSession','Fermer');require(close,'No close button');close.click();return take;
 }
 try{
 if(mode==='other'){
  for(const f of ['chest','back','shoulders','glutes']){
   const p=prepare(f,60,[],'other');
   now=t0;await startFromHome(60,true);
   const completed=finish('high'); require(completed.feedback.fatigue==='high','Fixture fatigue not committed');
   now=t0+day;
   const tiredPlan=coachPrescription(60,p,now);
   require(!tiredPlan.priorityAdvisory,'Fatigue superseded by priority');
   p.frequency=3;p.strideWeekdays=[2,4,6];p.total=24;
   const many=coachPrescription(60,p,now+7*day);
   require(!many.priorityAdvisory,'3-day plan entered 2-day advisory');
   out.push({f,tired:{valid:tiredPlan.valid,plan:tiredPlan.plan,reason:tiredPlan.reason??null,warnings:tiredPlan.warnings},
      many:{valid:many.valid,plan:many.plan,reason:many.reason??null,warnings:many.warnings}});
  }
  return out;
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
   require(!absent.advice&&absent.plan.every(x=>!k.includes(x)),'Equipment absence exposed priority-open path');
   gyms[box].present=saved;gyms[box].absent=[];d.painExcluded=k;
   const restricted=strideRouteProgramAt(p,p.completed,60);
   require(restricted.reason!=='priority_unavailable'&&restricted.plan.every(x=>!k.includes(x)),'Restriction did not take precedence');
   d.painExcluded=[];
   await startFromHome(60,true);const before=state();const open=active();
   show('home');await start();
   require(open===active()&&JSON.stringify([d.program,d.history,d.active])===before,'Resume modified existing session/history');
   finish();
   out.push({f,missingEquipmentPreservesBaseline:!absent.advice,safetyUntouched:true,restrictedDirect:false,activeResumeUnchanged:true,finished:p.completed});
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
   if(pv.valid&&pv.advice){
    require(!direct.length&&pv.alternative,'Advice must preserve original and expose optional recovery');
    await startFromHome(m,false);
    let dialog=docSel('#launchadvice[open]');
    require(dialog.querySelector('[data-stride-priority-advice]')?.textContent===pv.advice,'Different preview and launch advice');
    require(before===state(),'Dialog changed state');
    click('[data-stride-priority-close]');require(before===state()&&!active(),'Close changed state');
    await startFromHome(m,false);
    require(docSel('#launchadvice[open] [data-stride-priority-original]'),'Reopen lost original launch (loop bug)');
    const history=JSON.stringify(d.history);
    if(mode==='drift'){
     d.coachScreen='review';
     click('[data-stride-priority-original]');
     await awaitUI('#launchadvice[open]');
     require(!active()&&before===state()&&!docSel('[data-stride-priority-original]'),'Stale consent bypassed safety');
     btnFind('#launchadvice','Fermer').click();
     out.push({f,i,status:'safety-after-dialog',direct,pv,slotBefore:priorCount,slotAfter:p.completed,closedAndReopened:true});
    }else if(mode==='independent'){
     click('[data-stride-priority-independent]');await awaitUI('#strideCardioAction');
     require(active()?.supplemental,'Recovery was not independent');
     const rec=finish();
     require(rec.supplemental&&rec.closureKind==='finished'&&p.completed===priorCount&&JSON.stringify(d.history.slice(0,-1))===history,'Recovery advanced a slot or changed prior records');
     out.push({f,i,status:'independent-finished',direct,pv,slotBefore:priorCount,slotAfter:p.completed,closedAndReopened:true});
    }else{
     click('[data-stride-priority-original]');
     for(let tries=0;tries<100&&!active();tries++)await pause(10);
     require(active()&&!active().supplemental&&JSON.stringify(active().plan)===JSON.stringify(pv.plan),'Choice did not execute exact ordinary dose/plan');
     const ordinary=finish();
     require(!ordinary.supplemental&&ordinary.closureKind==='finished'&&p.completed===priorCount+1&&JSON.stringify(d.history.slice(0,-1))===history,'Original did not count normally or changed prior records');
     require(JSON.stringify(ordinary.originalPlan)===JSON.stringify(pv.plan)&&ordinary.coachNotes.includes(pv.advice),'Journal false prescription or missing faithful warning');
     out.push({f,i,status:'acknowledged-original',direct,pv,slotBefore:priorCount,slotAfter:p.completed,closedAndReopened:true});
    }
    break;
   }
   if(pv.valid){
    await startFromHome(m,true);const plan=[...active().plan];require(JSON.stringify(plan)===JSON.stringify(pv.plan),'Native launch diverges from preview in same context');
    require(plan.every(k=>safeAvailable(k)),'Native launch selected restricted movement');
    const workout=finish();require(workout?.closureKind==='finished'&&p.completed===priorCount+1,'Expected finished programme session advancing one slot');
    out.push({f,i,day:days[i],status:'started',direct,pv,journal:workout.closureKind,completed:p.completed});
    continue;
   }
   throw Error('Unexpected block '+JSON.stringify({f,i,pv}));
  }
 }
 return out;
 }finally{window.Date=RealDate;}
}).toString() + ")(" + JSON.stringify(['original','independent','ordinary','controls','other','drift'].includes(process.env.STRIDE_CASE)?process.env.STRIDE_CASE:'baseline') + ")");
 if(['controls','other'].includes(process.env.STRIDE_CASE)){assert.equal(rows.length,4);assert.deepEqual(failures,[]);console.log(JSON.stringify({rows},null,2));return;}
 const tail=Object.fromEntries(['glutes','legs','chest','back','shoulders'].map(f=>[f, rows.filter(x=>x.f===f).at(-1)]));
 assert(Object.values(tail).every(Boolean),'Five distinct native trajectories expected');
 if(['original','independent','drift'].includes(process.env.STRIDE_CASE))for(const f of ['glutes','chest','back','shoulders'])
  assert.equal(tail[f].status,process.env.STRIDE_CASE==='original'?'acknowledged-original':process.env.STRIDE_CASE==='drift'?'safety-after-dialog':'independent-finished');
 if(process.env.STRIDE_CASE==='baseline')for(const f of ['glutes','chest','back','shoulders']){
  assert.equal(tail[f].status,'started');assert.deepEqual(tail[f].direct,[]);
 }
 if(process.env.STRIDE_CASE==='ordinary')assert(rows.every(r=>r.status==='started'&&r.direct.length),'False warning on conventional rhythm');
 assert(tail.legs.direct.includes('leg'),'Public legs goal must keep meaningful direct work in this fixture');
 for(const x of failures) console.error(x);
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({sourceHash:require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'),mode:process.env.STRIDE_CASE,rows},null,2));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true});}
})()
.catch(err=>{console.error(err);process.exitCode=1;});


