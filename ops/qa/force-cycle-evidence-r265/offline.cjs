'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]);
const weeks=Number(process.argv[3]),candidate=process.argv[4]==='candidate';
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
 await tab.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
 const forceCacheHash=()=>tab.evaluate(async()=>{const r=await caches.match('./stride-coach-force.js?v=3');if(!r)throw Error('Module Force absent du cache');const b=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')});
 const expectedCacheHash=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'stride-coach-force.js'))).digest('hex');
 assert.equal(await forceCacheHash(),expectedCacheHash);
 const rows=await Promise.race([tab.evaluate(`(async()=>{
  const day=86400000,t0=Date.UTC(2026,10,9,14),now=t0+${weeks*7-11}*day;
  Date.now=()=>now;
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
  const result={k,scope:[],module:Boolean(globalThis.forcePilot?.forceRoleAdvice)};
  for(const name of ['progression','stagnation','fatigue','autre_salle','future','ouverte','interruption_planifiee','retour_18j','origine_etrangere','repos_modifie','objectif_muscle','niveau_regulier','niveau_debutant','force_2','force_3']){
   reset();d.history=history();
   if(name==='stagnation')d.history[2].logs.forEach(z=>z.reps=8);
   if(name==='fatigue')d.history[3].feedback.fatigue='high';
   if(name==='autre_salle')d.history[3].gym='Autre salle';
   if(name==='interruption_planifiee')d.history.splice(1,0,{
    ...structuredClone(d.history[1]),sessionNumber:p.completed-6,
    start:now-11*day-3600000,end:now-11*day,partial:true,logs:[]
   });
   if(name==='retour_18j'){d.history[0].end=now-24*day;d.history[0].start=d.history[0].end-3600000;}
   if(name==='origine_etrangere')d.history[0].originalGym='Autre salle';
   if(name==='repos_modifie'){
    const dose=strideRouteProgramAt(d.program,p.completed,90).details[k];
    if(!Number.isInteger(dose?.rest))throw Error('Missing force rest '+JSON.stringify(dose));
    d.history[0].originalPrescription[k].rest=dose.rest-15;
   }
   if(name==='objectif_muscle')d.focus=d.program.focus='muscle';
   if(name==='niveau_regulier')d.level='regular';
   if(name==='niveau_debutant')d.level='beginner';
   if(name==='force_2'||name==='force_3')d.program.frequency=Number(name.at(-1));
   if(name==='ouverte')d.active={programId:p.id,prescription:{[k]:{sets:3,reps:'5–7'}},logs:[]};
   const idx=p.completed+(name==='future'?1:0);
   const before=JSON.stringify(d),spec=name==='ouverte'?null:strideRouteProgramAt(d.program,idx,90);
   if(idx===p.completed&&name!=='ouverte'){
    show('journey');
    const trigger=document.querySelector('button[onclick="strideUpcomingSession()"]');
    if(!trigger)throw Error('Parcours button absent: '+name);
    trigger.click();
   }else strideUpcomingSession(idx);
   const box=document.querySelector('#strideUpcomingSession[open]');
   result.scope.push({name,modal:!!box,cue:box?.querySelector('[data-stride-force-rep-cue]')?.textContent||'',role:spec?.details[k]?.strideForceRole||'',plan:spec?.plan||[],dose:spec?.details[k]||null,unchanged:before===JSON.stringify(d)});
   box?.close();box?.remove();
  }
  reset();d.history=history();
  const preview=strideRouteProgramAt(d.program,p.completed,90),journalBefore=JSON.stringify(d.history);
  show('home');if(document.getElementById('duration'))document.getElementById('duration').value='90';
  result.trace={plan:preview.plan,dose:preview.details[k],key:k,journalBefore};
  return result;
 })()`),new Promise((_,no)=>{setTimeout(()=>no(Error('Time out: UI préparation et Parcours')),25000).unref();})]);
 console.error('qa: previews read');
 const launch=tab.locator('button[onclick="start()"]').first();
 await launch.click({timeout:8000});
 const flow=await tab.waitForFunction(()=>!!d.active||!!document.querySelector('[data-stride-ordinary-launch]'),{},{timeout:8000});
 if(await tab.locator('[data-stride-ordinary-launch]').count())await tab.locator('[data-stride-ordinary-launch]').first().click({timeout:8000});
 await tab.waitForFunction(()=>!!d.active,{},{timeout:8000});
 console.error('qa: launch opened');
 rows.launch=await tab.evaluate(({plan,dose,key,journalBefore})=>({
  ok:!!d.active,samePlan:JSON.stringify(d.active?.originalPlan)===JSON.stringify(plan),
  sameDose:JSON.stringify(d.active?.originalPrescription?.[key])===JSON.stringify(dose),
  history:JSON.stringify(d.history)===journalBefore,cue:!!document.querySelector('[data-stride-force-rep-cue]')
 }),rows.trace);
 delete rows.trace;
 assert.deepEqual(rows.launch,{ok:true,samePlan:true,sameDose:true,history:true,cue:false});
 assert(rows.scope.every(x=>x.unchanged));
 assert(rows.scope.find(x=>x.name==='progression').role==='technique',JSON.stringify(rows));
 assert(rows.scope.find(x=>x.name==='progression').cue.includes('10')===rows.module,JSON.stringify(rows));
 const differences=['interruption_planifiee','retour_18j','origine_etrangere','repos_modifie'];
 for(const row of rows.scope){
  const expect=row.name==='progression'||!candidate&&differences.includes(row.name);
  assert.equal(Boolean(row.cue),expect,JSON.stringify(row));
  if(differences.includes(row.name))assert.equal(row.role,'technique',JSON.stringify(row));
 }
 assert(!rows.scope.find(x=>x.name==='ouverte').modal);
 const persistent=()=>tab.evaluate(()=>JSON.stringify({history:d.history,program:d.program,plan:d.active?.originalPlan,prescription:d.active?.originalPrescription,start:d.active?.start,cursor:[d.active?.i,d.active?.s]}));
 const saved=await persistent();
 online=false;
 await ctx.setOffline(true);
 await tab.reload({waitUntil:'domcontentloaded',timeout:15000});
 await tab.waitForFunction(()=>!!navigator.serviceWorker.controller&&!!d.active&&!!d.history.length,{},{timeout:15000});
 assert.equal(await persistent(),saved,'La séance ouverte, le programme et le Journal doivent persister');
 assert.equal(await forceCacheHash(),expectedCacheHash,'Les octets exacts sont disponibles après coupure');
 const pwa=await tab.evaluate(()=>({online:navigator.onLine,worker:navigator.serviceWorker.controller?.scriptURL,active:!!d.active,history:d.history.length}));
 assert.equal(pwa.online,false);
 rows.offline={...pwa,worker:new URL(pwa.worker).pathname,moduleSha256:expectedCacheHash,refusedAfterCut};
 console.log(JSON.stringify(rows));
 assert.deepEqual(failures,[]);
 }finally{await browser?.close();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1});
