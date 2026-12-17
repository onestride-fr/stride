'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]);
const weeks=Number(process.argv[3]),candidate=process.argv[4]==='candidate',offline=process.argv.includes('--offline');
assert([8,12].includes(weeks));
const [focus,level,station]=process.argv.slice(5,8);
const secondary=(process.env.SECONDARY||'').split(',').filter(Boolean),experience=process.env.EXPERIENCE||'familiar', expected=process.env.EXPECT_ADVICE==='yes';
assert(focus&&level&&station);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
let online=true,refusedAfterCut=0;
const srv=http.createServer((q,s)=>{if(!online){refusedAfterCut++;s.destroy();return;}let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.STRIDE_CHROMIUM||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost']});
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow',timezoneId:'Europe/Paris'});
 const origin='http://127.0.0.1:'+srv.address().port;

 const tab=await ctx.newPage(),failures=[];
 tab.on('pageerror',err=>failures.push(err.message));
 console.error('qa: browser ready');
 await tab.goto(origin,{waitUntil:'domcontentloaded'});
 await tab.waitForFunction(()=>typeof strideRouteProgramAt==='function'&&typeof strideHomePreview==='function');
 if(offline)await tab.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
 const forceCacheHash=()=>tab.evaluate(async()=>{const r=await caches.match('./stride-coach-force.js?v=3');if(!r)throw Error('Module Force absent du cache');const b=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')});
 const expectedCacheHash=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'stride-coach-force.js'))).digest('hex');
 const indexExpected=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex');
 const indexCacheHash=()=>tab.evaluate(async()=>{const r=await caches.match('./index.html');if(!r)throw Error('Index absent du cache');const b=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')});
 if(offline){assert.equal(await forceCacheHash(),expectedCacheHash);assert.equal(await indexCacheHash(),indexExpected);}
 const rows=await tab.evaluate(({weeks,candidate,focus,level,station,secondary,experience})=>{
  const day=864e5,t0=Date.UTC(2026,1,16,14),venue='Salle fictive',keys=Object.keys(E).filter(k=>!k.startsWith('strideVid_'));
  let now=t0+(weeks-2)*7*day;
  const RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};
  const snapshot=()=>JSON.stringify([d.program,d.history,d.active]);
  const assertUi=(flag,m)=>{if(!flag)throw Error(m)};
  function place(minutes,i,cycle=1){
   const p={id:'cycle-ch17-slot-'+cycle,name:'Cycle fictif '+cycle,focus,secondary,frequency:3,weeks,completed:i,total:weeks*3,started:t0,sessions:[],changes:[]};
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary,level,preferredFrequency:3,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:minutes,readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,strideResistanceExperience:experience,strideSeriesPreference:'two',program:p};
   gyms={[venue]:{present:keys,absent:[]},'Autre salle fictive':{present:keys,absent:[]}};
   profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
   return p;
  }
  const parse=x=>/^(\d+)\s*[-–]\s*(\d+)$/.exec(x||'');
  function planned(p,k,goal,age,id,{swing=0,reps2,gym=venue,spent=false,old=false,partial=false,duplicate=false,wrongRest=false,kg=20,drop=false}={}){
   const end=now-age*day,start=end-40*60000,lo=+parse(goal.reps)[1];
   const clean={...goal,rest:wrongRest?goal.rest+15:goal.rest};
   return {programId:old?'cycle-ch17-slot-1':p.id,sessionNumber:id,sessionKind:'fullA',gym,originalGym:gym,start,end,
      closureKind:partial?'interrupted':'finished',feedback:{difficulty:spent?'hard':'normal',fatigue:spent?'high':'normal'},originalPlan:[k],
      originalPrescription:{[k]:clean},...(partial?{partial:true,skipEvents:[{k,reason:'absent'}]}:{}),
      logs:partial?[]:Array.from({length:goal.sets},(_,j)=>({k,gym,kg,reps:j===1?(reps2??lo+1+swing):lo+(j===0&&drop?1:0),date:start+(j+1)*60000,setNumber:duplicate&&j===1?1:j+1,status:'complete',feel:spent?'hard':j===1?'easy':'normal'}))};
  }
  let fixture;
  for(const minutes of [30,45,60,90])for(let q=0;q<3&&!fixture;q++){
   const i=(weeks-2)*3+q,p=place(minutes,i),base=strideRouteProgramAt(p,i,minutes),dose=base.details[station];
   if(!parse(dose?.reps)||dose.sets<2||+parse(dose.reps)[2]-+parse(dose.reps)[1]<3)continue;
   d.history=[planned(p,station,dose,9,i-3),planned(p,station,dose,4,i-1,{swing:1})];
   const shown=strideRouteProgramAt(p,i,minutes),current=shown.details[station];
   if(!current||JSON.stringify(shown.plan)!==JSON.stringify(base.plan))continue;
   fixture={minutes,i,k:station,dose,baselinePlan:base.plan};
  }
  if(!fixture)throw Error('Repère non trouvé sur ce trajet exact : '+focus+'/'+level+'/'+station);
  const {minutes,i,k,dose}=fixture,lo=+parse(dose.reps)[1];
  const suite=[
   ['planned-fatigue',1,{},{}],['fatigue-between',1,{},{}],['two-fresh-after-fatigue',1,{},{}],['fatigue-no-work',1,{},{}],['fatigue-different-dose',1,{},{}],['planned-time',1,{},{}],['different-station',1,{},{}],['other-venue',1,{},{}],['bonus-only',1,{},{}],['reset-not-in-journal',1,{},{}],
   ['gain',1,{},{}],
   ['stalled',1,{}, {swing:0}],
   ['fatigue',1,{}, {spent:true}],
   ['stale-exposure',1,{},{}],
   ['another-room',1,{}, {gym:'Autre salle fictive'}],
   ['not-comparable',1,{}, {wrongRest:true}],
   ['duplicated-set',1,{}, {duplicate:true}],
   ['partial',1,{}, {partial:true}],
   ['offset-load',1,{}, {kg:22}],
   ['other-set-down',1,{drop:true},{}],
   ['old-cycle-only',2,{old:true},{old:true}],
   ['fresh-cycle',2,{},{}]
  ];
  const out=[];
  for(const [name,cycle,oldOpts,newOpts] of suite){
   const p=place(minutes,i,cycle);
   const oldRecords=cycle===2&&name==='fresh-cycle'?[planned(p,k,dose,19,i-6,{old:true}),planned(p,k,dose,15,i-4,{old:true,swing:1})]:[];
   d.history=[...oldRecords,planned(p,k,dose,name==='stale-exposure'?25:9,i-3,oldOpts),planned(p,k,dose,name==='stale-exposure'?20:4,i-1,{swing:1,...newOpts})];
   if(['planned-fatigue','fatigue-between','two-fresh-after-fatigue','fatigue-no-work','fatigue-different-dose','planned-time','different-station','other-venue','bonus-only'].includes(name)){
    const end=now-(name==='fatigue-between'?7:name==='two-fresh-after-fatigue'?12:3)*day, gym=name==='other-venue'?'Autre salle fictive':venue;
    const plannedStation=name==='different-station'?(k==='press'?'hip':'press'):k;
    d.history.push({programId:p.id,sessionNumber:name==='fatigue-between'?i-2:name==='two-fresh-after-fatigue'?i-4:i+1,sessionKind:'fullA',gym,originalGym:gym,start:end-10*60000,end,
      closureKind:'interrupted',partial:true,...(name==='bonus-only'?{supplemental:true}:{}),
      feedback:{difficulty:'normal',fatigue:name==='planned-time'?'medium':'high',stopReason:name==='planned-time'?'time':'fatigue'},
      originalPlan:['bike',plannedStation],originalPrescription:{[plannedStation]:{...dose,rest:dose.rest+(name==='fatigue-different-dose'?15:0)}},
      logs:name==='fatigue-no-work'?[]:[{k:'bike',gym,kg:0,reps:0,durationSeconds:360,date:end-60000,setNumber:1,status:'complete',feel:'normal'}]});
   }
   const pre=snapshot(),spec=strideRouteProgramAt(p,i,minutes);
   show('journey');document.querySelector('button[onclick="strideUpcomingSession()"]').click();
   const box=document.querySelector('#strideUpcomingSession[open]');
   assertUi(box,'Aperçu absent '+name);
   const target=spec.details[k]?.cycleTarget||null;
   const cue=box.textContent||'';
   assertUi(pre===snapshot(),'Aperçu a écrit le journal '+name);
   const doseProjection=Object.fromEntries(spec.plan.map(k=>{const {cycleTarget,cycleIntent,...dose}=spec.details[k];return [k,dose];}));
   out.push({name,target,doseProjection,plan:spec.plan,optional:cue.includes('Essai facultatif')||cue.includes('essai facultatif')});
   box.close();box.remove();
  }
  const p=place(minutes,i);
  d.history=[planned(p,k,dose,9,i-3),planned(p,k,dose,4,i-1,{swing:1})];
  const next=strideRouteProgramAt(p,i,minutes);
  show('home');if(document.getElementById('duration'))document.getElementById('duration').value=String(minutes);
  return {weeks,focus,level,station,fixture,out,launch:{plan:next.plan,dose:next.details[k],key:k,journal:JSON.stringify(d.history),repsBefore:lo+2,target:lo+3}};
 },{weeks,candidate,focus,level,station,secondary,experience});
 const find=name=>rows.out.find(x=>x.name===name);
 for(const name of ['gain','fresh-cycle','planned-time','different-station','other-venue','bonus-only','reset-not-in-journal','two-fresh-after-fatigue','fatigue-no-work','fatigue-different-dose',...(candidate?[]:['planned-fatigue','fatigue-between'])]){
  assert.equal(find(name).target?.action==='reps_advisory',expected,JSON.stringify(find(name)));
  if(expected){assert.equal(find(name).target?.slot,2);assert.equal(find(name).target?.target,rows.launch.target);assert(find(name).optional);}
 }
 for(const other of rows.out.filter(x=>!['gain','fresh-cycle','planned-time','different-station','other-venue','bonus-only','reset-not-in-journal','two-fresh-after-fatigue','fatigue-no-work','fatigue-different-dose',...(candidate?[]:['planned-fatigue','fatigue-between'])].includes(x.name))){
  assert.notEqual(other.target?.action,'reps_advisory',JSON.stringify(other));
  if(candidate&&['planned-fatigue','fatigue-between'].includes(other.name))assert.equal(other.target?.reason,'recent_planned_fatigue',JSON.stringify(other));
 }
 const launch=tab.locator('button[onclick="start()"]').first();
 await launch.click({timeout:8000});
 await tab.waitForFunction(()=>!!d.active||!!document.querySelector('[data-stride-ordinary-launch]'),{},{timeout:8000});
 if(await tab.locator('[data-stride-ordinary-launch]').count())await tab.locator('[data-stride-ordinary-launch]').first().click({timeout:8000});
 await tab.waitForFunction(()=>!!d.active,{},{timeout:8000});
 const launched=await tab.evaluate(({plan,dose,key,journal,repsBefore})=>({
  plan:JSON.stringify(d.active.originalPlan)===JSON.stringify(plan),
  dose:JSON.stringify(d.active.originalPrescription?.[key])===JSON.stringify(dose),
  journal:JSON.stringify(d.history)===journal,
  manualReps:strideWorkSetRepDefault({...d.active,s:1},key,{kg:20,reps:repsBefore},repsBefore).reps===repsBefore
 }),rows.launch);
 assert.deepEqual(launched,{plan:true,dose:true,journal:true,manualReps:true});
 delete rows.launch;
 if(offline){
  const persistent=()=>tab.evaluate(()=>JSON.stringify({history:d.history,program:d.program,plan:d.active?.originalPlan,prescription:d.active?.originalPrescription,start:d.active?.start,cursor:[d.active?.i,d.active?.s]}));
  const saved=await persistent();
  online=false;
  await ctx.setOffline(true);
  await tab.reload({waitUntil:'domcontentloaded',timeout:15000});
  await tab.waitForFunction(()=>!!navigator.serviceWorker.controller&&!!d.active&&!!d.history.length,{},{timeout:15000});
  assert.equal(await persistent(),saved);
  assert.equal(await tab.evaluate(()=>navigator.onLine),false);
  assert.equal(await indexCacheHash(),indexExpected);
  rows.offline={refusedAfterCut,worker:true,active:true,indexSha256:indexExpected};
 }
 // Stop a genuinely launched workout after its native cardio timer, before the repère.
 await tab.evaluate(()=>{const at=d.active.start+60000,Old=Date;window.Date=class extends Old{constructor(...a){super(...(a.length?a:[at]));}static now(){return at;}};});
 const timer=tab.locator('#strideCardioAction');
 if(!await timer.isVisible())await tab.getByRole('button',{name:'Reprendre',exact:false}).first().click({timeout:8000});
 await timer.click({timeout:8000});
 const finishAt=await tab.evaluate(()=>d.active.cardioTimer?.end);
 assert(Number.isFinite(finishAt));
 await tab.evaluate(at=>{const Old=Date;window.Date=class extends Old{constructor(...a){super(...(a.length?a:[at]));}static now(){return at;}};strideUpdateCardioAction();},finishAt+1000);
 await timer.click();
 const menu=tab.getByRole('button',{name:'Options de la séance',exact:true});
 tab.once('dialog',dlg=>dlg.accept());
 if(await menu.isVisible()){
   await menu.click();await tab.getByRole('button',{name:'Terminer la séance maintenant',exact:true}).click();
 }else await tab.getByRole('button',{name:'Terminer',exact:true}).click();
 await tab.locator('#stopreason').selectOption('fatigue');
 await tab.getByRole('button',{name:'Enregistrer mon bilan',exact:true}).click();
 await tab.waitForFunction(()=>!d.active);
 const nativeStop=await tab.evaluate(({k,i,mins})=>{
  const h=d.history.at(-1),past=JSON.stringify(d.history),before=d.program.completed;
  const returnAt=h.end+3*864e5,Old=Date;window.Date=class extends Old{constructor(...a){super(...(a.length?a:[returnAt]));}static now(){return returnAt;}};
  const proposed=strideRouteProgramAt(d.program,i,mins);
  show('journey');document.querySelector('button[onclick="strideUpcomingSession()"]').click();
  const box=document.querySelector('#strideUpcomingSession[open]');
  return {advance:before!==i||d.program.completed!==before,ledgerStayed:JSON.stringify(d.history)===past,
    didWork:h.logs.some(z=>z.durationSeconds>0||z.reps>0),masteryAttempted:h.logs.some(z=>z.k===k),
    planned:h.originalPlan.includes(k),reason:h.feedback.stopReason,target:proposed.details[k]?.cycleTarget,presentation:box?.textContent||''};
 },{k:rows.fixture.k,i:rows.fixture.i,mins:rows.fixture.minutes});
 assert(nativeStop.ledgerStayed&&nativeStop.didWork&&nativeStop.planned&&!nativeStop.masteryAttempted&&!nativeStop.advance);
 assert.equal(nativeStop.reason,'fatigue');
 assert.equal(nativeStop.target?.action,candidate?'hold':'reps_advisory',JSON.stringify(nativeStop));
 if(candidate)assert(nativeStop.presentation.includes('arrêt pour fatigue')&&nativeStop.target.reason==='recent_planned_fatigue');
 rows.nativeStop={...nativeStop,presentation:undefined};
 console.log(JSON.stringify({...rows,launched}));
 assert.deepEqual(failures,[]);
 }finally{await browser?.close();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
