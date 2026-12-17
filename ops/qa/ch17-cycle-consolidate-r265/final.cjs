'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]);
const weeks=Number(process.argv[3]),candidate=process.argv[4]==='candidate',offline=process.argv.includes('--offline');
assert([8,12].includes(weeks));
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
 const rows=await tab.evaluate(({weeks,candidate})=>{
  const day=864e5,t0=Date.UTC(2026,1,16,14),venue='Salle fictive',keys=Object.keys(E).filter(k=>!k.startsWith('strideVid_'));
  let now=t0+(weeks-2)*7*day;
  const RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};
  const clone=structuredClone, snapshot=()=>JSON.stringify([d.program,d.history,d.active]);
  const assertUi=(flag,m)=>{if(!flag)throw Error(m)};
  function place(minutes,i,gym=venue){
   const p={id:'cycle-ch17-fictif',name:'Cycle fictif',focus:'chest',secondary:[],frequency:3,weeks,completed:i,total:weeks*3,started:t0,sessions:[],changes:[]};
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:[],level:'regular',preferredFrequency:3,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:minutes,readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,strideResistanceExperience:'familiar',strideSeriesPreference:'two',program:p};
   gyms={[venue]:{present:keys,absent:[]},'Autre salle fictive':{present:keys,absent:[]}};
   profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
   return p;
  }
  const parse=x=>/^(\d+)\s*[-–]\s*(\d+)$/.exec(x||'');
  function planned(p,k,goal,age,id,{offered=true,reps,kg=20,priorGym=venue,reason='comparable',skipped=false}={}){
   const end=now-age*day,start=end-40*60000,lo=+parse(goal.reps)[1];
   const cycleTarget=offered?{action:reason==='cycle_repeated_unmet'?'hold':'reps',reason,slot:1,target:lo+1,kg}:undefined;
   return {programId:p.id,sessionNumber:id,sessionKind:'upperA',gym:priorGym,originalGym:priorGym,start,end,
      closureKind:skipped?'interrupted':'finished',feedback:{difficulty:'easy',fatigue:'normal'},originalPlan:[k],
      originalPrescription:{[k]:{...goal,cycleTarget}},...(skipped?{partial:true,skipEvents:[{k,reason:'absent'}]}:{}),
      logs:skipped?[]:Array.from({length:goal.sets},(_,j)=>({k,gym:priorGym,kg,reps:reps??lo,date:start+(j+1)*60000,setNumber:j+1,status:'complete',feel:'easy'}))};
  }
  let fixture;
  for(const minutes of [30,45,60])for(let q=0;q<3&&!fixture;q++){
   const i=(weeks-2)*3+q,p=place(minutes,i),base=strideRouteProgramAt(p,i,minutes),lead=base.plan.find(k=>!isTimed(k)&&strideCompound(k));
   const dose=base.details[lead];
   if(lead!=='press'||!parse(dose?.reps))continue;
   d.history=[planned(p,lead,dose,9,i-3),planned(p,lead,dose,4,i-1)];
   const shown=strideRouteProgramAt(p,i,minutes),current=shown.details[lead];
   if(!current?.cycleTarget||(!candidate&&current.cycleTarget.action!=='reps')||JSON.stringify(shown.plan)!==JSON.stringify(base.plan))continue;
   fixture={minutes,i,k:lead,dose,baselinePlan:base.plan};
  }
  if(!fixture)throw Error('Aucun repère chest ordinaire stable au créneau de progression');
  const {minutes,i,k,dose}=fixture,lo=+parse(dose.reps)[1];
  const suite=[
   ['repeated',9,4,{}],
   ['no-offer',9,4,{offered:false}],
   ['earned-next',9,4,{reps:lo+1}],
   ['gained-other',9,4,{}],
   ['two-held',9,4,{reason:'cycle_repeated_unmet'}],
   ['other-room',9,4,{priorGym:'Autre salle fictive'}],
   ['same-station-return',22,4,{}],
   ['no-work',9,4,{skipped:true}],
   ['hold-after-hold',9,4,{reason:'cycle_repeated_unmet'}],
   ['new-load',9,4,{kg:22}]
  ];
  const out=[];
  for(const [name,oldAge,newAge,opts] of suite){
   const p=place(minutes,i);
   d.history=[planned(p,k,dose,oldAge,i-3),planned(p,k,dose,newAge,i-1,opts)];
   if(name==='gained-other')d.history[1].logs.at(-1).reps=lo+1;
   if(name==='two-held')d.history[0].originalPrescription[k].cycleTarget={action:'hold',slot:1,target:lo+1,kg:20,reason:'cycle_repeated_unmet'};
   const pre=snapshot(),spec=strideRouteProgramAt(p,i,minutes);
   show('journey');document.querySelector('button[onclick="strideUpcomingSession()"]').click();
   const box=document.querySelector('#strideUpcomingSession[open]');
   assertUi(box,'Aperçu absent '+name);
   const target=spec.details[k]?.cycleTarget||null;
   const cue=box.querySelector('[data-stride-progression]')?.textContent||'';
   assertUi(pre===snapshot(),'Aperçu a écrit le journal '+name);
   const states=spec.plan.map(m=>[m,spec.details[m]?.sets,spec.details[m]?.reps,spec.details[m]?.rest]);
   const doseProjection=Object.fromEntries(spec.plan.map(k=>{const {cycleTarget,cycleIntent,...dose}=spec.details[k];return [k,dose];}));
   out.push({name,target,cue,states,doseProjection,plan:spec.plan,gotNoAlternative:spec.plan.filter(j=>j!==k&&spec.details[j]?.cycleTarget?.action==='reps').length===0});
   box.close();box.remove();
  }
  const p=place(minutes,i);
  d.history=[planned(p,k,dose,9,i-3),planned(p,k,dose,4,i-1)];
  const next=strideRouteProgramAt(p,i,minutes);
  show('home');if(document.getElementById('duration'))document.getElementById('duration').value=String(minutes);
  return {weeks,fixture,out,launch:{plan:next.plan,dose:next.details[k],key:k,journal:JSON.stringify(d.history)}};
 },{weeks,candidate});
 const find=name=>rows.out.find(x=>x.name===name);
 assert.equal(find('repeated').gotNoAlternative,true,JSON.stringify(rows.out));
 assert.equal(find('repeated').target?.action,candidate?'hold':'reps',JSON.stringify(rows.out));
 assert.equal(find('no-offer').target?.action,'reps',JSON.stringify(rows.out));
 assert.equal(find('earned-next').target?.action,'reps',JSON.stringify(rows.out));
 assert.equal(find('gained-other').target?.action,'reps',JSON.stringify(rows.out));
 assert.equal(find('two-held').target?.action,candidate?'hold':'reps',JSON.stringify(rows.out));
 if(candidate)assert(find('repeated').cue.includes('Aucun nouveau palier'));
 assert.equal(find('earned-next').target?.target,Number(find('no-offer').target?.target)+1);
 assert.equal(find('hold-after-hold').target?.action,candidate?'hold':'reps',JSON.stringify(rows.out));
 for(const name of ['other-room','same-station-return','no-work','new-load'])assert.notEqual(find(name).target?.action,'reps',name);
 const launch=tab.locator('button[onclick="start()"]').first();
 await launch.click({timeout:8000});
 await tab.waitForFunction(()=>!!d.active||!!document.querySelector('[data-stride-ordinary-launch]'),{},{timeout:8000});
 if(await tab.locator('[data-stride-ordinary-launch]').count())await tab.locator('[data-stride-ordinary-launch]').first().click({timeout:8000});
 await tab.waitForFunction(()=>!!d.active,{},{timeout:8000});
 const launched=await tab.evaluate(({plan,dose,key,journal})=>({
  plan:JSON.stringify(d.active.originalPlan)===JSON.stringify(plan),
  dose:JSON.stringify(d.active.originalPrescription?.[key])===JSON.stringify(dose),
  journal:JSON.stringify(d.history)===journal
 }),rows.launch);
 assert.deepEqual(launched,{plan:true,dose:true,journal:true});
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
  assert.equal(await forceCacheHash(),expectedCacheHash);
  assert.equal(await indexCacheHash(),indexExpected);
  rows.offline={refusedAfterCut,worker:true,active:true,indexSha256:indexExpected};
 }
 console.log(JSON.stringify({...rows,launched}));
 assert.deepEqual(failures,[]);
 }finally{await browser?.close();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
