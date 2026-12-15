'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto'),os=require('node:os');
const {chromium}=require('playwright');
const [stock,stage]=process.argv.slice(2);
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const html=dir=>digest(fs.readFileSync(path.join(dir,'index.html')));
let mode='old',offline=false;
const keys={old:'stride-demo-current-v1.0.185-r238-catalogue-5',new:'stride-demo-current-v1.0.185-r238-guide-veto-rehearsal-catalogue-5'};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const misses=[];
const server=http.createServer((req,res)=>{
 if(offline){req.socket.destroy();return;}
 const u=new URL(req.url,'http://127.0.0.1'),file=u.pathname==='/'?'index.html':u.pathname.slice(1);
 if(file.split('/').includes('..')){res.writeHead(400).end();return;}
 let f=path.join(mode==='old'?stock:stage,file);
 if(!fs.existsSync(f)||!fs.statSync(f).isFile())f=path.join(stage,file);
 if(!fs.existsSync(f)||!fs.statSync(f).isFile()){misses.push(u.pathname);res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});
 fs.createReadStream(f).pipe(res);
});
const root=fs.mkdtempSync(path.join(os.tmpdir(),'stride-twosalle-sw-'));
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 const c=await chromium.launchPersistentContext(root,{headless:true,executablePath:process.env.STRIDE_CHROMIUM,viewport:{width:390,height:844},args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  await c.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());
  const pg=c.pages()[0]||await c.newPage();
  const wait=fn=>pg.waitForFunction(fn,{},{timeout:12000});
  const app=()=>wait(()=>typeof coachPrescription==='function'&&typeof strideRouteProgramAt==='function'&&!!navigator.serviceWorker.controller);
  const report=[];
  async function verify(want){
   const k=keys[want],old=k==='stride-demo-current-v1.0.185-r238-catalogue-5'?'stride-demo-current-v1.0.185-r238-guide-veto-rehearsal-catalogue-5':'stride-demo-current-v1.0.185-r238-catalogue-5';
   await pg.waitForFunction(([must,not])=>navigator.serviceWorker.controller&&caches.keys().then(a=>a.includes(must)&&!a.includes(not)),[k,old],{timeout:12000});
   const session=await c.newCDPSession(pg);
   const {frameTree}=await session.send('Page.getFrameTree');
   const {storageKey}=await session.send('Storage.getStorageKeyForFrame',{frameId:frameTree.frame.id});
   const {caches:storage}=await session.send('CacheStorage.requestCacheNames',{storageKey});
   const selected=storage.find(x=>x.cacheName===k);
   assert(selected,'worker cache missing '+JSON.stringify(storage)+' / '+storageKey+' JS '+JSON.stringify(await pg.evaluate(()=>caches.keys())));
   let list=[];for(let attempt=0;attempt<100;attempt++){({cacheDataEntries:list}=await session.send('CacheStorage.requestEntries',{cacheId:selected.cacheId,skipCount:0,pageSize:200}));if(list.some(x=>new URL(x.requestURL).pathname.endsWith('/index.html')))break;await new Promise(r=>setTimeout(r,90));}
   const cached=async(file)=>{
    const hit=list.find(x=>new URL(x.requestURL).pathname.endsWith('/'+file));
    assert(hit,'Missing '+file+' in '+k+'; '+list.map(x=>x.requestURL).slice(0,12));
    const {response}=await session.send('CacheStorage.requestCachedResponse',{cacheId:selected.cacheId,requestURL:hit.requestURL,requestHeaders:hit.requestHeaders});
    return Buffer.from(response.body,'base64');
   };
   const source=await cached('index.html'),rootBefore=await cached(''),imports={};
   for(const file of ['stride-coach-weekdays.js','stride-coach-force.js','stride-coach-safety.js','stride-coach-gym-intro.js'])imports[file]=digest(await cached(file));
   const check={cache:k,html:digest(source),cacheRoot:digest(rootBefore),imports,htmlMarker:source.toString().includes('function strideCurrentGuideDifficultyHold'),
    appVariant:await pg.evaluate(()=>typeof strideCurrentGuideDifficultyHold==='function')};
   await session.detach();
   assert.equal(check.html,html(want==='old'?stock:stage));
   const importsExpected=Object.fromEntries(Object.keys(check.imports).map(f=>[f,digest(fs.readFileSync(path.join(stage,f)))]));
   assert.deepEqual(check.imports,importsExpected);
   assert.equal(check.appVariant,want==='new');assert.equal(check.htmlMarker,want==='new');
   report.push(check);
  }
  const snapshot=()=>pg.evaluate(()=>JSON.stringify([d.program,d.active,d.history]));
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  const move=async (want)=>{
   mode=want;
   await pg.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration(), previous=navigator.serviceWorker.controller;
    const changed=new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Updated worker did not take control')),15000);navigator.serviceWorker.addEventListener('controllerchange',()=>{if(navigator.serviceWorker.controller&&navigator.serviceWorker.controller!==previous){clearTimeout(timeout);resolve();}});});
    await r.update();await changed;
   });
   const waiting=keys[want];await pg.waitForFunction(k=>caches.keys().then(a=>a.includes(k)),waiting,{timeout:12000});
   await pg.reload();await app();await verify(want);
  };
  const seed=async (technique=false)=>pg.evaluate(async technique=>{
   const venue='Salle fictive admission B',t=Date.now(),day=86400000;
   const profile={name:'Isolé B',settings:{},health:[],photos:[],active:null,history:[],programHistory:[],readiness:[],gym:venue,
    coachScreen:'none',birthDate:'1988-03-10',level:'regular',focus:'balanced',secondary:[],preferredFrequency:2,sportFrequency:1,
    strideGymConfirmed:true,strideGoalsConfirmed:true,strideResistanceExperience:'new',lastDuration:45};
   const p={id:'fictif-admission-B',name:'Fictif B',focus:'balanced',secondary:[],gym:venue,frequency:2,
    strideWeekdays:[1,4],weeks:8,total:16,completed:technique?0:2,created:t-40*day,started:t-40*day,sessions:[],changes:[],sports:'Padel',sportFrequency:1};
   profile.program=p;d=profile;profiles.items={test:{name:'Fictif B',data:d}};profiles.current='test';
   gyms[venue]={present:['bike','press','row','lat','leg','hip','ham','pal','dead','eq_mat','eq_bench','shoulder','pec','tri','curl','calf'],absent:[]};
   const warm=strideRouteProgramAt(p,p.completed,45);
   const first=warm.plan.find(k=>!isTimed(k)&&strideCompound(k));
   const other=warm.plan.find(k=>k!==first&&!isTimed(k)&&strideCompound(k));
   if(!first||!other)throw Error('Fixture cannot match two true compound exercises');
   const pair=[first,other];
   if(!technique){
    for(const [i,ago] of [7.2,3.2].entries()){
     const at=t-ago*day,orig=Object.fromEntries(pair.map(k=>[k,warm.details[k]]));
     const logs=pair.flatMap(k=>{
      const dose=orig[k],m=dose.reps.match(/^(\d+)[–-](\d+)$/);if(!m)throw Error('Unknown reps range');
      return Array.from({length:dose.sets},(_,i)=>({k,reps:i===dose.sets-1?+m[1]+1:+m[2],kg:k===first?30:27.5,date:at-300000,
       gym:venue,feel:'normal',loadKind:'external',status:'complete',setNumber:i+1}));
     });
     const h={gym:venue,originalGym:venue,start:at-3000000,end:at,closureKind:'finished',sessionKind:'fullA',originalPlan:pair.slice(),
      plan:pair.slice(),programId:p.id,sessionNumber:i+1,feedback:{difficulty:'normal',fatigue:'normal'},logs,originalPrescription:orig};
     d.history.push(h);p.sessions.push(h);
    }
   }
   persistProfiles();
   show('home');document.querySelector('#duration').value='45';document.querySelector('button[onclick="start()"]').click();
   for(let i=0;i<160&&!d.active;i++)await new Promise(r=>setTimeout(r,15));
   if(!d.active||!d.active.plan.includes(first)||!d.active.plan.includes(other))throw Error('No target anchors in real startup: '+JSON.stringify(d.active?.plan));
   return {first,other,plan:d.active.plan,origin:p.completed};
  },technique);
  const workout=async (goal,action='reach')=>pg.evaluate(({goal,action})=>{
   const click=sel=>{const b=document.querySelector(sel);if(!b)throw Error('Missing '+sel);b.click();};
   if(!document.querySelector('.routehelp'))show('train');
   const once=(effort='normal')=>{
    const a=d.active;
    if(a.rest){click('button[onclick="strideFinishExerciseRest(d.active)"]');return;}
    if(document.getElementById('strideCardioAction')){
     if(!a.cardioTimer)click('#strideCardioAction');
     const delta=a.cardioTimer.end-Date.now()+1000;a.cardioTimer.start-=delta;a.cardioTimer.end-=delta;
     strideUpdateCardioAction();click('#strideCardioAction');return;
    }
    const reps=document.querySelector('#reps'),kg=document.querySelector('#kg'),feel=document.querySelector('#feel');
    if(reps){reps.value=(String(a.prescription[a.plan[a.i]].reps||'8').match(/\d+/)?.[0]||'8');reps.dispatchEvent(new Event('input',{bubbles:true}));}
    if(kg&&!Number(kg.value)){kg.value='25';kg.dispatchEvent(new Event('input',{bubbles:true}));}
    if(feel)feel.value=effort;
    click('#strideWorkSetAction');
   };
   for(let i=0;i<240&&d.active&&(action==='finish'?d.active.i<d.active.plan.length:(d.active.plan[d.active.i]!==goal||d.active.rest));i++)once();
   if(action==='finish'){
    click('button[onclick="finish()"]');click('#feedbackdialog button[onclick="commitFeedback()"]');
    return {completed:d.program.completed,active:d.active,records:d.history.length,logs:d.history.at(-1)?.logs.length};
   }
   if(d.active.plan[d.active.i]!==goal||d.active.rest)throw Error('Did not reach '+goal);
   if(action==='hard'){once('hard');if(d.active?.rest)once();if(!d.active.logs.some(z=>z.k===goal&&z.feel==='hard'))throw Error('No actual hard set');}
   return {exercise:d.active.plan[d.active.i],kg:document.querySelector('#kg')?.value||null,dose:d.active.prescription[goal]};
  },{goal,action});
  const guide=async()=>pg.evaluate(()=>{
   const button=document.querySelector('.routehelp button[onclick="strideOpenMovementGuide()"]');if(!button)throw Error('No r238 Guide');
   button.click();const dialog=document.querySelector('#techdialog[open]');
   const text=dialog.querySelector('.techcoach p').textContent;dialog.close();return text;
  });
  const cold=async()=>{
   offline=true;await c.setOffline(true);const resp=await pg.reload();await app();
   const nav=await resp.body();assert(resp.fromServiceWorker(),'Offline document not served by worker');assert.equal(digest(nav),html(mode==='old'?stock:stage),'Wrong offline document after confirmed controller change');
   await verify(mode);
   const unserved=await pg.evaluate(async()=>{try{await fetch('./no-cache-offline-control');return false;}catch{return true;}});
   assert.equal(unserved,true);
  };
  const online=async()=>{offline=false;await c.setOffline(false);};
  await pg.goto(url);await pg.reload();await app();await verify('old');
  const controlTech=await seed(true);await workout(controlTech.first);
  const stockTechnique=await guide();
  assert.match(stockTechnique,/Technique d’abord/);
  const techDose=await pg.evaluate(()=>JSON.stringify(d.active.prescription));
  await pg.evaluate(()=>{d.painExcluded=[d.active.plan[d.active.i]];});
  const stockPain=await guide();assert.match(stockPain,/Douleur ou restriction/);
  assert.equal(await pg.evaluate(()=>JSON.stringify(d.active.prescription)),techDose);
  // New fictitious fixture; no real workout is ever abandoned or removed.
  const target=await seed(false);const before=await workout(target.first,'hard');
  assert.equal(before.kg,'30');assert.match(await guide(),/essaie \d+ répétitions avec la même charge/);
  const stockHard=await guide(),stockActive=await snapshot();
  await move('new');assert.equal(await snapshot(),stockActive,'Upgrade mutated active/history');
  await cold();assert.equal(await snapshot(),stockActive,'Offline resume mutated active/history');
  await workout(target.first);
  const candidateHard=await guide();if(!/Pas de hausse aujourd’hui/.test(candidateHard))console.error(JSON.stringify(await pg.evaluate(k=>{const z=d.active, dose=exerciseDose(k),state=strideProgressionDecision(k,dose,Date.now(),gymName(),d.program,externalSportEvents());return {hostname:location.hostname,k,dose,state,hold:typeof strideCurrentGuideDifficultyHold==='function'?strideCurrentGuideDifficultyHold(d.program,k,dose,state):'no helper',program:d.program.id,sport:externalSportFrequency(d.program),gym:gymName(),age:strideAge(),experience:d.strideResistanceExperience,level:d.level,active:{id:z.programId,gym:z.gym,i:z.i,current:z.plan[z.i],logs:z.logs,sessionKind:z.sessionKind,resume:z.resumeEvents},advice:advice(k),caches:[]};},target.first)));assert.match(candidateHard,/Pas de hausse aujourd’hui/);
  const candidateOtherData=await workout(target.other);
  const candidateOther=await guide();assert.match(candidateOther,/essaie \d+ répétitions avec la même charge/);assert.equal(candidateOtherData.kg,'27.5');
  const partial=await snapshot();
  await online();await move('old');assert.equal(await snapshot(),partial,'Rollback mutated active/history');
  await cold();assert.equal(await snapshot(),partial,'Cold reload after rollback changed state');
  const stockOtherData=await workout(target.other),stockOther=await guide();
  assert.deepEqual(stockOtherData,candidateOtherData);assert.equal(stockOther,candidateOther);
  const done=await workout(null,'finish');assert.equal(done.completed,target.origin+1);
  assert.equal(done.records,3);assert.equal(done.active,null);assert(done.logs>=2);
  const end=await snapshot();await pg.reload();await app();assert.equal(await snapshot(),end,'Offline repeat duplicated closure');
  // Second isolated fixture: verify technique and clinical priority in B offline.
  await online();await move('new');const candidateTech=await seed(true);await workout(candidateTech.first);
  await cold();await workout(candidateTech.first);
  const newTechnique=await guide();assert.equal(newTechnique,stockTechnique);
  const newTechDose=await pg.evaluate(()=>JSON.stringify(d.active.prescription));
  await pg.evaluate(()=>{d.painExcluded=[d.active.plan[d.active.i]];});
  const newPain=await guide();assert.equal(newPain,stockPain);
  assert.equal(await pg.evaluate(()=>JSON.stringify(d.active.prescription)),newTechDose);
  console.log(JSON.stringify({workerReports:report,target,stockHard,candidateHard,candidateOther,stockOther,prefill:candidateOtherData.kg,
   stockTechnique,newTechnique,stockPain,newPain,done,missing:[...new Set(misses)]},null,2));
 }finally{await c.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{server.close();fs.rmSync(root,{recursive:true,force:true});});
