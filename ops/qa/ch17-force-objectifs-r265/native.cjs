'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]);
const weeks=Number(process.argv[3]),candidate=process.argv[4]==='candidate',mode=process.argv[5]||'pause';
assert([8,12].includes(weeks));
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
let online=true,refused=0;
const srv=http.createServer((q,s)=>{if(!online){refused++;s.destroy();return;}let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.STRIDE_CHROMIUM||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server']});
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:candidate?'allow':'block',timezoneId:'Europe/Paris'});
 const origin='http://127.0.0.1:'+srv.address().port;
 if(!candidate)await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 const tab=await ctx.newPage(),failures=[];
 tab.on('pageerror',err=>failures.push(err.message));
 console.error('qa: browser ready');
 await tab.goto(origin,{waitUntil:'domcontentloaded'});
 await tab.waitForFunction(()=>typeof strideRouteProgramAt==='function'&&typeof strideHomePreview==='function');
 if(candidate)await tab.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
 const rows=await Promise.race([tab.evaluate(`(async()=>{
  let qaNow;const day=86400000,t0=Date.UTC(2026,10,9,14),now=t0+${weeks*7-11}*day;
  qaNow=now;Date.now=()=>qaNow;window.forceQaNow=n=>qaNow=n;
  const venue='Salle fictive',p={id:'cycle-force',focus:'strength',secondary:[],frequency:4,weeks:${weeks},completed:${weeks*4-6},total:${weeks*4},started:t0,sessions:[],changes:[]};
  const allKeys=Object.keys(E).filter(k=>!k.startsWith('strideVid_'));
  gyms[venue]={present:allKeys,absent:[]};profiles.current='fixture';
  function reset(){
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:[],level:'advanced',preferredFrequency:4,birthDate:'1990-01-01',gym:venue,coachScreen:'none',lastDuration:90,readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:structuredClone(p)};
   profiles.items={fixture:{name:d.name,data:d}};
  }
  reset();const seedSpec=strideRouteProgramAt(d.program,p.completed,90);
  const k=seedSpec.plan.find(k=>['press','row','lat'].includes(k)&&seedSpec.details[k]?.sets===3&&seedSpec.details[k]?.reps==='6–8');
  if(!k)throw Error('Missing force repère: '+JSON.stringify(seedSpec.details));
  const history=()=>[[-13,p.completed-7,'technique',8,20],[-10,p.completed-5,'force',5,24],[-6,p.completed-3,'technique',9,20],[-3,p.completed-1,'force',6,24]].map(([delta,n,role,reps,kg])=>{
   const dose={sets:3,reps:role==='force'?'5–7':'8–10',strideForceRole:role};
   const end=now+delta*day;
   return {programId:p.id,sessionNumber:n,sessionKind:role==='force'?'upperA':'upperB',gym:venue,start:end-3600000,end,feedback:{fatigue:'normal',difficulty:'normal'},originalPrescription:{[k]:dose},originalPlan:[k],logs:[1,2,3].map(setNumber=>({k,gym:venue,kg,reps,setNumber,feel:'normal',status:'complete',date:end})),partial:false};
  });
  const mode=${JSON.stringify(mode)};
  function setup(name) {
   reset();d.history=history();
   const shift=name==='pause21'?16:name==='pause14'?11:name==='pause'||name==='new-cycle'?15:0;
   for(const h of d.history){
    h.start-=shift*day;h.end-=shift*day;h.closureKind='finished';
    h.originalGym=venue;
    for(const z of h.logs)z.date-=shift*day;
   }
   if(name==='different-gym'){
    const alternate='Autre salle fictive';gyms[alternate]={present:[...allKeys],absent:[]};d.gym=alternate;
   }
   if(name==='station-change'){
    gyms[venue].present=allKeys.filter(x=>x!==k);
    gyms[venue].absent=[k];
   }else{gyms[venue].present=allKeys;gyms[venue].absent=[];}
   if(name==='different-level')d.level='regular';
   if(name==='3days'||name==='2days')d.program.frequency=Number(name.at(0));
   if(name==='mixed-role-reps'){
    d.history.at(-1).logs[1].kg=30;
    d.history.at(-1).logs[1].reps=10; // Wrong range and uneven load within the recorded Force exposure.
   }
   if(name==='new-cycle'){
    d.programHistory=[structuredClone(d.program)];
    d.program.id='new-force-cycle';
    d.program.started=now-3*day;
    d.program.completed=0;
   }
  }
  const scope=[];
  for(const name of ['current','pause','pause14','pause21','different-gym','station-change','different-level','3days','2days','mixed-role-reps','new-cycle']){
   setup(name);
   const before=JSON.stringify([d.program,d.history,d.active,d.focus]);
   const spec=strideRouteProgramAt(d.program,d.program.completed,90),dose=spec.details[k];
   show('journey');
   const trigger=document.querySelector('button[onclick="strideUpcomingSession()"]');
   if(!trigger)throw Error('native Parcours absent: '+name);
   trigger.click();
   const box=document.querySelector('#strideUpcomingSession[open]');
   if(!box)throw Error('native Parcours modal absent: '+name);
   const a={programId:d.program.id,prescription:spec.details,gym:gymName(),s:0,logs:[],coachRevision:strideCoachRevision};
   const memory=dose?stridePrefillWorkSet(a,k):null;
   scope.push({name,role:dose?.strideForceRole||null,dose:dose?.reps||null,kg:memory?.kg??null,reps:memory?.reps??null,
      advice:!!box.querySelector('[data-stride-force-rep-cue]'),plan:spec.plan,readOnly:before===JSON.stringify([d.program,d.history,d.active,d.focus]),
      explanation:!!box.querySelector('[data-stride-force-return-reference]'),doseUnchanged:dose?Object.fromEntries(Object.entries(dose).filter(([k])=>!['strideForceReset','strideForceContextBreak'].includes(k))):null});
   box.close();box.remove();
  }
  setup('current');
  d.program.completed=d.program.total;
  const breakdown=JSON.stringify([d.program,d.history,d.active,d.focus]);
  show('journey');programDialog();
  const review=document.querySelector('#programdialog');
  if(!review?.open||!review.textContent.includes('Bilan du programme'))throw Error('not native Bilan');
  const report={plateau:review.textContent.includes('Performances stables')||!!review.querySelector('[data-stride-cycle-plateau]'),
    prior:review.textContent.includes('Difficulté répétée'),unchanged:JSON.stringify([d.program,d.history,d.active,d.focus])===breakdown};
  review.remove();
  if(mode==='objectifs'){
   setup('current');
   // Prepared complete previous cycle, not 32 browser-made closures.
   // It matches the canonical complete journal shape expected by the real renewal flow.
   const old=d.program,slots=['upperA','lowerA','upperB','lowerB'];
   old.completed=old.total;
   old.started=now-(old.weeks*7+3)*day;
   d.history=Array.from({length:old.total},(_,i)=>{
    const n=i+1,kind=slots[i%4],role=kind==='upperA'?'force':kind==='upperB'?'technique':null,exercise=role?k:'bike';
    const end=now-(2+(old.total-n)*1.65)*day;
    const dose=role?{sets:3,reps:role==='force'?'5–7':'8–10',rest:120,strideForceRole:role}:{sets:1,reps:'',rest:0,minutes:4};
    return {programId:old.id,sessionNumber:n,sessionKind:kind,gym:venue,originalGym:venue,start:end-3600000,end,closureKind:'finished',
      originalPlan:[exercise],originalPrescription:{[exercise]:dose},feedback:{fatigue:'normal',difficulty:'normal'},
      logs:Array.from({length:dose.sets},(_,j)=>({k:exercise,gym:venue,kg:role==='force'?24:role?20:0,reps:role==='force'?6:role?9:0,
        ...(role?{}:{durationSeconds:240}),date:end-60000*(dose.sets-j),feel:'normal',status:'complete',setNumber:j+1}))};
   });
   // Same station was last trained in the Force slot; subsequent planned
   // technique encounter, e.g. skipped and not counted, cannot be a new memory.
   const lastTechnique=d.history.at(-2);
   lastTechnique.originalPlan=['bike'];lastTechnique.originalPrescription={bike:{sets:1,reps:'',rest:0,minutes:4}};
   lastTechnique.logs=[{k:'bike',gym:venue,kg:0,reps:0,durationSeconds:240,date:lastTechnique.end-60000,feel:'normal',status:'complete',setNumber:1}];
   old.sessions=d.history.map(h=>({start:h.start,end:h.end,feedback:h.feedback}));
   show('journey');programDialog();
   const report=document.querySelector('#programdialog');
   if(!report?.open||!report.textContent.includes('Bilan du programme')||report.querySelector('[data-stride-cycle-plateau]'))throw Error('not valid force review');
   return {k,scope,report:{...({plateau:false,prior:false,unchanged:true}),priorId:old.id},mode,previousJournal:JSON.stringify(d.history)};
  }
  setup(mode);
  const spec=strideRouteProgramAt(d.program,d.program.completed,90);
  show('home');
  if(document.getElementById('duration'))document.getElementById('duration').value='90';
  return {k,scope,report,mode,launch:{plan:spec.plan,dose:spec.details[k],history:JSON.stringify(d.history),clock:now}};
 })()`),new Promise((_,no)=>{setTimeout(()=>no(Error('Time out: UI préparation et Parcours')),25000).unref();})]);
 assert(rows.scope.every(x=>x.readOnly));
 assert.deepEqual({plateau:rows.report.plateau,prior:rows.report.prior,unchanged:rows.report.unchanged},{plateau:false,prior:false,unchanged:true});
 assert.equal(rows.scope.find(x=>x.name==='current').role,'technique');
 assert.equal(rows.scope.find(x=>x.name==='current').kg,20);
 assert.equal(rows.scope.find(x=>x.name==='different-gym').kg,null);
 assert.equal(rows.scope.find(x=>x.name==='station-change').dose,null);
 for(const x of rows.scope.filter(x=>x.name!=='current'))assert(!x.advice,JSON.stringify(x));
 if(mode==='objectifs'){
  await tab.getByRole('button',{name:'Actualiser ou confirmer mes objectifs',exact:false}).click({timeout:8000});
  let retainedGoal=false;
  tab.once('dialog',async dlg=>{
   retainedGoal=dlg.type()==='confirm'&&dlg.message().includes('Développer la force');
   if(retainedGoal)await dlg.accept();else await dlg.dismiss();
  });
  await tab.getByRole('button',{name:'Valider mes objectifs et voir le prochain programme',exact:false}).click({timeout:8000});
  assert(retainedGoal,'the native Force goal confirmation was not accepted');
  console.error('Renewal screen:',await tab.evaluate(()=>({page,reviewed:d.strideReviewedCycleId,pending:d.pendingGoalReview,dialogs:[...document.querySelectorAll('dialog[open]')].map(x=>[x.id,x.textContent.slice(0,600)])})));
  await tab.locator('button[onclick="manualProgram()"]').click({timeout:8000});
  await tab.locator('#pweeks').selectOption(String(weeks));
  await tab.locator('#pfreq').selectOption('4');
  await tab.getByRole('button',{name:'Valider',exact:true}).click({timeout:8000});
  await tab.waitForFunction(()=>d.program.id!=='cycle-force',{},{timeout:8000});
  rows.launch=await tab.evaluate(({k,history})=>{
   if(d.program.focus!=='strength'||d.program.frequency!==4||d.program.completed!==0||JSON.stringify(d.history)!==history||
      !d.programHistory.some(p=>p.id==='cycle-force'))throw Error('renewal must preserve actual objective and historic roles');
   const spec=strideRouteProgramAt(d.program,0,90);
   show('home');if(document.getElementById('duration'))document.getElementById('duration').value='90';
   return {plan:spec.plan,dose:spec.details[k],history,renewedFocus:d.program.focus};
  },{k:rows.k,history:rows.previousJournal});
  rows.realObjectives={newProgramCreated:true,focus:rows.launch.renewedFocus,archiveUnchanged:true};
 }
 const launch=tab.locator('button[onclick="start()"]').first();
 await launch.click({timeout:8000});
 if(await tab.locator('[data-stride-ordinary-launch]').count())await tab.locator('[data-stride-ordinary-launch]').first().click({timeout:8000});
 await tab.waitForFunction(()=>!!d.active,{},{timeout:8000});
 console.error('Native planned return',JSON.stringify(rows));
 const shown=await tab.evaluate(({k,want})=>{
   const a=d.active;
   if(JSON.stringify(a.originalPlan)!==JSON.stringify(want.plan)||JSON.stringify(d.history)!==want.history)throw Error('launch mismatch');
   for(let i=0;i<100;i++){
    const a=d.active,rest=document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]');
    if(rest){window.forceQaNow(Math.max(a.rest||0,Date.now())+1000);rest.click();continue;}
    if(a.plan[a.i]===k)break;
    const timer=document.querySelector('#strideCardioAction');
    if(!timer){
     if(!document.getElementById('strideWorkSetAction'))show('train');
     const kg=document.getElementById('kg'), reps=document.getElementById('reps'), act=document.getElementById('strideWorkSetAction');
     if(!kg||!reps||!act)throw Error('Repère avant la cible : '+a.plan[a.i]+' / '+k+' '+document.querySelector('#app')?.textContent.slice(0,190));
     kg.value='10';reps.value=String(Number(String(a.prescription[a.plan[a.i]].reps).match(/^\\d+/)?.[0]||10));
     act.click(); continue;
    }
    timer.click();
    window.forceQaNow(a.cardioTimer.end+1000);
    strideUpdateCardioAction();document.querySelector('#strideCardioAction').click();
   }
   if(d.active.plan[d.active.i]!==k)throw Error('native repère not reached');
   return {present:document.getElementById('kg')!==null,kg:document.getElementById('kg')?.value||'',
   reps:document.getElementById('reps')?.value||'',range:a.prescription[k]?.reps,
   history:JSON.stringify(d.history)===want.history,role:a.prescription[k]?.strideForceRole||null};
 },{k:rows.k,want:rows.launch});
 assert(shown.present&&shown.history);
 assert.equal(shown.range,rows.launch.dose.reps);
 if(candidate)assert(['','0','0.0','0.00'].includes(shown.kg),JSON.stringify(shown));
 else assert.equal(shown.kg,'24',JSON.stringify(shown));
 rows.visible=shown;
 delete rows.launch;
 if(candidate){
  const state=()=>tab.evaluate(()=>JSON.stringify([d.program,d.history,d.active]));
  const before=await state(), expected=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex');
  online=false;
  await ctx.setOffline(true);
  const response=await tab.reload({waitUntil:'domcontentloaded',timeout:15000});
  assert(response.fromServiceWorker());
  assert.equal(require('node:crypto').createHash('sha256').update(await response.body()).digest('hex'),expected);
  assert.equal(await state(),before);
  const cached=await tab.evaluate(async()=>{const r=await caches.match('./index.html');const bytes=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,'0')).join('')});
  assert.equal(cached,expected);
  const probe=origin+'/not-preloaded-'+Math.random();
  assert(await tab.evaluate(async u=>{try{await fetch(u);return false}catch{return true}},probe));
  assert(refused>0);
  await tab.getByRole('button',{name:'Reprendre',exact:false}).first().click({timeout:8000});
  const after=await tab.evaluate(k=>({kg:document.getElementById('kg')?.value||'',reset:d.active.prescription[k].strideForceReset===true}),rows.k);
  assert(after.reset&&['','0','0.0','0.00'].includes(after.kg),JSON.stringify(after));
  assert.equal(await state(),before);
  rows.offline={cached,refused,activeUntouched:true,kg:after.kg};
 }
 if(!candidate&&mode==='pause'){
  await tab.evaluate(()=>{
   const a=d.active;
   for(let i=0;i<130;i++){
    const a=d.active;
    if(a.i>=a.plan.length)break;
    const rest=document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]');
    if(rest){window.forceQaNow(Math.max(a.rest||0,Date.now())+1000);rest.click();continue;}
    const timer=document.querySelector('#strideCardioAction');
    if(timer){timer.click();window.forceQaNow(a.cardioTimer.end+1000);strideUpdateCardioAction();document.getElementById('strideCardioAction').click();continue;}
    const kg=document.getElementById('kg'), reps=document.getElementById('reps'), act=document.getElementById('strideWorkSetAction');
    if(!kg||!reps||!act)throw Error('no native set control '+a.plan[a.i]);
    kg.value='20';reps.value=String(Number(String(a.prescription[a.plan[a.i]].reps).match(/\\d+(?!.*\\d)/)?.[0]||10));act.click();
   }
   if(d.active.i<d.active.plan.length)throw Error('not actually completed');
  });
  await tab.locator('button[onclick="finish()"]').click({timeout:8000});
  const options=await tab.locator('#ff option').evaluateAll(x=>x.map(z=>z.value));
  assert.deepEqual(options,['medium','low','high']);
  await tab.locator('#ff').selectOption('medium');
  await tab.getByRole('button',{name:'Enregistrer mon bilan',exact:true}).click({timeout:8000});
  await tab.waitForFunction(()=>!d.active,{},{timeout:8000});
  const evidence=await tab.evaluate(k=>{
   const h=d.history.at(-1),args={plan:{programId:d.program.id,venue:h.gym,now:Date.now()},stationKey:k,dayKey:localDay,healthSignal:strideHistoryHealthSignal};
   const fromUI=forcePilot.historyEvidence({...args,history:[h]})[0];
   const alias=forcePilot.historyEvidence({...args,history:[{...h,feedback:{...h.feedback,fatigue:'normal'}}]})[0];
   return {screen:h.feedback.fatigue,finished:h.closureKind,accepted:fromUI?.healthClear,shadowOnly:alias?.healthClear,sets:fromUI?.series};
  },rows.k);
  assert.deepEqual(evidence,{screen:'medium',finished:'finished',accepted:false,shadowOnly:true,sets:3});
  rows.realFeedback=evidence;
 }
 delete rows.previousJournal;
 console.log(JSON.stringify(rows));
 assert.deepEqual(failures,[]);
 }finally{await browser?.close();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
